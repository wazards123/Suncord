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
    const [total, ...w] = numbers;
    bounded(String(total), 1, 1000000);
    const sum = w.reduce((x, y) => x + y, 0);
    if (sum <= 0 || w.some(x => x < 0))
        return "";
    const exact = w.map(n => total * n / sum);
    const result = exact.map(Math.floor);
    const left = total - result.reduce((x, y) => x + y);
    exact.map((v, i) => ({ i, f: v - result[i] })).sort((a, b) => b.f - a.f).slice(0, left).forEach(({ i }) => result[i]++);
    return result.join(", ");
}

export const example = "10 1 2";
const lifecycle = toolLifecycle("RatioMixer", "Data", example, transform);

export default definePlugin({
    name: "RatioMixer",
    description: "Allocate a whole number of units by weights using largest remainders. Enter total first.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Data"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
