"""Curated asset extraction and web optimization pipeline for lukasothen.com.

Reads raw assets from:
  - ./Portfolio Website/
  - C:/Users/lukas/OneDrive/Desktop/University of Waterloo/Co-op/2B/Inertia PD - Work/...
  - Public Google Site pages for Ramulus and Machined 2-Stroke

Writes web-ready assets into:
  - ./public/media/
  - ./public/docs/
  - ./scripts/_inspect/ (gitignored contact sheets for visual QA)

Strictly excludes BARL-E and any sensitive HR/offer/transcript files.
"""

from __future__ import annotations

import html
import io
import math
import os
import re
import shutil
import subprocess
import sys
import urllib.request
from collections import deque
from pathlib import Path
from typing import Iterable

import fitz  # PyMuPDF
from PIL import Image, ImageDraw, ImageFont, ImageOps
import pillow_heif

pillow_heif.register_heif_opener()

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "Portfolio Website"
COOP_INERTIA = Path(
    r"C:\Users\lukas\OneDrive\Desktop\University of Waterloo\Co-op\2B\Inertia PD - Work\Lukas Othen - Coop Work\Design Pics (1)"
)
PUB = ROOT / "public"
MEDIA = PUB / "media"
DOCS = PUB / "docs"
INSPECT = ROOT / "scripts" / "_inspect"

PORTFOLIO_PDF = SRC / "Resume" / "Lukas Othen - 2027 Engineering Portfolio.pdf"
RESUME_PDF = SRC / "Resume" / "(2026) Lukas Othen - Resume.pdf"


def ensure_dir(path: Path) -> Path:
    path.mkdir(parents=True, exist_ok=True)
    return path


def load_image(path: Path) -> Image.Image:
    with Image.open(path) as im:
        im = ImageOps.exif_transpose(im)
        return im.copy()


def resize_max(im: Image.Image, max_w: int, max_h: int | None = None) -> Image.Image:
    w, h = im.size
    scale = min(1.0, max_w / w)
    if max_h is not None:
        scale = min(scale, max_h / h)
    if scale < 1.0:
        im = im.resize((max(1, round(w * scale)), max(1, round(h * scale))), Image.Resampling.LANCZOS)
    return im


def save_webp(src_path: Path | Image.Image, dst_path: Path, max_w: int = 1400, quality: int = 84) -> bool:
    ensure_dir(dst_path.parent)
    if isinstance(src_path, Path):
        if not src_path.exists():
            print(f"[MISS] {src_path}")
            return False
        im = load_image(src_path)
    else:
        im = src_path
    im = resize_max(im, max_w)
    if im.mode in ("RGBA", "LA", "P"):
        im = im.convert("RGBA")
        # Composite onto dark ground only if mostly opaque; otherwise keep alpha in WebP
        extrema = im.getchannel("A").getextrema()
        if extrema[0] == 255:
            im = im.convert("RGB")
    else:
        im = im.convert("RGB")
    im.save(dst_path, "WEBP", quality=quality, method=6)
    kb = dst_path.stat().st_size / 1024
    print(f"[WEBP] {dst_path.relative_to(ROOT)} ({im.size[0]}x{im.size[1]}, {kb:.1f} KB)")
    return True


