"""web/ のページと音声を、公開フォルダー low-voltage/ に書き出す:  python3 to_pages.py <リポジトリ>
ふだんは production/remake.py から呼ばれる。README、画像、トップページの案内は変えない"""
import re, shutil, sys
from pathlib import Path
H = Path(__file__).resolve().parent; R = Path(sys.argv[1]); D = R / "low-voltage"; W = H / "web"
t = (W / "index.html").read_text(); need = set(re.findall(r'"k":"(\w+)"', t)); lack = [k for k in need if not (W / "audio" / f"{k}.mp3").exists()]
if lack: sys.exit(f"音声がそろっていないので止めました: {lack[:10]}")
shutil.rmtree(D / "audio", ignore_errors=True); (D / "audio").mkdir(parents=True)
for k in sorted(need): shutil.copy2(W / "audio" / f"{k}.mp3", D / "audio")
(D / "index.html").write_text(t); print("low-voltage → audio", len(need))
