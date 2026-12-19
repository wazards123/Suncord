/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { grouped } from "@utils/sunnyText";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    const rows = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    return grouped(rows.filter(r => /^(decision|agreed|proposal|pending|deciso|proposta):/i.test(r)), r => /^(decision|agreed|deciso):/i.test(r) ? "Accepted" : "Open");
}

export const example = "Decision: use blue\nProposal: test green";
const lifecycle = toolLifecycle("DecisionLedger", "Planning", example, transform);

export default definePlugin({
    name: "DecisionLedger",
    description: "Separate accepted decisions from open proposals in meeting notes.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Planning"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