def remove_edge_white_bg(im: Image.Image, threshold: int = 238, feather_lo: int = 205) -> Image.Image:
    """Remove white studio background connected to image edges via BFS with soft edge feather."""
    rgba = im.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()
    visited = bytearray(w * h)
    bg = bytearray(w * h)
    q: deque[tuple[int, int]] = deque()

    def is_bg_candidate(r: int, g: int, b: int, a: int) -> bool:
        if a < 16:
            return True
        sat = max(r, g, b) - min(r, g, b)
        return r >= threshold and g >= threshold and b >= threshold and sat <= 24

    for x in range(w):
        for y in (0, h - 1):
            idx = y * w + x
            if not visited[idx] and is_bg_candidate(*px[x, y]):
                visited[idx] = 1
                bg[idx] = 1
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            idx = y * w + x
            if not visited[idx] and is_bg_candidate(*px[x, y]):
                visited[idx] = 1
                bg[idx] = 1
                q.append((x, y))

    while q:
        cx, cy = q.popleft()
        for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                idx = ny * w + nx
                if not visited[idx]:
                    r, g, b, a = px[nx, ny]
                    if is_bg_candidate(r, g, b, a):
                        visited[idx] = 1
                        bg[idx] = 1
                        q.append((nx, ny))

    # Zero alpha on background and gently feather 1px border pixels
    for y in range(h):
        for x in range(w):
            idx = y * w + x
            if bg[idx]:
                px[x, y] = (0, 0, 0, 0)
            else:
                adj_bg = False
                for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                    if 0 <= nx < w and 0 <= ny < h and bg[ny * w + nx]:
                        adj_bg = True
                        break
                if adj_bg:
                    r, g, b, a = px[x, y]
                    lum = (r + g + b) / 3.0
                    sat = max(r, g, b) - min(r, g, b)
                    if lum >= feather_lo and sat <= 30:
                        t = max(0.0, min(1.0, (threshold - lum) / max(1.0, threshold - feather_lo)))
                        px[x, y] = (r, g, b, int(a * t))
    return rgba


def trim_alpha(im: Image.Image, pad_frac: float = 0.04) -> Image.Image:
    rgba = im.convert("RGBA")
    bbox = rgba.getbbox()
    if not bbox:
        return rgba
    x0, y0, x1, y1 = bbox
    pw = int((x1 - x0) * pad_frac)
    ph = int((y1 - y0) * pad_frac)
    w, h = rgba.size
    return rgba.crop((max(0, x0 - pw), max(0, y0 - ph), min(w, x1 + pw), min(h, y1 + ph)))


def make_signature_transparent(src: Path, dst: Path) -> None:
    """Convert Lukas's white-on-black signature into crisp white ink on transparent alpha."""
    ensure_dir(dst.parent)
    im = load_image(src).convert("RGBA")
    px = im.load()
    w, h = im.size
    has_transparent = im.getchannel("A").getextrema()[0] < 200
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            lum = int(0.299 * r + 0.587 * g + 0.114 * b)
            if has_transparent:
                # Keep alpha, brighten stroke to crisp off-white
                if a > 12:
                    px[x, y] = (242, 243, 245, a)
                else:
                    px[x, y] = (0, 0, 0, 0)
            else:
                if lum < 24:
                    px[x, y] = (0, 0, 0, 0)
                else:
                    alpha = min(255, int((lum - 20) * 1.18))
                    px[x, y] = (242, 243, 245, alpha)
    im = trim_alpha(im, pad_frac=0.06)
    im = resize_max(im, 480)
    im.save(dst, "PNG", optimize=True)
    print(f"[PNG]  {dst.relative_to(ROOT)} ({im.size[0]}x{im.size[1]}, {dst.stat().st_size/1024:.1f} KB)")


def make_outline_transparent(src: Path, dst: Path) -> Image.Image:
    """Convert Hue-Dini white-on-black wireframe into crisp transparent overlay PNG."""
    ensure_dir(dst.parent)
    im = load_image(src).convert("RGBA")
    px = im.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            lum = max(r, g, b)
            if lum < 22:
                px[x, y] = (0, 0, 0, 0)
            else:
                alpha = min(255, int((lum - 16) * 1.25))
                px[x, y] = (232, 238, 246, alpha)
    im = resize_max(im, 1400)
    im.save(dst, "PNG", optimize=True)
    print(f"[PNG]  {dst.relative_to(ROOT)} ({im.size[0]}x{im.size[1]}, {dst.stat().st_size/1024:.1f} KB)")
    return im


def run_ffmpeg(args: list[str], label: str) -> bool:
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        print(f"[SKIP ffmpeg] {label}: ffmpeg not found on PATH")
        return False
    cmd = [ffmpeg, "-y", "-hide_banner", "-loglevel", "error"] + args
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        print(f"[ERR ffmpeg] {label}: {res.stderr.strip()}")
        return False
    print(f"[MP4]  {label}")
    return True


