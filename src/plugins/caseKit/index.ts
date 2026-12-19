/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    const parts = text.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().match(/[\p{L}\d]+/gu) ?? [];
    const pascal = parts.map(s => s[0].toUpperCase() + s.slice(1)).join("");
    if (!pascal)
        return "";
    return [pascal[0].toLowerCase() + pascal.slice(1), pascal, parts.join("_"), parts.join("-")].join("\n");
}

export const example = "Solar Panel";
const lifecycle = toolLifecycle("CaseKit", "Developer", example, transform);

export default definePlugin({
    name: "CaseKit",
    description: "Turn a label into camel, Pascal, snake and kebab identifiers.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Developer"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
