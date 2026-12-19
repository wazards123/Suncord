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
    return rows.map(r => r.replace(/\s*=>\s*(.+)/, (_, a: string) => ` → ||${a.replaceAll("|", "¦")}||`)).join("\n");
}

export const example = "2 + 2 => 4";
const lifecycle = toolLifecycle("QuizCurtain", "Writing", example, transform);

export default definePlugin({
    name: "QuizCurtain",
    description: "Hide answers after the first arrow on each line using spoiler tags.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Writing"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
