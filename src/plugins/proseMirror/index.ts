/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { counts, twoLists, unique } from "@utils/sunnyText";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    const [a, b] = twoLists(text);
    const tally = (list: string[]) => new Map(counts(list.join(" ").toLowerCase().split(/\s+/)));
    const old = tally(a), next = tally(b);
    return unique([...old.keys(), ...next.keys()]).flatMap(k => {
        const n = (next.get(k) ?? 0) - (old.get(k) ?? 0);
        return n ? [`${k} ${n > 0 ? "+" : ""}${n}`] : [];
    }).join("\n");
}

export const example = "red blue\n\nred gold gold";
const lifecycle = toolLifecycle("ProseMirror", "Writing", example, transform);

export default definePlugin({
    name: "ProseMirror",
    description: "Compare two drafts separated by a blank line and highlight changed word counts.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Writing"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
