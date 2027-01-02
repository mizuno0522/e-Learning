"""表紙から一覧・共有用の画像 triz/og.png（1200x630）を作る:  python3 production/triz/make_og.py   （Google Chrome の画面なしモードを使う）"""
import shutil, subprocess, tempfile
from pathlib import Path
D = Path(__file__).resolve().parents[2] / "triz"; T = Path(tempfile.mkdtemp())
CSS = ".bar0,.dock,#foot,.cast,.wrap,.hero .row{display:none!important}.hero{height:630px;min-height:0!important}.hero>div:first-child{padding-left:56px!important}.hero h1{font-size:76px!important}"
shutil.copytree(D, T / "p"); p = T / "p/index.html"; p.write_text(p.read_text().replace("</head>", f"<style>{CSS}</style></head>"))
subprocess.run(["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "--headless=new", "--allow-file-access-from-files", f"--user-data-dir={T/'u'}", "--hide-scrollbars", "--window-size=1200,630", "--virtual-time-budget=8000", f"--screenshot={D/'og.png'}", f"file://{p}"], check=True, stderr=subprocess.DEVNULL)
