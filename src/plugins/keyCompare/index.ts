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
    const [a, b] = text.split(/\r?\n\s*\r?\n/).map(s => JSON.parse(s));
    return unique([...Object.keys(a), ...Object.keys(b)]).flatMap(k => !Object.hasOwn(a, k) ? [`Added · ${k}`] : !Object.hasOwn(b, k) ? [`Removed · ${k}`] : JSON.stringify(a[k]) !== JSON.stringify(b[k]) ? [`Changed · ${k}`] : []).join("\n");
}

export const example = "{\"a\":1}\n\n{\"a\":2,\"b\":1}";
const lifecycle = toolLifecycle("KeyCompare", "Developer", example, transform);

export default definePlugin({
    name: "KeyCompare",
    description: "Compare shallow configuration keys in two JSON objects separated by a blank line.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Developer"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
