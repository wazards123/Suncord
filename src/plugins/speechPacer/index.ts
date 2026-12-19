/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    const words = text.trim().split(/\s+/).filter(Boolean);
    return `${[110, 150, 180].map(speed => `${speed} wpm · ${Math.ceil(words.length * 60 / speed)} seconds`).join("\n")}\nHalfway · ${words[Math.floor(words.length / 2)] ?? ""}`;
}

export const example = "hello there sunny world";
const lifecycle = toolLifecycle("SpeechPacer", "Writing", example, transform);

export default definePlugin({
    name: "SpeechPacer",
    description: "Estimate spoken length at three different pacing speeds and mark the halfway word.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Writing"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
