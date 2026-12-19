/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { colors } from "@utils/sunnyText";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    const rows = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    const lum = (a: number[]) => a.reduce((s, v, i) => s + [0.2126, 0.7152, 0.0722][i] * (v <= 10 ? v / 3294.6 : ((v / 255 + 0.055) / 1.055) ** 2.4), 0) + 0.05;
    return rows.map(r => {
        const [a, b] = colors(r).map(lum);
        if (!b)
            throw Error();
        const ratio = Math.max(a, b) / Math.min(a, b);
        return `${ratio.toFixed(2)}:1 · ${ratio >= 4.5 ? "Normal text" : ratio >= 3 ? "Large text only" : "Low contrast"}`;
    }).join("\n");
}

export const example = "#000000 #ffffff";
const lifecycle = toolLifecycle("ContrastCoach", "Creators", example, transform);

export default definePlugin({
    name: "ContrastCoach",
    description: "Measure contrast between pairs of hex colors and check normal and large text thresholds.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Creators"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
