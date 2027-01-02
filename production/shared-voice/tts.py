"""Irodori-TTS での合成と、できた声の検査・整形の共通部品。ミニカーバトルと ASPICE の make_voice.py が使う。

元のファイルから、この 2 つが使う部分だけを抜き出した版（別の仕事の台本の処理と、声の設定を除いた）。残した関数は元のまま。
CAPTIONS は make_voice.py が入れる。
"""
import gc
import re
from pathlib import Path

CHECKPOINT = "Aratako/Irodori-TTS-v4.1-Small"
MAX_PAUSE, LEAD_MAX, TAIL_MAX = 0.55, 0.10, 0.15  # 行内の長い間はここまで詰める（秒）  # モーラ/秒。外れる音声は読み飛ばし・暴走の疑い
CAPTIONS = {}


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
