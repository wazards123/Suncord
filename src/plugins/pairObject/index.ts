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
    const entries = rows.filter(r => r.includes("=")).map(r => [r.slice(0, r.indexOf("=")).trim(), r.slice(r.indexOf("=") + 1).trim()]);
    return entries.length ? JSON.stringify(Object.fromEntries(entries), null, 2) : "";
}

export const example = "color=amber\nsize=2";
const lifecycle = toolLifecycle("PairObject", "Developer", example, transform);

export default definePlugin({
    name: "PairObject",
    description: "Convert key=value lines into a formatted JSON object with string values.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Developer"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
