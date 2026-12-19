/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    return Array.from(new Intl.Segmenter(undefined, { granularity: "sentence" }).segment(text), (s, i) => `${i + 1}. ${s.segment.trim()}`).join("\n");
}

export const example = "Welcome. Ready?";
const lifecycle = toolLifecycle("SentenceShuffle", "Writing", example, transform);

export default definePlugin({
    name: "SentenceShuffle",
    description: "Move each sentence onto its own numbered line for script editing.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Writing"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
