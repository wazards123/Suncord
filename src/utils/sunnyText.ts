/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

export function unique(values: string[]) {
    return [...new Set(values)];
}

export function counts(values: string[]) {
    const map = new Map<string, number>();
    for (const v of values) map.set(v, (map.get(v) ?? 0) + 1);
    return [...map].sort((a, b) => b[1] - a[1]);
}

export function grouped(rows: string[], key: (r: string) => string) {
    const groups = new Map<string, string[]>();
    for (const row of rows) {
        const k = key(row);
        if (!groups.has(k)) groups.set(k, []);
        groups.get(k)!.push(row);
    }
    return [...groups].map(([k, list]) =>
        `**${k} (${list.length})**\n- ${list.join("\n- ")}`).join("\n\n");
}

export function bounded(value: string, low: number, high: number) {
    const n = Number(value);
    if (!value?.trim() || !Number.isInteger(n) || n < low || n > high) throw Error();
    return n;
}

export function parseClock(s: string) {
    const m = /^(\d{1,3}):([0-5]\d)$/.exec(s);
    if (!m) throw Error();
    return Number(m[1]) * 60 + Number(m[2]);
}

export function stamp(n: number) {
    return [Math.floor(n / 60), n % 60].map(v => String(v).padStart(2, "0")).join(":");
}

export function twoLists(text: string) {
    const lists = text.trim().split(/\r?\n\s*\r?\n/);
    if (lists.length !== 2) throw Error();
    return lists.map(list => unique(list.split(/\r?\n/).map(s => s.trim())));
}

export function wrap(text: string, limit: number) {
    const out: string[] = [];
    let line = "";
    for (const token of text.split(/\s+/)) {
        if (line && line.length + token.length >= limit) {
            out.push(line);
            line = "";
        }
        line = line ? `${line} ${token}` : token;
    }
    out.push(line);
    return out.join("\n");
}

export function colors(text: string) {
    return Array.from(text.matchAll(/#([a-f0-9]{6})\b/gi), m =>
        [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16)));
}

export const hex = (rgb: number[]) => `#${rgb.map(c => Math.round(c).toString(16).padStart(2, "0")).join("")}`;
export const fence = (s: string) => `\x60\x60\x60\n${s.replaceAll("\x60\x60\x60", "'''")}\n\x60\x60\x60`;
