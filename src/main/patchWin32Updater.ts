/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { app } from "electron";
import { copyFileSync, existsSync, mkdirSync, readdirSync, renameSync, rmSync, statSync, watch, writeFileSync } from "original-fs";
import { basename, dirname, join } from "path";

// Discord's Windows updater (updater_bootstrap.exe + installer.db) installs a host into .app-<version>.installing,
// then renames it to app-<version>. When a delta update fails it deletes app-<version> and installs it again in full,
// so a vanilla app.asar can turn up in the current or a newer folder at any time while Discord runs.

const currentAppPath = dirname(process.execPath);
const discordPath = dirname(currentAppPath);

// Anything smaller is another mod's stub, not Discord's app.asar (same limit as the installer)
const ORIGINAL_ASAR_MIN_SIZE = 100_000;

const LOADER = `// Sunnycord Loader
const { join } = require('path');
try {
    require(${JSON.stringify(join(__dirname, "patcher.js"))});
} catch (e) {
    console.error('[Sunnycord] Failed to load patcher.js, falling back to vanilla _app.asar:', e);
    require(join(__dirname, '..', '_app.asar'));
}
`;

function versionOf(dir: string) {
    return dir.slice(4).split(".").map(Number);
}

function isAtLeast(a: number[], b: number[]) {
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
        if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0);
    }
    return true;
}

function patchResources(resources: string) {
    const asar = join(resources, "app.asar");
    const appDir = join(resources, "app");

    // An app folder is our loader or another mod's: leave it alone
    if (existsSync(appDir) || !existsSync(asar)) return;
    const stat = statSync(asar);
    if (!stat.isFile() || stat.size < ORIGINAL_ASAR_MIN_SIZE) return;

    console.info("[Sunnycord] Detected Host Update. Repatching", resources);

    // app.asar stays: the updater's next delta update reads it from here, and Electron loads resources/app first
    copyFileSync(asar, join(resources, "_app.asar"));

    // Written aside and renamed in one step, so Discord never starts from a half-written loader
    const tmp = join(resources, "app.sunnycord-tmp");
    rmSync(tmp, { recursive: true, force: true });
    mkdirSync(tmp);
    writeFileSync(join(tmp, "package.json"), JSON.stringify({ name: "discord", main: "index.js" }));
    writeFileSync(join(tmp, "index.js"), LOADER);
    renameSync(tmp, appDir);
}

function patchHostUpdates() {
    if (process.env.DISABLE_UPDATER_AUTO_PATCHING) return;

    try {
        const current = versionOf(basename(currentAppPath));
        for (const dir of readdirSync(discordPath)) {
            if (!dir.startsWith("app-") || !isAtLeast(versionOf(dir), current)) continue;
            try {
                patchResources(join(discordPath, dir, "resources"));
            } catch (err) {
                console.error("[Sunnycord] Failed to repatch", dir, err);
            }
        }
    } catch (err) {
        console.error("[Sunnycord] Failed to repatch host updates", err);
    }
}

// A host installed while Discord was killed or crashed
patchHostUpdates();

// Patch a new app-* folder as soon as the updater renames it into place, so any restart path finds it patched
try {
    let timer: NodeJS.Timeout | undefined;
    watch(discordPath, (_event, name) => {
        if (!name?.startsWith("app-")) return;
        clearTimeout(timer);
        timer = setTimeout(patchHostUpdates, 3000);
    })
        .on("error", err => console.error("[Sunnycord] Stopped watching for host updates", err))
        .unref();
} catch (err) {
    console.error("[Sunnycord] Failed to watch for host updates", err);
}

// Last chance before the restart; app.exit() skips the quit events, so process exit too
app.on("before-quit", patchHostUpdates);
app.on("will-quit", patchHostUpdates);
process.on("exit", patchHostUpdates);
