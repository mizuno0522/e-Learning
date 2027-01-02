"""
マンガでわかるASPICE用語 - セリフ音声の一括生成スクリプト（Irodori-TTS 用）

使い方:
  1. このファイルと voice_lines.csv を Irodori-TTS フォルダに置く
  2. 実行する
       uv run --no-sync python generate_voices.py            # 全セリフ
       uv run --no-sync python generate_voices.py ep1_01 ...  # 一部だけ作り直し
  3. voices/ に ep1_01.mp3 など 42 個と voices.zip ができる

流れ:
  - 各話者の最初のセリフを VoiceDesign（キャプションのみ・参照なし）で生成し、
    refs/<speaker>.wav として保存する（既にあれば再利用）
  - 残りのセリフはその refs/<speaker>.wav を --ref-wav にして生成し、声をそろえる
  - モデルは 1 回だけ読み込み、infer.py の main() を使い回す

メモ:
  - 読み上げには tts_text 列を使う（text 列は表示用）
  - ffmpeg でモノラル・64kbps の MP3 に変換する
  - モデル重みの利用条件は Hugging Face のモデルカードを確認してください。
"""

import csv
import gc
import shutil
import subprocess
import sys
import zipfile
from pathlib import Path

import torch

import infer

CHECKPOINT = "Aratako/Irodori-TTS-v4.1-Small"

# キャラクターごとの声の説明（自由に書き換えてください）
CAPTIONS = {
    "minato": "明るく元気な、若い男性の声。素直で少し早口",
    "sakura": "落ち着いていて優しい、大人の女性の声。はっきりと聞き取りやすい話し方",
}

# 参照音声を作るときのシード（同じ声を再現できるように固定）
REF_SEEDS = {"minato": 1234, "sakura": 5678}

HERE = Path(__file__).resolve().parent
CSV_PATH = HERE / "voice_lines.csv"
OUT_DIR = HERE / "voices"
REF_DIR = HERE / "refs"
ZIP_PATH = HERE / "voices.zip"

# infer.main() が呼ぶたびにモデルを読み直さないよう、読み込み結果をキーごとに使い回す
_original_from_key = infer.InferenceRuntime.from_key
_runtimes = {}


def _cached_from_key(key):
    if key not in _runtimes:
        _runtimes[key] = _original_from_key(key)
    return _runtimes[key]


infer.InferenceRuntime.from_key = staticmethod(_cached_from_key)


def synthesize(text: str, caption: str, out_wav: Path, ref: Path | None, seed: int | None) -> None:
    argv = [
        "infer.py",
        "--hf-checkpoint", CHECKPOINT,
        "--text", text,
        "--caption", caption,
        "--output-wav", str(out_wav),
    ]
    argv += ["--ref-wav", str(ref)] if ref else ["--no-ref"]
    if seed is not None:
        argv += ["--seed", str(seed)]
    sys.argv = argv
    infer.main()


def to_mp3(wav: Path, mp3: Path) -> None:
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav),
         "-ac", "1", "-b:a", "64k", str(mp3)],
        check=True,
    )


def main() -> None:
    if shutil.which("ffmpeg") is None:
        sys.exit("ffmpeg が見つかりません")
    OUT_DIR.mkdir(exist_ok=True)
    REF_DIR.mkdir(exist_ok=True)
    only = set(sys.argv[1:])

    with CSV_PATH.open(encoding="utf-8-sig") as f:
        rows = list(csv.DictReader(f))

    # 1) 各話者の最初のセリフで参照音声を作る
    ref_line_ids = {}
    for row in rows:
        speaker = row["speaker"]
        if speaker in ref_line_ids:
            continue
        ref_line_ids[speaker] = row["id"]
        ref = REF_DIR / f"{speaker}.wav"
        if not ref.exists():
            print(f"[ref:{speaker}] {row['id']} {row['tts_text']}")
            synthesize(row["tts_text"], CAPTIONS[speaker], ref, None, REF_SEEDS[speaker])

    # 2) 全セリフを MP3 に（参照に使ったセリフはその音声をそのまま使う）
    for row in rows:
        line_id, speaker = row["id"], row["speaker"]
        if only and line_id not in only:
            continue
        ref = REF_DIR / f"{speaker}.wav"
        mp3 = OUT_DIR / f"{line_id}.mp3"
        # 指定なしで実行したときは、できあがっているセリフを飛ばす（途中から再開できる）
        if not only and mp3.exists():
            continue
        if line_id == ref_line_ids[speaker]:
            to_mp3(ref, mp3)
            continue
        wav = OUT_DIR / f"{line_id}.wav"
        print(f"[{line_id}] {row['speaker_name']}: {row['tts_text']}")
        synthesize(row["tts_text"], CAPTIONS[speaker], wav, ref, None)
        to_mp3(wav, mp3)
        wav.unlink()
        # MPS ではセリフごとにメモリが積み上がり、スワップで極端に遅くなるので毎回解放する
        gc.collect()
        if torch.backends.mps.is_available():
            torch.mps.empty_cache()

    missing = [row["id"] for row in rows if not (OUT_DIR / f"{row['id']}.mp3").exists()]
    if missing:
        print(f"未生成: {len(missing)} 件（zip は全件そろってから作ります）")
        return

    with zipfile.ZipFile(ZIP_PATH, "w", zipfile.ZIP_STORED) as zf:
        for row in rows:
            zf.write(OUT_DIR / f"{row['id']}.mp3", f"{row['id']}.mp3")

    print(f"完了: {OUT_DIR} / {ZIP_PATH}")


if __name__ == "__main__":
    main()
