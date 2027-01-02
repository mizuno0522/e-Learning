"""マンガで学ぶ低圧電気取扱業務特別教育：スライドの音声を Irodori-TTS で作り直す。

  python3 tts.py extract                       # pptx のノートから台本 script.json を作る
  python3 tts.py check                         # 読みの残り（数字・英字）を確認する
  uv run --project ../Irodori-TTS --no-sync python tts.py audition [--who n k s] [--seeds 1 2 3]
  uv run --project ../Irodori-TTS --no-sync python tts.py pick k 2  # auditions/k_2.wav を voices/k.wav にする
  uv run --project ../Irodori-TTS --no-sync python tts.py build [--slides 1-20] [--force]

話者: n=ナレーション, k=ひかり, s=雷堂
"""
import argparse
import gc
import json
import re
import shutil
import subprocess
import sys
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

from readings import leftovers, to_reading

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "Irodori-TTS"))
PPTX = Path.home() / "Downloads" / "低圧電気取扱業務特別教育_マンガ音声付き.pptx"
SCRIPT = HERE / "script.json"
OUT = HERE / "out"
VOICES = HERE / "voices"
AUDITIONS = HERE / "auditions"
CHECKPOINT = "Aratako/Irodori-TTS-v4.1-Small"
SEED = 0
RETRY_SEEDS = [1, 2, 3]
MAX_CHUNK = 70
LEAD_IN, GAP, SPEAKER_GAP, LINE_GAP, TAIL, CHUNK_GAP = 0.4, 0.4, 0.6, 0.5, 0.6, 0.25
MIN_RATE, MAX_RATE = 3.0, 9.5
MAX_PAUSE, LEAD_MAX, TAIL_MAX = 0.55, 0.10, 0.15  # 行内の長い間はここまで詰める（秒）  # モーラ/秒。外れる音声は読み飛ばし・暴走の疑い

NAMES = {"n": "ナレーション", "k": "ひかり", "s": "雷堂"}
CAPTIONS = {
    "n": "30代の日本人女性ナレーター。落ち着いた中音域の澄んだ声。やさしく丁寧に、聞き取りやすいテンポで解説している。",
    "k": "20代前半の日本人女性の新入社員。明るく元気で素直な、自然な地声。作った声や誇張のない、職場での会話のように、先輩に丁寧な敬語で話している。",
    "s": "50代の日本人男性のベテラン作業員。低めで落ち着いた、少し渋くて太い声。ぶっきらぼうだが温かみがあり、新人に力強くはっきりと教えている。",
}
AUDITION_TEXT = {
    "n": "この章のポイントを確認しよう。感電の危険因子は、電流の大きさ、通電時間、通電経路、電流の種類の4つ。電圧の大小とは直接関係しない。",
    "k": "今日から配属になりました、ひかりです！よろしくお願いします！ 特別教育？　コンセントの電気なんて、家で毎日使ってますよ？",
    "s": "雷堂だ。まずは分電盤まわりの仕事を覚えてもらう。甘い！ 危険を決めるのは電圧より電流だ。つかんだ電線を自分では離せなくなるんだ",
}
NS = {"a": "http://schemas.openxmlformats.org/drawingml/2006/main"}


# ---------- 台本 ----------
def note_lines(xml: bytes) -> list[str]:
    root = ET.fromstring(xml)
    out = []
    for p in root.iter("{%s}p" % NS["a"]):
        text = "".join(r.text or "" for r in p.iter("{%s}t" % NS["a"]))
        for s in text.split("\n"):
            s = s.strip()
            if s and not re.fullmatch(r"\d+", s):
                out.append(s)
    return out


