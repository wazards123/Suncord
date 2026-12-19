/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { bounded } from "@utils/sunnyText";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    const rows = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    const fps = bounded(rows[0], 1, 240);
    return rows.slice(1).map(r => {
        const n = bounded(r, 0, 99999999);
        return [n / (fps * 3600), n / (fps * 60) % 60, n / fps % 60, n % fps].map(x => String(Math.floor(x)).padStart(2, "0")).join(":");
    }).join("\n");
}

export const example = "30\n45\n90";
const lifecycle = toolLifecycle("FrameCompass", "Creators", example, transform);

export default definePlugin({
    name: "FrameCompass",
    description: "Convert frame numbers into timecodes using an integer FPS on the first line.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Creators"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
