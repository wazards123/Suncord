/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { bounded } from "@utils/sunnyText";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    const rows = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    bounded(String(rows.length), 3, 11);
    return `**${rows[0]}**\n${rows.slice(1).map((r, i) => `${i === 9 ? "🔟" : `${String(i + 1)}️⃣`} ${r}`).join("\n")}`;
}

export const example = "Which map?\nForest\nDesert";
const lifecycle = toolLifecycle("ReactionBallot", "Community", example, transform);

export default definePlugin({
    name: "ReactionBallot",
    description: "Build a numbered emoji ballot from a question and two to ten choices.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Community"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
