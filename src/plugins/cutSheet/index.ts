/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { parseClock } from "@utils/sunnyText";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    const rows = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    const cues = rows.map(r => parseClock(r.slice(0, 5)));
    if (cues.some((n, i) => i > 0 && n <= cues[i - 1]))
        throw Error();
    return rows.map((r, i) => r + (i + 1 < cues.length ? ` · ${cues[i + 1] - cues[i]}s` : "")).join("\n");
}

export const example = "00:00 Intro\n00:12 Reveal\n00:45 End";
const lifecycle = toolLifecycle("CutSheet", "Creators", example, transform);

export default definePlugin({
    name: "CutSheet",
    description: "Turn ordered minute-second markers into clip lengths and a cut list.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Creators"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
