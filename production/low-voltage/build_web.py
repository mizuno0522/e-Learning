"""音声付き Web ページ web/ を作る（合成ずみの行音声を使う。合成はしない）
  uv run --project ../Irodori-TTS --no-sync python build_web.py          # 音声の変換とページ作成
  python3 build_web.py --page                                            # ページだけ作り直す"""
import json, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H / "websrc"))
from match import lines
W = H / "web"; (W / "audio").mkdir(parents=True, exist_ok=True)
V, bad = lines()
if bad: sys.exit(f"台本とページの文面が食い違っています: {bad}")
jobs = [(H / "out/lines" / x["wav"], W / "audio" / f"{x['k']}.mp3") for L in V.values() for x in L]
f = W / "mute.json"; mute = json.loads(f.read_text()) if f.exists() else []  # 声なしで出す行（remake.py --mute）
V = {c: [x for x in L if x["k"] not in mute] for c, L in V.items()}; jobs = [j for j in jobs if j[1].stem not in mute]
assert len({m for _, m in jobs}) == len(jobs)
if "--page" not in sys.argv:
    import tts
    from irodori_tts.inference_runtime import _load_audio, save_wav
    def conv(j):
        wav, mp3 = j
        if mp3.exists() and mp3.stat().st_mtime > wav.stat().st_mtime: return
        a, sr = _load_audio(wav); tmp = mp3.with_suffix(".tmp.wav"); save_wav(tmp, tts.tidy(a.reshape(-1), sr).unsqueeze(0), sr)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(tmp), "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "44100", "-ac", "1", "-b:a", "80k", "-map_metadata", "-1", str(mp3)], check=True); tmp.unlink()
    with ThreadPoolExecutor(3) as ex: list(ex.map(conv, jobs))
dur = lambda m: float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(m)], capture_output=True, text=True, check=True).stdout)
with ThreadPoolExecutor(4) as ex: durs = dict(zip([m for _, m in jobs], ex.map(dur, [m for _, m in jobs])))
voice = {c: [{"k": x["k"], "w": x["w"], "t": x["t"], "d": round(durs[W / "audio" / f"{x['k']}.mp3"], 1)} for x in L] for c, L in V.items()}
t = (H / "websrc/original.html").read_text()
def rep(a, b):
    global t
    assert t.count(a) == 1, (t.count(a), a); t = t.replace(a, b)
U = "https://mizuno0522.github.io/e-Learning/low-voltage/"; T = "マンガで学ぶ低圧電気取扱業務特別教育（音声付き）"
D = "低圧電気の危険と安全な作業の基本を、マンガと音声で学ぶ教材。全8章、確認クイズと修了テスト付き。特別教育（学科）の理解を助けるためのものです。"
rep("<title>マンガで学ぶ低圧電気取扱業務特別教育</title>", f'<title>{T}</title>\n<meta name="description" content="{D}">\n<link rel="icon" href="icon.svg"><link rel="canonical" href="{U}">\n' + "".join(f'<meta property="og:{k}" content="{v}">' for k, v in [("type", "website"), ("title", T), ("description", D), ("url", U), ("image", U + "og.png")]) + '<meta name="twitter:card" content="summary_large_image">')
rep("</style>\n</head>", (H / "websrc/player.css").read_text() + "</style>\n</head>")
rep('第1章から始める ▶</a></div>`;', '''第1章から始める ▶</a></div>
  <p class="note credit">音声：Irodori-TTS（MITライセンス）による合成音声です。実在の人物の声は使っていません。学習の進み具合と氏名は、お使いのブラウザの中だけに保存し、外へは送りません。<br><a href="../">教材の一覧</a>　<a href="https://github.com/mizuno0522/e-Learning/tree/main/low-voltage">利用条件（GitHub）</a></p>`;''')
rep("showFeedback(card,+b.dataset.j); answered++;", "showFeedback(card,+b.dataset.j); answered++; vAnswered(+card.id.slice(2));")
rep("if(pass) bindCert(); else document", 'if(pass){bindCert();V.cont=V.used;vEnter("test");} else document')
rep('  renderToc(i>=0||h==="test"?h:"top");\n  window.scrollTo(0,0);\n', '  const id=i>=0||h==="test"?h:"top";renderToc(id);\n  window.scrollTo(0,0);vEnter(id);\n')
rep("state.testDate=new Date().toISOString().slice(0,10);", 'state.testDate=new Date().toLocaleDateString("sv-SE");')  # 修了日を世界標準時ではなく現地の日付にする
rep('window.addEventListener("hashchange",route);\nroute();\n', "const VOICE=" + json.dumps(voice, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + ";\n" + (H / "websrc/player.js").read_text() + 'window.addEventListener("hashchange",route);\nroute();\n')
(W / "index.html").write_text(t)
print(f"{len(jobs)} 本 / {sum(x['d'] for L in voice.values() for x in L)/60:.1f} 分 / index.html {len(t.encode())//1024} KB / audio {sum(m.stat().st_size for _, m in jobs)/1e6:.1f} MB")
