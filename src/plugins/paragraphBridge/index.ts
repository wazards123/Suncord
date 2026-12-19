/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    return text.replace(/\r/g, "").replace(/(\p{L})-\n(?=\p{Ll})/gu, "$1").replace(/([^\n])\n(?=[^\n])/g, "$1 ");
}

export const example = "sun-\nshine\ntoday\n\nHi";
const lifecycle = toolLifecycle("ParagraphBridge", "Writing", example, transform);

export default definePlugin({
    name: "ParagraphBridge",
    description: "Repair hard-wrapped PDF lines and reconnect hyphenated words while retaining paragraph breaks.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Writing"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
