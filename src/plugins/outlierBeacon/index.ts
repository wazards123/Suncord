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
    const a = numbers.sort((x, y) => x - y);
    if (a.length < 5)
        return "";
    const q = a[Math.floor(a.length / 4)], p = a[Math.floor(a.length * 3 / 4)];
    return a.filter(n => n < q - 1.5 * (p - q) || n > p + 1.5 * (p - q)).join(", ");
}

export const example = "1 2 3 4 100";
const lifecycle = toolLifecycle("OutlierBeacon", "Data", example, transform);

export default definePlugin({
    name: "OutlierBeacon",
    description: "Flag values beyond the interquartile fences of a series of at least five readings.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Data"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
