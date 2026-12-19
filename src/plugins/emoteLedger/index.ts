/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { counts } from "@utils/sunnyText";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    return counts(Array.from(text.matchAll(/<(a?):(\w+):\d+>/g), m => m[2] + (m[1] ? " (animated)" : " (static)"))).map(([k, n]) => `${k} ×${n}`).join("\n");
}

export const example = "<a:wave:123> <:joy:234>";
const lifecycle = toolLifecycle("EmoteLedger", "Community", example, transform);

export default definePlugin({
    name: "EmoteLedger",
    description: "Count custom emoji usage and distinguish animated emoji from static ones.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Community"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
