/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    const rows = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    return rows.map((r, i) => `- [ ] ${String(i + 1).padStart(2, "0")} · ${r.replace(" / ", " · Camera: ")}`).join("\n");
}

export const example = "Intro / wide\nLogo / zoom";
const lifecycle = toolLifecycle("ShotPlanner", "Creators", example, transform);

export default definePlugin({
    name: "ShotPlanner",
    description: "Build a numbered shot checklist from scene names and optional camera directions after a slash.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Creators"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
