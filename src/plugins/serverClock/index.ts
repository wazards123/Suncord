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
    return unique(Array.from(text.matchAll(/<t:(\d{1,11})(?::\w)?>/g), m => new Date(Number(m[1]) * 1000).toISOString())).sort().join("\n");
}

export const example = "<t:1700000000:R>";
const lifecycle = toolLifecycle("ServerClock", "Data", example, transform);

export default definePlugin({
    name: "ServerClock",
    description: "Turn Discord timestamp mentions into a chronological UTC timeline.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Data"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
