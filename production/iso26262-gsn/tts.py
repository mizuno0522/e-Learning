"""マンガで学ぶ 機能安全 基礎編：dialogue.py の台本を Irodori-TTS で読み上げる（合成部分は jobcraft-manga-voice と同じ）。
  python3 tts.py extract / uv run --project ../Irodori-TTS --no-sync python tts.py audition|pick|build
"""
import argparse
import gc
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

import os

from readings import leftovers, to_reading

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "Irodori-TTS"))
DECK = Path(os.environ.get("DECK", HERE)).resolve()  # 編ごとのフォルダ（指定がなければ 機能安全 基礎編）
SCRIPT = DECK / "script.json"
OUT = DECK / "out"
VOICES = HERE / "voices"
AUDITIONS = HERE / "auditions"
CHECKPOINT = "Aratako/Irodori-TTS-v4.1-Small"
SEED = 0
RETRY_SEEDS = [1, 2, 3]
MAX_CHUNK = 70
LEAD_IN, LINE_GAP, SPLIT_GAP, SPEAKER_GAP, TAIL, CHUNK_GAP = 0.5, 0.45, 0.2, 0.6, 0.8, 0.25
MIN_RATE, MAX_RATE = 3.0, 9.5
EST_RATE = 5.0  # 長さを明示するときの想定話速（モーラ/秒）
MAX_PAUSE, LEAD_MAX, TAIL_MAX = 0.55, 0.10, 0.15  # 行内の長い間はここまで詰める（秒）  # モーラ/秒。外れる音声は読み飛ばし・暴走の疑い

NAMES = {"n": "ナレーション", "ha": "ハルト", "mi": "ミナミ", "ku": "クロダ部長", "ke": "ケン", "li": "リン"}
CAPTIONS = {
    "n": "30代の日本人女性ナレーター。落ち着いた中音域の澄んだ声。やさしく丁寧に、聞き取りやすいテンポで解説している。",
    "ha": "20代後半の日本人男性の若手エンジニア。素直で明るい、やや高めの爽やかな声。先輩や上司に丁寧な敬語で、いきいきと話している。",
    "mi": "30代前半の日本人女性の先輩エンジニア。知的で明るく、芯のある澄んだ声。後輩に親しみのあるくだけた口調で、わかりやすく教えている。",
    "ku": "50代後半の日本人男性の開発部長。低くて太い、威厳のある渋い声。部下に落ち着いた断定口調で、ゆっくり重々しく話している。",
    "ke": "30代後半の日本人男性のテストドライバー。張りのある中低音の、快活で気さくな声。同僚に丁寧語で率直に話している。",
    "li": "30代後半の日本人女性のエンジニア。落ち着いた中音域の、知的で柔らかい声。取引先に丁寧な言葉で話している。",
}
AUDITION_TEXT = {
    "ha": "ちゃんと作って、ちゃんと試験すれば、それで安全じゃないんですか？壊れることを前提に設計するのか！機能安全って、チーム全体の仕事なんだ！",
    "mi": "いい質問。でも、どんなに丁寧に作っても、部品はいつか壊れる。そのとき、どうなる？いっしょに学んでいこう！ここが、すべての出発点になるよ。",
    "ku": "今回の開発は機能安全の対象だ。規格に沿って進めてくれ。そうだ。だから組織として取り組む必要がある。次は量産に向けた設計だ。",
    "ke": "評価部から質問です。壊れても大丈夫って、試験を何万時間もやって確かめるんですか？試験やレビューも厳しくなるんですね。",
}


