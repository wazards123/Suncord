/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { parseClock, stamp } from "@utils/sunnyText";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    const rows = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    let clock = parseClock(rows[0]);
    return rows.slice(1).map(r => {
        const m = /^(\d{1,3})\s+(.+)/.exec(r);
        if (!m)
            throw Error();
        const start = stamp(clock);
        clock += Number(m[1]);
        return `${start} – ${stamp(clock)} · ${m[2]}`;
    }).join("\n");
}

export const example = "17:45\n20 Intro\n30 Games";
const lifecycle = toolLifecycle("AgendaClock", "Planning", example, transform);

export default definePlugin({
    name: "AgendaClock",
    description: "Build a timed agenda from a 24-hour start and lines beginning with minutes.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Planning"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
