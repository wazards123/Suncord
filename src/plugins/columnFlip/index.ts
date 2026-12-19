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
    const a = rows.map(r => r.split(/\t|\|/).map(x => x.trim()));
    const width = Math.max(...a.map(r => r.length));
    if (width > 60)
        return "";
    return Array.from({ length: width }, (_, i) => a.map(r => r[i] ?? "").join(" | ")).join("\n");
}

export const example = "A|B\n1|2";
const lifecycle = toolLifecycle("ColumnFlip", "Data", example, transform);

export default definePlugin({
    name: "ColumnFlip",
    description: "Transpose a tab or pipe separated table while keeping empty cells.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Data"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
