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
    return grouped(rows, r => r.match(/^(\w+)(?:\([^)]*\))?!?:/)?.[1] ?? "Other").replace(/^- \w+(?:\([^)]*\))?!?: */gm, "- ");
}

export const example = "fix: audio\nfeat: EQ";
const lifecycle = toolLifecycle("ChangelogPress", "Writing", example, transform);

export default definePlugin({
    name: "ChangelogPress",
    description: "Group conventional commit messages by change type and remove commit prefixes.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Writing"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
