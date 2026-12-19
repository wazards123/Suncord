/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    return text.split(/^>>> /m)[0].split(/\r?\n/).filter(r => !/^> /.test(r)).join("\n").trim();
}

export const example = "> old\nnew";
const lifecycle = toolLifecycle("QuotePeel", "Community", example, transform);

export default definePlugin({
    name: "QuotePeel",
    description: "Remove quoted Discord lines and retain the original reply text.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Community"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
