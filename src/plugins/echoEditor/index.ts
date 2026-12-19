/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    const rows = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    return rows.flatMap((r, i) => Array.from(r.matchAll(/(?<!\p{L})(\p{L}+)\s+\1(?!\p{L})/giu), m => `Line ${i + 1} · ${m[0]}`)).join("\n");
}

export const example = "The the cat\nBye";
const lifecycle = toolLifecycle("EchoEditor", "Writing", example, transform);

export default definePlugin({
    name: "EchoEditor",
    description: "Flag repeated adjacent words with their line numbers.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Writing"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
