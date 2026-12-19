/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import type { Pet } from "./pet";

// The sun from the Sunnycord logo, on little legs. Follows the puppy, and falls asleep first

const PALETTE: Record<string, string> = {
    o: "#7a3410", // outline, face and legs
    y: "#ffd23f", // sun
    s: "#f5a623", // sun in shade
    r: "#ff8a1f", // rays
    k: "#7a3410", // face
    z: "#ffd27a" // the sleeping z
};

// The sun's face and top, shared by the awake frames: rays on rows 1, 2 and 7, legs below
const FACE = [
    "......oooo......",
    "....ooyyyyoo....",
    "...oyyyyyyyyo...",
    "...oykyyyykyo...",
    "rr.oyyyyyyyyo.rr",
    "...oyykyykyyo...",
    "...osyykkyyso...",
    "....oossssoo....",
];

const awake = (top: string[], legs: string[]) => ["................", ...top, ...FACE, ...legs];

const FRAMES: Pet["frames"] = {
    run1: awake(
        [".......rr.......", "..r..........r.."],
        ["..r...oooo...r..", ".....o....o.....", "....o......o....", "...oo......oo...", "................"]
    ),
    run2: awake(
        ["...r........r...", "................"],
        ["...r..oooo..r...", "......o..o......", "......o..o......", ".....oo..oo.....", "................"]
    ),
    sit: awake(
        [".......rr.......", "..r..........r.."],
        ["..r...oooo...r..", ".....oo..oo.....", "................", "................", "................"]
    ),
    sleep1: sleeping(0),
    sleep2: sleeping(1)
};

/** Low on the ground, eyes shut, a z drifting up and to the right by `shift` */
function sleeping(shift: number) {
    const z = ["zzzz", "...z", "..z.", ".z..", "zzzz"].map(row => `${".".repeat(11 + shift)}${row}`.padEnd(16, ".").slice(0, 16));
    return [
        ...z,
        "................",
        "......oooo......",
        "....ooyyyyoo....",
        "...oyyyyyyyyo...",
        "...oykkyykkyo...",
        "rr.oyyyyyyyyo.rr",
        "...oyyykkyyyo...",
        "...osyyyyyyso...",
        "....oossssoo....",
        "......oooo......",
        "................",
    ];
}

for (const [name, rows] of Object.entries(FRAMES)) {
    if (rows.length !== 16 || rows.some(row => row.length !== 16)) throw new Error(`oneko: bad sun frame ${name}`);
}

export const sun: Pet = {
    id: "ec-oneko-sun",
    palette: PALETTE,
    frames: FRAMES,
    follows: ["ec-oneko-puppy", "oneko"],
    speed: 9,
    sleepAfter: 50
};
