"""Download the demo photos and album artwork; keep all runtime assets local.

Run from any directory: python tools/download_assets.py
Requires Pillow. Originals are backed up before replacement.
"""
import hashlib
import io
import json
from pathlib import Path
import re
import urllib.parse
import urllib.request
import zipfile
from concurrent.futures import ThreadPoolExecutor

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "img"
PHOTOS = [
    ("genero-1.jpg", 14107464, "Edward Eyer", "Risas y café"),
    ("genero-2.jpg", 8351185, "Mikhail Nilov", "Una cita por un café"),
    ("genero-3.jpg", 19750592, "Alina Rossoshanska", "Abrazos bajo la lluvia"),
    ("momento-1.jpg", 8367672, "August de Richelieu", "Viaje en carretera"),
    ("momento-2.jpg", 27081768, "Anastasia Nagibina", "La noche de la lluvia"),
    ("momento-3.jpg", 25956380, "Ylanite Koppens", "Velas de cumpleaños"),
    ("persona.jpg", 3394668, "Sound On", "Tu persona y su música"),
    ("final-1.jpg", 20257972, "Bonaventure Fernandez", "Juntos al atardecer"),
    ("final-2.jpg", 5034370, "Anna Shvets", "De la mano en la playa"),
    ("fotomaton-1.jpg", 27087113, "Helena Lopes", "Selfie en pareja"),
    ("fotomaton-2.jpg", 27086319, "Helena Lopes", "Un abrazo para la cámara"),
    ("fotomaton-3.jpg", 8351185, "Mikhail Nilov", "Una cita con café"),   # misma foto que genero-2, recortada en 4:3
    ("fotomaton-4.jpg", 3851281, "Andrea Piacquadio", "Sonrisas en la terraza"),
    ("plan-1.jpg", 34429971, "Nadin Sh", "Una cena a la luz de las velas"),
    ("plan-2.jpg", 7235565, "Nataliya Vaitkevich", "Una escapada sin plan"),
    ("quiz-intro.jpg", 3786512, "Andrea Piacquadio", "Escucha tu canción favorita"),
    ("video-poster.jpg", 5967551, "cottonbro studio", "Recuerdos con música"),
]
# Recorte vertical/horizontal de ImageOps.fit (0 = arriba/izquierda, 1 = abajo/derecha); por defecto, centrado.
CENTERING = {"fotomaton-3.jpg": (0.5, 0.3)}      # deja ver las dos caras y la taza
NOTES = {"fotomaton-3.jpg": "Recorte 4:3 de la misma foto que genero-2.jpg."}
SONGS = [
    ("run-away-with-me", "Run Away With Me", "Carly Rae Jepsen", None),
    ("yellow", "Yellow", "Coldplay", "Parachutes"),
    ("fate-of-ophelia", "The Fate of Ophelia", "Taylor Swift", "The Life of a Showgirl"),
    ("thunder", "Thunder", "Imagine Dragons", "Evolve"),
    ("juno", "Juno", "Sabrina Carpenter", "Short n' Sweet"),
    ("a-thousand-years", "A Thousand Years", "Christina Perri", None),
    ("the-one-that-got-away", "The One That Got Away", "Katy Perry", "Teenage Dream"),
]


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "NuestroWrappedDemo/1.0"})
    with urllib.request.urlopen(req, timeout=45) as response:
        return response.read()


def photo(item):
    name, photo_id, author, description = item
    url = f"https://images.pexels.com/photos/{photo_id}/pexels-photo-{photo_id}.jpeg?auto=compress&cs=tinysrgb&w=1400&q=85"
    return name, fetch(url), {
        "type": "stock_photo", "author": author, "description": description,
        "source": f"https://www.pexels.com/photo/{photo_id}/",
        "download_url": url, "license": "https://www.pexels.com/license/",
    }


def cover(item):
    slug, title, artist, album = item
    query = urllib.parse.urlencode({"term": f"{artist} {title}", "entity": "song", "limit": 20})
    results = json.loads(fetch("https://itunes.apple.com/search?" + query))["results"]
    matches = [r for r in results if r.get("artistName", "").casefold() == artist.casefold()
               and r.get("trackName", "").casefold() == title.casefold()
               and (album is None or r.get("collectionName") == album)]
    if not matches:
        raise ValueError(f"No exact artwork match for {artist}: {title}")
    track = matches[0]
    url = re.sub(r"/100x100bb\.jpg$", "/800x800bb.jpg", track["artworkUrl100"])
    return f"cover-{slug}.jpg", fetch(url), {
        "type": "album_artwork", "title": title, "artist": artist,
        "album": track["collectionName"], "source": track["trackViewUrl"],
        "download_url": url, "rights": "Artwork belongs to its respective rights holders.",
    }


def main():
    # Validate every download before replacing any existing file.
    with ThreadPoolExecutor(max_workers=6) as pool:
        downloads = list(pool.map(photo, PHOTOS)) + list(pool.map(cover, SONGS))
    prepared, sources = {}, []
    for name, data, source in downloads:
        with Image.open(io.BytesIO(data)) as original:
            original.load()
            image = ImageOps.exif_transpose(original).convert("RGB")
        if min(image.size) < 600:
            raise ValueError(f"Image too small: {name}: {image.size}")
        size = (800, 800) if name.startswith("cover-") or name.startswith("plan-") else ((800, 600) if name.startswith("fotomaton-") else (900, 1125))
        image = ImageOps.fit(image, size, method=Image.Resampling.LANCZOS, centering=CENTERING.get(name, (0.5, 0.5)))
        buf = io.BytesIO()
        image.save(buf, "JPEG", quality=88, optimize=True, progressive=True)
        prepared[name] = buf.getvalue()
        sources.append({"file": name, **source, **({"note": NOTES[name]} if name in NOTES else {}), "width": size[0], "height": size[1],
                        "sha256": hashlib.sha256(prepared[name]).hexdigest()})
    backup = ROOT / ".asset-backups" / "original-images.zip"
    if not backup.exists():
        backup.parent.mkdir(exist_ok=True)
        with zipfile.ZipFile(backup, "w", zipfile.ZIP_DEFLATED) as archive:
            for name in prepared:
                if (OUT / name).exists():
                    archive.write(OUT / name, name)
    for name, data in prepared.items():
        path = OUT / name
        tmp = path.with_suffix(".download")
        tmp.write_bytes(data)
        tmp.replace(path)
    (OUT / "sources.json").write_text(json.dumps({"photos_are_demo_stock": True, "assets": sources}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Downloaded and verified {len(prepared)} images ({sum(map(len, prepared.values())) / 1024 / 1024:.2f} MB)")


if __name__ == "__main__":
    main()
