/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { colors, hex, unique } from "@utils/sunnyText";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    return unique(colors(text).map(hex)).map((c, i) => `--sun-${i + 1}: ${c};`).join("\n");
}

export const example = "#fedcba #ffbe22";
const lifecycle = toolLifecycle("ThemeTokens", "Creators", example, transform);

export default definePlugin({
    name: "ThemeTokens",
    description: "Extract a deduplicated hex palette as reusable CSS custom properties.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Creators"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
