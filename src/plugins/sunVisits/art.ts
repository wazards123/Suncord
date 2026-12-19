/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 rootpoi and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// The visiting sun: the logo's smiling sun with little arms and legs. Every frame is COLUMNS × ROWS: the sun in the
// middle, low enough that raised arms fit above it

export const COLUMNS = 23;
export const ROWS = 25;
const HEAD_LEFT = 3;
const HEAD_TOP = 6;

// The logo's sun (SUN_ROWS in @components/settings/SpecialCard). Copied: a new import from the core would grow the
// script every start runs
const HEAD = [
    "........k........",
    "..k.....k.....k..",
    "...k.........k...",
    "......WWWWW......",
    "....WWWWWWWWw....",
    "...WWWWWWWWWWw...",
    "...WWKKWWWKKWw...",
    "kk.WWKEWWWKEWw.kk",
    "...WPPWWWWWPPw...",
    "...WWWKWWWKWWw...",
    "....WWWKKKWWw....",
    "......wwwww......",
    "...k.........k...",
    "..k.....k.....k..",
    "........k........",
];
const SLEEPING_HEAD = HEAD.map((row, y) => y === 6 ? "...WWWWWWWWWWw..." : y === 7 ? row.replaceAll("E", "K") : row);

const BLANK = ".".repeat(COLUMNS);
const LEGS = ".........L...L.........";
const FEET = "........LL...LL........";

// Arms hanging from the sides, legs under the sun
const STAND = [
    ...Array(15).fill(BLANK),
    ".....L...........L.....",
    "....L.............L....",
    "....L.............L....",
    "....L....L...L....L....",
    ...Array(5).fill(LEGS),
    FEET,
];

// Curled up for a flip: just the feet tucked under it
const TUCK = [
    ...Array(18).fill(BLANK),
    LEGS,
    FEET,
    ...Array(5).fill(BLANK),
];

// Both arms up past the rays
const CHEER = [
    ...Array(3).fill(BLANK),
    ...Array(10).fill("..L.................L.."),
    "...L...............L...",
    "....L.............L....",
    ".....L...........L.....",
    ...Array(2).fill(BLANK),
    ...Array(6).fill(LEGS),
    FEET,
];

// The right arm up, then with its hand tipped out
const waving = STAND.map((row, y) => row.slice(0, 12) + CHEER[y].slice(12));

const BODIES = {
    stand: STAND,
    tuck: TUCK,
    cheer: CHEER,
    wave: waving,
    waveOut: waving.map((row, y) => y >= 4 && y <= 8 ? `${row.slice(0, 12)}.${row.slice(12, -1)}` : row)
};

export type Pose = keyof typeof BODIES;

/** A whole frame: the body with the sun over it */
export function frame(pose: Pose, asleep: boolean) {
    const head = asleep ? SLEEPING_HEAD : HEAD;
    return BODIES[pose].map((row, y) => [...row].map((cell, x) => {
        const sun = head[y - HEAD_TOP]?.[x - HEAD_LEFT] ?? ".";
        return sun !== "." ? sun : cell;
    }).join(""));
}

export const SUN_COLORS: Record<string, string> = { K: "#7A3410", k: "#FF8A1F", W: "#FFD23F", w: "#F5A623", E: "#FFFFFF", P: "#FF8FA3", L: "#E8701A" };
// The rare sunset sun, one visit in SUNSET_CHANCE (see the plugin)
export const SUNSET_COLORS: Record<string, string> = { K: "#5A1E2A", k: "#FFB36B", W: "#FF7A59", w: "#E8505B", E: "#FFF6D8", P: "#FFD0C2", L: "#FFB36B" };

// Every body is a full frame
for (const [name, rows] of Object.entries(BODIES)) {
    if (rows.length !== ROWS || rows.some(row => row.length !== COLUMNS)) throw new Error(`SunVisits: bad ${name} frame`);
}
