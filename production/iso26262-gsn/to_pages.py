"""web/ を e-Learning リポジトリに書き出す:  python3 to_pages.py <リポジトリ> [編...]
音声がそろった編だけを書き出し、すでに公開ずみの編どうしのリンクもつなぎ直す。--draft を付けると音声なしでも書き出す（確認用）
--pending を付けると、音声がそろっていない編を「音声は準備中」として書き出す（音声がそろってからもう一度書き出すと、音声付きに変わる）"""
import html, json, re, shutil, sys
from pathlib import Path
from editions import ED, SITE, H, deck
A = [a for a in sys.argv[1:] if a[0] != "-"]; R = Path(A[0]); names = A[1:] or list(ED); draft = "--draft" in sys.argv; pending = "--pending" in sys.argv
GH = "https://github.com/mizuno0522/e-Learning/tree/main/"
def ready(n):
    k = deck(n); need = [l["key"] for s in json.loads((k / "script.json").read_text()) for l in s["lines"]]
    f = k / "web/mute.json"; need = set(need) - set(json.loads(f.read_text()) if f.exists() else [])
    return (k / "web/index.html").exists() and all((k / "web/audio" / f"{x}.mp3").exists() for x in need)
quiet = lambda s: s.replace("マンガと音声で学ぶ", "マンガで学ぶ")
voiced = lambda n: any((R / ED[n]["dir"] / "audio").glob("*.mp3"))  # 公開先に音声があるか
SUF = lambda ns: "（音声付き）" if all(map(voiced, ns)) else "（音声は一部準備中）" if any(map(voiced, ns)) else "（音声は準備中）"
DESC = lambda n: ED[n]["desc"] if voiced(n) else quiet(ED[n]["desc"])
wrote = []
for n in names:
    mute = pending and not ready(n)
    if mute and voiced(n): sys.exit(f"{n}: 公開中の音声が消えてしまうので止めました。production/remake.py を使ってください。")
    if not (draft or mute or ready(n)): print(n, "音声がそろっていないので飛ばします"); continue
    e, D = ED[n], R / ED[n]["dir"]; (D / "audio").mkdir(parents=True, exist_ok=True); U = SITE + e["dir"] + "/"; T = html.escape(e["title"]) + ("（音声は準備中）" if mute else "（音声付き）"); S = html.escape(quiet(e["desc"]) if mute else e["desc"])
    t = (deck(n) / "web/index.html").read_text(); top = e["dir"].split("/")[0]; ic = "../" if "/" in e["dir"] else ""
    meta = f'<meta name="description" content="{S}">\n<link rel="icon" href="{ic}icon.svg"><link rel="canonical" href="{U}">\n' + "".join(f'<meta property="og:{k}" content="{v}">' for k, v in [("type", "website"), ("title", T), ("description", S), ("url", U), ("image", U + "og.png")]) + '<meta name="twitter:card" content="summary_large_image">'
    t, c = re.subn(r'<meta name="claude:search"[^>]*>', lambda m: meta, t); assert c == 1
    a = "音声：Irodori-TTS（MITライセンス）による合成音声です。実在の人物の声は使っていません。"; assert t.count("<br>" + a) == 2
    t = t.replace("<br>" + a, "")  # 案内文は、確認テストではなく表紙だけに出す
    b = "${ED?xlinkBox():''}`;"; assert t.count(b) == 1
    t = t.replace(b, b[:-2] + f'\n  <div class="src">{a}<br>利用条件：プログラムは MIT ライセンス、文章と絵は CC BY 4.0。詳しくは <a href="{GH}{top}">GitHub のページ</a>へ。</div>`;')
    if mute:  # 再生の部品を出さず、読む教材として動かす（進み具合は、下まで読むと完了）
        def once(a, b, c=1):
            global t
            assert t.count(a) == c, (n, t.count(a), a); t = t.replace(a, b)
        t, c = re.subn(r"^const VOICE=\{.*\};$", "const VOICE={};", t, flags=re.M); assert c == 1, n
        once(html.escape(e["title"]) + "（音声付き）</title>", T + "</title>"); once(e["logo2"], e["logo"])
        once("各話は、音声を最後まで聞くか、ページの下まで読むと", "各話は、ページの下まで読むと")
        once("音声：Irodori-TTS（MITライセンス）による合成音声です。実在の人物の声は使っていません。", "音声は準備中です。")
        once(".bub{cursor:pointer}", "")
    (D / "index.html").write_text(t)
    og = H / "pages" / ("og.png" if n == "fsb" else f"og_{n}.png")
    if og.exists(): shutil.copy(og, D / "og.png")  # なければ公開中の画像をそのまま使う
    for f in (D / "audio").glob("*.mp3"): f.unlink()
    for f in [] if mute else (deck(n) / "web/audio").glob("*.mp3"): shutil.copy(f, D / "audio" / f.name)
    wrote.append(n); print(n, "→", e["dir"], "audio", len(list((D / "audio").glob("*.mp3"))))
live = [n for n in ED if (R / ED[n]["dir"] / "index.html").exists()]
# 編どうしのリンク：公開ずみの編は音声付きページへ、まだの編は元のページへ
for n in live:
    p = R / ED[n]["dir"] / "index.html"; t = p.read_text()
    for m in live:
        t = re.sub(rf"(\b{ED[m]['url']}(?:_URL)?(?:=|:))'[^']*'", lambda x: f"{x[1]}'{SITE}{ED[m]['dir']}/'", t, count=0) if m else t
    p.write_text(t)
