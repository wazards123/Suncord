/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { unique } from "@utils/sunnyText";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    const rows = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    const vars = (s: string) => unique(Array.from(s.matchAll(/\{(\w+)\}/g), m => m[1]));
    const base = vars(rows[0]);
    return rows.slice(1).map((s, i) => {
        const keys = vars(s);
        return `${i + 2} · ${[...base.filter(k => !keys.includes(k)).map(k => `Missing ${k}`), ...keys.filter(k => !base.includes(k)).map(k => `Extra ${k}`)].join(", ")}`;
    }).join("\n");
}

export const example = "Hi {name}\nCiao";
const lifecycle = toolLifecycle("LocaleAudit", "Developer", example, transform);

export default definePlugin({
    name: "LocaleAudit",
    description: "Compare translation placeholders across lines using the first line as the template.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Developer"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
