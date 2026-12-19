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
    const n = bounded(rows[0], 2, 16);
    const teams = Array.from({ length: n }, () => [] as string[]);
    const players = rows.slice(1).map(r => {
        const m = /^(.+) (\d+)$/.exec(r);
        if (!m)
            throw Error();
        return { name: m[1], score: Number(m[2]) };
    });
    players.sort((a, b) => b.score - a.score).forEach(({ name }, i) => teams[Math.floor(i / n) % 2 ? n - 1 - i % n : i % n].push(name));
    return teams.map((t, i) => `Team ${i + 1} · ${t.join(", ")}`).join("\n");
}

export const example = "2\nA 90\nB 70\nC 60\nD 50";
const lifecycle = toolLifecycle("FairTeams", "Planning", example, transform);

export default definePlugin({
    name: "FairTeams",
    description: "Distribute players evenly by rating using a snake draft. Start with the team count and end each name with a rating.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Planning"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