CARD = lambda href, img, t, d: f'<a href="{href}"><img src="{img}" alt="" width="1200" height="630"><div><h2>{t}</h2><p>{d}</p></div></a>'
card = lambda n, pre="": CARD(ED[n]["dir"][len(pre):] + "/", ED[n]["dir"][len(pre):] + "/og.png", html.escape(ED[n]["title"]) + SUF([n]), html.escape(DESC(n)))
fs, gs = [n for n in live if n.startswith("fs")], [n for n in live if not n.startswith("fs")]
READ = "マンガのセリフを声で読み上げます。まとめノートは要点だけを読みます。演習、用語集、確認テストに声はありません。"
def readme(s, ns):  # 音声の状態に合わせて、題名と説明を変える
    assert READ in s and "（音声付き）" in s; m = [n for n in ns if not voiced(n)]
    if not m: return s
    s = s.replace("（音声付き）", SUF(ns))
    if len(m) == len(ns): return quiet(s).replace("を、マンガと音声で", "を、マンガで").replace(READ, "セリフを読み上げる音声は準備中です。できた編から順に追加します。")
    return s.replace(READ, READ + "\n\n**音声が準備中の編：** " + "、".join(ED[n]["name"] for n in m))
if fs:
    for f in ("icon.svg", "LICENSE-CONTENT.md"): shutil.copy(H / "pages" / f, R / "iso26262" / f)
    (R / "iso26262/README.md").write_text(readme((H / "pages" / ("README_2.md" if "fsa" in fs else "README.md")).read_text(), fs))
gcards = "".join(card(n, "gsn/") for n in gs)
if gs:
    for f in ("icon.svg", "LICENSE-CONTENT.md"): shutil.copy(H / "pages/gsn" / f, R / "gsn" / f)
    rows = "\n".join(f"| [{ED[n]['name']}]({ED[n]['dir'][4:]}/) | {DESC(n)} | {SITE}{ED[n]['dir']}/ |" for n in gs)
    (R / "gsn/README.md").write_text(readme((H / "pages/gsn/README.md").read_text(), gs).replace("@@ROWS@@", rows))
p = R / "index.html"; s = p.read_text()
if "a+a{" not in s: s = s.replace("h2{margin:8px 0}", "h2{margin:8px 0}a+a{margin-top:28px}")
at = re.search(r'<a href="(?:iso26262|gsn)/', s); at = at and at.start(); s = re.sub(r'<a href="(?:iso26262|gsn)/[^"]*">.*?</a>', "", s, flags=re.S)  # この教材の案内だけを作り直す
G = "GSN（ゴール構造表記法）と D-Case で、安全の論証を図にする方法を、マンガと音声で学ぶシリーズ。" + "、".join(ED[n]["name"] for n in gs) + "。"
if gs and not any(map(voiced, gs)): G = G.replace("マンガと音声で", "マンガで")
if gs:  # gsn/ の一覧ページ（見た目はトップページと同じ）
    css = re.search(r"<style>.*?</style>", s, re.S)[0]
    (R / "gsn/index.html").write_text(f'<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><title>マンガで学ぶ GSN &amp; D-Case{SUF(gs)}</title><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="{G}"><link rel="icon" href="icon.svg"><link rel="canonical" href="{SITE}gsn/"><meta property="og:title" content="マンガで学ぶ GSN &amp; D-Case{SUF(gs)}"><meta property="og:description" content="{G}"><meta property="og:image" content="{SITE}{ED[gs[0]]["dir"]}/og.png">\n{css}</head><body><main><h1>マンガで学ぶ GSN &amp; D-Case</h1>{gcards}</main></body></html>\n')
FT = f"自動車の機能安全（ISO 26262）を、{'マンガと音声' if any(map(voiced, fs)) else 'マンガ'}で学ぶシリーズ。" + "と".join(ED[n]["name"] for n in fs) + "があります。演習と確認テスト付き。"
new = (CARD("iso26262/", "iso26262/og.png", "マンガで学ぶ 機能安全" + SUF(fs), FT) if fs else "") + (CARD("gsn/", ED[gs[0]]["dir"] + "/og.png", "マンガで学ぶ GSN &amp; D-Case" + SUF(gs), G) if gs else "")
assert s.count("</main>") == 1; at = s.index("</main>") if at is None else at; p.write_text(s[:at] + new + s[at:])  # 並び順は変えない
# README：ほかの教材と同じ「題名・画像・説明」の形で、この教材の節だけを作り直す
p = R / "README.md"; at = re.search(r"## \[マンガで学ぶ (?:機能安全|GSN)", p.read_text()); s = re.sub(r"## \[マンガで学ぶ (?:機能安全|GSN).*?(?=\n## )\n", "", p.read_text(), flags=re.S)
def sec(title, d, img, desc): return f'## [{title}]({SITE}{d}/)\n\n<a href="{SITE}{d}/"><img src="{img}/og.png" alt="{html.escape(title)}を開く" width="480"></a>\n\n{desc}\n\n'
F = f"自動車の機能安全（ISO 26262）を、{'マンガと音声' if any(map(voiced, fs)) else 'マンガ'}で学ぶシリーズ。" + "と".join(f"[{ED[n]['name']}]({SITE}{ED[n]['dir']}/)" for n in fs) + "があります。演習と確認テスト付き。"
new = (sec("マンガで学ぶ 機能安全" + SUF(fs), "iso26262", "iso26262", F) if fs else "") + (sec("マンガで学ぶ GSN & D-Case" + SUF(gs), "gsn", ED[gs[0]]["dir"], G) if gs else "")
end = "\n## 制作に使ったもの" if "\n## 制作に使ったもの" in s else "\n## 利用条件"; assert s.count(end) == 1; i = at.start() if at else s.index(end) + 1; p.write_text(s[:i] + new + s[i:]); print("公開対象", live)
