"""できた声を聞き取って、台本とくらべる: uvx --offline --from mlx-whisper python asr.py m1-1 m1-2 …（合成と同時に動かさない）"""
import json, sys
from pathlib import Path
import mlx_whisper
H = Path(__file__).resolve().parent; L = json.loads((H / "lines.json").read_text())
for k in sys.argv[1:]:
    r = mlx_whisper.transcribe(str(H.parent / "voice" / f"{k}.mp3"), path_or_hf_repo="mlx-community/whisper-large-v3-turbo", language="ja")
    print(k, "\n  台本", " / ".join(t for p in L[k] for _, t, _ in p), "\n  声　", r["text"], flush=True)