def make_contact_sheet(images: list[tuple[str, Path]], out_path: Path, cols: int = 4, thumb: tuple[int, int] = (320, 220)) -> None:
    valid = [(label, p) for label, p in images if p.exists()]
    if not valid:
        return
    ensure_dir(out_path.parent)
    rows = math.ceil(len(valid) / cols)
    pad = 12
    label_h = 24
    sheet = Image.new("RGB", (cols * (thumb[0] + pad) + pad, rows * (thumb[1] + label_h + pad) + pad), (18, 20, 24))
    draw = ImageDraw.Draw(sheet)
    font = ImageFont.load_default()
    for i, (label, path) in enumerate(valid):
        r, c = divmod(i, cols)
        x0 = pad + c * (thumb[0] + pad)
        y0 = pad + r * (thumb[1] + label_h + pad)
        draw.rectangle([x0, y0, x0 + thumb[0], y0 + thumb[1]], fill=(30, 33, 39), outline=(65, 70, 80))
        try:
            with Image.open(path) as im:
                im = im.convert("RGBA")
                bg = Image.new("RGBA", im.size, (26, 29, 35, 255))
                bg.alpha_composite(im)
                rgb = bg.convert("RGB")
                rgb.thumbnail((thumb[0] - 8, thumb[1] - 8), Image.Resampling.LANCZOS)
                ox = x0 + (thumb[0] - rgb.width) // 2
                oy = y0 + (thumb[1] - rgb.height) // 2
                sheet.paste(rgb, (ox, oy))
        except Exception as exc:
            draw.text((x0 + 8, y0 + 8), f"ERR: {exc}", fill=(255, 100, 100), font=font)
        short = label if len(label) <= 44 else label[:41] + "..."
        draw.text((x0 + 4, y0 + thumb[1] + 5), short, fill=(220, 224, 232), font=font)
    sheet.save(out_path, "JPEG", quality=86)
    print(f"[SHEET] {out_path.relative_to(ROOT)} ({len(valid)} items)")


def extract_pdf_embedded_images(doc: fitz.Document, page_index: int, out_dir: Path, prefix: str, min_dim: int = 180) -> list[Path]:
    """Extract unique high-res embedded images from a 0-indexed PDF page."""
    ensure_dir(out_dir)
    page = doc[page_index]
    seen_xrefs: set[int] = set()
    saved: list[Path] = []
    img_list = page.get_images(full=True)
    idx = 0
    for info in img_list:
        xref = info[0]
        if xref in seen_xrefs:
            continue
        seen_xrefs.add(xref)
        try:
            base = doc.extract_image(xref)
            w, h = base["width"], base["height"]
            if w < min_dim and h < min_dim:
                continue
            im = Image.open(io.BytesIO(base["image"]))
            # Skip tiny masks or solid single-color banners
            if im.width < min_dim or im.height < min_dim:
                continue
            idx += 1
            out_path = out_dir / f"{prefix}_{idx:02d}.webp"
            im = resize_max(im, 1400)
            if im.mode in ("RGBA", "LA", "P"):
                im = im.convert("RGBA")
                if im.getchannel("A").getextrema()[0] == 255:
                    im = im.convert("RGB")
            else:
                im = im.convert("RGB")
            im.save(out_path, "WEBP", quality=84, method=6)
            saved.append(out_path)
            print(f"[PDF-IMG] p{page_index+1} -> {out_path.relative_to(ROOT)} ({im.size[0]}x{im.size[1]}, {out_path.stat().st_size/1024:.1f} KB)")
        except Exception as exc:
            print(f"[WARN pdf img] p{page_index+1} xref={xref}: {exc}")
    return saved


