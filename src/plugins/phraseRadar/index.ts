/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { counts } from "@utils/sunnyText";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    const words = text.trim().split(/\s+/).filter(Boolean);
    return counts(words.slice(1).map((w, i) => (`${words[i]} ${w}`).toLowerCase())).filter(([, n]) => n > 1).map(([v, n]) => `${v} ×${n}`).join("\n");
}

export const example = "we play we play";
const lifecycle = toolLifecycle("PhraseRadar", "Writing", example, transform);

export default definePlugin({
    name: "PhraseRadar",
    description: "Rank repeated pairs of words to spot overused phrases.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Writing"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
