"""低圧電気、機能安全、GSN のページを、元のファイルから作り直して公開フォルダーに書き出す。
公開中の音声は、セリフが変わっていなければそのまま使う。手順は各フォルダーの README.md。

  python3 production/remake.py <教材>                 ページを作り直す（音声は作らない）
  python3 production/remake.py <教材> --mute          文を変えたのに音声がない行は、声なしで出す
  uv run --project production/Irodori-TTS --no-sync python production/remake.py <教材> --voice [キー...]
                                                      文を変えた行（とキーで指定した行）の声を作ってから、ページを作り直す
教材: low-voltage / fsb fsa（機能安全 基礎編・応用編）/ gsnb gsna fusa sotif（GSN 基礎・応用・機能安全・SOTIF編）
"""
import argparse, json, re, shutil, subprocess, sys
from pathlib import Path
P = Path(__file__).resolve().parent; R = P.parent
sys.dont_write_bytecode = True; sys.stdout.reconfigure(line_buffering=True)
SRC = {"fsb": None, "fsa": ("original", "FSA_CHAPTERS"), "gsnb": ("gsn_basic", "CHAPTERS"), "gsna": ("gsn_adv", "ADV_CHAPTERS"), "fusa": ("original", "FUSA_CHAPTERS"), "sotif": ("original", "SOTIF_CHAPTERS")}
a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
a.add_argument("name", choices=["low-voltage", *SRC]); a.add_argument("--mute", action="store_true"); a.add_argument("--voice", nargs="*", metavar="キー")
a = a.parse_args(); N = a.name; LV = N == "low-voltage"
H = P / ("low-voltage" if LV else "iso26262-gsn"); sys.path.insert(0, str(H))
if LV: K, D = H, R / "low-voltage"
else:
    from editions import ED, deck
    K, D = deck(N), R / ED[N]["dir"]
W = K / "web/audio"; W.mkdir(parents=True, exist_ok=True)

def run(*c, out=None):
    r = subprocess.run([str(x) for x in c], cwd=H, stdout=subprocess.PIPE if out else None, text=True)
    if r.returncode: sys.exit(f"ここで止まりました: {' '.join(map(str, c))}")
    if out: Path(out).write_text(r.stdout if r.stdout.endswith("\n") else r.stdout + "\n")
py = [sys.executable, "-B"]

# 1. 元の HTML から文章を取り出し、台本を作る
if not shutil.which("osascript"): sys.exit("元の HTML の読み取りに macOS の osascript を使います。Mac で実行してください。")
js = ["osascript", "-l", "JavaScript"]
if LV: run(*js, "websrc/extract.js", "websrc/original.html", out=H / "websrc/ch.json")
elif N == "fsb": run(*js, "extract.js", "src/original.html", out=H / "src/chapters.json"); run(*py, "tts.py", "extract")
else: s, c = SRC[N]; run(*js, "src/extract_all.js", f"src/{s}.html", c, out=H / f"src/ch_{c}.json"); run(*py, "yomi.py", N)
if LV:
    sys.path.insert(0, str(H / "websrc"))
    from match import lines
    V, bad = lines()
    if bad: sys.exit("ページと台本（script.json）の文が違います。両方を同じ文にしてください。\n" + "\n".join(f"  {n} 枚目 {i} 行目\n    ページ: {w}\n    台本:   {t}" for n, i, w, _, t in bad))
    S = {s["n"]: s for s in json.loads((H / "script.json").read_text())}
    L = [dict(key=x["k"], who=x["w"], text=x["t"], tts=S[int(x["wav"][1:4])]["lines"][int(x["wav"][5:7]) - 1]["tts"]) for v in V.values() for x in v]
else: L = [l for s in json.loads((K / "script.json").read_text()) for l in s["lines"]]

# 2. 公開中の音声のうち、文が同じものを使う。作ったばかりでまだ公開していない音声は new.json で見分ける
m = re.search(r"^const VOICE=(\{.*\});$", (D / "index.html").read_text(), re.M)
if not m: sys.exit(f"公開ページ {D}/index.html に音声の一覧（const VOICE=）がありません。")
old = {x["k"]: x["t"] for v in json.loads(m[1]).values() for x in v}; live = bool(old)
NEW = K / "web/new.json"; new = json.loads(NEW.read_text()) if NEW.exists() else {}
if LV:  # 確認クイズは「問題・選択肢・考える時間・正解・解説」で 1 組。1 行だけ声がないと進み方が乱れるので、組ごと声なしにする
    quiz = lambda k: re.sub(r"_[qowae]$", "", k) if re.search(r"_q\d+_[qowae]$", k) else k
