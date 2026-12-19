/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { fence } from "@utils/sunnyText";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    const rows = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    const table = rows.map(r => r.split(/[|\t]/).map(s => s.trim()));
    const widths = table[0].map((_, i) => Math.max(...table.map(r => r[i]?.length ?? 0)));
    if (table.some(r => r.length !== widths.length) || widths.length > 30 || widths.reduce((a, b) => a + b) * rows.length > 50000)
        return "";
    return fence(table.map(r => r.map((v, i) => v.padEnd(widths[i] ?? 0)).join("  ")).join("\n"));
}

export const example = "Name|Age\nJo|21";
const lifecycle = toolLifecycle("TablePrinter", "Data", example, transform);

export default definePlugin({
    name: "TablePrinter",
    description: "Align tab-separated or pipe-separated columns in a monospace code block.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Data"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
