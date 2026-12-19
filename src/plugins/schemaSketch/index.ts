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
    const data = JSON.parse(text);
    if (!Array.isArray(data) || data.length > 200)
        return "";
    const keys = unique(data.flatMap(r => Object.keys(r)));
    return keys.map(k => `${k} · ${unique(data.map(r => !Object.hasOwn(r, k) ? "missing" : Array.isArray(r[k]) ? "array" : r[k] === null ? "null" : typeof r[k])).join(" | ")}`).join("\n");
}

export const example = "[{\"name\":\"Sam\"},{\"id\":3}]";
const lifecycle = toolLifecycle("SchemaSketch", "Developer", example, transform);

export default definePlugin({
    name: "SchemaSketch",
    description: "Summarize field types across a JSON array, including missing keys.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Developer"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
