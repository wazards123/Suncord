/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { twoLists } from "@utils/sunnyText";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    const [a, b] = twoLists(text);
    return Array.from({ length: Math.max(a.length, b.length) }, (_, i) => `${a[i] ?? "?"} → ${b[i] ?? "?"}`).join("\n");
}

export const example = "a\nb\n\n1\n2";
const lifecycle = toolLifecycle("ListZipper", "Data", example, transform);

export default definePlugin({
    name: "ListZipper",
    description: "Pair corresponding lines of two lists separated by a blank line and flag missing partners.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Data"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
