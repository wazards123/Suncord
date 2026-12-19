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
    return rows.map(r => {
        if (/[:[\]]/.test(r))
            return `Complex selector · ${r}`;
        return `${[(r.match(/#/g) ?? []).length, (r.match(/\./g) ?? []).length, (r.match(/(?:^|[\s>+~])[a-z][\w-]*/gi) ?? []).length].join(", ")} · ${r}`;
    }).join("\n");
}

export const example = "#app .card button";
const lifecycle = toolLifecycle("SelectorWeight", "Developer", example, transform);

export default definePlugin({
    name: "SelectorWeight",
    description: "Compare ID, class and tag counts in simple CSS selectors. One per line.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Developer"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
