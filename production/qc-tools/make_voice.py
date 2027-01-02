"""シミュレーションQC道場（qc-tools/）の声。文は qc-tools/index.html から取り、読みは yomi.py で決める。
  make_voice.py list                 声が要る行と読みを表示（変えた行だけ。--all で全部）
  make_voice.py build [キー...]      まだない行、文か読みを変えた行（とキーで指定した行）の声を作る。--max N で N 行まで
  make_voice.py page                 声の一覧 qc-tools/voice.js を作り直す（文が変わった行は声なしになる）
  make_voice.py check [キー...]      声を文字に起こして台本と並べる（Apple シリコンの Mac だけ）
  make_voice.py audition / pick <話者> <番号>   声の見本の候補を作る / 選ぶ
build と audition は  uv run --project production/Irodori-TTS --no-sync python  で動かす。ほかは python3。"""
import argparse, json, os, re, shutil, subprocess, sys
from pathlib import Path
sys.dont_write_bytecode = True
H = Path(__file__).resolve().parent; P = H.parent
TTS = next(p for p in (P / "iso26262-gsn", P / "kinouanzen-voice") if (p / "tts.py").exists())  # リポジトリか、作者の Mac の ~/jambe
D = Path(os.environ.get("QC_TOOLS", P.parent / "qc-tools"))  # 公開フォルダー
WORK = H / "out"; MADE = H / "made.json"  # made.json：今の声を作ったときの文と読み
sys.path[:0] = [str(H), str(TTS)]
NAMES = {"n": "ナレーション", "m": "ミユ", "s": "品田先生"}
CAPTIONS = {
    "n": "30代の日本人女性ナレーター。落ち着いた中音域の澄んだ声。やさしく丁寧に、聞き取りやすいテンポで解説している。",
    "m": "20代前半の日本人女性の新人エンジニア。明るくて素直な、やや高めの可愛らしい声。先生に丁寧な敬語で、表情豊かに話している。",
    "s": "60代の日本人男性の熟練技術者。低めで少ししわがれた、温かみのある渋い声。弟子に教えるように、ゆったりと落ち着いて話している。",
}
AUDITION = {
    "m": "先生、実機の結果とシミュレーションが合わないんです！重ねてみると、立ち上がりは合ってるのに。モデルが実機に合いました！次は量産のばらつきを確かめたいです。",
    "s": "数値の表を並べてもなにも見えん。まず同じ時間軸に重ねて描いてみなさい。魚の骨に整理しよう。それが層別じゃ。混ぜると隠れるものが、分けると見える。",
}

def lines():
    from yomi import yomi
    src = (D / "index.html").read_text()
    js = src[src.index("const CH = ["):src.index("const ORDER =")]
    r = subprocess.run(["osascript", "-l", "JavaScript", "-e", js + "\nJSON.stringify([...CH,SUMMARY])"], capture_output=True, text=True)
    if r.returncode: sys.exit("index.html の CH か SUMMARY を読めません。かっこや引用符の抜けを調べてください。\n" + r.stderr)
    out = []
    for n, c in enumerate(json.loads(r.stdout), 1):
        plain = lambda t: re.sub(r"<[^>]+>", "", t); sents = lambda t: re.findall(r"[^。]+。?", t)
        L = [("t", "n", f"第{n}話　{c['tool']}。{c['title']}" if c["id"] != "summary" else f"まとめ。{c['title']}")]
        L += [(f"p{i}", p["w"], p["t"]) for i, p in enumerate(c["panels"])]
        L += [(f"w{i}", "n", t) for i, t in enumerate(sents(c["why"]))]
        L += [(f"s{i}", "n", t) for i, t in enumerate(c.get("steps", []))]
        L += [(f"c{i}", "n", t) for i, t in enumerate(sents(c.get("tip", "")))]
        out += [{"ch": c["id"], "key": f"{c['id']}_{k}", "who": w, "text": plain(t), "tts": yomi(f"{c['id']}_{k}", plain(t))} for k, w, t in L]
    return out

made = json.loads(MADE.read_text()) if MADE.exists() else {}
mp3 = lambda l: D / "audio" / f"{l['key']}.mp3"
same_text = lambda l: made.get(l["key"], [None])[0] == l["text"] and mp3(l).exists()
fresh = lambda l: made.get(l["key"]) == [l["text"], l["tts"]] and mp3(l).exists()

def page(L):
    V = {}
    for l in L:
        if same_text(l):
            d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(mp3(l))], capture_output=True, text=True, check=True).stdout)
            V.setdefault(l["ch"], []).append({"k": l["key"], "w": l["who"], "t": l["text"], "d": round(d, 1)})
    rows = ",\n".join(f"{k}:[\n " + ",\n ".join(json.dumps(x, ensure_ascii=False) for x in v) + "]" for k, v in V.items())
    (D / "voice.js").write_text(f"/* make_voice.py が作る。直接直さない */\nconst VOICE={{{rows}}};\n")
    print(f"voice.js: {sum(map(len, V.values()))} / {len(L)} 行、{sum(x['d'] for v in V.values() for x in v) / 60:.1f} 分")

