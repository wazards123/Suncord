/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { wrap } from "@utils/sunnyText";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    const parts = wrap(text.trim(), 270).split("\n");
    return parts.map((p, i) => `[${i + 1}/${parts.length}] ${p}`).join("\n\n");
}

export const example = "Launch party tonight";
const lifecycle = toolLifecycle("ThreadWeaver", "Writing", example, transform);

export default definePlugin({
    name: "ThreadWeaver",
    description: "Split long announcements on word boundaries into numbered 270-character posts.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Writing"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