def fetch_google_site_images(url: str, out_dir: Path, prefix: str, max_images: int = 8) -> list[Path]:
    """Fetch public lh3.googleusercontent.com images from Lukas's public Google Site page."""
    ensure_dir(out_dir)
    saved: list[Path] = []
    try:
        req = urllib.request.Request(
            url,
            headers={
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36"
            },
        )
        with urllib.request.urlopen(req, timeout=20) as resp:
            page_html = resp.read().decode("utf-8", errors="ignore")
    except Exception as exc:
        print(f"[WARN fetch] {url}: {exc}")
        return saved

    raw_urls = re.findall(r"https://lh3\.googleusercontent\.com/sitesv/[^\s\"'<>\\]+", page_html)
    # Deduplicate keeping longest base id
    unique: list[str] = []
    seen_keys: set[str] = set()
    for u in raw_urls:
        clean = html.unescape(u).replace("\\u003d", "=").replace("\\u0026", "&")
        base = re.sub(r"=[^/?&]+$", "", clean)
        if base in seen_keys:
            continue
        seen_keys.add(base)
        unique.append(f"{base}=w1400")

    print(f"[SITE] {prefix}: found {len(unique)} candidate images on {url}")
    idx = 0
    for img_url in unique:
        if idx >= max_images:
            break
        try:
            req = urllib.request.Request(img_url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=20) as r:
                data = r.read()
            if len(data) < 8000:
                continue
            im = Image.open(io.BytesIO(data))
            if im.width < 320 or im.height < 220:
                continue
            # Skip tiny logo strips
            if im.width > im.height * 4:
                continue
            idx += 1
            out_path = out_dir / f"{prefix}_{idx:02d}.webp"
            save_webp(im, out_path, max_w=1400, quality=84)
            saved.append(out_path)
        except Exception as exc:
            print(f"[WARN img dl] {img_url[:70]}: {exc}")
    return saved


