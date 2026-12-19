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
    return rows.filter(r => /\b(?:todo|action items?|follow[- ]?up|next steps?|da fare)\b|\[ \]/i.test(r)).join("\n");
}

export const example = "hello\nTODO ship\nnice";
const lifecycle = toolLifecycle("ActionRadar", "Planning", example, transform);

export default definePlugin({
    name: "ActionRadar",
    description: "Pull action items, follow-ups and TODOs out of meeting notes.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Planning"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