def tts():
    import tts as T
    T.NAMES, T.CAPTIONS, T.VOICES = NAMES, CAPTIONS, H / "voices"
    m = T.mora; T.mora = lambda t: round(m(t) + 0.9 * len(re.findall(r"[一-龥]", t)))  # 漢字1字をおよそ1.9拍と数える
    return T

def busy():
    me = {os.getpid(), os.getppid()}
    for x in subprocess.run(["ps", "-axo", "pid=,command="], capture_output=True, text=True).stdout.splitlines():
        pid, c = x.split(None, 1)
        if int(pid) not in me and "Irodori-TTS/.venv/bin/python" in c.split(" -", 1)[0]: sys.exit("ほかの合成が動いています。終わってからやり直してください。\n  " + c[:150])

def build(L, keys, most):
    todo = [l for l in L if l["key"] in keys or not fresh(l)][:most]
    if x := set(keys) - {l["key"] for l in L}: sys.exit(f"台本にないキーです: {' '.join(sorted(x))}")
    if not todo: print("作る声はありません。"); return page(L)
    busy(); T = tts()
    from irodori_tts.inference_runtime import _load_audio, save_wav
    (D / "audio").mkdir(exist_ok=True); WORK.mkdir(exist_ok=True)
    synth = T.Synth(); T.Synth = lambda: synth  # モデルは1回だけ読む
    for l in todo:  # 1行ずつ仕上げる。途中で止めても、できた分は残る
        X = WORK / l["key"]; shutil.rmtree(X, ignore_errors=True); X.mkdir()
        (X / "script.json").write_text(json.dumps([{"n": 1, "kind": l["key"], "lines": [l]}], ensure_ascii=False))
        (X / "short_fix.txt").write_text("s001_01" if T.mora(l["tts"]) < 17 else "")
        T.DECK, T.SCRIPT, T.OUT = X, X / "script.json", X / "out"
        T.build(argparse.Namespace(slides="1", force=True, reassemble=False))
        au, sr = _load_audio(X / f"out/lines/s001_01_{l['who']}.wav"); t = X / "t.wav"; save_wav(t, T.tidy(au.reshape(-1), sr).unsqueeze(0), sr)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(t), "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "44100", "-ac", "1", "-b:a", "80k", "-map_metadata", "-1", str(mp3(l))], check=True)
        made[l["key"]] = [l["text"], l["tts"]]; MADE.write_text(json.dumps(made, ensure_ascii=False, indent=1)); shutil.rmtree(X)
        print("できました:", mp3(l), flush=True)
    page(L)

def check(L, keys):
    import difflib
    L = [l for l in L if mp3(l).exists() and (not keys or l["key"] in keys)]; A = H / "asr"; A.mkdir(exist_ok=True)
    js = lambda l: A / f"{l['key']}.json"
    todo = [str(mp3(l)) for l in L if not js(l).exists() or js(l).stat().st_mtime < mp3(l).stat().st_mtime]
    if todo: subprocess.run(["uvx", "--from", "mlx-whisper", "python", str(P / "asr_worker.py"), str(A), *todo], check=True, stderr=subprocess.DEVNULL)
    norm = lambda t: re.sub(r"[、。！？!?「」（）()・…―─\s,.]", "", t); ng = 0
    for l in L:
        got = json.loads(js(l).read_text())["text"].strip()
        r = max(difflib.SequenceMatcher(None, norm(got), norm(l[k]), False).ratio() for k in ("text", "tts")); bad = r < 0.75; ng += bad
        print(f"{'NG' if bad else 'ok'} {l['key']} {r:.2f}\n   台本: {l['text']}\n   読み: {l['tts']}\n   認識: {got}")
    print(f"{len(L)} 行中 NG {ng}")

if __name__ == "__main__":
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); a.add_argument("cmd", choices=["list", "build", "page", "check", "audition", "pick"])
    a.add_argument("arg", nargs="*"); a.add_argument("--all", action="store_true"); a.add_argument("--max", type=int, default=999); a = a.parse_args()
    if a.cmd == "pick": shutil.copy(H / f"auditions/{a.arg[0]}_{a.arg[1]}.wav", H / f"voices/{a.arg[0]}.wav")
    elif a.cmd == "audition":
        busy(); T = tts(); T.AUDITIONS = H / "auditions"; T.AUDITION_TEXT = AUDITION
        T.audition(argparse.Namespace(who=a.arg or list(AUDITION), seeds=[1, 2, 3, 4], force=False))
    else:
        L = lines()
        if a.cmd == "list":
            X = [l for l in L if a.all or not fresh(l)]
            for l in X: print(f"{l['key']} {NAMES[l['who']]}\n   文:   {l['text']}\n   読み: {l['tts']}")
            print(f"{len(X)} / {len(L)} 行")
        elif a.cmd == "build": build(L, a.arg, a.max)
        elif a.cmd == "page": page(L)
        else: check(L, a.arg)
