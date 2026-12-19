/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { grouped } from "@utils/sunnyText";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    const rows = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    return grouped(rows, r => r.startsWith("+") ? "Wins" : r.startsWith("-") ? "Problems" : r.startsWith("?") ? "Experiments" : "Notes");
}

export const example = "+ Shipped\n- Late\n? Pair up";
const lifecycle = toolLifecycle("RetroBoard", "Planning", example, transform);

export default definePlugin({
    name: "RetroBoard",
    description: "Organize a retrospective into wins, problems and experiments using +, - and ? prefixes.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Planning"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
