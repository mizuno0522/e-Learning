"""台本（script.json）の行と、ページのコマ・ポイント・設問を1対1で対応させる。文面が1つでも食い違えば止まる"""
import json, re
from pathlib import Path
H = Path(__file__).resolve().parent
strip = lambda t: re.sub(r"<[^>]+>", "", t); nz = lambda t: re.sub(r"[\s　。、・]", "", t)
def lines():
    d = json.loads((H / "ch.json").read_text()); S = json.loads((H.parent / "script.json").read_text()); CH, Q = d["CH"], d["Q"]
    out, bad, it = {}, [], iter(S[2:])
    def add(ch, key, s, i, want, who="n"):
        l = s["lines"][i - 1]
        if nz(strip(want)) != nz(l["text"]) or who != l["who"]: bad.append((s["n"], i, strip(want), l["who"], l["text"]))
        out.setdefault(ch, []).append({"k": f"{ch}_{key}", "w": who, "t": l["text"], "wav": f"s{s['n']:03d}_{i:02d}_{l['who']}.wav"})
    def free(ch, key, s):
        for i, l in enumerate(s["lines"], 1): out.setdefault(ch, []).append({"k": f"{ch}_{key}{i-1}", "w": l["who"], "t": l["text"], "wav": f"s{s['n']:03d}_{i:02d}_{l['who']}.wav"})
    free("top", "a", S[0]); free("top", "b", S[1])
    for ci, c in enumerate(CH):
        h = c["id"]; add(h, "t", next(it), 1, f"第{ci+1}章。{c['t']}")
        for pi, p in enumerate(c["panels"]):
            s = next(it); i = 0
            if p.get("n"): i += 1; add(h, f"p{pi}_n", s, i, p["n"])
            for bi, b in enumerate(p.get("b", [])): i += 1; add(h, f"p{pi}_b{bi}", s, i, b[1], b[0])
            assert i == len(s["lines"]), s["n"]
        s = next(it); assert len(s["lines"]) == len(c["points"]) + 1, s["n"]
        add(h, "l", s, 1, s["lines"][0]["text"])
        for k, p in enumerate(c["points"]): add(h, f"l{k}", s, k + 2, p)
        for k, qi in enumerate(c["quiz"]):
            q = Q[qi]; s = next(it); add(h, f"q{k}_q", s, 1, f"確認問題{k+1}。{q['q']}"); add(h, f"q{k}_o", s, 2, "".join("ABCD"[i] + o for i, o in enumerate(q["o"]))); add(h, f"q{k}_w", s, 3, s["lines"][2]["text"])
            s = next(it); add(h, f"q{k}_a", s, 1, f"正解は{'ABCD'[q['a']]}{q['o'][q['a']]}"); add(h, f"q{k}_e", s, 2, q["e"])
    free("test", "z", next(it)); assert next(it, None) is None
    return out, bad
if __name__ == "__main__":
    o, bad = lines(); print({k: len(v) for k, v in o.items()}, sum(map(len, o.values())), "不一致", len(bad)); [print(b) for b in bad]
