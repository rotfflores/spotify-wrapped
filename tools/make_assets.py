#!/usr/bin/env python3
"""Genera TODAS las imágenes de ejemplo propias (escenas ilustradas + portadas de canciones).
No son fotos reales ni portadas oficiales: son piezas originales para la demo.
Para un cliente: reemplázalas con sus fotos usando el mismo nombre de archivo (o cambia la ruta en js/config.js).
Uso:  python3 tools/make_assets.py   (requiere Pillow y numpy)"""
import math, os, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "img")
os.makedirs(OUT, exist_ok=True)
INTER = "/usr/share/fonts/opentype/inter/Inter-Black.otf"
INTERB = "/usr/share/fonts/opentype/inter/Inter-Bold.otf"
S = 2  # supersampling

def hexc(h): h = h.lstrip("#"); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
def font(path, size): return ImageFont.truetype(path, int(size))

def vgrad(w, h, stops, angle=90):
    """degradado lineal con paradas [(pos, color)]; angle en grados (90 = arriba->abajo)."""
    ys, xs = np.mgrid[0:h, 0:w].astype(np.float32)
    a = math.radians(angle)
    t = ((xs - w / 2) * math.cos(a) + (ys - h / 2) * math.sin(a))
    t = (t - t.min()) / (t.max() - t.min() + 1e-6)
    pos = [p for p, _ in stops]; out = np.zeros((h, w, 3), np.float32)
    for c in range(3):
        out[..., c] = np.interp(t, pos, [hexc(col)[c] if isinstance(col, str) else col[c] for _, col in stops])
    return Image.fromarray(out.astype(np.uint8), "RGB")

def glow(img, x, y, r, color, alpha=0.8, mode="screen"):
    w, h = img.size
    ys, xs = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.sqrt((xs - x) ** 2 + (ys - y) ** 2) / r
    m = np.clip(1 - d, 0, 1) ** 2 * alpha
    col = np.array(hexc(color) if isinstance(color, str) else color, np.float32)
    base = np.asarray(img, np.float32)
    if mode == "screen":
        res = 255 - (255 - base) * (1 - m[..., None] * col / 255)
    else:
        res = base * (1 - m[..., None]) + col * m[..., None]
    return Image.fromarray(np.clip(res, 0, 255).astype(np.uint8), "RGB")

