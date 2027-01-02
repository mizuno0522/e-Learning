"""Colab 用ノートブックを作る。python make_nb.py → minicar_ai.ipynb / --run で中身をそのまま実行して確かめる"""
import json, re, sys
from pathlib import Path
SITE = Path(__file__).resolve().parents[3] / 'minicarbattle'
src = (SITE / 'course.js').read_text(encoding='utf-8')
arr = lambda n: re.search(rf'const {n}=(.*?);', src).group(1)
C = []
md = lambda s: C.append(('markdown', s.strip()))
py = lambda s: C.append(('code', s.strip()))

md("""
# 自分で集めた絵で、走る AI を作ろう
**ミニカーバトル e-Learning ／ Google Colab 版**

小さな車のカメラの絵から「次に向かう点」を当てる AI を、いちから学習させて走らせます。JetRacer と同じ考え方です。しくみの説明は、[教材の単元 2-2](https://mizuno0522.github.io/e-Learning/minicarbattle/#u2-2) にあります。

1. お手本を集める　2. AI に学習させる　3. 走らせて確かめる　4. なぜ失敗したかを考えて直す　5. 本番の会場で試す

上から順に、左の ▶ を押していくだけで動きます。全部で 5〜10 分ほど。GPU はなくても動きます。
車とコースは教材用の簡単なシミュレーターで、実車とは違う所があります。

**2026 年大会版**：コースは 2026 年のレギュレーションのものです。2027 年がどうなるかは、まだ分かりません。
""")
md("## 0. 準備\nコースの図面、車の動き、車のカメラの絵を用意します。中身は読まなくても先へ進めます。")
py(f"""
#@title 準備（▶ を押す）
import math, random, time
import numpy as np, torch, torch.nn as nn
import matplotlib.pyplot as plt
WALLS = np.array({arr('WALLS')}, float)   # x0, y0, x1, y1, 赤=1
LINE = np.array({arr('OUTER')}, float)    # お手本の走る線（外周）
""" + r"""
N = len(LINE); DS = np.linalg.norm(np.roll(LINE, -1, 0) - LINE, axis=1).mean()
TH = np.arctan2(*(np.roll(LINE, -1, 0) - np.roll(LINE, 1, 0)).T[::-1])
W, H, CAM_H, PITCH = 80, 45, 0.148, math.radians(20)
F = W / 2 / math.tan(math.radians(55))
BLACK = np.array([[7.5,3.3,9.45,3.3],[9.45,3.3,10.3,2.485],[10.3,2.485,10.3,1.42],[10.3,1.42,9.45,.5],[9.45,.5,7.5,.5],[7.5,1.9,8,1.9]])
ALL = np.vstack([WALLS[:, :4], BLACK]); TALL = np.r_[np.zeros(len(WALLS)), np.ones(len(BLACK))]; RED = np.r_[WALLS[:, 4], np.zeros(len(BLACK))]
_v, _u = np.mgrid[0:H, 0:W]; _a = PITCH + np.arctan((_v - H / 2) / F); FLOOR = _a > 0.02
_z = np.where(FLOOR, CAM_H / np.tan(np.where(FLOOR, _a, 1)), 0)
_r = _z * math.cos(PITCH) + CAM_H * math.sin(PITCH); _l = -(_u - W / 2) / F * _r

def camera(x, y, th, light=1.0):
    '車のカメラの絵 (45, 80, 3)。light は会場の明るさ'
    c, s = math.cos(th), math.sin(th); X = x + c * _z - s * _l; Y = y + s * _z + c * _l
    im = np.full((H, W, 3), (100., 106, 106)); box = lambda a, b, p, q: FLOOR & (X > a) & (X < p) & (Y > b) & (Y < q)
    im[FLOOR] = (92, 97, 101); im[box(8.45, 3.5, 10.2, 5.5)] = (60, 135, 62); im[box(8.45, 4.2, 9.45, 5.2)] = (222, 228, 230)
    im[box(.9, 2.65, 1.64, 4.25)] = (50, 104, 186); im[box(6.41, 3, 7.46, 3.6)] = (32, 34, 36); im[box(7.5, .5, 10.3, 3.3)] *= .45
    a = (np.arange(W) - W / 2) / F; dx, dy = c + s * a / math.cos(PITCH), s - c * a / math.cos(PITCH)
    ex, ey = ALL[:, 2] - ALL[:, 0], ALL[:, 3] - ALL[:, 1]; q = dx[:, None] * ey - dy[:, None] * ex; q = np.where(abs(q) < 1e-9, 1e-9, q)
    t = ((ALL[:, 0] - x) * ey - (ALL[:, 1] - y) * ex) / q; u = ((ALL[:, 0] - x) * dy[:, None] - (ALL[:, 1] - y) * dx[:, None]) / q
    ok = (t > .03) & (u >= 0) & (u <= 1); row = lambda z, h: H / 2 + F * ((CAM_H - h) * math.cos(PITCH) - z * math.sin(PITCH)) / (z * math.cos(PITCH) + (CAM_H - h) * math.sin(PITCH))
    for i in range(W):
        for k in sorted(np.flatnonzero(ok[i]), key=lambda k: (-t[i, k], -TALL[k])):
            z = t[i, k]; y0 = int(max(0, round(row(z, 1.33 if TALL[k] else .119)))); y1 = int(min(H, max(0, round(row(z, 0 if TALL[k] else .03)))))
            im[y0:y1, i] = (15, 16, 18) if TALL[k] else (206, 36, 54) if RED[k] else (240, 238, 232)
    return np.clip(im * light, 0, 255).astype(np.uint8)

def nearest(x, y): return int(np.argmin((LINE[:, 0] - x) ** 2 + (LINE[:, 1] - y) ** 2))
def teacher(x, y, th, ahead=0.8):
    'お手本: 走る線の 0.8 m 先が、車から見て何度の方向か（左がプラス）'
    p = LINE[(nearest(x, y) + int(ahead / DS)) % N]; a = math.atan2(p[1] - y, p[0] - x) - th
    return math.degrees(math.atan2(math.sin(a), math.cos(a)))
def gap(x, y):
    a, b = WALLS[:, :2], WALLS[:, 2:4] - WALLS[:, :2]; t = np.clip(((x - a[:, 0]) * b[:, 0] + (y - a[:, 1]) * b[:, 1]) / (b ** 2).sum(1), 0, 1)
    return float(np.hypot(x - a[:, 0] - b[:, 0] * t, y - a[:, 1] - b[:, 1] * t).min())

def drive(think, light=1.0, seed=0, laps=1, speed=1.4, bump=0.0):
    '''think(絵) → 向かう方向(度) で走らせる。壁に触れるか、1 周したら終わり'''
    r = np.random.default_rng(seed); i = 0; x, y = LINE[0]; th = TH[0] + r.normal(0, .03); y += r.normal(0, .03); st = 0; log = []; far = 0
    for k in range(int(60 * laps / .1)):
        ang = think(camera(x, y, th, light)); goal = np.clip(math.atan(2 * .257 * math.sin(math.radians(ang)) / .8), -.47, .47)
        if bump and k % 40 == 20: th += r.choice([-1, 1]) * bump          # ときどき横から押す
        for _ in range(5):
            st += np.clip(goal - st, -.1, .1); th += speed * math.tan(st) / .257 * .02; x += speed * math.cos(th) * .02; y += speed * math.sin(th) * .02
        log.append((x, y)); j = nearest(x, y); d = (j - i + N) % N; d = d - N if d > N / 2 else d; far += d; i = j
        if gap(x, y) < .1: return dict(ok=False, rate=min(1, max(0, far / N)), log=np.array(log), end=(x, y, th))
        if far >= N * laps: return dict(ok=True, rate=1.0, log=np.array(log), end=(x, y, th))
    return dict(ok=False, rate=min(1, max(0, far / N)), log=np.array(log), end=(x, y, th))

def draw_course(ax):
    for a, b, c, d, r in WALLS: ax.plot([a, c], [b, d], color='#d91f36' if r else '#888', lw=3)
    ax.set_aspect('equal'); ax.axis('off')
print('準備できました')
""")
md("## 1. お手本を見てみよう\n黄色い点が「次に向かう点」です。人がコースを見て打つ点のかわりに、ここでは図面の走る線から計算しています。")
py(r"""
def show(x, y, th, ax, ang=None, light=1.0):
    ax.imshow(camera(x, y, th, light)); ax.axis('off')
    a = math.radians(teacher(x, y, th) if ang is None else ang); z, l = .8 * math.cos(a), .8 * math.sin(a)
    r = z * math.cos(PITCH) + CAM_H * math.sin(PITCH); ax.plot(W / 2 - l / r * F, H / 2 + (CAM_H * math.cos(PITCH) - z * math.sin(PITCH)) / r * F, 'o', color='#ffd23f', mec='k', ms=10)
fig, ax = plt.subplots(2, 4, figsize=(14, 4.4))
for a, i in zip(ax.flat, range(5, N, N // 8)): show(*LINE[i], TH[i], a)
plt.tight_layout(); plt.show()
""")
md("""
## 2. お手本を集めて、AI に学習させる
まず、**上手に走っている場面だけ**を 600 枚集めます。

ここで予想してみましょう。このお手本だけで、AI は 1 周できるでしょうか。
""")
py(r"""
def collect(n, side=0.0, turn=0.0, lights=(1.0, 1.0), seed=0):
    '''side: 線から横へずらす幅(m)、turn: 向きをずらす幅(度)、lights: 明るさの範囲'''
    r = np.random.default_rng(seed); X, Y = [], []
    while len(X) < n:
        i = r.integers(N); s = r.uniform(-side, side); th = TH[i] + math.radians(r.uniform(-turn, turn))
        x, y = LINE[i][0] - math.sin(TH[i]) * s, LINE[i][1] + math.cos(TH[i]) * s
        if gap(x, y) < .12: continue
        X.append(camera(x, y, th, r.uniform(*lights))); Y.append(teacher(x, y, th))
    return np.array(X), np.array(Y, np.float32)

class Net(nn.Module):
    '小さな画像認識の AI。答えは「向かう方向」の数 1 つ'
    def __init__(s):
        super().__init__(); c = lambda a, b: [nn.Conv2d(a, b, 5, 2, 2), nn.BatchNorm2d(b), nn.ReLU()]
        s.f = nn.Sequential(*c(3, 16), *c(16, 32), *c(32, 48), *c(48, 48), nn.Flatten(), nn.Linear(48 * 3 * 5, 64), nn.ReLU(), nn.Linear(64, 1))
    def forward(s, x): return s.f(x)[:, 0]

dev = 'cuda' if torch.cuda.is_available() else 'cpu'
def train(X, Y, epochs=25, seed=0):
    torch.manual_seed(seed); m = Net().to(dev); o = torch.optim.Adam(m.parameters(), 2e-3); n = len(X); k = int(n * .9); p = np.random.default_rng(0).permutation(n)
    T = torch.tensor(X[p]).permute(0, 3, 1, 2).float().to(dev) / 255; V = torch.tensor(Y[p]).to(dev) / 30; hist = []
    s = torch.optim.lr_scheduler.OneCycleLR(o, 4e-3, total_steps=epochs * math.ceil(k / 32))
    for e in range(epochs):
        m.train()
        for b in torch.randperm(k).split(32): l = ((m(T[b]) - V[b]) ** 2).mean(); o.zero_grad(); l.backward(); o.step(); s.step()
        m.eval()
        with torch.no_grad(): hist.append(float((m(T[k:]) - V[k:]).abs().mean()) * 30)
    print(f'{n} 枚で学習。見ていない絵での平均のずれ {hist[-1]:.1f} 度'); return m
def brain(m):
    def think(im):
        with torch.no_grad(): return float(m(torch.tensor(im).permute(2, 0, 1)[None].float().to(dev) / 255)) * 30
    return think

t = time.time(); X1, Y1 = collect(600); ai1 = train(X1, Y1); print(f'{time.time() - t:.0f} 秒')
""")
md("## 3. 走らせて確かめる\nずれは小さいのに、走らせるとどうなるでしょう。ときどき横から押される条件で、5 本走らせます。")
py(r"""
def test(m, name, light=1.0, runs=5, bump=.12, plot=True):
    R = [drive(brain(m), light, s, bump=bump) for s in range(runs)]
    print(f'{name}：{runs} 本中 {sum(r["ok"] for r in R)} 本が 1 周できました。進んだ割合の平均 {np.mean([r["rate"] for r in R]) * 100:.0f}%')
    if plot:
        fig, ax = plt.subplots(figsize=(8, 4.8)); draw_course(ax)
        for r in R:
            ax.plot(*r['log'].T, lw=2, color='#2f9a4c' if r['ok'] else '#2f73d2', alpha=.7)
            if not r['ok']: ax.plot(*r['end'][:2], 'x', color='#d91f36', ms=14, mew=4)
        plt.show()
    return R
R1 = test(ai1, 'AI 1 号')
""")
md("## 4. なぜ失敗したのか\nぶつかる直前に、車が見ていた絵です。黄色が AI の答え、タイトルの数字がお手本との違いです。学習した 600 枚に、こんな場面はあったでしょうか。")
py(r"""
bad = [r for r in R1 if not r['ok']][:4]
if bad:
    fig, ax = plt.subplots(1, len(bad), figsize=(3.6 * len(bad), 2.6), squeeze=False)
    for a, r in zip(ax[0], bad):
        L = r['log']; k = max(1, len(L) - 4); x, y = L[k]; th = math.atan2(*(L[k] - L[k - 1])[::-1]); g = brain(ai1)(camera(x, y, th)); show(x, y, th, a, g); a.set_title(f'{abs(g - teacher(x, y, th)):.0f} deg off')
    plt.tight_layout(); plt.show()
else: print('5 本とも 1 周できました。bump を大きくして、もう一度試してみましょう。')
""")
md("""
## 5. お手本を直す
上手な場面しか見ていない AI は、**線からずれた所から戻る方法**を知りません。そこで、横や斜めにずれた場面も集めます。

AI の形は変えません。**変えるのはお手本だけ**です。
""")
py(r"""
X2, Y2 = collect(1200, side=.45, turn=30, seed=1); ai2 = train(np.concatenate([X1, X2]), np.concatenate([Y1, Y2])); R2 = test(ai2, 'AI 2 号')
""")
md("## 6. 本番の会場で試す\n本番は、会場が練習より暗かった。よくある話です。同じ AI を、明るさだけ変えて走らせます。")
py(r"""
for l in (1.0, .7, .5, .35): test(ai2, f'AI 2 号・明るさ {l}', l, plot=False)
""")
md("明るさの違う絵も、お手本に入れます。")
py(r"""
X3, Y3 = collect(1800, side=.45, turn=30, lights=(.3, 1.3), seed=2); ai3 = train(np.concatenate([X1, X2, X3]), np.concatenate([Y1, Y2, Y3]))
for l in (1.0, .7, .5, .35): test(ai3, f'AI 3 号・明るさ {l}', l, plot=False)
""")
md("""
## 7. 自分の番：改善を回そう
1 つだけ変えて、予想して、確かめます。

- `n`（枚数）を半分にしたら？
- `side`（横のずれ）を 0.2 にしたら？
- `speed` を上げたら、どこで失敗する？
- 横から押される強さ `bump` を 0.25 にしたら？
""")
py(r"""
#@title 実験室 { run: "auto" }
n = 800 #@param {type:"slider", min:200, max:3000, step:200}
side = 0.3 #@param {type:"slider", min:0, max:0.6, step:0.05}
speed = 1.6 #@param {type:"slider", min:1.0, max:3.0, step:0.2}
bump = 0.15 #@param {type:"slider", min:0, max:0.4, step:0.05}
X, Y = collect(n, side=side, turn=60 * side, lights=(.4, 1.2), seed=5); mine = train(X, Y)
R = [drive(brain(mine), 1.0, s, speed=speed, bump=bump) for s in range(5)]
print(f'{n} 枚・横ずれ {side} m・秒速 {speed} m・押す強さ {bump} → 5 本中 {sum(r["ok"] for r in R)} 本が 1 周')
""")
md("""
## ふりかえり
- 見ていない絵でのずれが小さくても、**走らせてみるまで分からない**。
- 失敗したら、**その場面がお手本にあったか**を見る。
- 直したのは AI の形ではなく、**お手本の集め方**だった。

次は、ROS 2 と Unity の本格的なシミュレーター [JetRacer sim](https://github.com/mizuno0522/jetracer_sim) で、同じ考え方を試せます。教材に戻る：[ミニカーバトル e-Learning](https://mizuno0522.github.io/e-Learning/minicarbattle/)

プログラムは MIT ライセンス、文章は CC BY 4.0 です。
""")
nb = dict(nbformat=4, nbformat_minor=5, metadata=dict(colab=dict(provenance=[]), kernelspec=dict(name='python3', display_name='Python 3'), language_info=dict(name='python')),
          cells=[dict(cell_type=t, id=f'c{i}', metadata={}, source=s.splitlines(True), **(dict(outputs=[], execution_count=None) if t == 'code' else {})) for i, (t, s) in enumerate(C)])
json.dump(nb, open(SITE / 'colab/minicar_ai.ipynb', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
if '--run' in sys.argv:
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt, time; k = [0]
    def save(*a, **b): plt.savefig(f'{sys.argv[-1]}/nb{k[0]}.png', dpi=60); plt.close('all'); k[0] += 1
    plt.show = save; G = {}
    for t, s in C:
        if t == 'code': t0 = time.time(); exec(s, G); print(f'   --- {time.time() - t0:.0f} s', flush=True)
