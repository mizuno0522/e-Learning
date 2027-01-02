"""教材の声を Irodori-TTS（~/jambe の環境）で作る。~/jambe は読むだけで、書きこまない。
  python3 make_voice.py check                 # 読みを全部出す（合成しない）
  uv run --project ~/jambe/Irodori-TTS --no-sync python make_voice.py build u1-1 m1-1
役: k=語り手  n=ナギ  g=ハル先輩  r=ロク。lines.json は lines.js で作る。
"""
import json, os, re, subprocess, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
J = Path.home() / "jambe"
sys.dont_write_bytecode = True
sys.path[:0] = [str(J / "Irodori-TTS"), str(J / "blueprint-voice")]
import tts
from readings import leftovers, to_reading
W = HERE / "work"; OUT = HERE.parent / "voice"
tts.CAPTIONS = {  # 声は「第1回 マンガ解説」のユウ・ソラ先生、「届けたい体験ノート」の語り手と同じ（すべて文章から作った架空の声）
    "k": "20代後半の日本人女性。明るく温かい、ふんわりと柔らかい声。親しみやすい話し方で、聞き取りやすく解説している。",
    "n": "20代前半の日本人男性。明るく元気な、やや高めの爽やかな声。くだけた調子で、驚いたり感心したりしながら話している。",
    "g": "20代後半の日本人女性の先輩。若々しく華やかな声。後輩に親しみやすく、軽やかな口調で教えている。",
    "r": "元気で明るい、小さな男の子のようなマスコットキャラクターの声。素直で表情豊かに話している。",
}
MOOD = {"wow": "とても驚いている。", "sad": "困って、しょんぼりしている。", "joy": "うれしそうに。", "mad": "強い調子で。", "zzz": "ぼんやりと。"}
READ = json.loads((HERE / "readings.json").read_text())
def reading(t):
    t = re.sub(r"(?<![。？！]) +", "", t)
    t = re.sub(r"[「」]", "", t).replace("…", "、")
    for a, b in READ: t = t.replace(a, b)
    t = t.replace("（", "、").replace("）", "")
    return to_reading(t).strip("、 ")
LINES = json.loads((HERE / "lines.json").read_text())
def check():
    for k, ps in LINES.items():
        for i, p in enumerate(ps):
            for who, t, _ in p:
                r = reading(t); left = leftovers(r)
                print(f"{k}_{i} {who} {r}" + (f"   !! {left}" if left else ""))
def build(keys):
    import numpy as np, torch
    from irodori_tts.inference_runtime import _load_audio, save_wav
    W.mkdir(exist_ok=True); OUT.mkdir(exist_ok=True); S = None
    tp = HERE / "times.json"
    for k in keys:
        k = k.lstrip("u"); ps = LINES[k]; manga = k[0] == "m"; sr = 48000; buf = [torch.zeros(int(.15 * sr))]; t = .15; st = []
        for i, p in enumerate(ps):
            st.append(round(t, 2) if i else 0.0)
            if not p: buf.append(torch.zeros(int(1.2 * sr))); t += 1.2
            for j, (who, text, mood) in enumerate(p):
                r = reading(text); f = W / f"{k}_{i}{j}_{who}.wav"; meta = f.with_suffix(".txt")
                if f.exists() and meta.exists() and meta.read_text() == r: a = _load_audio(f)[0].reshape(-1)
                else:
                    S = S or tts.Synth(); best = None; est = tts.mora(r) / 5.5 + .5
                    base = tts.CAPTIONS[who]; tts.CAPTIONS[who] = base + MOOD.get(mood, "")
                    for seed in range(4):
                        a, sr = S(r, who, HERE / "refs" / f"{who}.wav", seed, est if tts.mora(r) < 14 or seed > 1 else None)
                        a = tts.tidy(a, sr); n = a.numpy(); rate = tts.mora(r) / (len(n) / sr)
                        sc = tts.count_clicks(n, sr) + tts.count_drops(n, sr) + (10 if tts.long_gap(n, sr) > .9 else 0) + (10 if not 2.5 <= rate <= 10 else 0)
                        if best is None or sc < best[0]: best = (sc, seed, a, rate)
                        if sc == 0: break
                    tts.CAPTIONS[who] = base; sc, seed, a, rate = best
                    save_wav(f, a.unsqueeze(0), sr); meta.write_text(r)
                    print(f"{f.name} {len(a)/sr:.1f}s {rate:.1f}モーラ/s seed={seed} score={sc}", flush=True)
                g = .35 if j < len(p) - 1 else (.6 if manga else .5)
                buf += [a, torch.zeros(int(g * sr))]; t += len(a) / sr + g
        st.append(round(t, 2)); w = W / f"{k}.wav"; save_wav(w, torch.cat(buf).unsqueeze(0), sr)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(w), "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "44100", "-ac", "1", "-b:a", "64k", str(OUT / f"{k}.mp3")], check=True)
        T = json.loads(tp.read_text()) if tp.exists() else {}; T[k] = st; tp.write_text(json.dumps(T)); print(k, "完了", round(t, 1), "秒", flush=True)
    T = json.loads(tp.read_text())
    (HERE.parent / "voice.js").write_text("// 音声の時刻（秒）。tools/make_voice.py が作る\nwindow.VOICE=" + json.dumps(T, separators=(",", ":")) + ";\n")
check() if sys.argv[1] == "check" else build(sys.argv[2:])
