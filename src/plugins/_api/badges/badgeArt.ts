/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Sunnycord's two badges are pixel art on a 22 grid, the size of a badge, so every pixel lands on a screen pixel in the
// badge row, and are kept as squares so they stay sharp on the badge page too
const SIZE = 22;

function pixelArt(rows: string[], palette: Record<string, string>) {
    const left = (SIZE - rows[0].length) / 2;
    const top = Math.floor((SIZE - rows.length) / 2);
    const pixels = rows.flatMap((row, y) => [...row].map((cell, x) => palette[cell] ? `<rect x="${left + x}" y="${top + y}" width="1" height="1" fill="${palette[cell]}"/>` : ""));
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" shape-rendering="crispEdges">${pixels.join("")}</svg>`;
    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

// The developer badge: the smiling sun from Sunnycord's logo, 18 by 15 (the logo's 17 columns and one blank, so the
// art lands on whole pixels in the 22 grid)
export const DEVELOPER_ICON = pixelArt([
    "........k.........",
    "..k.....k.....k...",
    "...k.........k....",
    "......WWWWW.......",
    "....WWWWWWWWw.....",
    "...WWWWWWWWWWw....",
    "...WWKKWWWKKWw....",
    "kk.WWKEWWWKEWw.kk.",
    "...WPPWWWWWPPw....",
    "...WWWKWWWKWWw....",
    "....WWWKKKWWw.....",
    "......wwwww.......",
    "...k.........k....",
    "..k.....k.....k...",
    "........k........."
], { K: "#7A3410", k: "#FF8A1F", W: "#FFD23F", w: "#F5A623", E: "#FFFFFF", P: "#FF8FA3" });

// Contributor badge: a four-pointed spark of sunlight, 18 by 17, golden with a white glint and an orange shaded edge
export const CONTRIBUTOR_ICON = pixelArt([
    "........OO........",
    ".......OFFO.......",
    ".......OFFO.......",
    "......OFHFFO......",
    "......OFHFFO......",
    ".....OFFHFFFO.....",
    "..OOOFFFHFFFFOOO..",
    "OOFFFFFFFFFFFFNNOO",
    "OHHHHHHHFFFFFFFNNO",
    "OOFFFFFFFFFFFFNNOO",
    "..OOOFFFFFFFNOOO..",
    ".....OFFFFFNO.....",
    "......OFFFNO......",
    "......OFFFNO......",
    ".......OFNO.......",
    ".......OFNO.......",
    "........OO........"
], { O: "#7A3410", F: "#FFD23F", H: "#FFF6D8", N: "#FF8A1F" });
