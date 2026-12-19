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
    return counts(text.match(/\b[A-Z][A-Z0-9]{1,9}\b/g) ?? []).map(([s, n]) => `- [ ] ${s} (${n}) — `).join("\n");
}

export const example = "CPU and GPU and CPU";
const lifecycle = toolLifecycle("AcronymIndex", "Writing", example, transform);

export default definePlugin({
    name: "AcronymIndex",
    description: "Find uppercase acronyms and generate a definition checklist sorted by frequency.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Writing"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
