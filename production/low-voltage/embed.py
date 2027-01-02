"""元の pptx の音声を out/slides/sNNN.m4a に差し替え、再生時間・自動送りの秒数・ノート・クレジットを更新する。

  python3 embed.py [出力.pptx]
"""
import json
import re
import sys
import zipfile
from pathlib import Path
from xml.sax.saxutils import escape

from narration import NARRATION
from tts import NAMES, OUT, PPTX, SCRIPT

BASE = PPTX if PPTX.exists() else Path(__file__).resolve().parent / "base.pptx"  # 元ファイルが無ければ、Irodori-TTS 版の控えを土台にする
ADV_MARGIN_MS = 1500  # 音声が終わってから次のスライドへ進むまでの間（元ファイルと同じ）
OLD_CREDIT = "音声合成：Open JTalk／HTS voice「Mei」© Nagoya Institute of Technology（CC BY 3.0）、「tohoku-f01」© Tohoku University（CC BY 4.0）。いずれも声の高さ・速さを調整して使用。"
NEW_CREDIT = "音声合成：Irodori-TTS v4.1 Small（Aratako、MIT License）。声はテキストの説明から生成した架空の声で、実在の人物の声は使用していません。"


def main() -> None:
    dst = Path(sys.argv[1]) if len(sys.argv) > 1 else OUT / (PPTX.stem + "_IrodoriTTS.pptx")
    script = json.loads(SCRIPT.read_text(encoding="utf-8"))
    durations = json.loads((OUT / "durations.json").read_text())
    missing = [s["n"] for s in script if str(s["n"]) not in durations or not (OUT / "slides" / f"s{s['n']:03d}.m4a").exists()]
    if missing:
        sys.exit(f"音声が未生成のスライド: {missing}")

    media = {f"ppt/media/{s['media']}": s["n"] for s in script}
    tmp = dst.with_suffix(".tmp")
    with zipfile.ZipFile(BASE) as src, zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as out:
        for item in src.infolist():
            name = item.filename
            data = src.read(name)
            if name in media:
                data = (OUT / "slides" / f"s{media[name]:03d}.m4a").read_bytes()
                out.writestr(item, data, compress_type=zipfile.ZIP_STORED)
                continue
            m = re.fullmatch(r"ppt/slides/slide(\d+)\.xml", name)
            if m:
                n = int(m[1])
                ms = int(round(durations[str(n)] * 1000))
                xml = data.decode("utf-8")
                xml, k1 = re.subn(r'(dur=")\d+(" fill="hold"/><p:tgtEl><p:spTgt spid=)', rf"\g<1>{ms}\g<2>", xml)
                xml, k2 = re.subn(r'advTm="\d+"', f'advTm="{ms + ADV_MARGIN_MS}"', xml)
                if k1 != 1 or k2 != 1:
                    sys.exit(f"slide {n}: timing の書き換えに失敗 (dur {k1}, advTm {k2})")
                if n == 114:
                    if OLD_CREDIT not in xml and escape(NEW_CREDIT) not in xml:
                        sys.exit("slide 114: クレジット表記が見つかりません")
                    xml = xml.replace(OLD_CREDIT, escape(NEW_CREDIT))
                data = xml.encode("utf-8")
            m = re.fullmatch(r"ppt/notesSlides/notesSlide(\d+)\.xml", name)
            if m and int(m[1]) in NARRATION:
                xml = data.decode("utf-8")
                note = "\n".join(f"{NAMES[w]}：{t}" for w, t in NARRATION[int(m[1])])
                xml, k = re.subn(r"<a:t></a:t>", f"<a:t>{escape(note)}</a:t>", xml, count=1)
                if k != 1 and escape(note) not in xml:
                    sys.exit(f"notes {m[1]}: 空のノート欄が見つかりません")
                data = xml.encode("utf-8")
            out.writestr(item, data)
    tmp.replace(dst)
    total = sum(durations.values())
    print(f"完了: {dst} ({dst.stat().st_size / 1e6:.1f} MB, 音声合計 {total / 60:.1f} 分)")


if __name__ == "__main__":
    main()
