import html
import io
import re
import urllib.request
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ARCH = ROOT / "public" / "media" / "archive"

def fetch_fresh(name: str, page_url: str, skip_first: bool = False):
    out_dir = ARCH / name
    out_dir.mkdir(parents=True, exist_ok=True)
    req = urllib.request.Request(
        page_url,
        headers={
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36",
            "Accept-Language": "en-US,en;q=0.9",
        },
    )
    body = urllib.request.urlopen(req, timeout=20).read().decode("utf-8", "ignore")
    unesc = html.unescape(body).replace("\\u003d", "=").replace("\\u0026", "&").replace("\\/", "/")
    urls = re.findall(r"https://sites\.google\.com/sitesv-images-rt/[A-Za-z0-9_\-=%.]+", unesc)
    seen = set()
    uniq = []
    for u in urls:
        base = re.sub(r"=w\d+$", "", u)
        if base in seen:
            continue
        seen.add(base)
        uniq.append(base)
    print(f"[{name}] found {len(uniq)} sitesv-images-rt URLs")
    idx = 0
    for base in uniq:
        if skip_first and base == uniq[0]:
            continue
        try:
            r = urllib.request.urlopen(
                urllib.request.Request(
                    f"{base}=w1280",
                    headers={
                        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0 Safari/537.36",
                        "Referer": page_url,
                    },
                ),
                timeout=20,
            )
            data = r.read()
            if len(data) < 6000:
                continue
            im = Image.open(io.BytesIO(data))
            if im.width < 260 or im.height < 200:
                continue
            # Filter out tiny nav logo
            if im.width > im.height * 4:
                continue
            idx += 1
            im.thumbnail((1400, 1400), Image.Resampling.LANCZOS)
            if im.mode in ("RGBA", "LA", "P"):
                im = im.convert("RGBA")
                bg = Image.new("RGBA", im.size, (16, 18, 22, 255))
                bg.alpha_composite(im)
                im = bg.convert("RGB")
            else:
                im = im.convert("RGB")
            out_p = out_dir / f"{name}_{idx:02d}.webp"
            im.save(out_p, "WEBP", quality=86, method=6)
            print(f"  [OK] {out_p.relative_to(ROOT)} ({im.size[0]}x{im.size[1]}, {out_p.stat().st_size/1024:.1f} KB)")
        except Exception as e:
            print(f"  [ERR] {e}")

if __name__ == "__main__":
    fetch_fresh("ramulus", "https://sites.google.com/view/lukas-othen/projects/optimized-ramulus")
    fetch_fresh("twostroke", "https://sites.google.com/view/lukas-othen/projects/machined-2-stroke")
