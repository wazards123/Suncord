/*
 * Suncord, a Discord client mod
 * Copyright (c) 2023 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./ipcMain";

import { app, type BrowserWindow, net, protocol } from "electron";
import { join } from "path";
import { pathToFileURL } from "url";

import { initCsp } from "./csp";
import { initMemoryTrim } from "./memoryTrim";
import { preOpenRenderer } from "./preOpenRenderer";
import { RendererSettings } from "./settings";
import { IS_VANILLA, THEMES_DIR } from "./utils/constants";
import { ensureSafePath } from "./utils/ensureSafePath";
import { installExt } from "./utils/extensions";

if (IS_SUNCORD_DESKTOP) preOpenRenderer();

if (IS_SUNCORD_DESKTOP || !IS_VANILLA) {
    app.whenReady().then(() => {
        protocol.handle("suncord", ({ url: unsafeUrl }) => {
            let url = decodeURI(unsafeUrl).slice("suncord://".length).replace(/\?v=\d+$/, "");

            if (url.endsWith("/")) url = url.slice(0, -1);

            if (url.startsWith("/themes/")) {
                const theme = url.slice("/themes/".length);

                const safeUrl = ensureSafePath(THEMES_DIR, theme);
                if (!safeUrl) {
                    return new Response(null, {
                        status: 404
                    });
                }

                return net.fetch(pathToFileURL(safeUrl).toString());
            }

            // Source Maps! Maybe there's a better way but since the renderer is executed
            // from a string I don't think any other form of sourcemaps would work

            switch (url) {
                case "renderer.js.map":
                case "suncordDesktopRenderer.js.map":
                case "preload.js.map":
                case "suncordDesktopPreload.js.map":
                case "patcher.js.map":
                case "suncordDesktopMain.js.map":
                    return net.fetch(pathToFileURL(join(__dirname, url)).toString());
                default:
                    return new Response(null, {
                        status: 404
                    });
            }
        });

        try {
            if (RendererSettings.store.enableReactDevtools)
                installExt("fmkadmapgofadopljbjfkapdkoienihi")
                    .then(() => console.info("[Suncord] Installed React Developer Tools"))
                    .catch(err => console.error("[Suncord] Failed to install React Developer Tools", err));
        } catch { }


        initCsp();
    });
}

if (IS_DISCORD_DESKTOP) {
    require("./patcher");
}

/**
 * Suncord Desktop hands its Discord window over once it's made (see desktop/src/main.ts), for what the patcher does to
 * Discord's own window that doesn't depend on the window's options
 */
export function setupMainWindow(win: BrowserWindow) {
    if (!RendererSettings.store.disableBackgroundMemoryTrim) initMemoryTrim(win);
}
