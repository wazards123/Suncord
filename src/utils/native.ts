/*
 * Suncord, a Discord client mod
 * Copyright (c) 2023 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

export function relaunch() {
    if (IS_DISCORD_DESKTOP)
        window.DiscordNative.app.relaunch();
    else if (IS_SUNCORD_DESKTOP)
        window.SuncordDesktopNative.app.relaunch();
    else
        location.reload();
}


export function showItemInFolder(path: string) {
    if (typeof DiscordNative !== "undefined" && DiscordNative?.fileManager?.showItemInFolder) {
        DiscordNative.fileManager.showItemInFolder(path);
    } else if (typeof SuncordNative !== "undefined" && (SuncordNative as any)?.showItemInFolder) {
        (SuncordNative as any).showItemInFolder(path);
    }
}
