/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { grouped, unique } from "@utils/sunnyText";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    return grouped(unique(text.match(/https?:\/\/[^\s<>]+/g) ?? []), u => new URL(u).hostname);
}

export const example = "https://example.org/faq";
const lifecycle = toolLifecycle("LinkDigest", "Community", example, transform);

export default definePlugin({
    name: "LinkDigest",
    description: "Group HTTP links by hostname without opening any of them.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Community"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