# ---------- 台本 ----------
def extract() -> None:
    from dialogue import CH
    plain = lambda h: re.sub(r"<[^>]+>", "", h)
    pages = {c["id"]: c for c in json.loads((HERE / "src/chapters.json").read_text())}
    script, used = [], set()
    for n, (cid, rows) in enumerate(CH.items(), 1):
        lines = []
        for key, who, tts, *cap in rows:
            m = re.fullmatch(r"\w+?_p(\d+)_(n|b(\d+))", key)
            if m:
                p = pages[cid]["panels"][int(m[1])]
                src = p["n"] if m[2] == "n" else p["b"][int(m[3])][2]
                if m[2] != "n":
                    assert {"haruto": "ha", "minami": "mi", "kuroda": "ku", "ken": "ke"}[p["b"][int(m[3])][0]] == who, key
                text = plain(src)
            else:
                text = cap[0]
            used.add(key)
            lines.append({"key": key, "who": who, "text": text, "tts": tts})
        script.append({"n": n, "id": cid, "kind": "manga", "lines": lines})
    for cid, c in pages.items():
        for i, p in enumerate(c["panels"]):
            for k in (["n"] if p.get("n") else []) + [f"b{j}" for j in range(len(p.get("b", [])))]:
                assert f"{cid}_p{i}_{k}" in used, f"台本に無い: {cid}_p{i}_{k}"
    SCRIPT.write_text(json.dumps(script, ensure_ascii=False, indent=1), encoding="utf-8")
    short = [f"s{s['n']:03d}_{i:02d}" for s in script for i, l in enumerate(s["lines"], 1) if mora(l["tts"]) < 17]
    (DECK / "short_fix.txt").write_text(" ".join(short))
    print(sum(len(s["lines"]) for s in script), "行 / 短い行:", short)
    check()


def check() -> None:
    script = json.loads(SCRIPT.read_text(encoding="utf-8"))
    bad = 0
    for s in script:
        for line in s["lines"]:
            if "pause" in line:
                continue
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