def parse_slide(n: int, notes: list[str]) -> dict:
    from narration import NARRATION

    lines = []
    if not notes:
        kind = "cover" if n in (1, 2) else "end" if n == 114 else "title"
        lines += NARRATION[n]
    elif notes[0].startswith("この章のポイント"):
        kind = "points"
        lines.append(("n", notes[0]))
        for b in notes[1:]:
            lines.append(("n", b if b.endswith(("。", "！", "？")) else b + "。"))
    elif notes[0].startswith("確認問題"):
        kind = "quiz"
        opts = [x for x in notes[1:] if re.match(r"^[A-D]、", x)]
        rest = [x for x in notes[1:] if x not in opts]
        lines.append(("n", notes[0]))
        lines.append(("n", "".join(opts)))
        lines += [("n", x) for x in rest]
    elif notes[0].startswith("正解は"):
        kind = "answer"
        lines += [("n", x) for x in notes]
    else:
        kind = "manga"
        for x in notes:
            m = re.match(r"^(ひかり|雷堂|ナレーション)[：:]\s*(.*)$", x)
            who = {"ひかり": "k", "雷堂": "s", "ナレーション": "n"}[m[1]] if m else "n"
            lines.append((who, m[2] if m else x))
    return {"n": n, "kind": kind,
            "lines": [{"who": w, "text": t, "tts": to_reading(t)} for w, t in lines]}