def main() -> None:
    print("=== 1. Brand, Headshots & Docs ===")
    ensure_dir(DOCS)
    if RESUME_PDF.exists():
        shutil.copy2(RESUME_PDF, DOCS / "Lukas-Othen-Resume.pdf")
        print(f"[DOC]  docs/Lukas-Othen-Resume.pdf")
    if PORTFOLIO_PDF.exists():
        shutil.copy2(PORTFOLIO_PDF, DOCS / "Lukas-Othen-Engineering-Portfolio-2027.pdf")
        print(f"[DOC]  docs/Lukas-Othen-Engineering-Portfolio-2027.pdf")

    make_signature_transparent(SRC / "Headshots" / "Lukas Signature.png", MEDIA / "brand" / "signature.png")
    save_webp(SRC / "Header Photo.jpg", MEDIA / "brand" / "hero-e7.webp", max_w=1600, quality=85)
    save_webp(SRC / "FSAE Pictures" / "IMG_6533.JPG", MEDIA / "about" / "fsae-track.webp", max_w=1500, quality=85)
    save_webp(SRC / "Headshots" / "IMG_3241.jpeg", MEDIA / "about" / "headshot-main.webp", max_w=900, quality=86)
    save_webp(SRC / "Headshots" / "IMG_1410.HEIC", MEDIA / "about" / "portrait-1.webp", max_w=1100, quality=84)
    save_webp(SRC / "Headshots" / "IMG_3318.HEIC", MEDIA / "about" / "portrait-2.webp", max_w=1100, quality=84)

    print("\n=== 2. Neuralink ===")
    nlk = SRC / "NLK Pictures"
    nlk_th = nlk / "NLK - Thermals"
    save_webp(nlk_th / "img_3751.jpg", MEDIA / "neuralink" / "chamber-rig.webp", max_w=1500)
    save_webp(nlk_th / "img_3755.jpg", MEDIA / "neuralink" / "rig-closeup.webp", max_w=1400)
    save_webp(nlk_th / "img_3752_1024.jpg", MEDIA / "neuralink" / "chamber-overview.webp", max_w=1200)
    save_webp(nlk_th / "img_3768.png", MEDIA / "neuralink" / "thermal-grid-1.webp", max_w=1400)
    save_webp(nlk_th / "img_3769.png", MEDIA / "neuralink" / "thermal-grid-2.webp", max_w=1400)
    save_webp(nlk_th / "img_3770.png", MEDIA / "neuralink" / "thermal-grid-3.webp", max_w=1400)
    save_webp(nlk_th / "img_3771.png", MEDIA / "neuralink" / "thermal-grid-4.webp", max_w=1400)
    save_webp(nlk / "IMG_3686.HEIC", MEDIA / "neuralink" / "setup-1.webp", max_w=1400)
    save_webp(nlk / "IMG_3707.HEIC", MEDIA / "neuralink" / "setup-2.webp", max_w=1400)
    ensure_dir(MEDIA / "neuralink")
    run_ffmpeg(
        [
            "-i", str(nlk / "NLK - Thermal Dashboard Video.MP4"),
            "-t", "18",
            "-vf", "scale='min(1280,iw)':-2",
            "-c:v", "libx264", "-preset", "medium", "-crf", "27",
            "-pix_fmt", "yuv420p", "-an", "-movflags", "+faststart",
            str(MEDIA / "neuralink" / "thermal-dashboard.mp4"),
        ],
        "public/media/neuralink/thermal-dashboard.mp4",
    )

    print("\n=== 3. Hue-Dini ===")
    hd = SRC / "Hue-Dini" / "Good pictures"
    ensure_dir(MEDIA / "huedini")
    for view_name in ("Iso", "Front", "Side", "Top"):
        src_r = hd / f"Hue-Dini Renders - {view_name}.png"
        if src_r.exists():
            im = load_image(src_r)
            clean = remove_edge_white_bg(im, threshold=238, feather_lo=206)
            # Keep Iso uncropped so Outline matches framing closely? Check bounding boxes later
            clean = resize_max(clean, 1400)
            out_p = MEDIA / "huedini" / f"render-{view_name.lower()}.png"
            clean.save(out_p, "PNG", optimize=True)
            print(f"[PNG]  {out_p.relative_to(ROOT)} ({clean.size[0]}x{clean.size[1]}, {out_p.stat().st_size/1024:.1f} KB)")
    # Outline black + transparent alpha overlay
    save_webp(hd / "Hue-Dini Outline.png", MEDIA / "huedini" / "outline.webp", max_w=1400, quality=90)
    make_outline_transparent(hd / "Hue-Dini Outline.png", MEDIA / "huedini" / "outline-alpha.png")
    # Also save matching-canvas render from Screenshot 2026-12-29 221818.png (matches outline viewpoint!)
    ss_path = hd / "Screenshot 2026-12-29 221818.png"
    if ss_path.exists():
        im_ss = load_image(ss_path)
        clean_ss = remove_edge_white_bg(im_ss, threshold=238, feather_lo=204)
        clean_ss = resize_max(clean_ss, 1400)
        clean_ss.save(MEDIA / "huedini" / "render-hero-match.png", "PNG", optimize=True)
        print(f"[PNG]  public/media/huedini/render-hero-match.png ({clean_ss.size[0]}x{clean_ss.size[1]})")

    save_webp(hd / "IMG_4275.HEIC", MEDIA / "huedini" / "hardware-1.webp", max_w=1400)
    save_webp(hd / "IMG_4276.HEIC", MEDIA / "huedini" / "hardware-2.webp", max_w=1400)
    save_webp(hd / "IMG_4314.HEIC", MEDIA / "huedini" / "hardware-3.webp", max_w=1400)
    save_webp(hd / "Hue-Dini Self Test Before.png", MEDIA / "huedini" / "self-test-before.webp", max_w=1400)
    save_webp(hd / "Hue-Dini Self Test After.png", MEDIA / "huedini" / "self-test-after.webp", max_w=1400)
    save_webp(hd / "Hue-Dini Test Report.png", MEDIA / "huedini" / "test-report.webp", max_w=1400)

    run_ffmpeg(
        [
            "-i", str(hd / "Hue-Dini Rotary.gif"),
            "-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2",
            "-c:v", "libx264", "-preset", "medium", "-crf", "24",
            "-pix_fmt", "yuv420p", "-an", "-movflags", "+faststart",
            str(MEDIA / "huedini" / "rotary.mp4"),
        ],
        "public/media/huedini/rotary.mp4",
    )
    run_ffmpeg(
        [
            "-i", str(hd / "IMG_4303.MOV"),
            "-t", "12",
            "-vf", "scale='min(1280,iw)':-2",
            "-c:v", "libx264", "-preset", "medium", "-crf", "27",
            "-pix_fmt", "yuv420p", "-an", "-movflags", "+faststart",
            str(MEDIA / "huedini" / "demo.mp4"),
        ],
        "public/media/huedini/demo.mp4",
    )

    print("\n=== 4. FSAE ===")
    fsae = SRC / "FSAE Pictures"
    save_webp(fsae / "EL0A6853.jpg", MEDIA / "fsae" / "hero-upright.webp", max_w=1800, quality=86)
    save_webp(fsae / "IMG_6533.JPG", MEDIA / "fsae" / "car-action.webp", max_w=1500)
    save_webp(fsae / "IMG_6560.JPG", MEDIA / "fsae" / "car-pit.webp", max_w=1400)
    save_webp(fsae / "IMG_6751.JPG", MEDIA / "fsae" / "car-detail.webp", max_w=1400)
    for out_name, src_name in [
        ("hw-1808.webp", "IMG_1808.HEIC"),
        ("hw-1810.webp", "IMG_1810.HEIC"),
        ("hw-3144.webp", "IMG_3144.PNG"),
        ("hw-3209.webp", "IMG_3209.HEIC"),
        ("hw-3244.webp", "IMG_3244.HEIC"),
    ]:
        save_webp(fsae / src_name, MEDIA / "fsae" / out_name, max_w=1300)

    # Copy & render FSAE release engineering drawings
    ensure_dir(DOCS / "fsae")
    for dst_base, src_pdf in [
        ("front-right-upright", "(RELEASE) 26_SO016_Front_Right_Upright.pdf"),
        ("rear-right-upright", "26_SO023_Rear_Right_Upright.pdf"),
        ("rr-outboard-assembly", "26_SO500_RR_Outboard_Assembly.pdf"),
    ]:
        p = fsae / src_pdf
        if p.exists():
            shutil.copy2(p, DOCS / "fsae" / f"{dst_base}.pdf")
            d = fitz.open(p)
            pix = d[0].get_pixmap(matrix=fitz.Matrix(2.0, 2.0), alpha=False)
            im = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
            save_webp(im, MEDIA / "fsae" / f"drawing-{dst_base}.webp", max_w=1600, quality=86)
            d.close()

    print("\n=== 5. Desktop CNC Mill ===")
    cnc = SRC / "CNC Machine Pictures"
    for f in sorted(cnc.glob("*.HEIC")):
        save_webp(f, MEDIA / "cnc" / f"{f.stem.lower()}.webp", max_w=1300)

    print("\n=== 6. Inertia PD ===")
    inr = SRC / "Inertia Design Pictures"
    for f in sorted(inr.iterdir()):
        if f.suffix.lower() in (".jpg", ".jpeg", ".png", ".heic"):
            save_webp(f, MEDIA / "inertia" / f"src-{f.stem.lower()}.webp", max_w=1300)
    if COOP_INERTIA.exists():
        for i, f in enumerate(sorted(COOP_INERTIA.glob("*.png")), 1):
            save_webp(f, MEDIA / "inertia" / f"coop-design-{i}.webp", max_w=1300)

    print("\n=== 7. Toyota / TMMC ===")
    tmmc = SRC / "TMMC Pictures"
    for f in sorted(tmmc.iterdir()):
        if f.suffix.lower() in (".jpg", ".jpeg", ".png", ".heic") and "(1)" not in f.stem:
            save_webp(f, MEDIA / "tmmc" / f"{f.stem.lower()}.webp", max_w=1300)

    print("\n=== 8. North Star ===")
    ns = SRC / "North Star Pictures"
    save_webp(ns / "Frame Brace 1.PNG", MEDIA / "northstar" / "frame-brace-1.webp", max_w=1300)
    ns_picks = [
        "IMG_0702.HEIC", "IMG_0894.HEIC", "IMG_1033.HEIC", "IMG_1051.HEIC",
        "IMG_1188.HEIC", "IMG_1190.HEIC", "IMG_1266.HEIC", "IMG_1297.HEIC",
        "IMG_1306.HEIC", "IMG_1329.HEIC",
    ]
    for name in ns_picks:
        if (ns / name).exists():
            save_webp(ns / name, MEDIA / "northstar" / f"{Path(name).stem.lower()}.webp", max_w=1300)

    print("\n=== 9. Extract Visuals from 2027 Engineering Portfolio PDF ===")
    pdf_extracted: dict[str, list[Path]] = {}
    if PORTFOLIO_PDF.exists():
        doc = fitz.open(PORTFOLIO_PDF)
        pdf_extracted["about"] = extract_pdf_embedded_images(doc, 1, INSPECT / "pdf_about", "p2", min_dim=260)
        pdf_extracted["fsae"] = extract_pdf_embedded_images(doc, 2, MEDIA / "fsae" / "pdf", "fsae", min_dim=220)
        pdf_extracted["cnc"] = extract_pdf_embedded_images(doc, 3, MEDIA / "cnc" / "pdf", "cnc", min_dim=220)
        pdf_extracted["inertia"] = extract_pdf_embedded_images(doc, 4, MEDIA / "inertia" / "pdf", "inertia", min_dim=220)
        pdf_extracted["tmmc"] = extract_pdf_embedded_images(doc, 5, MEDIA / "tmmc" / "pdf", "tmmc", min_dim=220)
        pdf_extracted["northstar"] = extract_pdf_embedded_images(doc, 6, MEDIA / "northstar" / "pdf", "ns", min_dim=220)
        pdf_extracted["lego"] = extract_pdf_embedded_images(doc, 7, MEDIA / "archive" / "lego", "lego", min_dim=220)
        doc.close()

    print("\n=== 10. Fetch Archive Visuals from Public Google Site ===")
    ramulus_imgs = fetch_google_site_images(
        "https://sites.google.com/view/lukas-othen/projects/optimized-ramulus",
        MEDIA / "archive" / "ramulus",
        "ramulus",
        max_images=8,
    )
    twostroke_imgs = fetch_google_site_images(
        "https://sites.google.com/view/lukas-othen/projects/machined-2-stroke",
        MEDIA / "archive" / "twostroke",
        "twostroke",
        max_images=6,
    )

    print("\n=== 11. Build Inspection Contact Sheets ===")
    make_contact_sheet(
        [(p.name, p) for p in sorted((INSPECT / "pdf_about").glob("*.webp"))]
        + [(p.name, p) for p in sorted((MEDIA / "about").glob("*.webp"))],
        INSPECT / "sheet_about.jpg",
    )
    make_contact_sheet(
        [(str(p.relative_to(MEDIA / "fsae")), p) for p in sorted((MEDIA / "fsae").rglob("*.webp"))],
        INSPECT / "sheet_fsae.jpg",
    )
    make_contact_sheet(
        [(str(p.relative_to(MEDIA / "cnc")), p) for p in sorted((MEDIA / "cnc").rglob("*.webp"))],
        INSPECT / "sheet_cnc.jpg",
    )
    make_contact_sheet(
        [(str(p.relative_to(MEDIA / "inertia")), p) for p in sorted((MEDIA / "inertia").rglob("*.webp"))],
        INSPECT / "sheet_inertia.jpg",
    )
    make_contact_sheet(
        [(str(p.relative_to(MEDIA / "tmmc")), p) for p in sorted((MEDIA / "tmmc").rglob("*.webp"))],
        INSPECT / "sheet_tmmc.jpg",
    )
    make_contact_sheet(
        [(str(p.relative_to(MEDIA / "northstar")), p) for p in sorted((MEDIA / "northstar").rglob("*.webp"))],
        INSPECT / "sheet_northstar.jpg",
    )
    make_contact_sheet(
        [(str(p.relative_to(MEDIA / "archive")), p) for p in sorted((MEDIA / "archive").rglob("*.webp"))]
        + [(f"hd/{p.name}", p) for p in sorted((MEDIA / "huedini").iterdir()) if p.suffix in (".png", ".webp")],
        INSPECT / "sheet_archive_huedini.jpg",
    )
    make_contact_sheet(
        [(p.name, p) for p in sorted((MEDIA / "neuralink").glob("*.webp"))],
        INSPECT / "sheet_neuralink.jpg",
    )

    total_mb = sum(f.stat().st_size for f in PUB.rglob("*") if f.is_file()) / (1024 * 1024)
    print(f"\n=== DONE: public/ total size = {total_mb:.2f} MB ===")
    print(f"Archive fetched: ramulus={len(ramulus_imgs)}, twostroke={len(twostroke_imgs)}")


if __name__ == "__main__":
    main()
