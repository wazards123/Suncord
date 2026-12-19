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
    if (!a.length)
        return "";
    const mid = Math.floor(a.length / 2);
    return `Min ${a[0]} · Median ${a.length % 2 ? a[mid] : (a[mid - 1] + a[mid]) / 2} · Mean ${(a.reduce((x, y) => x + y) / a.length).toFixed(2)} · Max ${a.at(-1)}`;
}

export const example = "3 2 7";
const lifecycle = toolLifecycle("NumberSnapshot", "Data", example, transform);

export default definePlugin({
    name: "NumberSnapshot",
    description: "Show minimum, median, mean and maximum of a numeric series.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Data"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
