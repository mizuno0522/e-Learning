"""ASPICE 教材の声を作る。声の設定と後処理は elearning/tools/make_voice.py の語り手（k）に合わせた。
run_aspice.py から「make_voice.py build 件数」で呼ばれる。できている id は飛ばす。~/jambe は読むだけ。
"""
import json, os, re, subprocess, sys, time
from pathlib import Path
HERE = Path(__file__).resolve().parent
J = Path.home() / "jambe"
sys.dont_write_bytecode = True
sys.path[:0] = [str(J / "Irodori-TTS"), str(J / "blueprint-voice")]
OUT = HERE / "voice"; TMP = HERE / "tmp"; RES = HERE / "results.jsonl"; FAIL = HERE / "failed.json"
VENV = "Irodori-TTS/.venv/bin/python"
CAPTION = "20代後半の日本人女性。明るく温かい、ふんわりと柔らかい声。親しみやすい話し方で、聞き取りやすく解説している。"
MAX_TRY = 3

def others():
    """自分以外に Irodori-TTS で合成しているプロセス"""
    ps = subprocess.run(["ps", "-axo", "pid=,command="], capture_output=True, text=True).stdout
    return [l for l in ps.splitlines() if VENV in l.split(" -", 1)[0] and int(l.split()[0]) != os.getpid()]

def fails(): return json.loads(FAIL.read_text()) if FAIL.exists() else {}

def todo():
    f = fails()
    return [x for x in json.loads((HERE / "daihon.json").read_text())["items"]
            if not (OUT / f"{x['id']}.mp3").exists() and f.get(x["id"], 0) < MAX_TRY]

def pieces(t):
    """100字を超える文章だけ、真ん中に近い句点で2つに分ける"""
    cuts = [m.end() for m in re.finditer("[。！？]", t[:-1])]
    if len(t) <= 100 or not cuts: return [t]
    c = min(cuts, key=lambda i: abs(i - len(t) / 2))
    return [t[:c], t[c:]]

def build(limit):
    import torch
    import tts
    from irodori_tts.inference_runtime import save_wav
    tts.CAPTIONS = {"k": CAPTION}
    OUT.mkdir(exist_ok=True); TMP.mkdir(exist_ok=True)
    S = tts.Synth()
    for x in todo()[:limit]:
        if others():
            print("ほかの合成が始まったので、ゆずって待つ", flush=True); return
        t0 = time.time(); k = x["id"]; buf = []; info = []
        f = fails(); f[k] = f.get(k, 0) + 1; FAIL.write_text(json.dumps(f))  # 落ちても回数が残るように先に書く
        for r in pieces(x["text"]):
            best = None; est = tts.mora(r) / 5.5 + .5
            for seed in range(4):
                a, sr = S(r, "k", HERE / "refs" / "k.wav", seed, est if tts.mora(r) < 14 or seed > 1 else None)
                a = tts.tidy(a, sr); n = a.numpy(); rate = tts.mora(r) / (len(n) / sr)
                sc = tts.count_clicks(n, sr) + tts.count_drops(n, sr) + (10 if tts.long_gap(n, sr) > .9 else 0) + (10 if not 2.5 <= rate <= 10 else 0)
                if best is None or sc < best[0]: best = (sc, seed, a, rate)
                if sc == 0: break
            sc, seed, a, rate = best; info.append([seed, sc, round(rate, 1)])
            if buf: buf.append(torch.zeros(int(.35 * sr)))
            buf.append(a)
        full = torch.cat(buf); w = TMP / f"{k}.wav"; m = TMP / f"{k}.mp3"
        save_wav(w, full.unsqueeze(0), sr)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(w), "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "44100", "-ac", "1", "-b:a", "64k", str(m)], check=True)
        os.replace(m, OUT / f"{k}.mp3"); w.unlink()
        f = fails(); f.pop(k, None); FAIL.write_text(json.dumps(f))
        rec = {"id": k, "ch": x["ch"], "took": round(time.time() - t0, 1), "sec": round(len(full) / sr, 2), "seed_score_rate": info}
        with RES.open("a") as h: h.write(json.dumps(rec, ensure_ascii=False) + "\n")
        print(f"{time.strftime('%m/%d %H:%M:%S')} {x['ch']} {k} 音声{rec['sec']}秒 所要{rec['took']}秒 {info}" + (" 要確認" if any(i[1] for i in info) else ""), flush=True)

if __name__ == "__main__" and sys.argv[1] == "build": build(int(sys.argv[2]))
