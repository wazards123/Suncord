"""Renders the Sunnycord sun logo (same pixel grid as PANDA_ROWS in src/components/settings/SpecialCard.tsx)
to assets/app_logo.png, assets/app_icon.ico, browser/icon.png and assets/sunnycord_logo.svg. Stdlib only."""
import pathlib, struct, zlib

ROWS = [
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
]
PALETTE = {"K": "#7A3410", "k": "#FF8A1F", "W": "#FFD23F", "w": "#F5A623", "E": "#FFFFFF", "P": "#FF8FA3"}
assert all(len(r) == 17 for r in ROWS)

# Pad to a centered 17x17 square
GRID = ["." * 17] + ROWS + ["." * 17]


def rgba(c):
    return bytes(int(c[i:i + 2], 16) for i in (1, 3, 5)) + b"\xff"


def png(size: int) -> bytes:
    n = len(GRID)
    raw = bytearray()
    for y in range(size):
        raw.append(0)
        row = GRID[y * n // size]
        for x in range(size):
            ch = row[x * n // size]
            raw += rgba(PALETTE[ch]) if ch in PALETTE else b"\0\0\0\0"

    def chunk(t, d):
        return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d))
    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0))
            + chunk(b"IDAT", zlib.compress(bytes(raw), 9)) + chunk(b"IEND", b""))


def ico(sizes) -> bytes:
    images = [png(s) for s in sizes]
    out = struct.pack("<HHH", 0, 1, len(images))
    offset = 6 + 16 * len(images)
    for s, img in zip(sizes, images):
        out += struct.pack("<BBBBHHII", s % 256, s % 256, 0, 0, 1, 32, len(img), offset)
        offset += len(img)
    return out + b"".join(images)


def svg() -> str:
    rects = "".join(f'<rect x="{x}" y="{y}" width="1" height="1" fill="{PALETTE[c]}"/>'
                    for y, row in enumerate(GRID) for x, c in enumerate(row) if c in PALETTE)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 17 17" shape-rendering="crispEdges">{rects}</svg>\n'


def banner() -> str:
    """The README banner, 1280x400: the sun on a warm dusk sky with the wordmark"""
    px, ox, oy = 14, 150, 81  # pixel size and where the 17x17 grid starts
    sun = "".join(f'<rect x="{ox + x * px}" y="{oy + y * px}" width="{px}" height="{px}" fill="{PALETTE[c]}"/>'
                  for y, row in enumerate(GRID) for x, c in enumerate(row) if c in PALETTE)
    cx, cy = ox + 17 * px / 2, oy + 17 * px / 2
    rings = "".join(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="#FFD27A" stroke-opacity="{o}" stroke-width="2"/>'
                    for r, o in ((170, .16), (225, .10), (290, .06), (365, .035)))
    dots = "".join(f'<rect x="{x}" y="{y}" width="{s}" height="{s}" fill="#FFD27A" opacity="{o}"/>'
                   for x, y, s, o in ((1040, 70, 6, .5), (1180, 120, 4, .35), (980, 330, 5, .3), (1215, 300, 6, .45),
                                      (700, 48, 4, .3), (560, 352, 4, .25), (1120, 210, 3, .3)))
    font = "font-family=\"'Segoe UI', 'Inter', 'Helvetica Neue', Arial, sans-serif\""
    chips, x = "", 488
    for label in ("480+ plugins", "Sunny themes", "Auto-updates"):
        w = 26 + len(label) * 10.4
        chips += (f'<rect x="{x}" y="272" width="{w:.0f}" height="40" rx="20" fill="#FFD27A" fill-opacity=".08" stroke="#FFD27A" stroke-opacity=".35"/>'
                  f'<text x="{x + w / 2:.0f}" y="298" text-anchor="middle" {font} font-size="17" font-weight="600" fill="#FDF6EC">{label}</text>')
        x += w + 14
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="400" viewBox="0 0 1280 400">
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2A160A"/><stop offset=".55" stop-color="#1A110B"/><stop offset="1" stop-color="#120B07"/></linearGradient>
<radialGradient id="glow" gradientUnits="userSpaceOnUse" cx="{cx}" cy="{cy}" r="560"><stop offset="0" stop-color="#FF8F3A" stop-opacity=".55"/><stop offset=".45" stop-color="#E8731C" stop-opacity=".18"/><stop offset="1" stop-color="#E8731C" stop-opacity="0"/></radialGradient>
<linearGradient id="word" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFE29A"/><stop offset=".5" stop-color="#FFB547"/><stop offset="1" stop-color="#FF7A1F"/></linearGradient></defs>
<rect width="1280" height="400" rx="28" fill="url(#sky)"/>
<rect width="1280" height="400" rx="28" fill="url(#glow)"/>
<g>{rings}</g>
<g>{dots}</g>
<g shape-rendering="crispEdges">{sun}</g>
<text x="482" y="188" {font} font-size="112" font-weight="800" letter-spacing="-3" fill="url(#word)">Sunnycord</text>
<text x="488" y="236" {font} font-size="28" font-weight="500" fill="#D9C3A8">Your Discord, in the sun.</text>
{chips}
</svg>
'''


root = pathlib.Path(__file__).resolve().parent.parent
(root / "assets/banner.svg").write_text(banner(), encoding="utf-8")
(root / "assets/app_logo.png").write_bytes(png(512))
(root / "assets/app_icon.ico").write_bytes(ico([16, 32, 48, 64, 128, 256]))
(root / "browser/icon.png").write_bytes(png(128))
(root / "assets/sunnycord_logo.svg").write_text(svg())
print("logo written")
