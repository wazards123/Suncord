/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { twoLists } from "@utils/sunnyText";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    const [a, b] = twoLists(text);
    return [...b.filter(r => !a.includes(r)).map(r => `+ ${r}`), ...a.filter(r => !b.includes(r)).map(r => `- ${r}`)].join("\n");
}

export const example = "Ada\nMax\n\nMax\nEli";
const lifecycle = toolLifecycle("RosterDiff", "Planning", example, transform);

export default definePlugin({
    name: "RosterDiff",
    description: "Compare two rosters separated by a blank line and show joins and departures.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Planning"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
