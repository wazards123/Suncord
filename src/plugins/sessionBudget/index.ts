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
    const budget = bounded(rows[0], 1, 10080);
    const used = rows.slice(1).reduce((s, r) => s + bounded(r.split(" ")[0], 0, 10080), 0);
    return `${used} min planned · ${Math.abs(budget - used)} min ${used > budget ? "over" : "left"}`;
}

export const example = "60\n15 intro\n30 play";
const lifecycle = toolLifecycle("SessionBudget", "Planning", example, transform);

export default definePlugin({
    name: "SessionBudget",
    description: "Total activity lengths in minutes and compare them with a time budget on the first line.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Planning"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
