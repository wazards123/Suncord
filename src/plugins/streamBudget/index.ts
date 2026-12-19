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
    if (numbers.length !== 2)
        return "";
    const mb = (numbers[0] + numbers[1]) * 3600 / 8000;
    return `${(mb / 1000).toFixed(2)} GB per hour · ${(mb / 60).toFixed(1)} MB per minute`;
}

export const example = "6000 160";
const lifecycle = toolLifecycle("StreamBudget", "Creators", example, transform);

export default definePlugin({
    name: "StreamBudget",
    description: "Estimate storage per hour from video and audio bitrates in kbps.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Creators"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
