/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    return text.replace(/[\u201c\u201d]/g, '"').replace(/[\u2018\u2019]/g, "'").replace(/[ \t\u00a0]+/g, " ").replace(/ *\r?\n */g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}

export const example = "“hello”   there";
const lifecycle = toolLifecycle("PastePolish", "Writing", example, transform);

export default definePlugin({
    name: "PastePolish",
    description: "Normalize pasted spacing, excess blank lines and smart quotes for plain text.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Writing"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
