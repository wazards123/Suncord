/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import { toolLifecycle } from "@utils/sunnyTools";
import definePlugin from "@utils/types";

export function transform(text: string): string {
    return [["Date", /\b\d{4}-\d\d-\d\d\b|<t:\d+/], ["Time", /\b\d\d?:\d\d\b|<t:\d+/], ["Place", /<#\d+>|https?:\/\/|location|lobby/i], ["RSVP", /RSVP|react|sign up|register|partecipa/i]].map(([k, v]) => `${(v as RegExp).test(text) ? "OK" : "Missing"} · ${k}`).join("\n");
}

export const example = "Game night 17:00";
const lifecycle = toolLifecycle("InviteChecklist", "Community", example, transform);

export default definePlugin({
    name: "InviteChecklist",
    description: "Audit a draft event post for missing date, time, place and RSVP instructions.",
    authors: [Devs.Sunnycord],
    tags: ["Utility"],
    searchTerms: ["Sunny Tools", "Community"],
    start: lifecycle.start,
    stop: lifecycle.stop
});
