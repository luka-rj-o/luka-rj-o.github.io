import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUB = ROOT / "public"

refs: set[str] = set()
scan_files = list((ROOT / "src").rglob("*.ts")) + list((ROOT / "src").rglob("*.tsx")) + [ROOT / "index.html"]
pattern = re.compile(r"\./((?:media|docs|models)/[A-Za-z0-9_.\-/()]+)")

for f in scan_files:
    text = f.read_text(encoding="utf-8", errors="ignore")
    for m in pattern.findall(text):
        if m.endswith("slide-"):
            continue
        refs.add(m)

print(f"Found {len(refs)} unique asset references in src/ and index.html")
missing = []
for r in sorted(refs):
    if not (PUB / r).exists():
        missing.append(r)

if missing:
    print("MISSING ASSETS:")
    for m in missing:
        print("  ", m)
    raise SystemExit(1)
else:
    print("ALL referenced assets exist in public/!")

# Check unreferenced files in public/media/ (keep public/docs/, public/models/, and dynamic symposium slides intact)
removed = 0
saved_bytes = 0
for p in sorted((PUB / "media").rglob("*")):
    if not p.is_file():
        continue
    rel = p.relative_to(PUB).as_posix()
    if rel.startswith("media/huedini/symposium/"):
        continue
    if rel not in refs:
        saved_bytes += p.stat().st_size
        removed += 1
        print(f"  [PRUNE] {rel} ({p.stat().st_size/1024:.1f} KB)")
        p.unlink()

# Clean empty subdirectories
for d in sorted((PUB / "media").rglob("*"), reverse=True):
    if d.is_dir() and not any(d.iterdir()):
        try:
            d.rmdir()
        except OSError:
            pass

total_mb = sum(f.stat().st_size for f in PUB.rglob("*") if f.is_file()) / (1024 * 1024)
print(f"Pruned {removed} unreferenced files ({saved_bytes/1024/1024:.2f} MB). public/ total now = {total_mb:.2f} MB")
