"""Genera js/globe-data.js: máscara tierra/mar del mundo (0,5° por celda) para el globo de la sección «Alma gemela».

Fuente: Natural Earth 1:110m «land» (dominio público, https://www.naturalearthdata.com). Se dibuja en un mapa equirectangular de 720×360
y se guarda comprimido por rachas (run-length) en base 36 dentro de un .js, así la página no necesita imágenes ni librerías ni internet.

Uso:  python tools/make_globe_data.py [ne_110m_land.geojson]
      (sin argumento descarga el archivo de GitHub; requiere Pillow)
"""
import json
from pathlib import Path
import sys
import urllib.request

from PIL import Image, ImageDraw

W, H = 720, 360
URL = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_land.geojson"
OUT = Path(__file__).resolve().parent.parent / "js" / "globe-data.js"


def load():
    if len(sys.argv) > 1:
        return json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    with urllib.request.urlopen(URL, timeout=60) as r:
        return json.loads(r.read().decode("utf-8"))


def xy(lon, lat):
    return ((lon + 180.0) * W / 360.0, (90.0 - lat) * H / 180.0)


def main():
    gj = load()
    im = Image.new("L", (W, H), 0)
    dr = ImageDraw.Draw(im)
    for f in gj["features"]:
        g = f["geometry"]
        polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
        for poly in polys:
            dr.polygon([xy(*p[:2]) for p in poly[0]], fill=255)
        for poly in polys:                      # los huecos (mares interiores) se borran después de pintar toda la tierra
            for ring in poly[1:]:
                dr.polygon([xy(*p[:2]) for p in ring], fill=0)
    px = im.load()
    runs, cur, n = [], 0, 0
    for y in range(H):
        for x in range(W):
            v = 1 if px[x, y] >= 128 else 0
            if v == cur:
                n += 1
            else:
                runs.append(n)
                cur, n = v, 1
    runs.append(n)

    def b36(k):
        digits = "0123456789abcdefghijklmnopqrstuvwxyz"
        s = ""
        while True:
            s = digits[k % 36] + s
            k //= 36
            if not k:
                return s

    rle = ".".join(b36(r) for r in runs)
    land = sum(1 for y in range(H) for x in range(W) if px[x, y] >= 128)
    OUT.write_text(
        "/* Máscara tierra/mar del mundo para el globo (generada por tools/make_globe_data.py · Natural Earth, dominio público).\n"
        "   720×360 celdas de 0,5°, de arriba (90° N) a abajo y de 180° O a 180° E; rachas alternas mar/tierra empezando por mar, en base 36. */\n"
        "window.GLOBE_MASK = { w: %d, h: %d, rle: \"%s\" };\n" % (W, H, rle),
        encoding="utf-8",
    )
    print("rachas:", len(runs), "· tierra: %.1f %%" % (100 * land / (W * H)), "· bytes:", OUT.stat().st_size)
    im.save(OUT.with_suffix(".preview.png"))


if __name__ == "__main__":
    main()
