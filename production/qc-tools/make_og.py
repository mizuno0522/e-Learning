"""表紙から一覧・共有用の画像 qc-tools/og.png（1200x630）を作る:  python3 production/qc-tools/make_og.py   （Google Chrome の画面なしモードを使う）"""
import subprocess, tempfile
from pathlib import Path
D = Path(__file__).resolve().parents[2] / "qc-tools"; T = Path(tempfile.mkdtemp())
CSS = ".nav,.progress,main,.vplayer,.cast{display:none!important}body{padding:0!important}.wrap{max-width:none}.cover{height:630px;padding:50px 60px!important;align-items:center!important}.kicker{font-size:20px!important;white-space:nowrap}.cover h1{font-size:80px!important;white-space:nowrap}.cover p{font-size:22px!important;max-width:30em!important}.cover .duo svg{width:200px!important}"
for f in ("voice.js", "player.js", "player.css"): (T / f).write_text((D / f).read_text())
(T / "p.html").write_text((D / "index.html").read_text().replace('<html lang="ja">', '<html lang="ja" data-theme="light">').replace("</head>", f"<style>{CSS}</style></head>"))
subprocess.run(["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "--headless=new", f"--user-data-dir={T/'u'}", "--hide-scrollbars", "--window-size=1200,630", "--virtual-time-budget=8000", f"--screenshot={D/'og.png'}", f"file://{T/'p.html'}"], check=True, stderr=subprocess.DEVNULL)
