"""6編の設定。dir=公開先のフォルダ（e-Learning リポジトリの中）"""
from pathlib import Path
H = Path(__file__).resolve().parent
SITE = "https://mizuno0522.github.io/e-Learning/"
FS = '機能安全<b>｜</b>ISO 26262 <span class="ed">{}</span>'; GD = 'GSN<b>×</b>D-Case <span class="ed">{}</span>'
def ed(code, url, src, title, logo, name, dir, desc): return dict(code=code, url=url, src=src, title=title, logo=logo.format(name), logo2=logo.format(name + " 音声付き"), name=name, dir=dir, desc=desc)
ED = {
 "fsb": ed("fsb", "FSB", "original", "マンガで学ぶ 機能安全 基礎編", FS, "基礎編", "iso26262", "自動車の機能安全（ISO 26262）の入門を、マンガと音声で学ぶ教材。全 5 話、3 つの演習、確認テストつき。ブラウザだけで動きます。"),
 "fsa": ed("fsa", "FSA", "original", "マンガで学ぶ 機能安全 応用編", FS, "応用編", "iso26262/advanced", "機能安全（ISO 26262）の量産設計で使う手法を、マンガと音声で学ぶ教材。ASIL 分解、FMEDA、ソフトウェア、サプライヤ連携、安全ケース。全 5 話、3 つの演習、確認テストつき。"),
 "gsnb": ed("basic", "BASIC", "gsn_basic", "マンガで学ぶ GSN & D-Case 基礎編", GD, "基礎編", "gsn/basic", "安全の論証を図にする GSN と D-Case の入門を、マンガと音声で学ぶ教材。ゴール分解、観点、用語、雛型。全 5 話、3 つの演習、確認テストつき。"),
 "gsna": ed("advanced", "ADV", "gsn_adv", "マンガで学ぶ GSN & D-Case 応用編", GD, "応用編", "gsn/advanced", "GSN と D-Case を自動車メーカーの現場で活かす方法を、マンガと音声で学ぶ教材。サプライヤ連携、変更の影響分析、運用、規格・法規。全 5 話、2 つの演習、確認テストつき。"),
 "fusa": ed("fusa", "FUSA", "original", "マンガで学ぶ GSN & D-Case 機能安全編", GD, "機能安全編", "gsn/fusa", "機能安全（ISO 26262）の論証を GSN で組み立てる方法を、マンガと音声で学ぶ教材。全 5 話、2 つの演習、確認テストつき。"),
 "sotif": ed("sotif", "SOTIF", "original", "マンガで学ぶ GSN & D-Case SOTIF編", GD, "SOTIF編", "gsn/sotif", "SOTIF（ISO 21448、意図した機能の安全性）の論証を GSN で組み立てる方法を、マンガと音声で学ぶ教材。全 5 話、2 つの演習、確認テストつき。"),
}
deck = lambda n: H if n == "fsb" else H / "t" / n
