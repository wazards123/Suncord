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
    const index = new Map<string, number>();
    rows.forEach((s, i) => {
        for (const r of s.match(/<#\d+>/g) ?? [])
            if (!index.has(r))
                index.set(r, i + 1);
    });
    return [...index].map(([k, v]) => `${k} · Line ${v}`).join("\n");
}

export const example = "See <#123>\nAlso <#123>";
const lifecycle = toolLifecycle("ChannelIndex", "Community", example, transform);

export default definePlugin({
    name: "ChannelIndex",
    description: "Collect channel references in order of appearance with their first line numbers.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Community"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
