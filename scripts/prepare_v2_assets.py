"""V2 media upgrade script for lukasothen.com.

Generates:
1. Razor-thin (1-1.5px) Hue-Dini CAD wireframe aligned pixel-for-pixel to render-hero-match.png
2. Regenerated render-iso.png (transparent bg) for the unified 4-view CAD carousel
3. Labelled Construction Check N2 design slides (pages 12, 13, 14, 15, 18, 19)
4. Copied Hue-Dini-Symposium.pdf + preview cover/specs/results .webp thumbnails
5. Optimized Personal Stuff photos under public/media/personal/

Also writes wireframe side-by-side comparison to %TEMP%/wireframe_check.jpg for visual inspection.
"""

from __future__ import annotations

import os
import shutil
import sys
from pathlib import Path

import numpy as np
import pymupdf
from PIL import Image, ImageOps
import pillow_heif

pillow_heif.register_heif_opener()

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
from prepare_assets import load_image, remove_edge_white_bg, resize_max, save_webp

SRC = ROOT / "Portfolio Website"
HD = SRC / "Hue-Dini"
HD_GOOD = HD / "Good pictures"
PERSONAL = SRC / "Personal Stuff"
PUB = ROOT / "public"
MEDIA_HD = PUB / "media" / "huedini"
SLIDES_DIR = MEDIA_HD / "slides"
PERS_DIR = PUB / "media" / "personal"
DOCS = PUB / "docs"


def zhang_suen_thin(binary: np.ndarray, max_iters: int = 30) -> np.ndarray:
    """Fast vectorized Zhang-Suen morphological skeletonization to 1px lines."""
    img = (binary > 0).astype(np.uint8)
    for _ in range(max_iters):
        changed = False
        for step in (0, 1):
            p2 = np.roll(img, 1, axis=0)
            p3 = np.roll(np.roll(img, 1, axis=0), -1, axis=1)
            p4 = np.roll(img, -1, axis=1)
            p5 = np.roll(np.roll(img, -1, axis=0), -1, axis=1)
            p6 = np.roll(img, -1, axis=0)
            p7 = np.roll(np.roll(img, -1, axis=0), 1, axis=1)
            p8 = np.roll(img, 1, axis=1)
            p9 = np.roll(np.roll(img, 1, axis=0), 1, axis=1)

            neighbors = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9
            transitions = (
                ((p2 == 0) & (p3 == 1)).astype(np.uint8)
                + ((p3 == 0) & (p4 == 1)).astype(np.uint8)
                + ((p4 == 0) & (p5 == 1)).astype(np.uint8)
                + ((p5 == 0) & (p6 == 1)).astype(np.uint8)
                + ((p6 == 0) & (p7 == 1)).astype(np.uint8)
                + ((p7 == 0) & (p8 == 1)).astype(np.uint8)
                + ((p8 == 0) & (p9 == 1)).astype(np.uint8)
                + ((p9 == 0) & (p2 == 1)).astype(np.uint8)
            )

            cond_base = (img == 1) & (neighbors >= 2) & (neighbors <= 6) & (transitions == 1)
            if step == 0:
                cond = cond_base & ((p2 * p4 * p6) == 0) & ((p4 * p6 * p8) == 0)
            else:
                cond = cond_base & ((p2 * p4 * p8) == 0) & ((p2 * p6 * p8) == 0)

            # Protect border
            cond[0, :] = False
            cond[-1, :] = False
            cond[:, 0] = False
            cond[:, -1] = False

            if np.any(cond):
                img[cond] = 0
                changed = True
        if not changed:
            break
    return img


