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
    return grouped(rows, r => r.match(/\b(?:info|error|warn(?:ing)?|debug|fatal|trace)\b/i)?.[0].toUpperCase() ?? "Other");
}

export const example = "[INFO] hello\n[WARN] low";
const lifecycle = toolLifecycle("LogPulse", "Developer", example, transform);

export default definePlugin({
    name: "LogPulse",
    description: "Group log messages by severity and count matching entries.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Developer"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
