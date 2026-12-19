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
    return rows.map(r => r.startsWith("# ") ? r.slice(2).toUpperCase() : r.startsWith("+ ") ? `  ♪ ${r.slice(2)}` : `  #${r.toLowerCase().replace(/[^\p{L}\d]+/gu, "-").replace(/^-|-$/g, "")}`).join("\n");
}

export const example = "# Lounge\nGeneral Chat\n+ Music";
const lifecycle = toolLifecycle("ChannelBlueprint", "Community", example, transform);

export default definePlugin({
    name: "ChannelBlueprint",
    description: "Build a server layout preview from category headings and text or voice channel names.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Community"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
