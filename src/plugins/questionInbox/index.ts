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
    return unique((text.match(/[^.?!\n]+\?/g) ?? []).map(q => q.trim())).map(q => `- [ ] ${q}`).join("\n");
}

export const example = "Ready? Go. Ready?";
const lifecycle = toolLifecycle("QuestionInbox", "Writing", example, transform);

export default definePlugin({
    name: "QuestionInbox",
    description: "Collect unanswered questions from long notes into a deduplicated checklist.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Writing"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