def long_gap(a, sr: int) -> float:
    """発話の途中にある最長の無音（秒）。短い文で長さの見積もりが過大だと、長い無音のあとに意味のない声が付く"""
    import numpy as np

    h = int(0.01 * sr)
    n = len(a) // h
    on = np.where(20 * np.log10(np.sqrt((a[: n * h].reshape(n, h) ** 2).mean(1)) + 1e-7) > -40)[0]
    return float(np.diff(on).max() * h / sr) if len(on) > 1 else 0.0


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

    def __call__(self, text: str, who: str, ref: Path | None, seed: int, seconds: float | None = None):
        from irodori_tts.inference_runtime import SamplingRequest

        res = self.rt.synthesize(
            SamplingRequest(text=text, caption=CAPTIONS[who], ref_latent=str(self.ref_latent(ref)) if ref else None,
                            no_ref=ref is None, seed=seed, seconds=seconds),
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


def median_f0(a, sr: int) -> float:
    """声の高さの目安（自己相関による中央値、Hz）"""
    import numpy as np

    step = max(1, sr // 16000)
    x, fs = a[::step], sr / step
    w, hop, out = int(0.04 * fs), int(0.02 * fs), []
    lo, hi = int(fs / 400), int(fs / 60)
    for i in range(0, len(x) - w, hop):
        f = x[i: i + w] - x[i: i + w].mean()
        if np.sqrt((f ** 2).mean()) < 0.02:
            continue
        ac = np.correlate(f, f, "full")[w - 1:]
        k = lo + int(np.argmax(ac[lo:hi]))
        if ac[k] > 0.5 * ac[0]:
            out.append(fs / k)
    return float(np.median(out)) if out else 0.0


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
            print(f"{NAMES[who]} seed={seed} f0={median_f0(a, sr):.0f}Hz {secs:.1f}s {mora(to_reading(AUDITION_TEXT[who])) / secs:.1f}モーラ/s "
                  f"clicks={count_clicks(a, sr)} drops={count_drops(a, sr)} -> {wav.name}", flush=True)


def pick(args: argparse.Namespace) -> None:
    VOICES.mkdir(exist_ok=True)
    shutil.copy(AUDITIONS / f"{args.who}_{args.seed}.wav", VOICES / f"{args.who}.wav")
    print(f"voices/{args.who}.wav <- auditions/{args.who}_{args.seed}.wav")


def parse_range(spec: str | None, n_max: int) -> set[int]:
    if not spec:
        return set(range(1, n_max + 1))
    out = set()
    for part in spec.split(","):
        a, _, b = part.partition("-")
        out.update(range(int(a), int(b or a) + 1))
    return out


def build(args: argparse.Namespace) -> None:
    import torch
    from irodori_tts.inference_runtime import _load_audio, save_wav

    script = json.loads(SCRIPT.read_text(encoding="utf-8"))
    refs = {who: VOICES / f"{who}.wav" for who in CAPTIONS}
    used = {l["who"] for s in script for l in s["lines"] if "who" in l}
    missing = [NAMES[w] for w in used if not refs[w].exists()]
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
        # 短い文は長さを明示しないと末尾に余計な声が付くことがある。short_fix.txt に書いた行は最初から長さを指定する
        fix = DECK / "short_fix.txt"
        est = mora(text) / EST_RATE + 0.5
        single = len(split_text(text)) == 1
        secs_arg = est if single and fix.exists() and path.stem[:7] in fix.read_text().split() else None
        for seed in [SEED, *RETRY_SEEDS]:
            parts, sr = [], None
            for chunk in split_text(text):
                a, sr = synth(chunk, who, refs[who], seed, secs_arg)
                parts += [a, torch.zeros(int(CHUNK_GAP * sr))]
            audio = torch.cat(parts[:-1])
            secs = audio.numel() / sr
            rate = mora(text) / secs
            score = count_clicks(audio.numpy(), sr) + count_drops(audio.numpy(), sr)
            gap = long_gap(audio.numpy(), sr)
            if secs_arg is not None and gap > 0.5:
                score += 10  # 長さを指定したのに間が空くのは、余計な声が付いた疑い
            ok_rate = (mora(text) < 10 or MIN_RATE <= rate <= MAX_RATE) and gap < 0.9
            if not ok_rate and single and secs_arg is None and mora(text) < 24:
                secs_arg = est
            if best is None or (ok_rate and score < best[2]):
                best = (audio, sr, score if ok_rate else score + 100, seed, rate)
            if score == 0 and ok_rate:
                break
            print(f"    seed={seed} score={score} rate={rate:.1f} gap={gap:.1f} -> やり直し", flush=True)
        audio, sr, score, seed, rate = best
        save_wav(path, audio.unsqueeze(0), sr)
        print(f"  {path.name} {audio.numel() / sr:.1f}s {rate:.1f}モーラ/s seed={seed} score={score}", flush=True)
        return audio, sr

    for s in script:
        n = s["n"]
        if n not in wanted:
            continue
        m4a = OUT / "slides" / f"s{n:03d}.m4a"
        if m4a.exists() and not (args.force or args.reassemble):
            continue
        print(f"[slide {n}] {s['kind']}", flush=True)
        pieces, sr, prev, prev_who = [torch.zeros(int(LEAD_IN * 48000))], 48000, None, None
        for i, line in enumerate(s["lines"], 1):
            if "pause" in line:
                pieces.append(torch.zeros(int(line["pause"] * sr)))
                prev = None
                continue
            path = OUT / "lines" / f"s{n:03d}_{i:02d}_{line['who']}.wav"
            if path.exists() and not args.force:
                audio, sr = _load_audio(path)
                audio = audio.reshape(-1)
            else:
                audio, sr = synth_line(line["tts"], line["who"], path)
            audio = tidy(audio, sr)
            if prev is not None:
                # 読点で分けた文の続きは短い間でつなぐ
                gap = SPEAKER_GAP if line["who"] != prev_who else LINE_GAP if prev.endswith(("。", "！", "？", "…")) else SPLIT_GAP
                pieces.append(torch.zeros(int(gap * sr)))
            pieces.append(audio)
            prev, prev_who = line["text"], line["who"]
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
    a = sub.add_parser("audition")
    a.add_argument("--who", nargs="+", default=list(AUDITION_TEXT), choices=list(CAPTIONS))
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
    {"extract": lambda _: extract(), "check": lambda _: check(), "audition": audition, "pick": pick, "build": build}[args.cmd](args)


if __name__ == "__main__":
    main()
