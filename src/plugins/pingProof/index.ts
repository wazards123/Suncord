/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    return text.replace(/@(everyone|here)\b/gi, "＠$1").replace(/<@!?(\d+)>/g, "[user $1]").replace(/<@&(\d+)>/g, "[role $1]").replace(/<#(\d+)>/g, "[channel $1]");
}

export const example = "@everyone <@123>";
const lifecycle = toolLifecycle("PingProof", "Community", example, transform);

export default definePlugin({
    name: "PingProof",
    description: "Turn Discord mentions and broadcast pings into readable non-pinging labels.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Community"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
