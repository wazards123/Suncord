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
    return unique(rows).sort(new Intl.Collator(undefined, { numeric: true }).compare).join("\n");
}

export const example = "clip10\nclip2\nclip2";
const lifecycle = toolLifecycle("NaturalShelf", "Data", example, transform);

export default definePlugin({
    name: "NaturalShelf",
    description: "Sort filenames by embedded numbers and remove exact duplicates.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Data"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
