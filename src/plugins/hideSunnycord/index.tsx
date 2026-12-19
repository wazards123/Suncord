/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./styles.css";

import { migratePluginSettings } from "@api/Settings";
import { getIsSunnycordHidden, setSunnycordHidden } from "@api/SunnycordVisibility";
import { Devs } from "@utils/constants";
import { closeAllModals } from "@utils/modal";
import definePlugin from "@utils/types";

migratePluginSettings("HideSunnycord", "HideSuncord");

export default definePlugin({
    name: "HideSunnycord",
    description: "Press F8 to hide or bring back everything Sunnycord shows: buttons, icons, menu entries, badges and settings. Plugins keep working.",
    authors: [Devs.rootpoi],
    required: false,

    start() {
        document.addEventListener("keydown", this._onKeyDown);
    },

    stop() {
        document.removeEventListener("keydown", this._onKeyDown);
        setSunnycordHidden(false);
    },

    _onKeyDown(e: KeyboardEvent) {
        if (e.key === "F8" && !e.ctrlKey && !e.altKey && !e.shiftKey && !e.metaKey) {
            e.preventDefault();
            const hide = !getIsSunnycordHidden();
            setSunnycordHidden(hide);
            // Discord keeps the settings sidebar it built, so styles.css hides Sunnycord's section; a Sunnycord page
            // left open would still show, so settings close then
            if (hide && document.querySelector("[data-ec-side] [aria-current=page]")) closeAllModals();
        }
    }
});
