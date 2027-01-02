"""ros/mini から、つなぎラボで配る mini.zip と、画面に出す mini.json を作る: python3 make_mini.py"""
import json, zipfile
from pathlib import Path
R = Path(__file__).resolve().parents[1] / "ros"; SITE = Path(__file__).resolve().parents[3] / "minicarbattle"
F = sorted(p for p in (R / "mini").rglob("*") if p.is_file() and "__pycache__" not in p.parts and p.name != ".DS_Store")
with zipfile.ZipFile(SITE / "mini.zip", "w", zipfile.ZIP_DEFLATED) as z:
    for p in F: z.write(p, p.relative_to(R).as_posix())
SHOW = ["mini/guard.py", "mini/follower.py", "mini/car.py", "launch/mini.launch.py"]   # 画面に出す順
(SITE / "mini.json").write_text(json.dumps({n: (R / "mini" / n).read_text(encoding="utf-8") for n in SHOW}, ensure_ascii=False), encoding="utf-8")
print("できた", len(F), "ファイル")
