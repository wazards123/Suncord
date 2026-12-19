/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { colors, hex } from "@utils/sunnyText";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    const [a, b] = colors(text);
    if (!b)
        return "";
    return `linear-gradient(90deg, ${Array.from({ length: 9 }, (_, i) => hex(a.map((v, k) => v + (b[k] - v) * i / 8))).join(", ")})`;
}

export const example = "#000000 #ffffff";
const lifecycle = toolLifecycle("PaletteRamp", "Creators", example, transform);

export default definePlugin({
    name: "PaletteRamp",
    description: "Blend two six-digit hex colors into a nine-stop CSS gradient.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Creators"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
