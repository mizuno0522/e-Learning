"""オーディションの記録から、雑音が無く、年齢・性別に合う高さの声を選んで voices/ に置く"""
import re, shutil
T = {"ハルト": ("ha", 150), "ミナミ": ("mi", 240), "クロダ部長": ("ku", 95), "ケン": ("ke", 122)}
best = {}
for l in open("audition.log"):
    m = re.match(r"(\S+) seed=(\d+) f0=(\d+)Hz ([\d.]+)s ([\d.]+)モーラ/s clicks=(\d+) drops=(\d+)", l)
    if not m or m[1] not in T: continue
    who, f = T[m[1]]; rate = float(m[5])
    s = 5 * (int(m[6]) + int(m[7])) + abs(int(m[3]) - f) / f * 20 + max(0, 5 - rate) * 3 + max(0, rate - 8.5) * 3
    if who not in best or s < best[who][0]: best[who] = (s, m[2], l.strip())
assert len(best) == 4, best
for w, (s, seed, l) in best.items():
    shutil.copy(f"auditions/{w}_{seed}.wav", f"voices/{w}.wav"); print(f"PICK {w} <- seed {seed} (点 {s:.1f}) {l}")
