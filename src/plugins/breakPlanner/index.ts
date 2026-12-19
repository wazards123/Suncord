/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { bounded, parseClock, stamp } from "@utils/sunnyText";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    const [start, a, b, c] = text.trim().split(/\s+/);
    const focus = bounded(a, 1, 180), rest = bounded(b, 1, 90);
    return Array.from({ length: bounded(c, 1, 24) }, (_, i) => {
        const at = parseClock(start) + i * (focus + rest);
        return `${stamp(at)} – ${stamp(at + focus)} · Focus ${i + 1}`;
    }).join("\n");
}

export const example = "09:00 25 5 3";
const lifecycle = toolLifecycle("BreakPlanner", "Planning", example, transform);

export default definePlugin({
    name: "BreakPlanner",
    description: "Make a work and rest timeline from start time, focus minutes, rest minutes and cycle count.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Planning"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
