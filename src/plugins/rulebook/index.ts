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
    const ids = rows.map((_, i) => `R${String(i + 1).padStart(2, "0")}`);
    return `${ids.join(" · ")}\n\n${rows.map((r, i) => `**${ids[i]}** — ${r}`).join("\n")}`;
}

export const example = "Be kind\nNo spam";
const lifecycle = toolLifecycle("Rulebook", "Community", example, transform);

export default definePlugin({
    name: "Rulebook",
    description: "Turn a list of rules into stable numbered Discord references with a short index.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Community"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
