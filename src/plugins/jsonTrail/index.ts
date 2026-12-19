/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    const out: string[] = [];
    function visit(v: unknown, p: string, depth: number) { if (depth > 32)
        throw Error(); if (v && typeof v === "object")
        Object.entries(v).forEach(([k, x]) => visit(x, p ? `${p}.${k}` : k, depth + 1));
    else
        out.push(`${p} = ${JSON.stringify(v)}`); }
    visit(JSON.parse(text), "", 0);
    return out.join("\n");
}

export const example = "{\"ui\":{\"theme\":\"Dawn\"}}";
const lifecycle = toolLifecycle("JsonTrail", "Developer", example, transform);

export default definePlugin({
    name: "JsonTrail",
    description: "Flatten a JSON document into a searchable list of paths and values.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Developer"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
