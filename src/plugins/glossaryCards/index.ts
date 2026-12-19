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
    return rows.filter(r => r.includes(":")).sort((a, b) => a.localeCompare(b)).map(r => r.replace(/^([^:]+): */, "**$1**\n> ")).join("\n\n");
}

export const example = "Sun: star\nMoon: satellite";
const lifecycle = toolLifecycle("GlossaryCards", "Writing", example, transform);

export default definePlugin({
    name: "GlossaryCards",
    description: "Sort term and definition pairs and format as Markdown study cards.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Writing"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