else: quiz = lambda k: k
have = lambda l: new.get(l["key"]) == [l["text"], l["tts"]] and (W / f"{l['key']}.mp3").exists()
for f in W.glob("*.mp3"):
    if f.stem not in new: f.unlink()
def missing():
    r = []
    for l in L:
        k, mp3 = l["key"], W / f"{l['key']}.mp3"
        if have(l): continue
        if old.get(k) == l["text"] and (D / "audio" / mp3.name).exists(): shutil.copy2(D / "audio" / mp3.name, mp3)
        else: mp3.unlink(missing_ok=True); r.append(l)
    return r
miss = missing()

# 3. 声を作る
if a.voice is not None:
    if x := set(a.voice) - {l["key"] for l in L}: sys.exit(f"台本にないキーです: {' '.join(sorted(x))}")
    todo = [l for l in L if l["key"] in a.voice or l in miss]
    if not todo: print("作る声はありません。読みだけを直したときは、--voice のあとにキーを書いてください。")
    else:
        others = [x for x in subprocess.run(["ps", "-axo", "command="], capture_output=True, text=True).stdout.splitlines() if "Irodori-TTS/.venv/bin/python" in x.split(" -", 1)[0] and "remake.py" not in x]
        if others: sys.exit("ほかの合成が動いています。終わってからやり直してください（同時に動かすとメモリが足りなくなります）。\n  " + others[0][:150])
        print(f"{len(todo)} 行の声を作ります: " + " ".join(l["key"] for l in todo), flush=True)
        import tts as T
        from irodori_tts.inference_runtime import _load_audio, save_wav
        X = K / "web/work"; shutil.rmtree(X, ignore_errors=True); X.mkdir(parents=True)
        for l in todo:  # 1 行ずつ作って、できた分は残す
            (X / "script.json").write_text(json.dumps([{"n": 1, "kind": "manga", "lines": [l]}], ensure_ascii=False))
            (X / "short_fix.txt").write_text("s001_01" if T.mora(l["tts"]) < 17 else "")
            T.DECK, T.SCRIPT, T.OUT = X, X / "script.json", X / "out"
            T.build(argparse.Namespace(slides="1", force=True, reassemble=False))
            au, sr = _load_audio(X / f"out/lines/s001_01_{l['who']}.wav"); t = X / "t.wav"; save_wav(t, T.tidy(au.reshape(-1), sr).unsqueeze(0), sr)
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(t), "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "44100", "-ac", "1", "-b:a", "80k", "-map_metadata", "-1", str(W / f"{l['key']}.mp3")], check=True)
            new[l["key"]] = [l["text"], l["tts"]]; NEW.write_text(json.dumps(new, ensure_ascii=False, indent=1))
            print("できました:", W / f"{l['key']}.mp3", flush=True)
        shutil.rmtree(X); miss = missing()

# 4. ページを作り、公開フォルダーに書き出す
pend = not LV and not live and bool(miss)  # まだ一度も音声を公開していない編は「音声は準備中」のまま
if miss and not pend:
    print("文が変わり、声がない行:"); [print(f"  {l['key']}  {l['text']}") for l in miss]
    if not a.mute: sys.exit("公開フォルダーは変えていません。声を作る（--voice）か、その行を声なしにする（--mute）かを選んで、もう一度実行してください。")
gone = {quiz(l["key"]) for l in miss}; miss = [l for l in L if quiz(l["key"]) in gone]
(K / "web/mute.json").write_text(json.dumps([] if pend else [l["key"] for l in miss]))
if LV: run(*py, "build_web.py", "--page"); run(*py, "to_pages.py", R)
else: run(*py, "build_web.py", N, "--page"); run(*py, "to_pages.py", R, N, *(["--pending"] if pend else []))
NEW.unlink(missing_ok=True)  # 公開フォルダーに入ったので、次からはそちらを正とする
print("\n書き出しました。git diff で変わった所を見て、ブラウザで確かめてください。")
