"""公開用の一式を ../e-Learning/minicarbattle に作る（e-Learning は GitHub のリポジトリ）。何度でも作り直せる。python3 tools/build_pages.py"""
import json, re, shutil
from pathlib import Path
E = Path(__file__).resolve().parent.parent; G = E.parent / "e-Learning"; O = G / "minicarbattle"; B = "https://mizuno0522.github.io/e-Learning/minicarbattle/"; assert (G / ".git").exists()
O.mkdir(exist_ok=True); (O / "voice").mkdir(exist_ok=True)
html = (E / "index.html").read_text(); js = re.findall(r'<script src="([^"]+)"', html)
def once(s, a, b, rx=False):
    n = len(re.findall(a, s)) if rx else s.count(a); assert n == 1, (n, a)
    return re.sub(a, lambda _: b, s) if rx else s.replace(a, b)
for f in js + ["style.css", "mini.zip", "mini.json"]:
    if f not in ("app.js", "voice.js"): shutil.copy2(E / f, O / f)
(O / "colab").mkdir(exist_ok=True); [shutil.copy2(E / f"colab/{n}.ipynb", O / f"colab/{n}.ipynb") for n in ("minicar_ai", "minicar_ai_lab")]
# 会場の映像は入れない（会場データは研究・評価目的に限るため）
app = (E / "app.js").read_text()
app = once(app, r"\$\{u\.vid\?'.*?':''\}", "", True); assert "sim.mp4" not in app and "<video" not in app
(O / "app.js").write_text(app)
# 確認ずみの声だけを入れる（tools/voice_ok.txt に id を 1 行ずつ）
V = json.loads((E / "tools/times.json").read_text()); ok = (E / "tools/voice_ok.txt").read_text().split()
miss = [k for k in ok if k not in V or not (E / f"voice/{k}.mp3").exists()]; assert not miss, miss
for p in (O / "voice").glob("*.mp3"):
    if p.stem not in ok: p.unlink()
for k in ok: shutil.copy2(E / f"voice/{k}.mp3", O / f"voice/{k}.mp3")
(O / "voice.js").write_text("// 音声の時刻（秒）\nwindow.VOICE=" + json.dumps({k: V[k] for k in ok}, separators=(",", ":")) + ";\n")
D = "自動運転ミニカーバトルを、マンガと実験で学ぶ 初心者向け教材。基礎編、実機編、ROS2編、実践編の 73 単元。ブラウザだけで動きます。"
html = once(html, r'<meta name="claude:search"[^>]*>', f'<meta name="description" content="{D}"><link rel="icon" href="icon.svg"><link rel="canonical" href="{B}"><meta property="og:type" content="website"><meta property="og:title" content="ミニカーバトル e-Learning"><meta property="og:description" content="{D}"><meta property="og:url" content="{B}"><meta property="og:image" content="{B}og.png"><meta name="twitter:card" content="summary_large_image">', True)
html = once(html, "</p></footer>", '</p><p>プログラムは MIT ライセンス、文章と絵は CC BY 4.0 です。詳しい条件と間違いの連絡先は、<a href="https://github.com/mizuno0522/e-Learning/tree/main/minicarbattle">GitHub のページ</a>にあります。</p></footer>')
(O / "index.html").write_text(html)
(G / "404.html").write_text('<!DOCTYPE html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ページが見つかりません</title><body style="font-family:sans-serif;padding:2em;line-height:1.8"><h1>ページが見つかりません</h1><p><a href="/e-Learning/">教材の一覧へ</a></p></body></html>\n')
(O / "icon.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#e0243a"/><path d="M6 42q-1-13 9-14l7-12h21l8 12q8 1 7 14z" fill="#ffd23f" stroke="#14171a" stroke-width="3"/><path d="M21 28l4-8h16l5 8z" fill="#fff" stroke="#14171a" stroke-width="2.5"/><circle cx="19" cy="43" r="8" fill="#14171a"/><circle cx="46" cy="43" r="8" fill="#14171a"/><circle cx="19" cy="43" r="3" fill="#fff"/><circle cx="46" cy="43" r="3" fill="#fff"/></svg>\n')
(G / ".nojekyll").write_text("")
# 入口の README.md と index.html には、ほかの教材も並ぶ。上書きせず、無いときだけ置く（直すときは GitHub 側の最新を直す）
for p in (E / "pages/root").iterdir():
    if not (G / p.name).exists(): shutil.copy2(p, G / p.name)
for p in (E / "pages").iterdir():
    if p.is_file(): shutil.copy2(p, O / p.name)
n = sum(p.stat().st_size for p in O.rglob("*") if p.is_file()); print("できた", O, f"{n/1e6:.1f} MB", "声", len(ok))
