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
    return rows.map(r => r.replace(/^([^:]{1,48}):\s*(.+)$/, "> $2\n— $1")).join("\n\n");
}

export const example = "Aya: Ready";
const lifecycle = toolLifecycle("QuoteMosaic", "Writing", example, transform);

export default definePlugin({
    name: "QuoteMosaic",
    description: "Turn name-colon transcript lines into attributed Discord quotations.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Writing"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
