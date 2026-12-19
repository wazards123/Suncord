/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { bounded } from "@utils/sunnyText";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    const numbers = (text.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number).filter(Number.isFinite);
    return numbers.map(n => {
        bounded(String(n), 0, 127);
        return `${"C C# D D# E F F# G G# A A# B".split(" ")[n % 12] + (Math.floor(n / 12) - 1)} · ${(440 * 2 ** ((n - 69) / 12)).toFixed(2)} Hz`;
    }).join("\n");
}

export const example = "60 69";
const lifecycle = toolLifecycle("PitchAtlas", "Creators", example, transform);

export default definePlugin({
    name: "PitchAtlas",
    description: "List note names and frequencies from MIDI note numbers between 0 and 127.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Creators"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
