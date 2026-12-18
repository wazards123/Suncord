/*
 * Suncord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { getIsSuncordHidden, setSuncordHidden } from "@api/SuncordVisibility";
import { Devs } from "@utils/constants";
import definePlugin from "@utils/types";

export default definePlugin({
    name: "HideSuncord",
    description: "Press F8 to hide or bring back everything Suncord shows: buttons, icons, menu entries, badges and settings. Plugins keep working.",
    authors: [Devs.rootpoi],
    required: false,

    start() {
        document.addEventListener("keydown", this._onKeyDown);
    },

    stop() {
        document.removeEventListener("keydown", this._onKeyDown);
        setSuncordHidden(false);
    },

    _onKeyDown(e: KeyboardEvent) {
        if (e.key === "F8" && !e.ctrlKey && !e.altKey && !e.shiftKey && !e.metaKey) {
            e.preventDefault();
            setSuncordHidden(!getIsSuncordHidden());
        }
    }
});
