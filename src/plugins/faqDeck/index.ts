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
    const pairs = rows.map(r => /^(.+?\?)\s+(.+)$/.exec(r)).filter(r => r !== null);
    return `${pairs.map((m, i) => `Q${i + 1} · ${m[1]}`).join("\n")}\n\n${pairs.map((m, i) => `**A${i + 1}** ${m[2]}`).join("\n")}`;
}

export const example = "When? Tomorrow\nWhere? Lobby";
const lifecycle = toolLifecycle("FaqDeck", "Community", example, transform);

export default definePlugin({
    name: "FaqDeck",
    description: "Build a numbered FAQ with a question index from question and answer lines.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Community"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
