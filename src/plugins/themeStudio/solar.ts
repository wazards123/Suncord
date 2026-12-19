/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { DISCORD_ACCENT, DISCORD_BACKGROUND, normalizeDesign, PRESETS, ThemeDesign } from "./design";

const eclipse = PRESETS.find(p => p.name === "Eclipse")!.design;
const dawn = PRESETS.find(p => p.name === "Dawn")!.design;
const dusk = PRESETS.find(p => p.name === "Dusk")!.design;

function mix(from: string, to: string, amount: number) {
    const channels = [1, 3, 5].map(i => {
        const a = parseInt(from.slice(i, i + 2), 16);
        const b = parseInt(to.slice(i, i + 2), 16);
        return Math.round(a + (b - a) * amount).toString(16).padStart(2, "0");
    });
    return `#${channels.join("")}`;
}

export function localMinute(date = new Date()) {
    return date.getHours() * 60 + date.getMinutes();
}

/** The saved look is the noon stop. Only the two colors move during the day. */
export function solarDesign(base: ThemeDesign, minute: number): ThemeDesign {
    const saved = normalizeDesign(base);
    const noon = { accent: saved.accent || DISCORD_ACCENT, background: saved.background || DISCORD_BACKGROUND };
    const stops = [eclipse, dawn, noon, dusk, eclipse];
    const phase = minute % 1440 / 360;
    const i = Math.floor(phase);
    const fraction = phase - i;
    const weight = fraction * fraction * (3 - 2 * fraction);
    return {
        ...saved,
        accent: mix(stops[i].accent, stops[i + 1].accent, weight),
        background: mix(stops[i].background, stops[i + 1].background, weight)
    };
}
