"""ASPICE用語マンガの「ここがポイント」18個の音声。合成は kinouanzen-voice/tts.py を使い回す。
  extract <index.html> / build <話> / asr / mp3 [話...]"""
import json, os, re, subprocess, sys
from pathlib import Path
H = Path(__file__).resolve().parent
os.environ["DECK"] = str(H)
P = H.parents[1] if (H.parents[1] / "iso26262-gsn").exists() else H.parent  # リポジトリの production/ か、作者の Mac の ~/jambe
sys.path.insert(0, str(P / ("iso26262-gsn" if P == H.parents[1] else "kinouanzen-voice")))
import tts as T
from lines import EP
T.NAMES = {"sakura": "サクラ先輩"}
T.CAPTIONS = {"sakura": "落ち着いていて優しい、大人の女性の声。はっきりと聞き取りやすい話し方"}
T.VOICES = H / "voices" if (H / "voices").exists() else H.parent / "manga/refs"
_m = T.mora  # 読みに漢字が残るので、漢字1字をおよそ1.9拍と数える
T.mora = lambda t: round(_m(t) + 0.9 * len(re.findall(r"[一-龥]", t)))
cmd = sys.argv[1]
if cmd == "extract":
    page = Path(sys.argv[2]).read_text()
    box = re.findall(r'ここがポイント</div>\s*<div[^>]*>(.*?)</div>', page, re.S)
    sq = lambda t: re.sub(r"\s", "", t)
    script = []
    for n, body in EP.items():
        rows = [(a.strip(), (b or a).strip()) for a, _, b in (l.partition(" | ") for l in body.splitlines())]
        shown = sq(re.sub(r"<[^>]+>", "", box[n - 1]))
        assert sq("".join(a for a, _ in rows)) == shown, (n, shown, sq("".join(a for a, _ in rows)))
        script.append({"n": n, "kind": "point", "lines": [{"who": "sakura", "text": a, "tts": b} for a, b in rows]})
    assert len(box) == len(EP) == 18
    (H / "script.json").write_text(json.dumps(script, ensure_ascii=False, indent=1))
    short = [f"s{s['n']:03d}_{i:02d}" for s in script for i, l in enumerate(s["lines"], 1) if T.mora(l["tts"]) < 17]
    (H / "short_fix.txt").write_text(" ".join(short))
    print(sum(len(s["lines"]) for s in script), "行 短い行:", short, "拍:", sum(T.mora(l["tts"]) for s in script for l in s["lines"]))
elif cmd == "build":
    sys.argv = ["tts.py", "build", "--slides", sys.argv[2]]; T.main()
elif cmd == "asr":
    # 比べる相手は表示の文ではなく読み（括弧や英字は読み方を変えているため）
    subprocess.run([sys.executable, str(P / "asr_check.py"), str(H)], check=True)
elif cmd == "mp3":
    (H / "mp3").mkdir(exist_ok=True)
    for n in map(int, sys.argv[2:]) if sys.argv[2:] else EP:  # 既存のセリフと同じ 48kHz・モノラル・64kbps・約-16 LUFS
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(H / f"out/slides/s{n:03d}.m4a"), "-ac", "1", "-b:a", "64k", str(H / f"mp3/ep{n}_point.mp3")], check=True)
