/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    return text.split(/\r?\n/).flatMap((r, i) => {
        const a = r.match(/^\s*/)?.[0] ?? "";
        const issue = a.includes(" ") && a.includes("\t") ? "mixed indentation" : /[ \t]+$/.test(r) ? "trailing spaces" : "";
        return issue ? [`Line ${i + 1} · ${issue}`] : [];
    }).join("\n");
}

export const example = "   test  \ndone";
const lifecycle = toolLifecycle("IndentDoctor", "Developer", example, transform);

export default definePlugin({
    name: "IndentDoctor",
    description: "Locate lines with mixed tabs and spaces or trailing whitespace.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Developer"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
