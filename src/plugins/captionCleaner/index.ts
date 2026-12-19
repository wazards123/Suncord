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
    return rows.filter(r => !r.includes("-->") && !/^(WEBVTT|\d+)$/.test(r)).map(r => r.replace(/<[^>]{1,80}>/g, "")).filter((r, i, a) => !i || r !== a[i - 1]).join(" ");
}

export const example = "WEBVTT\n\n00:00:01.000 --> 00:00:03.000\nHello";
const lifecycle = toolLifecycle("CaptionCleaner", "Creators", example, transform);

export default definePlugin({
    name: "CaptionCleaner",
    description: "Turn WebVTT or SRT subtitles into a transcript without duplicate adjacent cues.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Creators"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
