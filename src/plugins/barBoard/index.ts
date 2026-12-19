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
    const data = rows.map(r => /^(.+)\s+(\d+)$/.exec(r)!);
    const max = Math.max(1, ...data.map(m => Number(m[2])));
    return data.map(m => `${m[1]} ${"█".repeat(Math.round(12 * Number(m[2]) / max))} ${m[2]}`).join("\n");
}

export const example = "Blue 5\nRed 10";
const lifecycle = toolLifecycle("BarBoard", "Data", example, transform);

export default definePlugin({
    name: "BarBoard",
    description: "Draw proportional text bars for lines ending in nonnegative values.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Data"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
