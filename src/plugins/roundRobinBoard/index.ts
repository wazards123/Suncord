/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { bounded, unique } from "@utils/sunnyText";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    const rows = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    const players = unique(rows);
    bounded(String(players.length), 2, 24);
    if (players.length % 2)
        players.push("BYE");
    return Array.from({ length: players.length - 1 }, (_, i) => {
        const games = players.slice(0, players.length / 2).map((p, j) => `${p} vs ${players[players.length - 1 - j]}`);
        players.splice(1, 0, players.pop()!);
        return `Round ${i + 1} · ${games.join(" / ")}`;
    }).join("\n");
}

export const example = "A\nB\nC";
const lifecycle = toolLifecycle("RoundRobinBoard", "Planning", example, transform);

export default definePlugin({
    name: "RoundRobinBoard",
    description: "Schedule every pairing once with a rest slot for odd numbers. Up to 24 players.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Planning"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
