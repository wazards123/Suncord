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
    const dated = (s: string) => /^\d{4}-\d\d-\d\d\b/.test(s);
    return [...rows.filter(dated).sort(), ...rows.filter(r => !dated(r)).map(r => `Unscheduled · ${r}`)].join("\n");
}

export const example = "2027-04-10 Launch\nResearch\n2027-03-01 Test";
const lifecycle = toolLifecycle("DeadlineDeck", "Planning", example, transform);

export default definePlugin({
    name: "DeadlineDeck",
    description: "Sort dated tasks by ISO date and group undated entries separately.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Planning"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
