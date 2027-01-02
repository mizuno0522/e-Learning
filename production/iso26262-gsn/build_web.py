"""src/original.html に音声プレーヤーと進み具合を組み込み、web/index.html を作る。音声は out/lines の wav から web/audio/*.mp3 へ。
  uv run --project ../Irodori-TTS --no-sync python build_web.py [編]   # 音声の変換とページ作成（編は editions.py、省略すると fsb）
  python3 build_web.py [編] --page                                       # ページだけ（音声がない行の長さは、文字数からの仮の値）"""
import json, sys, subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from editions import ED, deck
H = Path(__file__).resolve().parent; NAME = ([a for a in sys.argv[1:] if a[0] != "-"] or ["fsb"])[0]; E = ED[NAME]; K = deck(NAME); W = K / "web"; (W / "audio").mkdir(parents=True, exist_ok=True); page_only = "--page" in sys.argv
script = json.loads((K / "script.json").read_text())
mute = json.loads((W / "mute.json").read_text()) if (W / "mute.json").exists() else []  # 声なしで出す行（remake.py --mute）
jobs, voice = [], {}
for s in script:
    for i, l in enumerate(s["lines"], 1):
        if l["key"] in mute: continue
        wav = K / "out/lines" / f"s{s['n']:03d}_{i:02d}_{l['who']}.wav"; mp3 = W / "audio" / f"{l['key']}.mp3"
        jobs.append((wav, mp3)); voice.setdefault(s["id"], []).append({"k": l["key"], "w": l["who"], "t": l["text"], "d": round(len(l["tts"]) / 7, 1)})
if not page_only:
    from tts import tidy  # 先に読む（Irodori-TTS の場所を教える）
    from irodori_tts.inference_runtime import _load_audio, save_wav
    miss = [w.name for w, _ in jobs if not w.exists()]
    if miss: sys.exit(f"音声がまだありません: {miss}")
    def conv(j):
        wav, mp3 = j
        if mp3.exists() and mp3.stat().st_mtime > wav.stat().st_mtime: return
        a, sr = _load_audio(wav); tmp = mp3.with_suffix(".tmp.wav"); save_wav(tmp, tidy(a.reshape(-1), sr).unsqueeze(0), sr)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(tmp), "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "44100", "-ac", "1", "-b:a", "80k", str(mp3)], check=True); tmp.unlink()
    with ThreadPoolExecutor(4) as ex: list(ex.map(conv, jobs))
dur = lambda m: float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(m)], capture_output=True, text=True, check=True).stdout)
mp3s = [m for _, m in jobs if m.exists()]
with ThreadPoolExecutor(4) as ex: durs = dict(zip([m.stem for m in mp3s], ex.map(dur, mp3s)))
for L in voice.values():
    for x in L: x["d"] = round(durs.get(x["k"], x["d"]), 1)
t = (H / "src" / f"{E['src']}.html").read_text()
def rep(a, b):
    global t
    assert t.count(a) == 1, (t.count(a), a); t = t.replace(a, b)
import html, re
if E["src"] == "original" and NAME != "fsb":  # 3編は基礎編と同じ原本。題名と編の切り替えだけが違う
    rep("<title>マンガで学ぶ 機能安全 基礎編</title>", f"<title>{html.escape(E['title'])}</title>")
    rep(ED["fsb"]["logo"], E["logo"]); rep("const EDITION='fsb'", f"const EDITION='{E['code']}'")
assert f"const EDITION='{E['code']}'" in t
TITLE = html.escape(E["title"]) + "（音声付き）"
rep(f"<title>{html.escape(E['title'])}</title>", f"<title>{TITLE}</title>\n" + f'<meta name="claude:search" content="{html.escape(E["desc"])}">')
rep("</style>\n</head>", (H / "web_player.css").read_text() + "</style>\n</head>")
rep(E["logo"], E["logo2"])
rep("'アイエスオー にまろくにろくに'", "'アイエスオー ニーロクニーロクニ'")  # 読みの誤記を音声にそろえる
# 進み具合：「開いた」ではなく「完了」で ✓ を付ける
rep("visited.has(c.id)?'done':''", "PROG.done[c.id]?'done':''")
rep("visited.add('quiz-done');saveVisited();renderToc(currentId);", "PROG.quiz={best:Math.max(correct,PROG.quiz?PROG.quiz.best:0),of:QUIZ.length};saveProg();markDone('quiz');")
rep("processTerms($book);OBS.takeRecords();OBS.observe($book,{childList:true,subtree:true});}\nfunction centerDiagrams", "processTerms($book);vEnter(currentId);OBS.takeRecords();OBS.observe($book,{childList:true,subtree:true});}\nfunction centerDiagrams")
CREDIT = "<br>音声：Irodori-TTS（MITライセンス）による合成音声です。実在の人物の声は使っていません。</div>`"
t, n = re.subn(r"(※登場する会社・人物・ID番号はすべて架空です。[^<`]*)</div>`", lambda m: m[1] + CREDIT, t); assert n == 2, n
data = "const VOICE=" + json.dumps(voice, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + ";\n"
rep("go((location.hash||'#cover').slice(1),false);\n</script>", data + (H / "web_player.js").read_text().replace("fsbVoice.progress.v1", f"{NAME}Voice.progress.v1") + "go((location.hash||'#cover').slice(1),false);\n</script>")
(W / "index.html").write_text(t)
tot = sum(x["d"] for L in voice.values() for x in L)
print(f"{NAME}: {len(jobs)} 本 / {tot/60:.1f} 分 / index.html {len(t.encode())//1024} KB / audio {sum(m.stat().st_size for m in (W/'audio').glob('*.mp3'))/1e6:.1f} MB")
