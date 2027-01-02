"""表紙から共有用の画像（1200x630）を作る:  python3 make_og.py [編...]   （Google Chrome の画面なしモードを使う）"""
import subprocess, sys, tempfile
from pathlib import Path
from editions import ED, deck, H
CSS = ".top,.vbar{display:none!important}main{max-width:none;padding:0}.book{border:0;padding:0;box-shadow:none}.cover{min-height:630px;padding-top:34px}.cover .kicker{font-size:17px}.cover h1{font-size:66px;margin:18px 0 8px}.cover .sub{font-size:26px}.cover .trio .slot{width:200px;margin:0 20px}.cover .trio .slot.big{width:230px}"
for n in sys.argv[1:] or [e for e in ED if e != "fsb"]:
    d = Path(tempfile.mkdtemp()); (d / "p.html").write_text((deck(n) / "web/index.html").read_text().replace("</head>", f"<style>{CSS}</style></head>"))
    o = H / "pages" / f"og_{n}.png"
    subprocess.run(["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "--headless=new", f"--user-data-dir={d/'u'}", "--hide-scrollbars", "--window-size=1200,630", "--virtual-time-budget=8000", f"--screenshot={o}", f"file://{d/'p.html'}"], check=True, stderr=subprocess.DEVNULL)
    print(o.name, o.stat().st_size // 1024, "KB")
