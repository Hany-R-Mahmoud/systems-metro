"""Writes plain grey square app icons (no drawing) until the owner's icon.png arrives.

python3 systems-metro/tools/make-icons.py

When icon.png arrives (square, 512 px or larger), cut the real icons instead, from systems-metro/game/:
  sips -z 192 192 art/icon.png --out icons/icon-192.png
  sips -z 512 512 art/icon.png --out icons/icon-512.png
The maskable icon needs the subject inside the middle 80 percent; shrink, then pad with the art's edge colour:
  sips -z 410 410 art/icon.png --out icons/icon-maskable-512.png
  sips -p 512 512 --padColor F7F5EF icons/icon-maskable-512.png
"""
import pathlib
import struct
import zlib

GREY = bytes.fromhex("8D99AE")


def png(size):
    def chunk(kind, data):
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data))

    header = struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0)  # 8-bit RGB
    rows = (b"\x00" + GREY * size) * size
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", header) + chunk(b"IDAT", zlib.compress(rows, 9)) + chunk(b"IEND", b"")


icons = pathlib.Path(__file__).resolve().parent.parent / "game" / "icons"
icons.mkdir(parents=True, exist_ok=True)
for name, size in (("icon-192", 192), ("icon-512", 512), ("icon-maskable-512", 512)):
    (icons / f"{name}.png").write_bytes(png(size))
    print(f"icons/{name}.png {size}x{size}")
