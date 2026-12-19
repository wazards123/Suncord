/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { definePluginSettings } from "@api/Settings";
import { Devs } from "@utils/constants";
import definePlugin, { OptionType } from "@utils/types";

const hourOptions = (from: number, to: number, def: number) =>
    Array.from({ length: to - from + 1 }, (_, i) => from + i).map(h => ({ label: `${String(h).padStart(2, "0")}:00`, value: h, default: h === def }));

const settings = definePluginSettings({
    strength: {
        type: OptionType.SLIDER,
        description: "How warm Discord gets",
        default: 0.25,
        markers: [0.1, 0.2, 0.25, 0.3, 0.4, 0.5],
        onChange: update
    },
    alwaysOn: {
        type: OptionType.BOOLEAN,
        description: "Keep it warm all day, not only in the evening",
        default: false,
        onChange: update
    },
    startHour: {
        type: OptionType.SELECT,
        description: "Starts at",
        options: hourOptions(16, 23, 20),
        onChange: update
    },
    endHour: {
        type: OptionType.SELECT,
        description: "Ends at",
        options: hourOptions(4, 10, 7),
        onChange: update
    }
});

let overlay: HTMLDivElement | null = null;
let timer: ReturnType<typeof setInterval> | undefined;

/** Whether the glow is on at this hour; the evening window runs past midnight */
export function isGlowHour(hour: number, start: number, end: number) {
    return hour >= start || hour < end;
}

function update() {
    if (!overlay) return;
    const { strength, alwaysOn, startHour, endHour } = settings.store;
    const on = alwaysOn || isGlowHour(new Date().getHours(), startHour, endHour);
    overlay.style.opacity = on ? String(strength) : "0";
}

export default definePlugin({
    name: "SunsetGlow",
    description: "Warms Discord's colors in the evening, like a night light, so the screen is easier on your eyes before sleep",
    tags: ["Appearance"],
    authors: [Devs.rootpoi],
    settings,

    start() {
        overlay = document.createElement("div");
        overlay.id = "ec-sunset-glow";
        // Multiply tints without covering anything, and pointer-events lets every click through
        Object.assign(overlay.style, {
            position: "fixed", inset: "0", zIndex: "2147483647", pointerEvents: "none",
            background: "#ff8a2a", mixBlendMode: "multiply", opacity: "0", transition: "opacity 3s ease"
        });
        document.body.appendChild(overlay);
        update();
        timer = setInterval(update, 60_000);
    },

    stop() {
        clearInterval(timer);
        overlay?.remove();
        overlay = null;
    }
});
