/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

export interface WindowPreference {
    zone: string;
    start: number;
    end: number;
}

const STEP = 15 * 60_000;
const HORIZON = 48 * 60 * 60_000;

export function insideWindow(hour: number, start: number, end: number) {
    if (start === end) return true;
    return start < end ? hour >= start && hour < end : hour >= start || hour < end;
}

/** Score real instants, including every quarter of the call across DST changes. */
export function suggestSlots(windows: WindowPreference[], minutes: number, now: number) {
    if (!windows.length || ![30, 60, 90].includes(minutes) || !Number.isFinite(now)) return [];
    const first = (Math.floor(now / STEP) + 1) * STEP;
    const steps = minutes / 15;
    const count = Math.floor((now + HORIZON - first) / STEP);
    const availability = windows.map(({ zone, start, end }) => {
        const clock = new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "2-digit", hourCycle: "h23" });
        return Array.from({ length: count }, (_, i) => insideWindow(Number(clock.format(first + i * STEP)), start, end));
    });

    const slots: { time: number; fits: boolean[]; misses: number; }[] = [];
    for (let i = 0; i + steps <= count; i++) {
        const fits = availability.map(row => row.slice(i, i + steps).every(Boolean));
        slots.push({ time: first + i * STEP, fits, misses: fits.filter(fit => !fit).length });
    }

    // Prefer a complete overlap, then offer distinct alternatives instead of adjacent starts.
    const picks: typeof slots = [];
    for (const slot of slots.sort((a, b) => a.misses - b.misses || a.time - b.time)) {
        if (picks.length && slot.misses > picks[0].misses) break;
        if (picks.every(other => Math.abs(slot.time - other.time) >= Math.max(60, minutes) * 60_000)) picks.push(slot);
        if (picks.length === 3) break;
    }
    return picks;
}

export function inviteText(time: number, minutes: number) {
    const start = time / 1000;
    return `<t:${start}:f> – <t:${start + minutes * 60}:t> (<t:${start}:R>) `;
}
