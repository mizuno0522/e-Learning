"""教材の声を作る・外す。くわしい手順は ../README.md の「声を直す」
  python3 make_voice.py check [id ...]   # どう読むかを表示する。合成しない
  python3 make_voice.py off id ...       # 声を外す（画面は、文字の長さに合わせて進む）
  python3 make_voice.py build id ...     # 声を作る。ほかの合成が動いていれば、終わるまで待つ
id: 9-4 = 動く解説、m9-4 = マンガ、t9-4 = 試す、l- r- p- = ラボ。文は check.html で書き出した lines_new.json を使う（なければ lines.json）。
Irodori-TTS の場所は環境変数 IRODORI_TTS で変えられる。
"""
import json, os, re, subprocess, sys, time
from pathlib import Path
HERE = Path(__file__).resolve().parent; SITE = HERE.parents[2] / "minicarbattle"; OUT = SITE / "voice"; W = HERE / "work"
sys.dont_write_bytecode = True
IRO = os.environ.get("IRODORI_TTS", str(Path.home() / "jambe/Irodori-TTS"))
sys.path[:0] = [IRO, str(HERE.parents[1] / "shared-voice")]
from readings import leftovers, to_reading
CAPTIONS = {  # 声の説明。すべて文章から作った架空の声
    "k": "20代後半の日本人女性。明るく温かい、ふんわりと柔らかい声。親しみやすい話し方で、聞き取りやすく解説している。",
    "n": "20代前半の日本人男性。明るく元気な、やや高めの爽やかな声。くだけた調子で、驚いたり感心したりしながら話している。",
    "g": "20代後半の日本人女性の先輩。若々しく華やかな声。後輩に親しみやすく、軽やかな口調で教えている。",
    "r": "元気で明るい、小さな男の子のようなマスコットキャラクターの声。素直で表情豊かに話している。",
}
MOOD = {"wow": "とても驚いている。", "sad": "困って、しょんぼりしている。", "joy": "うれしそうに。", "mad": "強い調子で。", "zzz": "ぼんやりと。"}
load = lambda n: json.loads((HERE / n).read_text(encoding="utf-8")) if (HERE / n).exists() else {}
READ, OLD, NEW = load("readings.json"), load("lines.json"), load("lines_new.json"); LINES = NEW or OLD
def save(n, d): (HERE / n).write_text(json.dumps(d, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
def reading(t):
    t = re.sub(r"(?<![。？！]) +", "", t)
    t = re.sub(r"[「」]", "", t).replace("…", "、")
    for a, b in READ: t = t.replace(a, b)
    t = t.replace("（", "、").replace("）", "")
    return to_reading(t).strip("、 ")
def voice_js(T):  # 教材が使う、声の時刻の表。mp3 がある物だけを入れる
    V = {k: T[k] for k in LINES if k in T and (OUT / f"{k}.mp3").exists()}
    (SITE / "voice.js").write_text("// 音声の時刻（秒）\nwindow.VOICE=" + json.dumps(V, separators=(",", ":")) + ";\n", encoding="utf-8")
def check(keys):
    for k in keys or LINES:
        for i, p in enumerate(LINES[k]):
            for who, t, _ in p:
                r = reading(t); left = leftovers(r)
                print(f"{k}_{i} {who} {r}" + (f"   !! 読み方が決まっていない: {left}" if left else ""))
def off(keys):
    T = load("times.json")
    for k in keys: (OUT / f"{k}.mp3").unlink(missing_ok=True); T.pop(k, None); OLD.pop(k, None); print("外した", k)
    save("times.json", T); save("lines.json", OLD); voice_js(T)
def others():   # 同じ Irodori-TTS を使って動いている、ほかの合成
    ps = subprocess.run(["ps", "-axo", "pid=,command="], capture_output=True, text=True).stdout
    return [l for l in ps.splitlines() if f"{IRO}/.venv/" in l.split(" -", 1)[0] and int(l.split()[0]) != os.getpid()]
def wait_turn():   # メモリが足りなくなるので、2 つ同時には動かさない。だれも動いていない状態が 10 秒続いたら始める
    quiet = 0; told = False
    while quiet < 10:
        if others():
            quiet = 0
            if not told: print("ほかの合成が終わるのを待っています", flush=True); told = True
        else: quiet += 2
        time.sleep(2)
def start(keys):   # 待つ間は Irodori-TTS の環境に入らない（ほかの作業から、合成中に見えてしまうため）
    wait_turn()
    sys.exit(subprocess.run(["uv", "run", "--project", IRO, "--no-sync", "python", str(HERE / "make_voice.py"), "build-now", *keys]).returncode)
def build(keys):
    import numpy as np, torch, tts
    from irodori_tts.inference_runtime import _load_audio, save_wav
    tts.CAPTIONS = CAPTIONS; W.mkdir(exist_ok=True); OUT.mkdir(exist_ok=True); S = None
    for k in keys:
        ps = LINES[k]; manga = k[0] == "m"; sr = 48000; buf = [torch.zeros(int(.15 * sr))]; t = .15; st = []
        for i, p in enumerate(ps):
            st.append(round(t, 2) if i else 0.0)
            if not p: buf.append(torch.zeros(int(1.2 * sr))); t += 1.2
            for j, (who, text, mood) in enumerate(p):
                r = reading(text); f = W / f"{k}_{i}{j}_{who}.wav"; meta = f.with_suffix(".txt")
                if f.exists() and meta.exists() and meta.read_text(encoding="utf-8") == r: a = _load_audio(f)[0].reshape(-1)   # 読みが同じ文は作り直さない
                else:
                    S = S or tts.Synth(); best = None; est = tts.mora(r) / 5.5 + .5
                    base = CAPTIONS[who]; CAPTIONS[who] = base + MOOD.get(mood, "")
                    for seed in range(4):   # 雑音・長い間・速さを調べ、いちばん良い物を選ぶ
                        a, sr = S(r, who, HERE / "refs" / f"{who}.wav", seed, est if tts.mora(r) < 14 or seed > 1 else None)
                        a = tts.tidy(a, sr); n = a.numpy(); rate = tts.mora(r) / (len(n) / sr)
                        sc = tts.count_clicks(n, sr) + tts.count_drops(n, sr) + (10 if tts.long_gap(n, sr) > .9 else 0) + (10 if not 2.5 <= rate <= 10 else 0)
                        if best is None or sc < best[0]: best = (sc, seed, a, rate)
                        if sc == 0: break
                    CAPTIONS[who] = base; sc, seed, a, rate = best
                    save_wav(f, a.unsqueeze(0), sr); meta.write_text(r, encoding="utf-8")
                    print(f"{f.name} {len(a)/sr:.1f}s {rate:.1f}モーラ/s seed={seed} score={sc}", flush=True)
                g = .35 if j < len(p) - 1 else (.6 if manga else .5)
                buf += [a, torch.zeros(int(g * sr))]; t += len(a) / sr + g
        st.append(round(t, 2)); w = W / f"{k}.wav"; save_wav(w, torch.cat(buf).unsqueeze(0), sr)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(w), "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "44100", "-ac", "1", "-b:a", "64k", str(OUT / f"{k}.mp3")], check=True)
        T = load("times.json"); T[k] = st; save("times.json", T); OLD[k] = ps; save("lines.json", OLD); voice_js(T); print(k, "完了", round(t, 1), "秒", flush=True)
if __name__ == "__main__":
    cmd, keys = (sys.argv + ["", ""])[1], sys.argv[2:]
    bad = [k for k in keys if k not in LINES and cmd != "off"]
    if cmd not in ("check", "off", "build", "build-now") or bad or (cmd != "check" and not keys): sys.exit(__doc__ + (f"\n台本にない id: {bad}" if bad else ""))
    {"check": check, "off": off, "build": start, "build-now": build}[cmd](keys)
