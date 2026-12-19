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
    const rows = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    const fade = bounded(rows[0], 0, 60);
    const lengths = rows.slice(1).map(parseClock);
    if (!lengths.length || lengths.some(n => n < fade))
        return "";
    return stamp(lengths.reduce((a, b) => a + b) - fade * (lengths.length - 1));
}

export const example = "5\n03:30\n02:40";
const lifecycle = toolLifecycle("MixMinutes", "Creators", example, transform);

export default definePlugin({
    name: "MixMinutes",
    description: "Total track times in minutes and seconds with a configurable crossfade in seconds on line one.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Creators"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