def build_thin_wireframe() -> None:
    """Create a delicate, razor-crisp ~1.25px technical line wireframe aligned to render-hero-match.png."""
    src_outline = HD_GOOD / "Hue-Dini Outline.png"
    src_render = HD_GOOD / "Screenshot 2026-12-29 221818.png"

    # Load raw outline (white lines on black)
    raw_o = load_image(src_outline).convert("L")
    arr_o = np.array(raw_o)
    # Threshold to binary line mask (use modest threshold to preserve subtle interior lines)
    bin_o = (arr_o >= 85).astype(np.uint8)

    # First skeletonize at native outline resolution, then upscale cleanly using distance/soft AA?
    # Actually better: upscale 2x with Lanczos, threshold crisp, skeletonize -> exact ~1px crisp vector-like strokes!
    CW, CH, PAD = 1360, 900, 44
    max_w, max_h = CW - PAD * 2, CH - PAD * 2

    # Compute exact tight bounding boxes
    ys, xs = np.where(bin_o > 0)
    ob = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
    o_crop = raw_o.crop(ob)

    # Render matched silhouette
    r_im = remove_edge_white_bg(load_image(src_render), threshold=238, feather_lo=204)
    rb = r_im.getbbox()
    r_crop = r_im.crop(rb)

    def place_centered_rgba(im: Image.Image) -> Image.Image:
        canvas = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))
        scale = min(max_w / im.width, max_h / im.height)
        nw, nh = round(im.width * scale), round(im.height * scale)
        rs = im.resize((nw, nh), Image.Resampling.LANCZOS)
        canvas.paste(rs, ((CW - nw) // 2, (CH - nh) // 2), rs)
        return canvas

    def place_centered_l(im: Image.Image) -> Image.Image:
        canvas = Image.new("L", (CW, CH), 0)
        scale = min(max_w / im.width, max_h / im.height)
        nw, nh = round(im.width * scale), round(im.height * scale)
        rs = im.resize((nw, nh), Image.Resampling.LANCZOS)
        canvas.paste(rs, ((CW - nw) // 2, (CH - nh) // 2))
        return canvas

    r_aligned = place_centered_rgba(r_crop)
    o_aligned_l = place_centered_l(o_crop)

    # Skeletonize the aligned outline at 1360x900 so lines are razor thin (~1px)!
    arr_aligned = np.array(o_aligned_l)
    skel = zhang_suen_thin((arr_aligned >= 110).astype(np.uint8), max_iters=24)

    # Add a very soft 0.35-opacity 4-neighbor anti-alias fringe so lines look vector-smooth (~1.25px), not jagged
    up = np.roll(skel, 1, axis=0)
    dn = np.roll(skel, -1, axis=0)
    lt = np.roll(skel, 1, axis=1)
    rt = np.roll(skel, -1, axis=1)
    fringe = ((up | dn | lt | rt) & (skel == 0)).astype(np.float32)

    alpha = np.clip(skel.astype(np.float32) * 0.92 + fringe * 0.24, 0.0, 1.0)
    # Keep faint secondary edges from soft original lines? No, keep ultra-clean drafting ink!
    alpha_u8 = (alpha * 255).astype(np.uint8)

    rgba = np.zeros((CH, CW, 4), dtype=np.uint8)
    # Crisp architectural cool-white/ice blueprint stroke
    rgba[..., 0] = 216
    rgba[..., 1] = 228
    rgba[..., 2] = 240
    rgba[..., 3] = alpha_u8
    out_o = Image.fromarray(rgba, mode="RGBA")

    out_o.save(MEDIA_HD / "outline-alpha.png", "PNG", optimize=True)
    r_aligned.save(MEDIA_HD / "render-hero-match.png", "PNG", optimize=True)
    print(f"[WIRE] outline-alpha.png ({(MEDIA_HD/'outline-alpha.png').stat().st_size/1024:.1f} KB, skel px={int(skel.sum())})")

    # Also save crisp dark-bg preview for secret tile #4 if needed
    dark = Image.new("RGBA", (CW, CH), (10, 13, 19, 255))
    dark.alpha_composite(out_o)
    dark.convert("RGB").save(MEDIA_HD / "outline.webp", "WEBP", quality=90, method=6)

    # Save visual check to %TEMP%/wireframe_check.jpg (left: wireframe alone on dark, right: overlay on render)
    check = Image.new("RGB", (CW, CH // 2), (10, 13, 19))
    left = dark.convert("RGB").resize((CW // 2, CH // 2), Image.Resampling.LANCZOS)
    ov = Image.new("RGBA", (CW, CH), (10, 13, 19, 255))
    ov.alpha_composite(r_aligned)
    tint = out_o.copy()
    tarr = np.array(tint)
    mask = tarr[..., 3] > 20
    tarr[mask, 0] = 255
    tarr[mask, 1] = 196
    tarr[mask, 2] = 88
    ov.alpha_composite(Image.fromarray(tarr, "RGBA"))
    right = ov.convert("RGB").resize((CW // 2, CH // 2), Image.Resampling.LANCZOS)
    check.paste(left, (0, 0))
    check.paste(right, (CW // 2, 0))
    check_path = Path(os.environ["TEMP"]) / "wireframe_check.jpg"
    check.save(check_path, "JPEG", quality=88)
    print(f"[CHECK] {check_path}")


def regenerate_render_iso() -> None:
    src_iso = HD_GOOD / "Hue-Dini Renders - Iso.png"
    if src_iso.exists():
        clean = remove_edge_white_bg(load_image(src_iso), threshold=238, feather_lo=206)
        clean = resize_max(clean, 1400)
        out_p = MEDIA_HD / "render-iso.png"
        clean.save(out_p, "PNG", optimize=True)
        print(f"[PNG]  render-iso.png ({clean.size[0]}x{clean.size[1]}, {out_p.stat().st_size/1024:.1f} KB)")


def export_construction_check_slides() -> None:
    pdf_path = HD / "ME380 Group 8 - Construction Check N2.pdf"
    SLIDES_DIR.mkdir(parents=True, exist_ok=True)
    doc = pymupdf.open(pdf_path)
    picks = [
        (12, "slide-12-axes.webp"),
        (13, "slide-13-side.webp"),
        (14, "slide-14-top.webp"),
        (15, "slide-15-endeffector.webp"),
        (18, "slide-18-architecture.webp"),
        (19, "slide-19-ebox.webp"),
    ]
    for page_num, fname in picks:
        pix = doc[page_num - 1].get_pixmap(matrix=pymupdf.Matrix(2.0, 2.0), alpha=False)
        im = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
        save_webp(im, SLIDES_DIR / fname, max_w=1600, quality=86)
    doc.close()


def export_symposium_pdf() -> None:
    src_pdf = HD / "ME380 Group 8 - Symposium.pdf"
    DOCS.mkdir(parents=True, exist_ok=True)
    dst_pdf = DOCS / "Hue-Dini-Symposium.pdf"
    shutil.copy2(src_pdf, dst_pdf)
    print(f"[DOC]  docs/Hue-Dini-Symposium.pdf ({dst_pdf.stat().st_size/1024/1024:.2f} MB)")

    doc = pymupdf.open(src_pdf)
    for page_num, fname in [(1, "symposium-cover.webp"), (7, "symposium-specs.webp"), (10, "symposium-results.webp")]:
        pix = doc[page_num - 1].get_pixmap(matrix=pymupdf.Matrix(2.0, 2.0), alpha=False)
        im = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
        save_webp(im, MEDIA_HD / fname, max_w=1400, quality=85)
    doc.close()


def export_personal_photos() -> None:
    PERS_DIR.mkdir(parents=True, exist_ok=True)
    picks = [
        ("IMG_7213.JPG", "lmp-zignyl.webp", 1400),
        ("IMG_7432.JPG", "lmp-red.webp", 1400),
        ("IMG_7504.JPG", "lmp-orange.webp", 1400),
        ("IMG_6370.JPG", "waterski.webp", 1200),
        ("IMG_7840_SnapseedCopy.JPG", "italy-coast.webp", 1400),
        ("IMG_5597_SnapseedCopy.JPG", "italy-street.webp", 1200),
        ("IMG_7929.JPG", "night-carousel.webp", 1400),
        ("IMG_7924.JPG", "night-hotel.webp", 1200),
        ("IMG_0899.heic", "pisa.webp", 1200),
        ("IMG_7804_SnapseedCopy.JPG", "harbor-forklift.webp", 1400),
        ("IMG_6498.JPG", "range.webp", 1400),
    ]
    for src_name, dst_name, max_w in picks:
        save_webp(PERSONAL / src_name, PERS_DIR / dst_name, max_w=max_w, quality=85)


def main() -> None:
    print("=== 1. Fine-line Hue-Dini Wireframe ===")
    build_thin_wireframe()
    print("\n=== 2. Regenerate render-iso.png ===")
    regenerate_render_iso()
    print("\n=== 3. Construction Check N2 Labelled Slides ===")
    export_construction_check_slides()
    print("\n=== 4. Symposium PDF + Previews ===")
    export_symposium_pdf()
    print("\n=== 5. Personal Stuff Photos ===")
    export_personal_photos()

    total_mb = sum(f.stat().st_size for f in PUB.rglob("*") if f.is_file()) / (1024 * 1024)
    print(f"\n=== DONE: public/ total size = {total_mb:.2f} MB ===")


if __name__ == "__main__":
    main()