def extract() -> None:
    with zipfile.ZipFile(PPTX) as z:
        rels = {n: z.read(f"ppt/slides/_rels/slide{n}.xml.rels").decode() for n in range(1, 115)}
        script = []
        for n in range(1, 115):
            slide = parse_slide(n, note_lines(z.read(f"ppt/notesSlides/notesSlide{n}.xml")))
            slide["media"] = sorted(set(re.findall(r"media/(media-[^\"]+)", rels[n])))[0]
            script.append(slide)
    SCRIPT.write_text(json.dumps(script, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(script)} 枚 -> {SCRIPT}")
    check()


def check() -> None:
    script = json.loads(SCRIPT.read_text(encoding="utf-8"))
    bad = 0
    for s in script:
        for line in s["lines"]:
            left = leftovers(line["tts"])
            if left:
                bad += 1
                print(f"slide {s['n']} {NAMES[line['who']]}: {left}  <- {line['tts'][:60]}")
    print("読み残しなし" if not bad else f"読み残し {bad} 行")


# ---------- 合成 ----------
def split_text(text: str) -> list[str]:
    if len(text) <= MAX_CHUNK:
        return [text]
    chunks, cur = [], ""
    for s in filter(None, re.split(r"(?<=[。！？])", text)):
        if cur and len(cur) + len(s) > MAX_CHUNK:
            chunks.append(cur)
            cur = s
        else:
            cur += s
    return chunks + [cur] if cur else chunks


def mora(text: str) -> int:
    return len(re.sub(r"[ゃゅょャュョっッー、。！？ 　]", "", text))


def count_clicks(a, sr: int) -> int:
    import numpy as np

    d = np.abs(np.diff(a))
    w = int(0.0005 * sr)
    m = d[: len(d) // w * w].reshape(-1, w).max(1)
    k = int(0.05 * sr / w)
    med = np.array([np.median(m[max(0, i - k): i + k]) for i in range(len(m))]) + 2e-4
    hits = []
    for i in np.where((m > 0.03) & (m > 15 * med))[0]:
        t = i * w / sr
        if not hits or t - hits[-1] > 0.03:
            hits.append(t)
    return len(hits)


def count_drops(a, sr: int) -> int:
    import numpy as np

    h = int(0.005 * sr)
    n = len(a) // h
    db = 20 * np.log10(np.sqrt((a[: n * h].reshape(n, h) ** 2).mean(1)) + 1e-7)
    drops, i = 0, 2
    while i < n - 40:
        if db[i - 2] > -30 and db[i] < db[i - 2] - 25:
            back = db[i: i + 40] > -35
            if back.any():
                drops += 1
                i += int(np.argmax(back))
        i += 1
    return drops


def tidy(audio, sr: int):
    """行の中の長い無音を MAX_PAUSE まで詰め、先頭・末尾の無音も短くする（音声部分は触らない）"""
    import numpy as np

    a = audio.numpy() if hasattr(audio, "numpy") else audio
    h = int(0.01 * sr)
    n = len(a) // h
    if n < 3:
        return audio
    db = 20 * np.log10(np.sqrt((a[: n * h].reshape(n, h) ** 2).mean(1)) + 1e-7)
    on = db > -40
    # 150ms 以内に音があれば同じ発話とみなす
    speech = []
    i = 0
    while i < n:
        if on[i]:
            j = i
            while j < n and on[j: j + 15].any():
                j += 1
            speech.append((i * h, min(len(a), j * h)))
            i = j
        else:
            i += 1
    if not speech:
        return audio
    xf = int(0.01 * sr)
    ramp = np.linspace(0, 1, xf, dtype=np.float32)

    def join(x, y):
        if len(x) < xf or len(y) < xf:
            return np.concatenate([x, y])
        return np.concatenate([x[:-xf], x[-xf:] * (1 - ramp) + y[:xf] * ramp, y[xf:]])

    out = a[max(0, speech[0][0] - int(LEAD_MAX * sr)): speech[0][1]]
    for (_, pe), (ns, ne) in zip(speech, speech[1:]):
        gap = ns - pe
        if gap > MAX_PAUSE * sr:
            half = int(MAX_PAUSE * sr / 2)
            out = join(np.concatenate([out, a[pe: pe + half]]), a[ns - half: ne])
        else:
            out = np.concatenate([out, a[pe:ne]])
    out = np.concatenate([out, a[speech[-1][1]: min(len(a), speech[-1][1] + int(TAIL_MAX * sr))]])
    import torch

    return torch.from_numpy(np.ascontiguousarray(out, dtype=np.float32))


class Synth:
    def __init__(self) -> None:
        import torch
        from irodori_tts.inference_runtime import InferenceRuntime, RuntimeKey, download_hf_checkpoint

        self.torch = torch
        self.device = "mps" if torch.backends.mps.is_available() else "cpu"
        # 8GB 機ではコーデックを MPS に載せるとメモリ不足で落ちるので CPU に置く
        self.rt = InferenceRuntime.from_key(
            RuntimeKey(checkpoint=download_hf_checkpoint(CHECKPOINT), model_device=self.device, codec_device="cpu")
        )
        self._latents: dict[Path, Path] = {}

    def ref_latent(self, ref: Path) -> Path:
        """参照 wav を一度だけ潜在表現にして保存し、以後はそれを渡す（毎回のエンコード約9秒を省く）"""
        if ref not in self._latents:
            from irodori_tts.inference_runtime import _load_audio
            pt = ref.with_suffix(".pt")
            if not pt.exists() or pt.stat().st_mtime < ref.stat().st_mtime:
                wav, sr = _load_audio(str(ref))
                max_s = self.rt.default_max_ref_seconds
                if max_s > 0:
                    wav = wav[:, : int(max_s * sr)]
                lat = self.rt.codec.encode_waveform(wav.unsqueeze(0), sample_rate=int(sr), normalize_db=-16.0, ensure_max=True).cpu()
                self.torch.save(lat[0].contiguous(), pt)
            self._latents[ref] = pt
        return self._latents[ref]

    def __call__(self, text: str, who: str, ref: Path | None, seed: int):
        from irodori_tts.inference_runtime import SamplingRequest

        res = self.rt.synthesize(
            SamplingRequest(text=text, caption=CAPTIONS[who], ref_latent=str(self.ref_latent(ref)) if ref else None,
                            no_ref=ref is None, seed=seed),
            log_fn=None,
        )
        audio = res.audio.detach().cpu().float().reshape(-1)
        gc.collect()
        if self.torch.backends.mps.is_available():
            self.torch.mps.empty_cache()
        return audio, res.sample_rate


def to_m4a(wav: Path, m4a: Path, loudnorm: bool = True) -> None:
    af = ["-af", "loudnorm=I=-16:TP=-1.5:LRA=11"] if loudnorm else []
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), *af,
                    "-ar", "48000", "-ac", "1", "-c:a", "aac", "-b:a", "96k", str(m4a)], check=True)