def bokeh(img, n, colors, rmin, rmax, alpha=90, seed=1, region=None):
    r = random.Random(seed); w, h = img.size
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    x0, y0, x1, y1 = region or (0, 0, w, h)
    for _ in range(n):
        x, y, rad = r.randint(x0, x1), r.randint(y0, y1), r.randint(rmin, rmax)
        c = hexc(r.choice(colors)); a = r.randint(alpha // 2, alpha)
        d.ellipse([x - rad, y - rad, x + rad, y + rad], fill=c + (a,))
        d.ellipse([x - rad, y - rad, x + rad, y + rad], outline=c + (min(255, a + 60),), width=max(2, rad // 14))
    lay = lay.filter(ImageFilter.GaussianBlur(rmin // 5 + 1))
    return Image.alpha_composite(img.convert("RGBA"), lay).convert("RGB")

def grain(img, amount=10, seed=3):
    rng = np.random.default_rng(seed)
    n = rng.normal(0, amount, img.size[::-1] + (1,)).astype(np.float32)
    return Image.fromarray(np.clip(np.asarray(img, np.float32) + n, 0, 255).astype(np.uint8), "RGB")

def vignette(img, strength=0.55):
    w, h = img.size
    ys, xs = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.sqrt(((xs - w / 2) / (w / 2)) ** 2 + ((ys - h / 2) / (h / 2)) ** 2)
    m = 1 - np.clip(d - 0.55, 0, 1) * strength * 1.4
    return Image.fromarray(np.clip(np.asarray(img, np.float32) * m[..., None], 0, 255).astype(np.uint8), "RGB")

def finish(img, g=9, v=0.5, seed=3):
    return grain(vignette(img, v), g, seed)

# ---------- figuras ----------
SKINS = ["#f4c7a6", "#d79a74", "#a8693f", "#f0b894"]

def person_layer(size, cx, base, h, body, skin, hair, hair_style="short", face=False, mood="smile"):
    """Devuelve capa RGBA con una persona (cabeza+hombros). h = altura visible total."""
    lay = Image.new("RGBA", size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    hr = h * 0.15  # radio cabeza
    sw = h * 0.43  # medio ancho de hombros
    top = base - h
    hy = top + hr
    if hair_style == "long":
        d.polygon([(cx - hr * 1.15, hy), (cx - hr * 1.5, hy + h * 0.7), (cx + hr * 1.5, hy + h * 0.7), (cx + hr * 1.15, hy)], fill=hexc(hair))
    # torso
    d.rounded_rectangle([cx - sw, top + hr * 2.1, cx + sw, base + h * 0.4], radius=int(sw * 0.8), fill=hexc(body))
    # cuello
    d.rectangle([cx - hr * 0.38, hy + hr * 0.7, cx + hr * 0.38, top + hr * 2.5], fill=hexc(skin))
    # cabeza
    d.ellipse([cx - hr * 0.88, hy - hr, cx + hr * 0.88, hy + hr * 1.08], fill=hexc(skin))
    # pelo
    if hair_style == "bun":
        d.ellipse([cx - hr * 0.5, hy - hr * 1.75, cx + hr * 0.5, hy - hr * 0.8], fill=hexc(hair))
    if hair_style in ("short", "bun", "long"):
        if face:
            d.pieslice([cx - hr * 0.98, hy - hr * 1.12, cx + hr * 0.98, hy + hr * 0.95], 180, 360, fill=hexc(hair))
            d.ellipse([cx - hr * 0.98, hy - hr * 1.08, cx + hr * 0.2, hy - hr * 0.1], fill=hexc(hair))
        else:
            d.pieslice([cx - hr * 0.98, hy - hr * 1.2, cx + hr * 0.98, hy + hr * 0.7], 188, 352, fill=hexc(hair))
    if face:
        ey = hy + hr * 0.05
        for sx in (-1, 1):
            if mood == "tongue" and sx == 1:
                d.line([cx + sx * hr * 0.35 - hr * 0.12, ey, cx + sx * hr * 0.35 + hr * 0.12, ey], fill=(40, 20, 30), width=max(3, int(hr * 0.07)))
            else:
                d.arc([cx + sx * hr * 0.35 - hr * 0.14, ey - hr * 0.1, cx + sx * hr * 0.35 + hr * 0.14, ey + hr * 0.18], 200, 340, fill=(40, 20, 30), width=max(3, int(hr * 0.07)))
            d.ellipse([cx + sx * hr * 0.55 - hr * 0.16, ey + hr * 0.22, cx + sx * hr * 0.55 + hr * 0.16, ey + hr * 0.42], fill=(255, 120, 130, 120))
        d.chord([cx - hr * 0.34, hy + hr * 0.3, cx + hr * 0.34, hy + hr * 0.82], 0, 180, fill=(120, 30, 50))
        if mood == "tongue":
            d.ellipse([cx - hr * 0.1, hy + hr * 0.6, cx + hr * 0.16, hy + hr * 0.92], fill=(255, 110, 140))
    return lay

def paste_person(img, lay, angle=0, pivot=None, rim=None):
    lay = lay.rotate(angle, resample=Image.BICUBIC, center=pivot) if angle else lay
    if rim:  # luz de contorno
        a = lay.split()[3]
        edge = ImageChops.subtract(a, a.filter(ImageFilter.GaussianBlur(S * 5)))
        col = Image.new("RGBA", lay.size, hexc(rim) + (0,)); col.putalpha(edge.point(lambda v: min(255, v * 2)))
        lay = Image.alpha_composite(lay, col)
    img = img.convert("RGBA"); img.alpha_composite(lay); return img.convert("RGB")

def couple(img, cx, base, h, cols, skins=(0, 1), hairs=("#2a1a1a", "#4a2a18"), styles=("short", "long"), tilt=8, gap=0.52, face=False, rim="#ffd29a", moods=("smile", "smile"), lean=True):
    w, hh = img.size
    xs = [cx - h * gap * 0.5, cx + h * gap * 0.5]
    for i, x in enumerate(xs):
        lay = person_layer((w, hh), x, base, h * (1 if i == 0 else 0.93), cols[i], SKINS[skins[i]], hairs[i], styles[i], face, moods[i])
        ang = (-tilt if i == 0 else tilt) if lean else 0
        img = paste_person(img, lay, ang, (x, base + h * 0.2), rim)
    return img

# ---------- decorados ----------
def mountains(img, base_y, color, amp, seed, freq=3.0, alpha=255):
    w, h = img.size; r = random.Random(seed)
    ph = [r.random() * 6 for _ in range(3)]
    pts = [(0, h)]
    for x in range(0, w + 8, 8):
        y = base_y - amp * (0.55 * math.sin(x / w * freq * 2 + ph[0]) + 0.3 * math.sin(x / w * freq * 5 + ph[1]) + 0.15 * math.sin(x / w * freq * 11 + ph[2]))
        pts.append((x, y))
    pts.append((w, h))
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0)); ImageDraw.Draw(lay).polygon(pts, fill=hexc(color) + (alpha,))
    out = img.convert("RGBA"); out.alpha_composite(lay); return out.convert("RGB")

def skyline(img, base_y, color, seed, hmax, windows=None):
    w, h = img.size; r = random.Random(seed); x = 0
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    while x < w:
        bw = r.randint(int(w * 0.05), int(w * 0.12)); bh = r.randint(int(hmax * 0.3), hmax)
        d.rectangle([x, base_y - bh, x + bw, h], fill=hexc(color) + (255,))
        if windows:
            for wy in range(int(base_y - bh + 20), base_y - 10, 34):
                for wx in range(x + 12, x + bw - 14, 26):
                    if r.random() < 0.35: d.rectangle([wx, wy, wx + 10, wy + 16], fill=hexc(r.choice(windows)) + (230,))
        x += bw + r.randint(0, 6)
    out = img.convert("RGBA"); out.alpha_composite(lay); return out.convert("RGB")

def rain(img, n, seed, color=(190, 210, 255), alpha=70, length=70):
    r = random.Random(seed); w, h = img.size
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    for _ in range(n):
        x, y = r.randint(0, w), r.randint(0, h); l = r.randint(length // 2, length)
        d.line([x, y, x - l * 0.25, y + l], fill=color + (r.randint(alpha // 2, alpha),), width=S * 1)
    lay = lay.filter(ImageFilter.GaussianBlur(0.6))
    out = img.convert("RGBA"); out.alpha_composite(lay); return out.convert("RGB")

def stars(img, n, seed, ymax=0.5):
    r = random.Random(seed); w, h = img.size; d = ImageDraw.Draw(img)
    for _ in range(n):
        x, y = r.randint(0, w), r.randint(0, int(h * ymax)); s = r.choice([2, 3, 4]) * S // 2
        d.ellipse([x - s, y - s, x + s, y + s], fill=(255, 255, 255))
    return img

def umbrella(img, cx, y, rad, color, tilt=-12):
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    d.pieslice([cx - rad, y - rad, cx + rad, y + rad], 180, 360, fill=hexc(color))
    for k in range(1, 4):
        d.arc([cx - rad + k * rad / 2 * 0.0, y - rad, cx + rad - k * 0, y + rad], 180, 360, fill=(255, 255, 255, 60), width=2)
    d.line([cx, y, cx, y + rad * 1.3], fill=(30, 20, 30), width=S * 3)
    lay = lay.rotate(tilt, center=(cx, y + rad * 1.3), resample=Image.BICUBIC)
    out = img.convert("RGBA"); out.alpha_composite(lay); return out.convert("RGB")

def candles(img, cx, y, n, seed, spread):
    r = random.Random(seed)
    for i in range(n):
        x = cx - spread + i * (2 * spread / max(1, n - 1)) + r.randint(-8, 8)
        d = ImageDraw.Draw(img)
        d.rectangle([x - 5 * S, y, x + 5 * S, y + 60 * S], fill=(250, 235, 215))
        img = glow(img, x, y - 12 * S, 90 * S, "#ffb347", 0.95)
        d = ImageDraw.Draw(img)
        d.ellipse([x - 5 * S, y - 26 * S, x + 5 * S, y - 2 * S], fill=(255, 226, 130))
    return img

def car(img, x, y, scale, color):
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    s = scale
    d.rounded_rectangle([x - 120 * s, y - 40 * s, x + 120 * s, y + 10 * s], radius=int(18 * s), fill=hexc(color))
    d.polygon([(x - 70 * s, y - 40 * s), (x - 40 * s, y - 80 * s), (x + 50 * s, y - 80 * s), (x + 90 * s, y - 40 * s)], fill=hexc(color))
    d.polygon([(x - 56 * s, y - 42 * s), (x - 34 * s, y - 74 * s), (x + 44 * s, y - 74 * s), (x + 74 * s, y - 42 * s)], fill=(255, 200, 150, 200))
    for wx in (-70, 70): d.ellipse([x + wx * s - 24 * s, y - 8 * s, x + wx * s + 24 * s, y + 40 * s], fill=(15, 12, 20))
    out = img.convert("RGBA"); out.alpha_composite(lay); out = glow(out.convert("RGB"), x + 125 * s, y - 15 * s, 160 * s, "#fff2c0", 0.8); return out

def finalize(img, name, w, h, g=9, v=0.5, seed=3, q=True):
    img = finish(img, g * S // 2, v, seed).resize((w, h), Image.LANCZOS)
    img.save(os.path.join(OUT, name), optimize=True)

def canvas(w, h, stops, angle=90):
    return vgrad(w * S, h * S, stops, angle)

# ====================== ESCENAS 4:5 ======================
W, H = 900, 1125

def scene_risas():  # genero-1: noche en casa, lámpara cálida, risas
    im = canvas(W, H, [(0, "#1a1038"), (0.55, "#3a1a5a"), (1, "#7a2a60")])
    im = glow(im, W * S * 0.78, H * S * 0.3, 700 * S, "#ffa24a", 0.9)
    im = bokeh(im, 26, ["#ffb36b", "#ff7ab0", "#ffd9a0"], 22 * S, 70 * S, 110, 11, (0, 0, W * S, int(H * S * 0.6)))
    d = ImageDraw.Draw(im); d.rectangle([0, int(H * S * 0.78), W * S, H * S], fill=(26, 12, 36))
    im = couple(im, W * S * 0.45, int(H * S * 0.97), 780 * S, ["#ff6f8e", "#3a2a72"], (0, 1), tilt=10, rim="#ffd29a", face=False)
    finalize(im, "genero-1.jpg", W, H, v=0.6, seed=1)

def scene_planes():  # genero-2: amanecer en mirador
    im = canvas(W, H, [(0, "#2b1a6e"), (0.35, "#c1457d"), (0.62, "#ff9a5c"), (1, "#ffd59a")])
    im = glow(im, W * S * 0.5, H * S * 0.55, 600 * S, "#fff0c0", 0.95)
    d = ImageDraw.Draw(im); d.ellipse([W * S * 0.5 - 150 * S, H * S * 0.5 - 150 * S, W * S * 0.5 + 150 * S, H * S * 0.5 + 150 * S], fill=(255, 238, 196))
    im = stars(im, 40, 5, 0.3)
    im = mountains(im, int(H * S * 0.66), "#7b3a7a", 130 * S, 2, alpha=255)
    im = mountains(im, int(H * S * 0.74), "#4a2166", 150 * S, 7)
    im = mountains(im, int(H * S * 0.86), "#26113c", 120 * S, 9)
    im = couple(im, W * S * 0.52, int(H * S * 1.02), 560 * S, ["#ffb347", "#1d1030"], (3, 0), tilt=6, styles=("short", "bun"), rim="#ffe2b0", hairs=("#1d1010", "#3a1c12"))
    finalize(im, "genero-2.jpg", W, H, v=0.5, seed=2)

def scene_caos():  # genero-3: noche lluviosa con paraguas
    im = canvas(W, H, [(0, "#0b1230"), (0.6, "#2a1f5e"), (1, "#7a2a7a")])
    im = skyline(im, int(H * S * 0.68), "#150f33", 4, 520 * S, ["#ffd36b", "#ff7ab8", "#7ad7ff"])
    im = bokeh(im, 30, ["#ff4f9a", "#4fd1ff", "#ffd36b", "#a68bff"], 20 * S, 70 * S, 120, 8, (0, int(H * S * 0.35), W * S, int(H * S * 0.9)))
    im = rain(im, 420 * S // 2, 3)
    im = couple(im, W * S * 0.5, int(H * S * 1.02), 620 * S, ["#ff4f7a", "#1c2a5c"], (1, 3), tilt=7, rim="#8fd8ff", hairs=("#1a0f10", "#2b1a30"))
    im = umbrella(im, W * S * 0.52, int(H * S * 0.42), 330 * S, "#ffcf3f", tilt=-10)
    im = rain(im, 160 * S // 2, 13, alpha=90, length=90)
    finalize(im, "genero-3.jpg", W, H, v=0.55, seed=3)

def scene_viaje():  # momento-1: carro al atardecer
    im = canvas(W, H, [(0, "#3b2a8a"), (0.35, "#e0568b"), (0.6, "#ffb26b"), (1, "#ffe0a8")])
    im = glow(im, W * S * 0.3, H * S * 0.52, 520 * S, "#fff0c0", 1.0)
    im = mountains(im, int(H * S * 0.6), "#a94579", 160 * S, 21, 2.2)
    im = mountains(im, int(H * S * 0.68), "#5a2a7a", 190 * S, 22, 2.6)
    d = ImageDraw.Draw(im)
    d.rectangle([0, int(H * S * 0.72), W * S, H * S], fill=(34, 20, 52))
    d.polygon([(W * S * 0.45, int(H * S * 0.72)), (W * S * 0.55, int(H * S * 0.72)), (W * S * 0.95, H * S), (W * S * 0.05, H * S)], fill=(52, 34, 72))
    for i in range(7):
        t = i / 7; y0 = H * S * (0.73 + 0.27 * t * t); hh = 14 * S * (0.4 + t * 2)
        d.rectangle([W * S * 0.5 - hh * 0.2, y0, W * S * 0.5 + hh * 0.2, y0 + hh], fill=(255, 224, 150))
    im = car(im, W * S * 0.52, int(H * S * 0.86), 2.6 * S / 2 * 1.4, "#ff4f6f")
    im = couple(im, W * S * 0.5, int(H * S * 1.1), 200 * S, ["#fff0e0", "#fff0e0"], (0, 1), tilt=0, gap=0.9, rim="#ffd29a") if False else im
    finalize(im, "momento-1.jpg", W, H, v=0.5, seed=4)

def scene_lluvia():  # momento-2: correr bajo la lluvia
    im = canvas(W, H, [(0, "#101a3a"), (0.5, "#2a3f7a"), (1, "#51306a")])
    im = skyline(im, int(H * S * 0.6), "#0c1330", 14, 440 * S, ["#ffd36b", "#8fd8ff"])
    d = ImageDraw.Draw(im); d.rectangle([0, int(H * S * 0.72), W * S, H * S], fill=(28, 30, 58))
    im = bokeh(im, 26, ["#8fd8ff", "#ff7ab8", "#ffd36b"], 18 * S, 60 * S, 110, 6, (0, int(H * S * 0.65), W * S, H * S))
    im = glow(im, W * S * 0.5, int(H * S * 0.95), 640 * S, "#7ab8ff", 0.35)
    im = rain(im, 600 * S // 2, 7, alpha=110, length=110)
    im = couple(im, W * S * 0.5, int(H * S * 1.0), 640 * S, ["#ffffff", "#ff8a3d"], (0, 2), tilt=16, rim="#a8dcff", hairs=("#251612", "#12080a"), styles=("long", "short"))
    im = rain(im, 220 * S // 2, 31, alpha=130, length=120)
    finalize(im, "momento-2.jpg", W, H, v=0.55, seed=5)

def scene_cumple():  # momento-3: velas
    im = canvas(W, H, [(0, "#10081f"), (0.6, "#2a0f3a"), (1, "#5a1a3a")])
    im = bokeh(im, 28, ["#ffb347", "#ff7ab0", "#ffd9a0"], 24 * S, 80 * S, 100, 9, (0, 0, W * S, int(H * S * 0.55)))
    im = glow(im, W * S * 0.5, int(H * S * 0.72), 720 * S, "#ff9a3d", 0.8)
    d = ImageDraw.Draw(im)
    d.ellipse([W * S * 0.18, H * S * 0.84, W * S * 0.82, H * S * 1.0], fill=(70, 30, 60))
    d.rounded_rectangle([W * S * 0.27, H * S * 0.78, W * S * 0.73, H * S * 0.92], radius=30 * S, fill=(255, 220, 230))
    d.rounded_rectangle([W * S * 0.27, H * S * 0.78, W * S * 0.73, H * S * 0.815], radius=18 * S, fill=(255, 105, 150))
    im = couple(im, W * S * 0.5, int(H * S * 0.84), 620 * S, ["#ff8aa8", "#3a2c7a"], (0, 1), tilt=-14, gap=0.48, rim="#ffc36b", hairs=("#2a1a14", "#1a0f10"), styles=("bun", "short")) if False else im
    im = couple(im, W * S * 0.5, int(H * S * 0.9), 600 * S, ["#ff8aa8", "#3a2c7a"], (0, 1), tilt=14, gap=0.5, rim="#ffc36b", hairs=("#2a1a14", "#1a0f10"), styles=("bun", "short"))
    d = ImageDraw.Draw(im); d.rounded_rectangle([W * S * 0.2, H * S * 0.86, W * S * 0.8, H * S], radius=30 * S, fill=(255, 220, 230)); d.rounded_rectangle([W * S * 0.2, H * S * 0.86, W * S * 0.8, H * S * 0.885], radius=12 * S, fill=(255, 105, 150))
    im = candles(im, W * S * 0.5, int(H * S * 0.76), 5, 3, 120 * S)
    finalize(im, "momento-3.jpg", W, H, v=0.6, seed=6)

def scene_persona():  # persona con audífonos
    im = canvas(W, H, [(0, "#ff9a3d"), (0.5, "#ff4f6a"), (1, "#7a2a8a")], 70)
    im = glow(im, W * S * 0.3, H * S * 0.25, 640 * S, "#ffe08a", 0.9)
    im = bokeh(im, 18, ["#fff0c0", "#ffd36b", "#ff8ab0"], 30 * S, 90 * S, 90, 4)
    lay = person_layer(im.size, W * S * 0.5, int(H * S * 1.0), 840 * S, "#2a1a4a", SKINS[1], "#1a0f10", "long")
    im = paste_person(im, lay, 0, None, "#ffd29a")
    d = ImageDraw.Draw(im); cx = W * S * 0.5; hy = H * S * 1.0 - 840 * S + 126 * S
    d.arc([cx - 150 * S, hy - 150 * S, cx + 150 * S, hy + 130 * S], 195, 345, fill=(20, 14, 30), width=18 * S)
    for sx in (-1, 1): d.rounded_rectangle([cx + sx * 138 * S - 26 * S, hy - 24 * S, cx + sx * 138 * S + 26 * S, hy + 62 * S], radius=22 * S, fill=(255, 79, 154))
    finalize(im, "persona.jpg", W, H, v=0.45, seed=7)

def scene_playa(name, flip, seed):  # final-1 / final-2
    im = canvas(W, H, [(0, "#5a2aa8" if not flip else "#1c3a7a"), (0.42, "#ff6a9a" if not flip else "#4fb8d8"), (0.62, "#ffb36b" if not flip else "#ffe0a0"), (1, "#ffe6b0")])
    im = glow(im, W * S * (0.7 if not flip else 0.3), H * S * 0.55, 500 * S, "#fff6d0", 1.0)
    d = ImageDraw.Draw(im); d.rectangle([0, int(H * S * 0.62), W * S, H * S], fill=(24, 40, 90) if not flip else (20, 70, 100))
    for k in range(14):
        y = H * S * (0.64 + k * 0.012 + k * k * 0.0015); d.line([W * S * 0.1, y, W * S * 0.9, y], fill=(255, 220, 190, 40), width=S)
    d.rectangle([0, int(H * S * 0.9), W * S, H * S], fill=(210, 150, 120) if not flip else (190, 150, 110))
    im = couple(im, W * S * (0.4 if not flip else 0.6), int(H * S * 1.02), 700 * S, ["#ffffff", "#ff4f6a"] if not flip else ["#ffcf3f", "#2a3a8a"], (0, 1), tilt=8, rim="#ffd29a", hairs=("#2a1a14", "#1a0f10"), styles=("short", "long"))
    finalize(im, name, W, H, v=0.5, seed=seed)

def scene_poster():  # video-poster: haz de proyector
    im = canvas(W, H, [(0, "#0a0614"), (1, "#2a1050")])
    d = ImageDraw.Draw(im)
    beam = Image.new("RGBA", im.size, (0, 0, 0, 0)); bd = ImageDraw.Draw(beam)
    bd.polygon([(W * S * 0.5, H * S * 0.05), (W * S * 0.05, H * S * 0.85), (W * S * 0.95, H * S * 0.85)], fill=(255, 226, 170, 70))
    beam = beam.filter(ImageFilter.GaussianBlur(40 * S)); im = Image.alpha_composite(im.convert("RGBA"), beam).convert("RGB")
    d = ImageDraw.Draw(im); d.rounded_rectangle([W * S * 0.12, H * S * 0.3, W * S * 0.88, H * S * 0.7], radius=20 * S, outline=(255, 255, 255), width=6 * S)
    cx, cy = W * S * 0.5, H * S * 0.5
    d.polygon([(cx - 60 * S, cy - 90 * S), (cx - 60 * S, cy + 90 * S), (cx + 100 * S, cy)], fill=(255, 255, 255))
    finalize(im, "video-poster.jpg", W, H, v=0.5, seed=8)

def scene_misterio():  # quiz-intro: disco misterioso con "?" (no revela la respuesta del quiz)
    im = canvas(W, H, [(0, "#150a3d"), (0.55, "#4a1a9a"), (1, "#c23b8f")], 80)
    im = glow(im, W * S * 0.5, H * S * 0.42, 620 * S, "#ff9ad6", 0.85)
    im = bokeh(im, 24, ["#8fd8ff", "#ff7ab8", "#ffd36b", "#b58bff"], 22 * S, 70 * S, 110, 14, (0, 0, W * S, H * S))
    cx, cy, R = W * S * 0.5, H * S * 0.46, 330 * S
    lay = Image.new("RGBA", im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    d.ellipse([cx - R + 14 * S, cy - R + 26 * S, cx + R + 14 * S, cy + R + 26 * S], fill=(0, 0, 0, 120))   # sombra
    lay = lay.filter(ImageFilter.GaussianBlur(24 * S)); im = Image.alpha_composite(im.convert("RGBA"), lay).convert("RGB")
    d = ImageDraw.Draw(im)
    d.ellipse([cx - R, cy - R, cx + R, cy + R], fill=(14, 10, 26))
    for k in range(1, 46):  # surcos
        rr = R * (0.40 + 0.58 * k / 46); a = 26 + (k % 3) * 12
        d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], outline=(a + 18, a + 12, a + 34), width=max(1, S // 2 + 1))
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0)); sd = ImageDraw.Draw(sh)   # brillos del vinilo
    for ang in (28, 208):
        sd.pieslice([cx - R, cy - R, cx + R, cy + R], ang - 16, ang + 16, fill=(255, 255, 255, 46))
    sh = sh.filter(ImageFilter.GaussianBlur(10 * S)); im = Image.alpha_composite(im.convert("RGBA"), sh).convert("RGB")
    lab = vgrad(int(250 * S), int(250 * S), [(0, "#ff5ea8"), (0.35, "#ffd54d"), (0.6, "#4af0b4"), (1, "#a56bff")], 45)
    mk = Image.new("L", lab.size, 0); ImageDraw.Draw(mk).ellipse([0, 0, lab.size[0] - 1, lab.size[1] - 1], fill=255)
    im.paste(lab, (int(cx - 125 * S), int(cy - 125 * S)), mk)
    d = ImageDraw.Draw(im); f = font(INTER, 190 * S)
    d.text((cx, cy + 6 * S), "?", font=f, fill=(20, 12, 44), anchor="mm")
    d.ellipse([cx - 9 * S, cy - 9 * S, cx + 9 * S, cy + 9 * S], fill=(14, 10, 26)) if False else None
    for (x, y, s, rot) in ((0.14, 0.1, 120, -14), (0.86, 0.14, 90, 12), (0.1, 0.8, 100, 10), (0.9, 0.86, 130, -10)):  # signos flotantes
        t = Image.new("RGBA", (int(220 * S), int(220 * S)), (0, 0, 0, 0)); td = ImageDraw.Draw(t)
        td.text((110 * S, 110 * S), "?", font=font(INTER, s * S), fill=(255, 255, 255, 120), anchor="mm")
        t = t.rotate(rot, resample=Image.BICUBIC)
        pl = Image.new("RGBA", im.size, (0, 0, 0, 0)); pl.paste(t, (int(W * S * x - 110 * S), int(H * S * y - 110 * S)), t)
        im = Image.alpha_composite(im.convert("RGBA"), pl).convert("RGB")
    finalize(im, "quiz-intro.jpg", W, H, v=0.5, seed=13)

# ====================== FOTOMATÓN 4:3 ======================
BW, BH = 800, 600
def booth_photo(name, bg, skins, cols, hairs, tilts, moods, seed):
    im = canvas(BW, BH, [(0, bg[0]), (1, bg[1])], 100)
    im = glow(im, BW * S * 0.5, BH * S * 0.35, 520 * S, "#ffffff", 0.45)
    d = ImageDraw.Draw(im)
    for k in range(0, BW * S, 120 * S): d.line([k, 0, k - 60 * S, BH * S], fill=(255, 255, 255, 25), width=14 * S)
    xs = [BW * S * 0.37, BW * S * 0.63]
    styles = ("short", "long")
    for i, x in enumerate(xs):
        lay = person_layer(im.size, x, int(BH * S * 1.08), 520 * S, cols[i], SKINS[skins[i]], hairs[i], styles[i], True, moods[i])
        im = paste_person(im, lay, tilts[i], (x, BH * S * 1.2), "#fff0d0")
    finalize(im, name, BW, BH, g=8, v=0.35, seed=seed)

def booths():
    booth_photo("fotomaton-1.jpg", ("#ff6a9a", "#c42a6a"), (0, 1), ["#2a2a5c", "#ffd36b"], ("#2a1a14", "#3a1c12"), (12, -12), ("smile", "smile"), 41)
    booth_photo("fotomaton-2.jpg", ("#5ad6c8", "#1a7a9a"), (0, 1), ["#ff6a6a", "#2a2a5c"], ("#2a1a14", "#3a1c12"), (-6, 18), ("tongue", "smile"), 42)
    booth_photo("fotomaton-3.jpg", ("#ffd36b", "#ff8a3d"), (0, 1), ["#7a4dff", "#ffffff"], ("#2a1a14", "#3a1c12"), (20, 4), ("smile", "smile"), 43)
    booth_photo("fotomaton-4.jpg", ("#a68bff", "#5a2aa8"), (0, 1), ["#ffffff", "#ff4f7a"], ("#2a1a14", "#3a1c12"), (6, -6), ("smile", "tongue"), 44)

# ====================== PORTADAS DE CANCIONES (diseño propio) ======================
C = 640
def cover_base(stops, angle=90):
    return canvas(C, C, stops, angle)

def label(im, title, artist, col="#ffffff", pos="bottom", size=46):
    d = ImageDraw.Draw(im)
    f = font(INTER, size * S); f2 = font(INTERB, size * 0.5 * S)
    y = C * S - 150 * S if pos == "bottom" else 40 * S
    d.text((44 * S, y), title.upper(), font=f, fill=hexc(col))
    d.text((46 * S, y + size * 1.25 * S), artist.upper(), font=f2, fill=hexc(col) + (200,) if False else hexc(col))
    return im

def cover_runaway():
    im = cover_base([(0, "#12062e"), (0.5, "#6a1a8a"), (1, "#ff4f9a")])
    d = ImageDraw.Draw(im); hz = int(C * S * 0.58)
    im = glow(im, C * S / 2, hz, 380 * S, "#ffd36b", 0.9)
    d = ImageDraw.Draw(im); d.ellipse([C * S / 2 - 120 * S, hz - 220 * S, C * S / 2 + 120 * S, hz + 20 * S], fill=(255, 190, 110))
    for k in range(7): d.rectangle([C * S / 2 - 130 * S, hz - 120 * S + k * 20 * S, C * S / 2 + 130 * S, hz - 120 * S + k * 20 * S + k * 2.2 * S], fill=(110, 30, 130))
    d.rectangle([0, hz, C * S, C * S], fill=(24, 8, 52))
    for i in range(-9, 10): d.line([C * S / 2, hz, C * S / 2 + i * 150 * S, C * S], fill=(255, 79, 154), width=3 * S)
    for k in range(1, 10): y = hz + (k / 9) ** 2 * (C * S - hz); d.line([0, y, C * S, y], fill=(255, 79, 154), width=3 * S)
    im = label(im, "Run Away", "With Me · Carly Rae Jepsen", "#fff0f8", "top", 54)
    finalize(im, "cover-run-away-with-me.jpg", C, C, g=6, v=0.35, seed=51)

def cover_yellow():
    im = cover_base([(0, "#ffe14d"), (1, "#ffb300")], 60)
    im = glow(im, C * S * 0.5, C * S * 0.45, 520 * S, "#fff8c0", 0.9)
    d = ImageDraw.Draw(im); r = random.Random(5)
    for _ in range(70):
        x, y, s = r.randint(0, C * S), r.randint(0, C * S), r.choice([3, 5, 8]) * S
        d.ellipse([x - s, y - s, x + s, y + s], fill=(255, 255, 255))
    for k, rad in enumerate([150, 215, 280]): d.ellipse([C * S / 2 - rad * S, C * S * 0.45 - rad * S, C * S / 2 + rad * S, C * S * 0.45 + rad * S], outline=(255, 255, 255), width=3 * S)
    d.ellipse([C * S / 2 - 90 * S, C * S * 0.45 - 90 * S, C * S / 2 + 90 * S, C * S * 0.45 + 90 * S], fill=(255, 255, 255))
    im = label(im, "Yellow", "Coldplay", "#2a1a00", "bottom", 66)
    finalize(im, "cover-yellow.jpg", C, C, g=5, v=0.25, seed=52)

def cover_ophelia():
    im = cover_base([(0, "#0b3a4a"), (0.5, "#1a8a8a"), (1, "#f2c87a")])
    im = glow(im, C * S * 0.5, C * S * 0.3, 380 * S, "#ffe9b0", 0.9)
    d = ImageDraw.Draw(im)
    for k in range(9):
        y0 = C * S * (0.45 + k * 0.07); pts = [(x, y0 + 16 * S * math.sin(x / (50 * S) + k)) for x in range(0, C * S + 10, 10)]
        d.polygon(pts + [(C * S, C * S), (0, C * S)], fill=hexc(["#1a6a7a", "#16596a", "#124a5a", "#0f3c4a", "#0c3340", "#0a2a36", "#08222c", "#061a24", "#04141c"][k]))
    for t in range(60):
        x = C * S * (0.18 + 0.64 * t / 60); y = C * S * 0.62 + 20 * S * math.sin(t / 5)
        d.ellipse([x - 6 * S, y - 6 * S, x + 6 * S, y + 6 * S], fill=(255, 190, 220))
    # Ofelia: flores flotando
    for (x, y, s) in [(0.3, 0.7, 26), (0.5, 0.64, 34), (0.68, 0.74, 22), (0.4, 0.82, 18)]:
        for a in range(0, 360, 60):
            px, py = C * S * x + math.cos(math.radians(a)) * s * S * 0.8, C * S * y + math.sin(math.radians(a)) * s * S * 0.8
            d.ellipse([px - s * S * 0.55, py - s * S * 0.55, px + s * S * 0.55, py + s * S * 0.55], fill=(255, 205, 225))
        d.ellipse([C * S * x - s * S * 0.4, C * S * y - s * S * 0.4, C * S * x + s * S * 0.4, C * S * y + s * S * 0.4], fill=(255, 214, 90))
    im = label(im, "The Fate of Ophelia", "Taylor Swift", "#fff6e0", "top", 40)
    finalize(im, "cover-fate-of-ophelia.jpg", C, C, g=6, v=0.4, seed=53)

def cover_thunder():
    im = cover_base([(0, "#05050f"), (0.6, "#1a1050"), (1, "#3a1a8a")])
    im = glow(im, C * S * 0.5, C * S * 0.45, 420 * S, "#6a8aff", 0.7)
    d = ImageDraw.Draw(im); r = random.Random(3)
    for _ in range(26):
        x, y = r.randint(0, C * S), r.randint(0, C * S); d.line([x, y, x - 12 * S, y + 60 * S], fill=(120, 150, 255), width=2 * S)
    bolt = [(0.58, 0.06), (0.36, 0.5), (0.5, 0.5), (0.4, 0.94), (0.7, 0.4), (0.54, 0.4), (0.66, 0.06)]
    pts = [(C * S * x, C * S * y) for x, y in bolt]
    gl = Image.new("RGBA", im.size, (0, 0, 0, 0)); ImageDraw.Draw(gl).polygon(pts, fill=(160, 190, 255, 255)); gl = gl.filter(ImageFilter.GaussianBlur(26 * S))
    im = Image.alpha_composite(im.convert("RGBA"), gl).convert("RGB"); ImageDraw.Draw(im).polygon(pts, fill=(255, 246, 200))
    im = label(im, "Thunder", "Imagine Dragons", "#ffffff", "bottom", 66)
    finalize(im, "cover-thunder.jpg", C, C, g=6, v=0.4, seed=54)

def cover_juno():
    im = cover_base([(0, "#ff7a6a"), (0.55, "#ff4f9a"), (1, "#6a4dff")], 55)
    im = glow(im, C * S * 0.3, C * S * 0.3, 360 * S, "#fff0c0", 0.8)
    d = ImageDraw.Draw(im)
    for k, rad in enumerate([260, 200, 140, 80]):
        d.pieslice([C * S / 2 - rad * S, C * S * 0.82 - rad * S, C * S / 2 + rad * S, C * S * 0.82 + rad * S], 180, 360, fill=hexc(["#ffd36b", "#ff9a3d", "#ff4f6a", "#7a2aa8"][k]))
    d.ellipse([C * S * 0.74 - 34 * S, C * S * 0.42 - 34 * S, C * S * 0.74 + 34 * S, C * S * 0.42 + 34 * S], fill=(255, 255, 255))
    im = label(im, "Juno", "Sabrina Carpenter", "#ffffff", "top", 72)
    finalize(im, "cover-juno.jpg", C, C, g=5, v=0.25, seed=55)

def cover_years():
    im = cover_base([(0, "#06103a"), (0.6, "#1a2f7a"), (1, "#8a6ac8")])
    im = stars(im, 90, 9, 0.9)
    im = glow(im, C * S * 0.7, C * S * 0.28, 300 * S, "#fff0d0", 0.9)
    d = ImageDraw.Draw(im); d.ellipse([C * S * 0.7 - 70 * S, C * S * 0.28 - 70 * S, C * S * 0.7 + 70 * S, C * S * 0.28 + 70 * S], fill=(255, 244, 214)); d.ellipse([C * S * 0.7 - 30 * S, C * S * 0.28 - 90 * S, C * S * 0.7 + 110 * S, C * S * 0.28 + 50 * S], fill=(24, 40, 100))
    im = mountains(im, int(C * S * 0.74), "#1a2a66", 70 * S, 31)
    im = mountains(im, int(C * S * 0.84), "#0c1640", 60 * S, 32)
    im = label(im, "A Thousand Years", "Christina Perri", "#f4eaff", "top", 44)
    finalize(im, "cover-a-thousand-years.jpg", C, C, g=6, v=0.4, seed=56)

def cover_getaway():
    im = cover_base([(0, "#f4d8c6"), (1, "#d98a8a")], 60)
    d = ImageDraw.Draw(im)
    d.polygon([(0, 0), (C * S * 0.55, 0), (C * S * 0.45, C * S * 0.4), (C * S * 0.56, C * S * 0.7), (C * S * 0.42, C * S), (0, C * S)], fill=(60, 32, 70))
    d.polygon([(C * S * 0.58, 0), (C * S, 0), (C * S, C * S), (C * S * 0.45, C * S), (C * S * 0.59, C * S * 0.7), (C * S * 0.48, C * S * 0.4)], fill=(255, 106, 120))
    im = glow(im, C * S * 0.5, C * S * 0.5, 260 * S, "#fff0e0", 0.35)
    d = ImageDraw.Draw(im)
    for k in range(5): d.line([C * S * 0.5, C * S * 0.1, C * S * (0.45 + k * 0.025), C * S * 0.9], fill=(255, 240, 220), width=2 * S)
    im = label(im, "The One", "That Got Away · Katy Perry", "#fff6ee", "bottom", 66)
    finalize(im, "cover-the-one-that-got-away.jpg", C, C, g=6, v=0.35, seed=57)

def cover_plan(name, stops, kind, seed):
    im = cover_base(stops, 55); d = ImageDraw.Draw(im)
    im = glow(im, C * S * 0.6, C * S * 0.35, 380 * S, "#fff0c0", 0.7)
    d = ImageDraw.Draw(im)
    if kind == "moon":
        m = Image.new("L", im.size, 0); md = ImageDraw.Draw(m)
        md.ellipse([C * S * 0.5 - 150 * S, C * S * 0.4 - 150 * S, C * S * 0.5 + 150 * S, C * S * 0.4 + 150 * S], fill=255)
        md.ellipse([C * S * 0.5 - 70 * S, C * S * 0.4 - 190 * S, C * S * 0.5 + 230 * S, C * S * 0.4 + 110 * S], fill=0)
        im.paste(Image.new("RGB", im.size, (255, 244, 214)), (0, 0), m); d = ImageDraw.Draw(im)
        d.rounded_rectangle([C * S * 0.28, C * S * 0.72, C * S * 0.72, C * S * 0.78], radius=10 * S, fill=(255, 230, 200))
        for x in (0.34, 0.66): d.ellipse([C * S * x - 22 * S, C * S * 0.64 - 22 * S, C * S * x + 22 * S, C * S * 0.64 + 22 * S], fill=(255, 205, 120))
    else:
        im = mountains(im, int(C * S * 0.72), "#1a6a6a", 80 * S, 61); im = mountains(im, int(C * S * 0.8), "#0f3f4a", 70 * S, 62)
        d = ImageDraw.Draw(im); d.polygon([(C * S * 0.5, C * S * 0.8), (C * S * 0.46, C * S), (C * S * 0.54, C * S)], fill=(40, 40, 50))
        d.polygon([(C * S * 0.22, C * S * 0.32), (C * S * 0.74, C * S * 0.2), (C * S * 0.58, C * S * 0.46), (C * S * 0.5, C * S * 0.36)], fill=(255, 255, 255))
        d.polygon([(C * S * 0.5, C * S * 0.36), (C * S * 0.74, C * S * 0.2), (C * S * 0.52, C * S * 0.4)], fill=(210, 220, 235))
    finalize(im, name, C, C, g=5, v=0.3, seed=seed)

if __name__ == "__main__":
    scene_risas(); scene_planes(); scene_caos(); scene_viaje(); scene_lluvia(); scene_cumple(); scene_persona()
    scene_playa("final-1.jpg", False, 11); scene_playa("final-2.jpg", True, 12); scene_poster(); scene_misterio(); booths()
    cover_runaway(); cover_yellow(); cover_ophelia(); cover_thunder(); cover_juno(); cover_years(); cover_getaway()
    cover_plan("plan-1.jpg", [(0, "#ff9ab0"), (0.6, "#8a3dd0"), (1, "#2a1a6a")], "moon", 71)
    cover_plan("plan-2.jpg", [(0, "#ffd59a"), (0.5, "#ff7a6a"), (1, "#3a2a8a")], "plane", 72)
    print("listo:", len(os.listdir(OUT)), "archivos")
