/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    const words = text.trim().split(/\s+/).filter(Boolean);
    return `Read · ${Math.ceil(words.length * 60 / 220)} seconds\n${text.split(/[.!?]+\s+/).map(s => ({ s, n: s.trim().split(/\s+/).length })).sort((a, b) => b.n - a.n).slice(0, 3).map(({ s, n }) => `${n} words · ${s}`).join("\n")}`;
}

export const example = "Hello there. Hi.";
const lifecycle = toolLifecycle("ReadingSteps", "Writing", example, transform);

export default definePlugin({
    name: "ReadingSteps",
    description: "Estimate reading time and show the three longest sentences for editing.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Writing"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
