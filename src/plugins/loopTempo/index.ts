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
    const beat = 60000 / bounded(text, 20, 400);
    return [1, 2, 4, 8, 16, 32].map(n => `1/${n} · ${Math.round(beat * 4 / n)} ms · dotted ${Math.round(beat * 6 / n)} ms`).join("\n");
}

export const example = "120";
const lifecycle = toolLifecycle("LoopTempo", "Creators", example, transform);

export default definePlugin({
    name: "LoopTempo",
    description: "Estimate beat subdivisions and delay times from a BPM value.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Creators"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
