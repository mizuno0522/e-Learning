"""できた声を聞き取って、台本とくらべる（合成と同時に動かさない）
  uvx --offline --from mlx-whisper python asr.py m1-1 m1-2 … > out.txt   # 聞き取る
  python3 asr.py diff out.txt                                            # 合わない順に、違う所だけ出す
漢字とかなの違いも出るので、読みが変わっている所だけを直す。末尾の「ご視聴ありがとうございました」は聞き取り側の癖。
"""
import difflib, json, re, sys
from pathlib import Path
H = Path(__file__).resolve().parent; SITE = H.parents[2] / "minicarbattle"
def diff(path):
    n = lambda s: re.sub(r"[\s、。？！?!…「」『』（）()・/,.：:]", "", s).lower(); R = []
    for m in re.finditer(r"^(\S+) \n  台本 (.*)\n  声　 ?(.*)$", Path(path).read_text(), re.M):
        a, b = n(m[2]), n(m[3]); s = difflib.SequenceMatcher(None, a, b, autojunk=False)
        R.append((s.ratio(), m[1], " ".join(f"{a[max(0, i-2):i]}[{a[i:j]}→{b[k:l]}]{a[j:j+2]}" for t, i, j, k, l in s.get_opcodes() if t != "equal")))
    for r, k, d in sorted(R): print(f"{k} {r:.2f} {d}")
def listen(keys):
    import mlx_whisper
    L = json.loads((H / "lines.json").read_text())
    for k in keys:
        r = mlx_whisper.transcribe(str(SITE / "voice" / f"{k}.mp3"), path_or_hf_repo="mlx-community/whisper-large-v3-turbo", language="ja", condition_on_previous_text=False)
        print(k, "\n  台本", " / ".join(t for p in L[k] for _, t, _ in p), "\n  声　", r["text"], flush=True)
diff(sys.argv[2]) if sys.argv[1] == "diff" else listen(sys.argv[1:])
