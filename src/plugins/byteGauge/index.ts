/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    return [`${new TextEncoder().encode(text).length} bytes`, `${Array.from(text).length} code points`, `${text.length} UTF-16 units`, `${Array.from(new Intl.Segmenter().segment(text)).length} graphemes`].join("\n");
}

export const example = "🌅";
const lifecycle = toolLifecycle("ByteGauge", "Developer", example, transform);

export default definePlugin({
    name: "ByteGauge",
    description: "Compare UTF-8 bytes, code points, UTF-16 units and visual grapheme counts.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Developer"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
