"""合成した行音声を Whisper で書き起こし、台本と照合する。
  python3 asr_check.py <deckフォルダ> [sNNN_II ...]   （対象を絞らなければ全行）
走っている合成は一時停止してから実行し、終わったら再開する。結果は <deck>/asr/*.json と asr_report.txt。
"""
import difflib, json, os, re, signal, subprocess, sys
from pathlib import Path

deck = Path(sys.argv[1]).resolve(); only = set(sys.argv[2:])
script = json.loads((deck / "script.json").read_text())
asr = deck / "asr"; asr.mkdir(exist_ok=True)
items = []
for s in script:
    for i, line in enumerate(s["lines"], 1):
        if "pause" in line: continue
        stem = f"s{s['n']:03d}_{i:02d}"
        hits = sorted((deck / "out" / "lines").glob(stem + "*.wav"))
        if hits and (not only or stem in only):
            items.append((stem, hits[0], line))
todo = [w for st, w, _ in items if only or not (asr / (w.stem + ".json")).exists() or (asr / (w.stem + ".json")).stat().st_mtime < w.stat().st_mtime]
if todo:
    pids = [int(p) for p in subprocess.run(["pgrep", "-f", "tts.py build"], capture_output=True, text=True).stdout.split()]
    for p in pids: os.kill(p, signal.SIGSTOP)
    try:
        subprocess.run(["uvx", "--offline", "--from", "mlx-whisper", "python", str(Path(__file__).with_name("asr_worker.py")), str(asr), *map(str, todo)],
                       check=True, env={**os.environ, "HF_HUB_OFFLINE": "1"}, stderr=subprocess.DEVNULL)
    finally:
        for p in pids: os.kill(p, signal.SIGCONT)
norm = lambda t: re.sub(r"[、。！？!?「」『』（）()・…―ー\s,.]", "", t)
rep = []
for stem, wav, line in items:
    j = json.loads((asr / (wav.stem + ".json")).read_text())
    got, want = norm(j["text"]), norm(line["text"])
    r = difflib.SequenceMatcher(None, got, want).ratio()
    extra = len(got) - len(want)
    flag = "NG" if r < 0.7 or extra > max(3, 0.25 * len(want)) or len(got) < 0.6 * len(want) else "ok"
    rep.append(f"{flag} {wav.stem} r={r:.2f} d={extra:+d}\n   台本: {line['text']}\n   認識: {j['text'].strip()}")
(deck / "asr_report.txt").write_text("\n".join(rep))
ng = [r for r in rep if r.startswith("NG")]
print(f"{len(items)} 行中 NG {len(ng)}"); print("\n".join(ng))
