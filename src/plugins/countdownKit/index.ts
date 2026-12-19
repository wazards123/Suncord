/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    const m = /<t:(\d{9,11})(?::\w)?>/.exec(text);
    if (!m)
        return "";
    return [1440, 60, 10, 0].map(n => `${n} min before · <t:${Number(m[1]) - 60 * n}:F>`).join("\n");
}

export const example = "<t:1800000000:F>";
const lifecycle = toolLifecycle("CountdownKit", "Community", example, transform);

export default definePlugin({
    name: "CountdownKit",
    description: "Create Discord countdowns at 24 hours, one hour and ten minutes before a timestamp.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Community"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
