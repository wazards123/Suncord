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
    const list = JSON.parse(text);
    if (!Array.isArray(list) || !list.length)
        return "";
    const keys = unique(list.flatMap(r => Object.keys(r)));
    if (keys.length > 40)
        return "";
    return [keys, ...list.map(r => keys.map(k => Object.hasOwn(r, k) ? String(r[k]) : ""))].map(row => row.map((v: string) => v.replace(/[\t\r\n]/g, " ").replace(/^\s*[=+@-]/, "'$&")).join("\t")).join("\n");
}

export const example = "[{\"day\":1,\"name\":\"Sun\"}]";
const lifecycle = toolLifecycle("JsonTable", "Developer", example, transform);

export default definePlugin({
    name: "JsonTable",
    description: "Convert a flat JSON array to a tab-separated table for copying.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Developer"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
