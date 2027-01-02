"""5編（機能安全 応用編、GSN & D-Case 4編）の台本を作る。セリフは元ページから取り、読みは辞書で作る。
  python3 yomi.py [編]   → t/<編>/script.json と short_fix.txt
章ごとに t=題名（自動）/ c={コマ:図の説明} / l=[まとめノート]。読みの手直しは FIX（キー→読み）。"""
import json, re, sys
from pathlib import Path
from readings import to_reading, leftovers
H = Path(__file__).resolve().parent
TERM = [  # 長いものから当てる
 ("ISO 26262に", "アイエスオー、ニーロクニーロクニに"), ("ISO 26262", "アイエスオー、ニーロクニーロクニ"), ("ISO 21448", "アイエスオー、ニーイチヨンヨンハチ"),
 ("WP.29", "ダブリューピーにじゅうきゅう"), ("D-Case", "ディーケース"), ("GSN", "ジーエスエヌ"), ("SEooC", "セック"), ("FMEDA", "エフメダ"), ("FMEA", "エフエムイーエー"),
 ("HILS", "ヒルズ"), ("HARA", "ハラ"), ("SOTIF", "ソーティフ"), ("SPFM", "エスピーエフエム"), ("PMHF", "ピーエムエイチエフ"), ("LFM", "エルエフエム"), ("FTTI", "エフティーティーアイ"),
 ("AEB ECU", "エーイービーのイーシーユー"), ("ASIL", "エーシル"), ("AEB", "エーイービー"), ("ECU", "イーシーユー"), ("OEMさん", "オーイーエムさん"), ("OEM", "オーイーエム"), ("ODD", "オーディーディー"), ("SUV", "エスユーブイ"), ("CPU", "シーピーユー"),
 ("DFA", "ディーエフエー"), ("DIA", "ディーアイエー"), ("ADS", "エーディーエス"), ("QM", "キューエム"), ("E/E", "イーイー"), ("R&D", "アールアンドディー"), ("Tier1", "ティアワン"), ("ISO", "アイエスオー"), ("ID", "アイディー"), ("TC", "ティーシー"), ("Sn", "エスエヌ"),
 ("の方が", "のほうが"), ("観点「", "観点、「"), (" おわり", "、おわり"), ("何々", "なになに"), ("各枝", "かくえだ"), ("市場", "しじょう"), ("兆し", "きざし"), ("慌て", "あわて"), ("逆光", "ぎゃっこう"), ("後付け", "あとづけ"), ("残課題", "ざんかだい"), ("2階層", "にかいそう"), ("本の筋", "本のすじ"), ("つの面", "つのめん"), ("冗長", "じょうちょう"), ("網羅性", "もうらせい"), ("網羅", "もうら"), ("100%", "ひゃくパーセント"), ("95%", "きゅうじゅうごパーセント"), ("領域1", "領域いち"), ("要素1", "要素いち"), ("要素2", "要素に"), ("（2と3）", "、にとさん、"), ("3の法則", "さんの法則"),
 ("ハードウェア・ソフトウェア", "ハードウェアとソフトウェア"), ("危険事象", "きけんじしょう"), ("誤使用", "ごしよう"), ("雛型", "ひながた"), ("物標", "ぶっぴょう"), ("粒度", "りゅうど"), ("葉っぱ", "はっぱ"), ("角丸", "かどまる"), ("子ゴール", "こゴール"), ("親ゴール", "おやゴール"),
 ("上位", "じょうい"), ("一枝ずつ", "ひとえだずつ"), ("一枝", "ひとえだ"), ("枝", "えだ"), ("一枚", "いちまい"), ("一本", "いっぽん"), ("一か所", "いっかしょ"), ("一度", "いちど"), ("一言", "ひとこと"), ("◇（未展開）", "ひし形の未展開の印"), ("◇", "ひし形"), ("未展開", "みてんかい"),
 ("何が", "なにが"), ("何を", "なにを"), ("何か", "なにか"), ("何で", "なにで"), ("何の", "なんの"), ("何万", "なんまん"), ("何に", "なにに"), ("何も", "なにも"), ("何だ", "なんだ"), ("今日中", "きょうじゅう"), ("要る", "いる"), ("要ります", "いります"), ("揉め", "もめ"),
 ("平行線", "へいこうせん"), ("見違えた", "みちがえた"), ("効く", "きく"), ("効いた", "きいた"), ("直して", "なおして"), ("直す", "なおす"), ("手薄", "てうす"), ("不要作動", "ふようさどう"), ("急制動", "きゅうせいどう"), ("誤検知", "ごけんち"), ("載せたい", "のせたい"), ("共存", "きょうぞん"),
 ("異音同義語", "いおんどうぎご"), ("同音異義語", "どうおんいぎご"), ("閾値", "しきいち"), ("二重定義", "にじゅうていぎ"), ("2系統", "にけいとう"), ("2週間後", "にしゅうかんご"), ("1年後", "いちねんご"), ("3か月", "さんかげつ"), ("1時間", "いちじかん"), ("2種類", "にしゅるい"), ("4つ", "よっつ"), ("3つ", "みっつ"), ("2つ", "ふたつ"), ("1つ", "ひとつ"), ("3本", "さんぼん"), ("3面", "さんめん"), ("3件", "さんけん"), ("3回", "さんかい"),
 ("×", "、かける、"), ("――", "、"), ("―", "、"), ("／", "、"), ("＝", "は、"), ("？！", "？"), ("{ }", "中かっこ"), ("『", ""), ("』", ""), (" ", ""),
]
LET = {"A": "エー", "B": "ビー", "C": "シー", "D": "ディー", "E": "イー", "S": "エス", "G": "ジー", "J": "ジェー"}
def yomi(t):
    t = t.replace("！ ", "！").replace("？ ", "？").replace("。 ", "。")
    t = re.sub(r" (?=\S{1,6}編)", "、", t.replace("」「", "、"))
    t = re.sub(r"(?<=[ぁ-んァ-ヶ一-龠])「(?=[^」]{7,}」)", "、", t)  # 長い引用の前だけ、ひと息入れる
    for a, b in TERM: t = t.replace(a, b)
    t = re.sub(r"[ABCDEGSJ](?![A-Za-z])", lambda m: LET[m[0]], t)
    t = to_reading(t)
    if t[-1] not in "。！？": t += "。"
    return re.sub(r"^、|、(?=、)", "", t.replace("？。", "？").replace("！。", "！").replace("？、", "？").replace("！、", "！"))
