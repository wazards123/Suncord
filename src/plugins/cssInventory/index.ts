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
    const defs = new Set(Array.from(text.matchAll(/(--[\w-]+)\s*:/g), m => m[1]));
    return unique(Array.from(text.matchAll(/var\(\s*(--[\w-]+)/g), m => m[1])).filter(k => !defs.has(k)).join("\n");
}

export const example = "color:var(--sky)";
const lifecycle = toolLifecycle("CssInventory", "Developer", example, transform);

export default definePlugin({
    name: "CssInventory",
    description: "Report CSS variables that are referenced without definitions in a snippet.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Developer"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
