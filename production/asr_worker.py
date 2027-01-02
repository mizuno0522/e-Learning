import json, sys
from pathlib import Path
import mlx_whisper
out = Path(sys.argv[1])
for w in map(Path, sys.argv[2:]):
    r = mlx_whisper.transcribe(str(w), path_or_hf_repo="mlx-community/whisper-large-v3-turbo", language="ja", condition_on_previous_text=False, verbose=None)
    (out / (w.stem + ".json")).write_text(json.dumps({"text": r["text"], "segments": [[s["start"], s["end"], s["text"]] for s in r["segments"]]}, ensure_ascii=False))
