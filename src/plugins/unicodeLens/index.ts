/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    return Array.from(new Intl.Segmenter().segment(text), ({ segment }) => `${segment} · ${Array.from(segment, c => `U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}`).join(" ")}`).join("\n");
}

export const example = "☀️";
const lifecycle = toolLifecycle("UnicodeLens", "Developer", example, transform);

export default definePlugin({
    name: "UnicodeLens",
    description: "Show the Unicode code points in each visible grapheme, including emoji sequences.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Developer"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
