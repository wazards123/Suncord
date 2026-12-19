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
    const rows = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    return counts(rows.map(s => s.toLowerCase())).map(([k, n]) => `${k} · ${n} (${Math.round(n * 100 / rows.length)}%)`).join("\n");
}

export const example = "Blue\ngreen\nBlue";
const lifecycle = toolLifecycle("PollTally", "Planning", example, transform);

export default definePlugin({
    name: "PollTally",
    description: "Count one vote per line ignoring case and show percentages including ties.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Planning"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
