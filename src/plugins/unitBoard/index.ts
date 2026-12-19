/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    const numbers = (text.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number).filter(Number.isFinite);
    return numbers.map(n => `${n} B · ${(n / 1000000).toFixed(2)} MB · ${(n / 1048576).toFixed(2)} MiB`).join("\n");
}

export const example = "1048576";
const lifecycle = toolLifecycle("UnitBoard", "Data", example, transform);

export default definePlugin({
    name: "UnitBoard",
    description: "Compare byte counts in decimal MB and binary MiB side by side.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Data"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
