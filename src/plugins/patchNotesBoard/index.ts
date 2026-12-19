/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { grouped } from "@utils/sunnyText";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    const rows = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    return grouped(rows, r => r.startsWith("+") ? "Added" : r.startsWith("-") ? "Removed" : r.startsWith("!") ? "Fixed" : "Changed").replace(/^- [!+-] */gm, "- ");
}

export const example = "+ Music\n- Old UI\n! Crash";
const lifecycle = toolLifecycle("PatchNotesBoard", "Community", example, transform);

export default definePlugin({
    name: "PatchNotesBoard",
    description: "Turn plus, minus and fix markers into an announcement grouped by release impact.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Community"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
