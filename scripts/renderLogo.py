"""Renders the Suncord sun logo (same pixel grid as PANDA_ROWS in src/components/settings/SpecialCard.tsx)
to assets/app_logo.png, assets/app_icon.ico, browser/icon.png and assets/suncord_logo.svg. Stdlib only."""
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


root = pathlib.Path(__file__).resolve().parent.parent
(root / "assets/app_logo.png").write_bytes(png(512))
(root / "assets/app_icon.ico").write_bytes(ico([16, 32, 48, 64, 128, 256]))
(root / "browser/icon.png").write_bytes(png(128))
(root / "assets/suncord_logo.svg").write_text(svg())
print("logo written")
