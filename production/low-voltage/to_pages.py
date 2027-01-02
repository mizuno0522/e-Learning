"""web/ を e-Learning リポジトリの low-voltage/ に書き出し、トップページと README に案内を足す:  python3 to_pages.py <リポジトリ>"""
import re, shutil, sys
from pathlib import Path
H = Path(__file__).resolve().parent; R = Path(sys.argv[1]); D = R / "low-voltage"
if (D / "audio").exists(): shutil.rmtree(D / "audio")
shutil.copytree(H / "web", D, dirs_exist_ok=True, ignore=shutil.ignore_patterns(".DS_Store", "*.tmp.wav"))
for f in ("README.md", "LICENSE-CONTENT.md"): shutil.copy(H / "websrc" / f, D / f)
T = "マンガで学ぶ低圧電気取扱業務特別教育（音声付き）"; S = "低圧電気の危険と安全な作業の基本を、マンガと音声で学びます。全8章、確認クイズと修了テスト付き。"
p = R / "index.html"; s = p.read_text(); s = re.sub(r'<a href="low-voltage/">.*?</a>', "", s, flags=re.S)
if "a+a{" not in s: s = s.replace("h2{margin:8px 0}", "h2{margin:8px 0}a+a{margin-top:28px}")
assert s.count("</main>") == 1 and "a+a{" in s
p.write_text(s.replace("</main>", f'<a href="low-voltage/"><img src="low-voltage/og.png" alt="" width="1200" height="630"><div><h2>{T}</h2><p>{S}</p></div></a></main>'))
p = R / "README.md"; L = [l for l in p.read_text().split("\n") if not l.startswith("| [マンガで学ぶ低圧電気")]
i = [k for k, l in enumerate(L) if l.startswith("| [")][-1] + 1
L.insert(i, f"| [{T}](low-voltage/) | {S[:-1]} | https://mizuno0522.github.io/e-Learning/low-voltage/ |")
t = "\n".join(L); a = "文章と絵は [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.ja) です。"
if "低圧電気の教材の文章と絵は" not in t: assert t.count(a) == 1; t = t.replace(a, a + "ただし、低圧電気の教材の文章と絵は CC BY 4.0 の対象外です。")
p.write_text(t)
