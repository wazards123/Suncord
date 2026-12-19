/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { wrap } from "@utils/sunnyText";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    return text.replace(/([,;:.!?])\s+/g, "$1\n").split("\n").map(line => wrap(line, 42)).join("\n");
}

export const example = "One, two; three.";
const lifecycle = toolLifecycle("BreathMarks", "Writing", example, transform);

export default definePlugin({
    name: "BreathMarks",
    description: "Break long sentences into short cue lines for reading aloud.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Writing"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
