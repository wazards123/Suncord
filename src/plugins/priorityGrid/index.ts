/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { grouped } from "@utils/sunnyText";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    const rows = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    return grouped(rows, r => {
        const mark = r.match(/^[!*]+/)?.[0] ?? "";
        return mark.includes("!") ? mark.includes("*") ? "Do now" : "Delegate" : mark ? "Schedule" : "Later";
    });
}

export const example = "!* Update\n* Plan\n! Reply\nRead";
const lifecycle = toolLifecycle("PriorityGrid", "Planning", example, transform);

export default definePlugin({
    name: "PriorityGrid",
    description: "Split tasks marked ! for urgent and * for important into four priority groups.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Planning"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
