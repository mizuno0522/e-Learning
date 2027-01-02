"""読み上げ用の読み変換（数字・単位・英字・読み間違えやすい漢字）。

  python3 readings.py "テキスト"   # 変換結果を表示

このファイルは、元の辞書から、この教材の台本に出てこない言葉（別の仕事の言葉を含む）を除いた版。
教材の台本の読みは、元の辞書と同じ結果になることを確かめてある。
"""
import re
import sys

DIGITS = ["れい", "いち", "に", "さん", "よん", "ご", "ろく", "なな", "はち", "きゅう"]
HYAKU = {1: "ひゃく", 3: "さんびゃく", 6: "ろっぴゃく", 8: "はっぴゃく"}
SEN = {1: "せん", 3: "さんぜん", 8: "はっせん"}


def _under_10000(n: int) -> str:
    out = ""
    s, rest = divmod(n, 1000)
    if s:
        out += SEN.get(s, DIGITS[s] + "せん")
    h, rest = divmod(rest, 100)
    if h:
        out += HYAKU.get(h, DIGITS[h] + "ひゃく")
    j, d = divmod(rest, 10)
    if j:
        out += ("" if j == 1 else DIGITS[j]) + "じゅう"
    if d:
        out += DIGITS[d]
    return out


def int_kana(n: int) -> str:
    if n == 0:
        return "ゼロ"
    man, rest = divmod(n, 10000)
    out = ""
    if man:
        out += (_under_10000(man) if man != 1 else "いち") + "まん"
    if rest:
        out += _under_10000(rest)
    return out


def num_kana(s: str) -> str:
    s = s.replace(",", "")
    if "." in s:
        a, b = s.split(".", 1)
        return int_kana(int(a)) + "てん" + "".join(DIGITS[int(c)] for c in b)
    return int_kana(int(s))


# 促音になる助数詞（いっかい、ろっかい、はっかい、じゅっかい）
SOKUON = {"さい", "しゅうかん", "かい", "かげつ", "こう", "しょう", "か", "けん"}
UNITS = {
    "mA": "ミリアンペア", "MΩ": "メガオーム", "ms": "ミリびょう", "V": "ボルト", "A": "アンペア", "Ω": "オーム",
    "秒": "びょう", "回": "かい", "年": "ねん", "か月": "かげつ", "ヶ月": "かげつ", "条": "じょう", "章": "しょう",
    "項": "こう", "号": "ごう", "倍": "ばい", "度": "ど", "相": "そう", "番": "ばん", "時間": "じかん", "件": "けん",
    "人": "にん", "代": "だい", "歳": "さい", "枚": "まい", "%": "パーセント", "話": "わ", "台": "だい", "週間": "しゅうかん", "分": "ふん", "問": "もん", "点": "てん", "割": "わり",
}
UNIT_RE = "|".join(sorted(map(re.escape, UNITS), key=len, reverse=True))
NUM = r"\d[\d,]*(?:\.\d+)?"


def with_unit(num: str, unit: str) -> str:
    kana = num_kana(num)
    u = UNITS[unit]
    if u in SOKUON:
        for a, b in (("いち", "いっ"), ("ろく", "ろっ"), ("はち", "はっ"), ("じゅう", "じゅっ"), ("ひゃく", "ひゃっ")):
            if kana.endswith(a):
                kana = kana[: -len(a)] + b
                break
    if u == "ねん" and kana.endswith("よん"):
        kana = kana[:-2] + "よ"
    if u == "にん" and num in ("1", "2"):
        return {"1": "ひとり", "2": "ふたり"}[num]
    return kana + u


# 先に当てる決まり文句（長いものから）
PHRASES = [
    ("3つ", "みっつ"),
    ("4つ", "よっつ"),
    ("1分", "いっぷん"),
    ("v1", "ブイワン"),
    ("v2", "ブイツー"),
    ("v3", "ブイスリー"),
    ("2.6", "にーてんろく"),
    ("1.8", "いってんはち"),
    ("MPPI", "エムピーピーアイ"),
    ("4つ", "よっつ"),
    ("10個", "じゅっこ"),
    ("5つ", "いつつ"),
    ("AI", "エーアイ"),
    ("1行", "いちぎょう"),
    ("3つ", "みっつ"),
    ("8回", "はっかい"),
]

KANJI = [
    ("札", "ふだ"),
    ("上限", "じょうげん"),
    ("何回", "なんかい"),
    ("何回", "なんかい"),
    ("何も", "なにも"),
    ("替えて", "かえて"),
    ("模倣", "もほう"),
    ("落とし穴", "おとしあな"),
    ("怖い", "こわい"),
    ("何が", "なにが"),
    ("手順", "てじゅん"),
    ("言葉", "ことば"),
    ("頼む", "たのむ"),
    ("重み", "おもみ"),
    ("限界", "げんかい"),
    ("出発点", "しゅっぱつてん"),
    ("何を", "なにを"),
    ("版", "はん"),
]

PUNCT = [
    ("……", "、"), ("…", "、"), ("→", "、"), ("・", "、"), ("（", "、"), ("）", "、"), ("「", "、"), ("」", "、"),
    ("　", "、"), ("!", "！"), ("?", "？"), ("／", "、"),
]


def to_reading(text: str) -> str:
    for a, b in sorted(PHRASES, key=lambda x: -len(x[0])):
        text = text.replace(a, b)
    text = re.sub(r"第(?=\d)", "だい", text)
    text = re.sub(rf"({NUM})({UNIT_RE})", lambda m: with_unit(m[1], m[2]), text)
    text = re.sub(NUM, lambda m: num_kana(m[0]), text)
    for a, b in KANJI:
        text = text.replace(a, b)
    for a, b in PUNCT:
        text = text.replace(a, b)
    text = re.sub(r"、+", "、", text)
    text = text.replace("、。", "。").replace("。、", "。")
    text = re.sub(r"[、 ]+([！？。])", r"\1", text)
    return text.strip("、 ")


def leftovers(text: str) -> list[str]:
    return re.findall(r"[0-9A-Za-z&〜→／＝①-⑩]+", text)


if __name__ == "__main__":
    for t in sys.argv[1:]:
        print(to_reading(t))
