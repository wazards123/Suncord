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
    return rows.flatMap(r => {
        const m = /^(#{1,6})\s+(.+)/.exec(r);
        return m ? [`${"  ".repeat(m[1].length - 1)}• ${m[2]}`] : [];
    }).join("\n");
}

export const example = "# Welcome\ntext\n## Games";
const lifecycle = toolLifecycle("OutlinePocket", "Writing", example, transform);

export default definePlugin({
    name: "OutlinePocket",
    description: "Extract nested Markdown headings into a compact table of contents.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Writing"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
