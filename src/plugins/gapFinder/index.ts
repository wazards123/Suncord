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
    const ids = [...new Set(numbers.filter(Number.isSafeInteger))].sort((a, b) => a - b);
    return ids.slice(1).flatMap((n, i) => n - ids[i] > 1 ? [String(ids[i] + 1) + (n - ids[i] > 2 ? `–${n - 1}` : "")] : []).join(", ");
}

export const example = "1 3 6";
const lifecycle = toolLifecycle("GapFinder", "Data", example, transform);

export default definePlugin({
    name: "GapFinder",
    description: "Find missing ranges inside a sorted or unsorted sequence of positive integer IDs.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Data"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