def audition(args: argparse.Namespace) -> None:
    from irodori_tts.inference_runtime import save_wav

    AUDITIONS.mkdir(exist_ok=True)
    synth = Synth()
    for who in args.who:
        for seed in args.seeds:
            wav = AUDITIONS / f"{who}_{seed}.wav"
            if wav.exists() and not args.force:
                continue
            audio, sr = synth(to_reading(AUDITION_TEXT[who]), who, None, seed)
            save_wav(wav, audio.unsqueeze(0), sr)
            to_m4a(wav, wav.with_suffix(".m4a"), loudnorm=False)
            a = audio.numpy()
            secs = audio.numel() / sr
            print(f"{NAMES[who]} seed={seed} {secs:.1f}s {mora(to_reading(AUDITION_TEXT[who])) / secs:.1f}モーラ/s "
                  f"clicks={count_clicks(a, sr)} drops={count_drops(a, sr)} -> {wav.name}", flush=True)


def pick(args: argparse.Namespace) -> None:
    VOICES.mkdir(exist_ok=True)
    src, dst = AUDITIONS / f"{args.who}_{args.seed}.wav", VOICES / f"{args.who}.wav"
    if dst.exists() and dst.read_bytes() == src.read_bytes():  # 日時を変えると、作り直しずみの行まで古い扱いになる
        print(f"すでに {src.name} です（変更なし）")
        return
    shutil.copy(src, dst)
    print(f"voices/{args.who}.wav <- auditions/{args.who}_{args.seed}.wav")


def parse_range(spec: str | None, n_max: int) -> set[int]:
    if not spec:
        return set(range(1, n_max + 1))
    out = set()
    for part in spec.split(","):
        a, _, b = part.partition("-")
        out.update(range(int(a), int(b or a) + 1))
    return out


def line_path(n: int, i: int, who: str) -> Path:
    return OUT / "lines" / f"s{n:03d}_{i:02d}_{who}.wav"


def line_stale(path: Path, who: str) -> bool:
    """行の音声がまだ無いか、pick で参照音声を替えたあとに作り直していない"""
    return not path.exists() or path.stat().st_mtime < (VOICES / f"{who}.wav").stat().st_mtime


def slide_stale(s: dict) -> bool:
    m4a = OUT / "slides" / f"s{s['n']:03d}.m4a"
    paths = [(line_path(s["n"], i, l["who"]), l["who"]) for i, l in enumerate(s["lines"], 1)]
    return not m4a.exists() or any(line_stale(p, w) or p.stat().st_mtime > m4a.stat().st_mtime for p, w in paths)


def todo(_: argparse.Namespace) -> None:
    """build で作り直される行を表示する（合成はしない）"""
    script = json.loads(SCRIPT.read_text(encoding="utf-8"))
    lines = [(s["n"], l["who"]) for s in script for i, l in enumerate(s["lines"], 1) if line_stale(line_path(s["n"], i, l["who"]), l["who"])]
    print(f"作り直す行 {len(lines)}（" + "、".join(f"{NAMES[w]} {sum(x == w for _, x in lines)}" for w in NAMES) + f"）、組み直すスライド {sum(map(slide_stale, script))}")


