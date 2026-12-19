/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { unique } from "@utils/sunnyText";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    const rows = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    const versions = unique(rows.map(s => s.replace(/^v/, "")).filter(s => /^\d{1,8}\.\d{1,8}\.\d{1,8}$/.test(s))).sort(new Intl.Collator("en", { numeric: true }).compare).reverse();
    if (!versions.length)
        return "";
    return `Next patch · ${versions[0].replace(/\d+$/, s => String(Number(s) + 1))}\n${versions.join("\n")}`;
}

export const example = "v1.0.9\nv1.0.10";
const lifecycle = toolLifecycle("VersionLadder", "Developer", example, transform);

export default definePlugin({
    name: "VersionLadder",
    description: "Sort three-part release numbers newest first and show the next patch version.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Developer"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
