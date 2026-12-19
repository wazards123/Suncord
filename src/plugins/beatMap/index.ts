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
    const [bpm, beats, n] = text.trim().split(/\s+/);
    const duration = 60 * bounded(beats, 1, 64) / bounded(bpm, 20, 400);
    return Array.from({ length: bounded(n, 1, 200) }, (_, i) => `${i + 1} · ${(duration * i).toFixed(3)}s`).join("\n");
}

export const example = "120 4 8";
const lifecycle = toolLifecycle("BeatMap", "Creators", example, transform);

export default definePlugin({
    name: "BeatMap",
    description: "Generate edit markers from BPM, beats per cut and cut count.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Creators"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
