/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    return Array.from(text.matchAll(/\x60{3}([^\n]*)\n([\s\S]*?)\x60{3}/g), (m, i) => `Block ${i + 1} · ${m[1]}\n${m[2].trim()}`).join("\n\n");
}

export const example = "before ```ts\nlet a=1\n```";
const lifecycle = toolLifecycle("CodeShelf", "Developer", example, transform);

export default definePlugin({
    name: "CodeShelf",
    description: "Extract fenced code samples from a message and number each block.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Developer"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
