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
    return numbers.slice(1).map((v, i) => {
        const d = v - numbers[i];
        return `${numbers[i]} → ${v} · ${d} · ${numbers[i] ? `${(100 * d / Math.abs(numbers[i])).toFixed(1)}%` : "no baseline"}`;
    }).join("\n");
}

export const example = "10 15 12";
const lifecycle = toolLifecycle("DeltaTrail", "Data", example, transform);

export default definePlugin({
    name: "DeltaTrail",
    description: "Calculate absolute and percentage change between consecutive readings.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Data"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
