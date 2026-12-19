/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { bounded } from "@utils/sunnyText";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    const rows = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    if (rows.length < 2)
        return "";
    return Array.from({ length: bounded(rows[0], 1, 90) }, (_, i) => `Day ${i + 1} · ${rows[1 + i % (rows.length - 1)]}`).join("\n");
}

export const example = "4\nAnna\nLeo";
const lifecycle = toolLifecycle("QueueCarousel", "Planning", example, transform);

export default definePlugin({
    name: "QueueCarousel",
    description: "Rotate a duty roster across a chosen number of days. Enter day count first.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Planning"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
