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
    return grouped(rows, r => r.match(/@[\p{L}\d_.-]+/u)?.[0] ?? "Unassigned");
}

export const example = "@Rin draw\nFix icons\n@Rin test";
const lifecycle = toolLifecycle("RelayOwners", "Planning", example, transform);

export default definePlugin({
    name: "RelayOwners",
    description: "Group tasks by the first @name on each line and flag unassigned work.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Planning"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
