/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    let i = 0;
    return text.replace(/\|\|[\s\S]*?(?:\|\||$)/g, () => `[spoiler ${++i}]`);
}

export const example = "Hi ||secret||";
const lifecycle = toolLifecycle("SpoilerSafeCopy", "Community", example, transform);

export default definePlugin({
    name: "SpoilerSafeCopy",
    description: "Replace spoiler sections with numbered placeholders before copying a message.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Community"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
