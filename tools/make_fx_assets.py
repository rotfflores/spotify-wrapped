"""Genera las calcomanías «cromadas» de Nuestro Wrapped (assets/fx/*.webp).

Son formas propias (corazón, destello, flor, anillo, rayo, nota, disco) infladas como globos y teñidas con una
paleta de mapa térmico, para dar el aspecto de objetos 3D iridiscentes de las pantallas de cierre.
No usan ningún recurso de terceros. Uso:  python3 tools/make_fx_assets.py
Requiere Pillow y numpy.
"""
import math
import os

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "fx")
S = 640            # lienzo de trabajo (se reduce a la mitad al guardar)
FINAL = 320


def canvas():
    return Image.new("L", (S, S), 0)


def heart_points(n=360, scale=0.92):
    pts = []
    for i in range(n):
        t = 2 * math.pi * i / n
        x = 16 * math.sin(t) ** 3
        y = 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)
        pts.append((S / 2 + x * S * scale / 36, S / 2 - y * S * scale / 36 - S * 0.02))
    return pts


def shape(name):
    im = canvas()
    d = ImageDraw.Draw(im)
    if name == "heart":
        d.polygon(heart_points(), fill=255)
    elif name == "spark":
        pts = []
        for i in range(400):
            t = 2 * math.pi * i / 400
            r = S * 0.46
            pts.append((S / 2 + r * math.cos(t) ** 3, S / 2 + r * math.sin(t) ** 3))
        d.polygon(pts, fill=255)
        d.ellipse([S * .33, S * .33, S * .67, S * .67], fill=255)
    elif name == "flower":
        r = S * 0.19
        for k in range(5):
            a = -math.pi / 2 + k * 2 * math.pi / 5
            cx, cy = S / 2 + math.cos(a) * S * 0.25, S / 2 + math.sin(a) * S * 0.25
            d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=255)
        d.ellipse([S * .34, S * .34, S * .66, S * .66], fill=255)
    elif name == "ring":
        d.ellipse([S * .06, S * .06, S * .94, S * .94], fill=255)
        d.ellipse([S * .34, S * .34, S * .66, S * .66], fill=0)
    elif name == "bolt":
        d.polygon([(S * .62, S * .04), (S * .2, S * .56), (S * .46, S * .56), (S * .36, S * .96), (S * .82, S * .4), (S * .55, S * .4)], fill=255)
    elif name == "note":
        d.ellipse([S * .14, S * .6, S * .52, S * .88], fill=255)
        d.rectangle([S * .44, S * .12, S * .56, S * .76], fill=255)
        flag = [(S * .5, S * .1)] + [(S * (.5 + .34 * math.sin(t / 10 * math.pi / 1.15)), S * (.1 + .42 * (t / 10) ** 1.1 + .02 * math.sin(t))) for t in range(1, 11)]
        flag += [(S * (.5 + .1 * math.sin((10 - t) / 10 * math.pi / 1.15)), S * (.3 + .36 * ((10 - t) / 10) ** 1.1)) for t in range(0, 11)]
        d.polygon(flag, fill=255)
    elif name == "disc":
        d.ellipse([S * .05, S * .05, S * .95, S * .95], fill=255)
        d.ellipse([S * .4, S * .4, S * .6, S * .6], fill=0)
    return im


def blur(arr, sigma):
    """Desenfoque gaussiano en coma flotante (FFT) para evitar bandas por cuantización de 8 bits."""
    a = np.asarray(arr, np.float32)
    h, w = a.shape
    ky = np.fft.fftfreq(h)[:, None]
    kx = np.fft.rfftfreq(w)[None, :]
    g = np.exp(-2 * (np.pi ** 2) * (sigma ** 2) * (kx ** 2 + ky ** 2)).astype(np.float32)
    return np.fft.irfft2(np.fft.rfft2(a) * g, s=a.shape).astype(np.float32)


# paleta cíclica de «mapa térmico cromado»
STOPS = [
    (0.00, (40, 70, 255)), (0.10, (96, 80, 245)), (0.20, (214, 70, 170)), (0.30, (255, 84, 56)), (0.40, (255, 150, 52)),
    (0.50, (255, 226, 96)), (0.60, (104, 214, 96)), (0.70, (36, 200, 190)), (0.80, (110, 224, 250)), (0.90, (150, 120, 250)), (1.00, (40, 70, 255)),
]


def palette(t):
    t = np.mod(t, 1.0)
    out = np.zeros(t.shape + (3,), np.float32)
    for (p0, c0), (p1, c1) in zip(STOPS[:-1], STOPS[1:]):
        m = (t >= p0) & (t <= p1)
        k = ((t - p0) / (p1 - p0))[m][:, None]
        out[m] = np.array(c0, np.float32) * (1 - k) + np.array(c1, np.float32) * k
    return out


def render(name, phase=0.0, freq=1.0):
    mask_img = shape(name)
    M = np.asarray(mask_img).astype(np.float32) / 255.0
    # altura: suma de máscaras desenfocadas a varias escalas = globo inflado
    H = 0.55 * blur(M, S * 0.010) + 0.9 * blur(M, S * 0.03) + 1.2 * blur(M, S * 0.07) + 0.9 * blur(M, S * 0.14)
    H = H / H.max()
    H = np.power(H, 0.9) * M
    gy, gx = np.gradient(blur(H, S * 0.004))
    k = S * 0.55
    nx, ny = -gx * k, -gy * k
    nz = np.ones_like(nx)
    n = np.sqrt(nx * nx + ny * ny + nz * nz)
    nx, ny, nz = nx / n, ny / n, nz / n
    fres = 1 - nz
    dirv = 0.5 + 0.5 * (nx * math.cos(-0.9) + ny * math.sin(-0.9))
    t = (0.95 * np.power(fres, 0.75) + 0.55 * dirv + 0.10 * np.sin(7 * fres)) * freq + phase
    col = palette(t)
    # luz: difusa suave + brillo especular blanco + borde luminoso
    L = np.array([-0.45, -0.6, 0.66], np.float32); L /= np.linalg.norm(L)
    diff = np.clip(nx * L[0] + ny * L[1] + nz * L[2], 0, 1)
    col *= (0.62 + 0.5 * diff)[..., None]
    rx, ry, rz = 2 * diff * nx - L[0], 2 * diff * ny - L[1], 2 * diff * nz - L[2]
    spec = np.power(np.clip(rz, 0, 1), 38)
    rim = np.power(np.clip(fres * 1.6, 0, 1), 3) * 0.32
    col = col + (spec * 235)[..., None] + (rim * 255)[..., None] * np.array([.7, .85, 1.0], np.float32)
    col = np.clip(col, 0, 255).astype(np.uint8)
    alpha = np.asarray(mask_img.filter(ImageFilter.GaussianBlur(0.7)))
    rgba = np.dstack([col, alpha])
    im = Image.fromarray(rgba, "RGBA").resize((FINAL, FINAL), Image.LANCZOS)
    return im


def main():
    os.makedirs(OUT, exist_ok=True)
    specs = [("heart", 0.0, 1.0), ("spark", 0.28, 1.0), ("flower", 0.5, 1.0), ("ring", 0.74, 1.0), ("bolt", 0.12, 1.0), ("note", 0.4, 1.0), ("disc", 0.62, 1.0)]
    for name, ph, fr in specs:
        im = render(name, ph, fr)
        p = os.path.join(OUT, f"chrome-{name}.webp")
        im.save(p, "WEBP", quality=88, method=6)
        print(p, os.path.getsize(p) // 1024, "KB")


if __name__ == "__main__":
    main()
