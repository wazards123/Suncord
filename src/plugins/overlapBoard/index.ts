/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { counts, unique } from "@utils/sunnyText";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    const rows = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    const all = rows.flatMap(r => unique(r.split(": ").slice(1).join(": ").split(",").map(s => s.trim()).filter(Boolean)));
    return counts(all).map(([k, n]) => `${k} · ${n}/${rows.length}`).join("\n");
}

export const example = "Ada: Mon,Tue\nBen: Tue,Fri";
const lifecycle = toolLifecycle("OverlapBoard", "Planning", example, transform);

export default definePlugin({
    name: "OverlapBoard",
    description: "Find the most popular slots from lines like name followed by a colon and comma-separated choices.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Planning"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
