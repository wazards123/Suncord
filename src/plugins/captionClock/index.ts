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
    const rows = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    const duration = bounded(rows[0], 1, 60);
    const fmt = (n: number) => `${new Date(n * duration * 1000).toISOString().slice(11, 19)},000`;
    return rows.slice(1).map((r, i) => `${i + 1}\n${fmt(i)} --> ${fmt(i + 1)}\n${r}`).join("\n\n");
}

export const example = "3\nHello\nWelcome";
const lifecycle = toolLifecycle("CaptionClock", "Creators", example, transform);

export default definePlugin({
    name: "CaptionClock",
    description: "Create SRT subtitles from one caption per line and seconds per caption on line one.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Creators"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