plain = lambda h: re.sub(r"<[^>]+>", "", h)
WHO = {"haruto": "ha", "minami": "mi", "kuroda": "ku", "ken": "ke", "lin": "li"}
from lessons import DECKS, FIX
def make(name):
    d = DECKS[name]; D = H / "t" / name; D.mkdir(parents=True, exist_ok=True)
    fix = dict(FIX.get(name, {})); script = []
    def line(key, who, text, rd=None): return {"key": key, "who": who, "text": text, "tts": fix.pop(key, None) or rd or yomi(text)}
    script.append({"n": 1, "id": "cover", "kind": "manga", "lines": [line("cover_t", "n", d["cover"])]})
    pages = [c for c in json.loads((H / "src" / d["src"]).read_text()) if "panels" in c]
    assert [c["id"] for c in pages] == list(d["ch"]), (name, [c["id"] for c in pages])
    for c in pages:
        x = d["ch"][c["id"]]; cid = c["id"]; L = []
        head = f"第{c['no']}話" if c["no"].isdigit() else c["menu"]
        j = lambda s: s if s[-1] in "？！。" else s + "。"
        L.append(line(f"{cid}_t", "n", f"{head}　{j(c['title'])}{j(c['sub'])}", yomi(f"{head}。{j(c['title'])}{j(c['sub'])}")))
        cs = dict(x.get("c", {}))
        for i, p in enumerate(c["panels"] + c.get("panels2", [])):
            if p.get("n"): L.append(line(f"{cid}_p{i}_n", "n", plain(p["n"])))
            if i in cs: L.append(line(f"{cid}_p{i}_c", "n", cs.pop(i)))
            for k, b in enumerate(p.get("b", [])): L.append(line(f"{cid}_p{i}_b{k}", WHO[b[0]], plain(b[2])))
        assert not cs, (name, cid, cs)
        for i, t in enumerate(x.get("l", [])): L.append(line(f"{cid}_l{i}", "mi", t))
        script.append({"n": len(script) + 1, "id": cid, "kind": "manga", "lines": L})
    assert not fix, ("使われない FIX", fix)
    (D / "script.json").write_text(json.dumps(script, ensure_ascii=False, indent=1))
    from tts import mora
    (D / "short_fix.txt").write_text(" ".join(f"s{s['n']:03d}_{i:02d}" for s in script for i, l in enumerate(s["lines"], 1) if mora(l["tts"]) < 17))
    bad = [(l["key"], leftovers(l["tts"]), l["tts"]) for s in script for l in s["lines"] if leftovers(l["tts"]) or re.search(r"[◇■▲%()（）「」]", l["tts"])]
    print(f"## {name} {sum(len(s['lines']) for s in script)} 行 / {len(script)} 章 / 読み残し {len(bad)}", *bad, sep="\n")
    return script
if __name__ == "__main__":
    for n in [a for a in sys.argv[1:] if a != "-v"] or DECKS:
        for s in make(n):
            if "-v" in sys.argv: print(*[f"{l['key']} {l['who']} {l['tts']}" for l in s["lines"]], sep="\n")
