"""V3 asset preparation script for lukasothen.com.

- Copies pre-compiled Onshape 3D Hue-Dini V3 mesh (v3_gantry_compiled.json/.bin) -> public/models/
- Creates tightly cropped large Hue-Dini isometric hero render -> public/media/huedini/render-iso-hero.png
- Converts all 9 high-res Downloads assets -> public/media/{tmmc,neuralink,northstar}/
"""

from __future__ import annotations

import shutil
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
from prepare_assets import load_image, remove_edge_white_bg, resize_max, save_webp

DL = Path(r"C:\Users\lukas\Downloads")
MESH_SRC = Path(r"C:\Users\lukas\OneDrive\Desktop\ME380 - Raspi Zero\gantry_robot\pc_dashboard\assets")
ISO_SRC = ROOT / "Portfolio Website" / "Hue-Dini" / "Good pictures" / "Hue-Dini Renders - Iso.png"
PUB = ROOT / "public"


def copy_3d_model() -> None:
    models_dir = PUB / "models"
    models_dir.mkdir(parents=True, exist_ok=True)
    for fname in ("v3_gantry_compiled.json", "v3_gantry_compiled.bin"):
        src = MESH_SRC / fname
        dst = models_dir / fname
        shutil.copy2(src, dst)
        print(f"[3D]   public/models/{fname} ({dst.stat().st_size / 1024:.1f} KB)")


def build_tight_iso_hero() -> None:
    out_p = PUB / "media" / "huedini" / "render-iso-hero.png"
    out_p.parent.mkdir(parents=True, exist_ok=True)
    clean = remove_edge_white_bg(load_image(ISO_SRC), threshold=238, feather_lo=205)
    bbox = clean.getbbox()
    if bbox:
        x0, y0, x1, y1 = bbox
        pad_x = max(8, round((x1 - x0) * 0.035))
        pad_y = max(8, round((y1 - y0) * 0.035))
        w, h = clean.size
        clean = clean.crop((max(0, x0 - pad_x), max(0, y0 - pad_y), min(w, x1 + pad_x), min(h, y1 + pad_y)))
    clean = resize_max(clean, 1600)
    clean.save(out_p, "PNG", optimize=True)
    print(f"[HERO] public/media/huedini/render-iso-hero.png ({clean.size[0]}x{clean.size[1]}, {out_p.stat().st_size/1024:.1f} KB)")


def convert_downloads() -> None:
    mapping = [
        ("TMMC final proto.jpg", PUB / "media" / "tmmc" / "final-proto.webp", 1500),
        ("TMMC airbag bom.png", PUB / "media" / "tmmc" / "airbag-bom.webp", 1600),
        ("TMMC full dolly FEA.png", PUB / "media" / "tmmc" / "fea-dolly.webp", 1500),
        ("TMMC fea tongue problematic.png", PUB / "media" / "tmmc" / "fea-tongue-before.webp", 1500),
        ("TMMC fea tongue rectified.png", PUB / "media" / "tmmc" / "fea-tongue-after.webp", 1500),
        ("NLK thermals optimization table.png", PUB / "media" / "neuralink" / "thermals-opt-table.webp", 1600),
        ("NS welder.jpg", PUB / "media" / "northstar" / "welder-floor.webp", 1500),
        ("NS welder ISO.png", PUB / "media" / "northstar" / "welder-iso.webp", 1400),
        ("NS doe.png", PUB / "media" / "northstar" / "doe-chart.webp", 1600),
    ]
    for src_name, dst, max_w in mapping:
        src = DL / src_name
        if src_name == "NS welder ISO.png":
            # Strip clean studio white background so ISO welder sits nicely on dark ground
            im = remove_edge_white_bg(load_image(src), threshold=242, feather_lo=212)
            out_png = dst.with_suffix(".png")
            out_png.parent.mkdir(parents=True, exist_ok=True)
            bbox = im.getbbox()
            if bbox:
                x0, y0, x1, y1 = bbox
                px = round((x1 - x0) * 0.04)
                py = round((y1 - y0) * 0.04)
                im = im.crop((max(0, x0 - px), max(0, y0 - py), min(im.width, x1 + px), min(im.height, y1 + py)))
            im = resize_max(im, max_w)
            im.save(dst, "WEBP", quality=88, method=6)
            print(f"[WEBP] {dst.relative_to(ROOT)} ({im.size[0]}x{im.size[1]}, {dst.stat().st_size/1024:.1f} KB)")
        else:
            save_webp(src, dst, max_w=max_w, quality=86)


def main() -> None:
    print("=== 1. Copy compiled Onshape 3D mesh ===")
    copy_3d_model()
    print("\n=== 2. Build tightly cropped Hue-Dini isometric hero render ===")
    build_tight_iso_hero()
    print("\n=== 3. Convert high-res Downloads assets ===")
    convert_downloads()
    total_mb = sum(f.stat().st_size for f in PUB.rglob("*") if f.is_file()) / (1024 * 1024)
    print(f"\n=== DONE: public/ total size = {total_mb:.2f} MB ===")


if __name__ == "__main__":
    main()
