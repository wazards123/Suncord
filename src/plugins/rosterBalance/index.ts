/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { unique } from "@utils/sunnyText";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    const rows = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    return rows.map(r => {
        const m = /^(\S+) (\d+)(?: (.*))?$/.exec(r)!;
        const n = Number(m[2]) - unique((m[3] ?? "").split(",").map(s => s.trim()).filter(Boolean)).length;
        return `${m[1]} · ${Math.abs(n)}${n < 0 ? " waitlisted" : n ? " open" : " open (full)"}`;
    }).join("\n");
}

export const example = "Healer 2 Ada\nTank 1 Tom,Max";
const lifecycle = toolLifecycle("RosterBalance", "Community", example, transform);

export default definePlugin({
    name: "RosterBalance",
    description: "Count signups against role capacities. Enter role, capacity and comma-separated names per line.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Community"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
