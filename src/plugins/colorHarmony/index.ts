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
    const [a] = colors(text);
    if (!a)
        return "";
    const [r, g, b] = a;
    return `Complement ${hex(a.map(v => 255 - v))}\nTriad ${hex([b, r, g])} ${hex([g, b, r])}`;
}

export const example = "#ff0000";
const lifecycle = toolLifecycle("ColorHarmony", "Creators", example, transform);

export default definePlugin({
    name: "ColorHarmony",
    description: "Generate complementary and split channel colors from a brand hex.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Creators"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
