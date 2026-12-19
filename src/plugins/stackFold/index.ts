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
    const out: string[] = [];
    for (let i = 0; i < rows.length; i++) {
        const start = i;
        while (rows[i + 1] === rows[i])
            i++;
        out.push(rows[i] + (i > start ? ` ×${1 + i - start}` : ""));
    }
    return out.join("\n");
}

export const example = "at render\nat render\nat click";
const lifecycle = toolLifecycle("StackFold", "Developer", example, transform);

export default definePlugin({
    name: "StackFold",
    description: "Collapse consecutive duplicate stack frames and show repetition counts.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Developer"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
