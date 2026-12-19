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
    const [w, h] = numbers;
    if (!(w > 0 && h > 0))
        return "";
    return [[16, 9], [9, 16], [1, 1], [4, 5]].map(([x, y]) => {
        const k = Math.floor(Math.min(w / x, h / y));
        return `${x}:${y} · ${k * x} × ${k * y} · offset ${Math.floor((w - k * x) / 2)},${Math.floor((h - k * y) / 2)}`;
    }).join("\n");
}

export const example = "1920x1080";
const lifecycle = toolLifecycle("CanvasCrops", "Creators", example, transform);

export default definePlugin({
    name: "CanvasCrops",
    description: "Calculate centered crops for landscape, portrait and square video from width and height.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Creators"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
