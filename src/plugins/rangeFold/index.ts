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
    const a = [...new Set(numbers.filter(Number.isSafeInteger))].sort((x, y) => x - y);
    const out: string[] = [];
    for (let i = 0; i < a.length; i++) {
        const start = a[i];
        while (a[i + 1] === a[i] + 1)
            i++;
        out.push(start === a[i] ? String(start) : `${start}–${a[i]}`);
    }
    return out.join(", ");
}

export const example = "5 2 3 4 8";
const lifecycle = toolLifecycle("RangeFold", "Data", example, transform);

export default definePlugin({
    name: "RangeFold",
    description: "Compress consecutive integer lists into readable ranges.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Data"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
