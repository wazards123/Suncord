/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { showNotification } from "@api/Notifications";
import { definePluginSettings } from "@api/Settings";
import { Devs } from "@utils/constants";
import definePlugin, { OptionType } from "@utils/types";

const settings = definePluginSettings({
    every: {
        type: OptionType.SELECT,
        description: "Remind me after this long on Discord without a break",
        options: [
            { label: "30 minutes", value: 30 },
            { label: "45 minutes", value: 45 },
            { label: "1 hour", value: 60, default: true },
            { label: "1 hour 30 minutes", value: 90 },
            { label: "2 hours", value: 120 }
        ]
    }
});

// Away from Discord this long counts as a break, and the count starts again
const BREAK_MINUTES = 5;

let activeMinutes = 0;
let awayMinutes = 0;
let timer: ReturnType<typeof setInterval> | undefined;

/** One minute passes: returns whether it is time to remind */
export function tick(isActive: boolean, every: number) {
    if (isActive) {
        activeMinutes++;
        awayMinutes = 0;
    } else if (++awayMinutes >= BREAK_MINUTES) {
        activeMinutes = 0;
    }

    if (activeMinutes < every) return false;
    activeMinutes = 0;
    return true;
}

function onMinute() {
    if (!tick(document.hasFocus(), settings.store.every)) return;
    const minutes = settings.store.every;
    showNotification({
        title: "Time for a break ☀️",
        body: `You've been on Discord for ${minutes >= 60 ? `${minutes / 60} hour${minutes > 60 ? "s" : ""}` : `${minutes} minutes`}. Stand up, stretch, drink some water.`
    });
}

export default definePlugin({
    name: "BreakReminder",
    description: "Reminds you to take a short break after a long stretch on Discord. Time away from Discord counts as a break",
    tags: ["Utility", "Notifications"],
    authors: [Devs.rootpoi],
    settings,

    start() {
        activeMinutes = awayMinutes = 0;
        timer = setInterval(onMinute, 60_000);
    },

    stop() {
        clearInterval(timer);
    }
});
