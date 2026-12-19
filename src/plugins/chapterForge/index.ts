/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    const rows = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    const chapters = rows.filter(r => /^\d\d:[0-5]\d /.test(r)).sort();
    if (!chapters.length)
        return "";
    if (!chapters[0].startsWith("00:00"))
        chapters.unshift("00:00 Intro");
    return chapters.join("\n");
}

export const example = "01:20 End\n00:10 Setup";
const lifecycle = toolLifecycle("ChapterForge", "Creators", example, transform);

export default definePlugin({
    name: "ChapterForge",
    description: "Sort timestamped notes and build YouTube chapters beginning at zero.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Creators"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
