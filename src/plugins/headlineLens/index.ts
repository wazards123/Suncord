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
    return rows.map(r => `${Array.from(r).length} chars · ${Array.from(r).slice(0, 42).join("")}${Array.from(r).length > 42 ? "…" : ""}`).join("\n");
}

export const example = "Sunnycord launch";
const lifecycle = toolLifecycle("HeadlineLens", "Writing", example, transform);

export default definePlugin({
    name: "HeadlineLens",
    description: "Compare headings against mobile title lengths and preview truncation at 42 characters.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Writing"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
