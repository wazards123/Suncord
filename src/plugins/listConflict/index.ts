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
    const map = new Map<string, number[]>();
    rows.forEach((s, i) => {
        const k = s.toLowerCase();
        if (!map.has(k))
            map.set(k, []);
        map.get(k)!.push(i + 1);
    });
    return [...map].filter(([, v]) => v.length > 1).map(([k, v]) => `${k} · ${v.join(", ")}`).join("\n");
}

export const example = "Sun\nSky\nsun";
const lifecycle = toolLifecycle("ListConflict", "Data", example, transform);

export default definePlugin({
    name: "ListConflict",
    description: "Report duplicate entries with every matching line number, ignoring case.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Data"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