def build(args: argparse.Namespace) -> None:
    import torch
    from irodori_tts.inference_runtime import _load_audio, save_wav

    script = json.loads(SCRIPT.read_text(encoding="utf-8"))
    refs = {who: VOICES / f"{who}.wav" for who in CAPTIONS}
    missing = [NAMES[w] for w, p in refs.items() if not p.exists()]
    if missing:
        sys.exit(f"参照音声がありません: {', '.join(missing)}（tts.py pick で選んでください）")
    (OUT / "lines").mkdir(parents=True, exist_ok=True)
    (OUT / "slides").mkdir(exist_ok=True)
    dur_path = OUT / "durations.json"
    durations = json.loads(dur_path.read_text()) if dur_path.exists() else {}
    wanted = parse_range(args.slides, len(script))
    synth = None

    def synth_line(text: str, who: str, path: Path) -> tuple[torch.Tensor, int]:
        nonlocal synth
        synth = synth or Synth()
        best = None
        for seed in [SEED, *RETRY_SEEDS]:
            parts, sr = [], None
            for chunk in split_text(text):
                a, sr = synth(chunk, who, refs[who], seed)
                parts += [a, torch.zeros(int(CHUNK_GAP * sr))]
            audio = torch.cat(parts[:-1])
            secs = audio.numel() / sr
            rate = mora(text) / secs
            score = count_clicks(audio.numpy(), sr) + count_drops(audio.numpy(), sr)
            ok_rate = mora(text) < 10 or MIN_RATE <= rate <= MAX_RATE
            if best is None or (ok_rate and score < best[2]):
                best = (audio, sr, score if ok_rate else score + 100, seed, rate)
            if score == 0 and ok_rate:
                break
            print(f"    seed={seed} score={score} rate={rate:.1f} -> やり直し", flush=True)
        audio, sr, score, seed, rate = best
        save_wav(path, audio.unsqueeze(0), sr)
        print(f"  {path.name} {audio.numel() / sr:.1f}s {rate:.1f}モーラ/s seed={seed} score={score}", flush=True)
        return audio, sr

    for s in script:
        n = s["n"]
        if n not in wanted:
            continue
        m4a = OUT / "slides" / f"s{n:03d}.m4a"
        if not (args.force or args.reassemble or slide_stale(s)):
            continue
        print(f"[slide {n}] {s['kind']}", flush=True)
        pieces, prev_who, sr = [], None, None
        for i, line in enumerate(s["lines"], 1):
            path = line_path(n, i, line["who"])
            if not args.force and not line_stale(path, line["who"]):
                audio, sr = _load_audio(path)
                audio = audio.reshape(-1)
            else:
                audio, sr = synth_line(line["tts"], line["who"], path)
            audio = tidy(audio, sr)
            if not pieces:
                pieces.append(torch.zeros(int(LEAD_IN * sr)))
            elif s["kind"] == "manga":
                pieces.append(torch.zeros(int((SPEAKER_GAP if line["who"] != prev_who else GAP) * sr)))
            else:
                pieces.append(torch.zeros(int(LINE_GAP * sr)))
            pieces.append(audio)
            prev_who = line["who"]
        pieces.append(torch.zeros(int(TAIL * sr)))
        full = torch.cat(pieces)
        wav = OUT / f"s{n:03d}.wav"
        save_wav(wav, full.unsqueeze(0), sr)
        to_m4a(wav, m4a)
        wav.unlink()
        durations[str(n)] = round(full.numel() / sr, 3)
        dur_path.write_text(json.dumps(durations, indent=1))
        print(f"[slide {n}] 完了 {durations[str(n)]:.1f}s", flush=True)


def main() -> None:
    p = argparse.ArgumentParser()
    sub = p.add_subparsers(dest="cmd", required=True)
    sub.add_parser("extract")
    sub.add_parser("check")
    sub.add_parser("todo", help="作り直される行を表示する")
    a = sub.add_parser("audition")
    a.add_argument("--who", nargs="+", default=list(CAPTIONS), choices=list(CAPTIONS))
    a.add_argument("--seeds", nargs="+", type=int, default=[1, 2, 3])
    a.add_argument("--force", action="store_true")
    k = sub.add_parser("pick")
    k.add_argument("who", choices=list(CAPTIONS))
    k.add_argument("seed", type=int)
    b = sub.add_parser("build")
    b.add_argument("--slides", help="例: 1-20,35")
    b.add_argument("--force", action="store_true", help="合成済みも作り直す")
    b.add_argument("--reassemble", action="store_true", help="行の音声はそのまま、スライド音声だけ組み直す")
    args = p.parse_args()
    {"extract": lambda _: extract(), "check": lambda _: check(), "audition": audition, "pick": pick, "todo": todo, "build": build}[args.cmd](args)


if __name__ == "__main__":
    main()
