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
    if (!/^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(rows[1]))
        return "";
    const ms = Date.parse(`${rows[1].replace(" ", "T")}:00Z`);
    if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0, 16) !== rows[1].replace(" ", "T"))
        return "";
    return `**${rows[0]}**\n<t:${ms / 1000}:F> · <t:${ms / 1000}:R>\n${rows.slice(2).join("\n")}`;
}

export const example = "Movie night\n2027-01-02 18:00\nBring snacks";
const lifecycle = toolLifecycle("EventSlate", "Community", example, transform);

export default definePlugin({
    name: "EventSlate",
    description: "Build a formatted Discord event card from title, UTC date and time, and details.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Community"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
