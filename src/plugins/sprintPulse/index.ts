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
    const tasks = rows.filter(r => /^[-*]? *\[[ x]\]/i.test(r));
    if (!tasks.length)
        return "";
    const left = tasks.filter(r => r.includes("[ ]"));
    const n = 1 - left.length / tasks.length;
    return [`${"█".repeat(Math.round(n * 10)) + "░".repeat(10 - Math.round(n * 10))} ${Math.round(100 * n)}%`, ...left].join("\n");
}

export const example = "- [x] Design\n- [ ] Test";
const lifecycle = toolLifecycle("SprintPulse", "Planning", example, transform);

export default definePlugin({
    name: "SprintPulse",
    description: "Turn Markdown checkboxes into a progress bar and a list of unfinished work.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Planning"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
