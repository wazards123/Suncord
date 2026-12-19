/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    return Array.from(text.matchAll(/https:\/\/(?:canary\.|ptb\.)?discord\.com\/channels\/(\d+|@me)\/(\d+)\/(\d+)/g), m => `Server ${m[1]} · Channel ${m[2]} · Message ${m[3]}`).join("\n");
}

export const example = "https://discord.com/channels/123/456/789";
const lifecycle = toolLifecycle("ThreadLocator", "Community", example, transform);

export default definePlugin({
    name: "ThreadLocator",
    description: "Break down Discord message links into server, channel and message IDs offline.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Community"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
