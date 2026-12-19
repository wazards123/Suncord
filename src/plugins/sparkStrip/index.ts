/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    const numbers = (text.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number).filter(Number.isFinite);
    const lo = Math.min(...numbers), hi = Math.max(...numbers);
    return numbers.length ? `${numbers.map(n => "▁▂▃▄▅▆▇█"[Math.round(7 * (n - lo) / (hi - lo || 1))]).join("")} · ${lo} … ${hi}` : "";
}

export const example = "1 2 3";
const lifecycle = toolLifecycle("SparkStrip", "Data", example, transform);

export default definePlugin({
    name: "SparkStrip",
    description: "Turn a series of measurements into a compact sparkline with its range.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Data"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
