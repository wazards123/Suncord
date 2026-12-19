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
    const [n, ...a] = numbers;
    bounded(String(n), 1, 100);
    return a.slice(n - 1).map((_, i) => (a.slice(i, i + n).reduce((x, y) => x + y) / n).toFixed(2)).join(", ");
}

export const example = "3 1 2 3 4";
const lifecycle = toolLifecycle("MovingLens", "Data", example, transform);

export default definePlugin({
    name: "MovingLens",
    description: "Smooth a time series with a moving average. Enter the window size first.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Data"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
