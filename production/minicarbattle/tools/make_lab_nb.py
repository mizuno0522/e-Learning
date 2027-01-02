import json,sys
REV=sys.argv[1]; C=[]
def md(s): C.append(dict(cell_type='markdown',metadata={},source=s.strip('\n')))
def code(s,t=''): C.append(dict(cell_type='code',metadata={'cellView':'form'} if t else {},execution_count=None,outputs=[],source=((f'#@title {t}\n') if t else '')+s.strip('\n')))
md('''# AI の力を借りて、ミニカーを速くしよう
**ミニカーバトル e-Learning ／ Google Colab 版　本格演習**

[教材の「AI の力を借りる」](https://mizuno0522.github.io/e-Learning/minicarbattle/#u16-1)で体験したことを、もっと本格的な車の計算で試します。

1. **AI コーチ**：走りを数字にして、助言をもらい、シミュレーターで確かめる
2. **模倣学習**：お手本をまねさせ、迷った所を教え直す
3. **強化学習**：ごほうびで、お手本を追いこす
4. **弱い所を探す**：条件を変えて、どこで崩れるかを見る
5. **自分の番**：ごほうびを自分で決めて、育ててみる

上から順に、左の ▶ を押していくだけで動きます。GPU は要りません。全部で 5 分ほどです（混み具合で変わります）。

車とコースは教材用の簡単なシミュレーターで、実車とは違う所があります。コースは **2026 年大会** のものです。2027 年がどうなるかは、まだ分かりません。

プログラムは、講座「AI プログラミングラボ 2026」の演習で作者が書いた [aiprogramming](https://github.com/mizuno0522/aiprogramming)（MIT ライセンス）を読みこんで使います。''')
md('## 0. 準備\n車の計算と学習のプログラムを読みこみます。中身は読まなくても、先へ進めます。')
code(f'''
import os, sys, subprocess, time, pathlib
REPO, REV = pathlib.Path('aiprogramming'), '{REV}'
if not REPO.exists():
    subprocess.run(['git', 'clone', '-q', 'https://github.com/mizuno0522/aiprogramming', str(REPO)], check=True)
    subprocess.run(['git', '-C', str(REPO), 'checkout', '-q', REV], check=True)
for p in ('Day1/minicar_coach/app', 'Day4/minicar_rl/app'):
    sys.path.insert(0, str((REPO / p).resolve()))
import numpy as np, pandas as pd, matplotlib.pyplot as plt
import track as T, env as E, learn as L, bench as B, controllers as C, coach as K
try:
    import google.colab, matplotlib_fontja
except ImportError:
    if 'google.colab' in sys.modules:
        subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', 'matplotlib-fontja'], check=False)
        try: import matplotlib_fontja
        except ImportError: print('日本語の文字を入れられませんでした。図の文字が四角になりますが、計算は同じです。')
def course(ax):
    for x0, y0, x1, y1 in T.WALLS: ax.plot([x0, x1], [y0, y1], color='#555', lw=3)
    ax.plot(*T.REF.T, '--', color='#bbb', lw=1); ax.set_aspect('equal'); ax.axis('off')
def draw(runs, title=''):
    """runs: 名前 → (記録, 色)。赤い × は壁に触れた所"""
    fig, ax = plt.subplots(figsize=(9, 5.2)); course(ax)
    for n, (g, c) in runs.items():
        ax.plot([r['x'] for r in g], [r['y'] for r in g], color=c, lw=2, label=n, alpha=.85)
        ax.plot([r['x'] for r in g if r['touch']], [r['y'] for r in g if r['touch']], 'x', color='#d91f36', ms=12, mew=3)
    ax.legend(loc='upper left', bbox_to_anchor=(0, 1.1), ncol=3); ax.set_title(title, y=1.1); plt.show()
def test(policy, cond=None, n=6):
    """スタート位置を変えて n 本。(いちばん良い 1 周の平均, 壁に触れた回数の平均, 1 本目の記録)"""
    c = cond or E.Cond(); R = []
    for s in range(n):
        g = L.rollout(policy, E.Cond(**{{**c.__dict__, 'random_start': True}}), steps=B.STEPS, seed=s)[0]; R.append((L.summarize(g), g))
    laps = [r['best_lap'] for r, _ in R if r['best_lap']]
    return (float(np.mean(laps)) if laps else None, float(np.mean([r['contacts'] for r, _ in R])), len(laps), R[0][1])
def row(name, r, n=6): return {{'走り方': name, '1 周（秒）': f'{{r[0]:.2f}}' if r[0] else '回れず', '壁に触れた回数（1 本あたり）': f'{{r[1]:.1f}}', '1 周できた数': f'{{r[2]}} / {{n}}'}}
print('準備ができました')
''','準備（▶ を押す）')
md('''## 1. AI コーチ：走りを数字にして、助言をもらう
突っこみすぎて壁に当たる車を、AI コーチに見てもらいます。

ここで予想してみましょう。コーチは、どの角の、何を直せと言うでしょうか。''')
code('''
before = T.Params(a_lat_target=6.0, brake_decel=5.5, v_max=3.0)   # 突っこみすぎる設定
s0, d0 = T.run_and_analyze(before, '直す前')
print(f"いちばん良い 1 周 {s0['best_lap_s']} 秒、壁に触れた回数 {s0['wall_contacts']} 回（3 周）")
pd.DataFrame(s0['corners'])[['id', 'name', 'min_speed', 'ideal_speed', 'max_wide_m', 'contacts']].rename(columns=dict(id='角', name='場所', min_speed='いちばん遅い速さ', ideal_speed='曲がれる速さの目安', max_wide_m='外への膨らみ m', contacts='触れた回数'))
''')
md('''この表が、コーチに渡す材料です。左の 🔑（シークレット）に `GEMINI_API_KEY` を入れて「ノートブックからのアクセス」をオンにすると、本物の生成 AI が答えます。入れなければ、決まった手順で答える小さなコーチが代わりをします。

鍵は、セルの中に書かないでください。ノートを人に見せたとき、一緒に渡ってしまいます。''')
code('''
try:
    from google.colab import userdata
    os.environ['GEMINI_API_KEY'] = userdata.get('GEMINI_API_KEY'); K.DEFAULT_MODEL = 'gemini-flash-latest'
except Exception: pass
advice = K.coach(s0, before)
print('答えたコーチ：', advice['engine'].split('（')[0]); print('ひとこと：', advice['summary'], '\\n')
for i in advice['issues']: print(f"● {i['corner']}　{i['problem']}\\n　理由の数字：{i['evidence']}\\n　直し方：{i['fix']}")
''')
md('**助言は、テストしてから採ります。** 言われたとおりに直して、同じ車で走らせます。')
code('''
after = K.apply(before, advice); s1, d1 = T.run_and_analyze(after, '直した後')
g = lambda d: [dict(x=x, y=y, touch=bool(c)) for x, y, c in zip(d['x'], d['y'], d['contact_start'])]
draw({'直す前': (g(d0), '#e0a000'), '直した後': (g(d1), '#2f73d2')}, 'コーチの助言の前と後')
pd.DataFrame([{'': n, '1 周（秒）': s['best_lap_s'], '壁に触れた回数（3 周）': s['wall_contacts']} for n, s in (('直す前', s0), ('直した後', s1))])
''')
md('''### くり返してみる
助言 → テスト → また助言。これを 5 回くり返します。**採用するのは、触れた回数が減ったとき、または、触れた回数が同じで速くなったとき**だけです。この決まりは、人が決めています。

決まった手順のコーチは、取り消された助言を、そのままくり返すことがあります。本物の生成 AI には、前に試した結果も渡しているので、別の案が出るかもしれません。''')
code('''
cur, cs, log, hist = before, s0, [], []
for i in range(5):
    a = K.coach(cs, cur, hist); new = K.apply(cur, a); ns, _ = T.run_and_analyze(new, f'{i+1} 回目')
    key = lambda s: (s['wall_contacts'], s['best_lap_s'] or 999); ok = key(ns) < key(cs)
    log.append({'回': i + 1, '変えた所': '、'.join(f'{k}→{v}' for k, v in a['params'].items()), '1 周（秒）': ns['best_lap_s'], '触れた回数': ns['wall_contacts'], '': '採用' if ok else '取り消し'})
    hist.append(dict(params=a['params'], best_lap_s=ns['best_lap_s'], wall_contacts=ns['wall_contacts']))
    if ok: cur, cs = new, ns
pd.DataFrame(log)
''')
md('''## 2. 模倣学習：お手本をまねさせる
お手本の車が走った 2 周分を AI に見せて、7 つの数字（線からのずれ、向き、速さ、4 か所の先の曲がり具合）から、ハンドルと速さを答えさせます。

次に、**AI が自分で走って迷いこんだ場面**にお手本の答えを付けて、学習し直します。''')
code('''
t = time.time()
X, Y = L.collect(None, n=1, steps=500); hist_d, (X2, Y2) = L.dagger(X, Y, iters=3); first, taught = hist_d[0], hist_d[-1]
RES = {'お手本': test(None), 'まねただけ': test(first), '教え直し 3 回': test(taught)}
print(f'お手本 {len(X)} 場面 → 教え直して {len(X2)} 場面（{time.time() - t:.0f} 秒）')
draw({'お手本': (RES['お手本'][3], '#999'), 'まねただけ': (RES['まねただけ'][3], '#e0a000'), '教え直し 3 回': (RES['教え直し 3 回'][3], '#2f73d2')}, 'まねた AI の走り')
pd.DataFrame([row(k, v) for k, v in RES.items()])
''')
md('''**見る所**：教え直すと、壁に触れる回数が減ります。でも、速さはお手本とほぼ同じ。まねの天井は、お手本です。

## 3. 強化学習：ごほうびで、お手本を追いこす
32 台の車を同時に走らせて、**PPO** という方法で学ばせます。答えは教えません。進んだ分はごほうび、壁に触れたら減点、という点数だけを渡します。1〜2 分かかります。''')
code('''
ITERS = 150   # 増やすと、もっと上達する（400 でおよそ 3 倍の時間）
t = time.time(); rl, curve = L.ppo(taught, L.Reward(wall_every_step=True, lap_needs_progress=True), L.PPOConfig(iters=ITERS))
RES['ごほうび（PPO）'] = test(rl); print(f'{time.time() - t:.0f} 秒で学習しました')
draw({'お手本': (RES['お手本'][3], '#999'), 'ごほうび（PPO）': (RES['ごほうび（PPO）'][3], '#d9480f')}, 'ごほうびで育てた AI の走り')
pd.DataFrame([row(k, v) for k, v in RES.items()])
''')
md('''## 4. 弱い所を探す
いちばん速い AI が、いちばん強いとは限りません。条件を変えて、くらべます。**MPC** は、学習をせずに、車の動きを先読みしてハンドルを決める方法です。

どの条件で、どれが崩れるでしょうか。予想してから、▶ を押してみましょう。''')
code('''
COND = {c.name: c for c in E.CONDITIONS}; PICK = ['学習時と同じ', '滑りやすい路面（横G 3.0）', '舵が効かない車（舵 75%）', '指令が 0.12 s 遅れて届く']
WHO = {'お手本': None, '教え直し 3 回': taught, 'ごほうび（PPO）': rl, 'MPC（先読み）': C.MPC()}
out = []
for c in PICK:
    r = {'条件': c}
    for n, p in WHO.items():
        a = test(p, COND[c], n=3); r[n] = (f'{a[0]:.1f} 秒' if a[0] else '回れず') + f'・接触 {a[1]:.1f}'
    out.append(r)
pd.DataFrame(out).set_index('条件')
''')
md('''**見る所**：いちばん上の「学習時と同じ」とくらべて、接触がどれだけ増えたか。作者が試したときは、指令が遅れて届くと、どの走り方も崩れました。いちばん崩れたのはお手本で、1 周も回れませんでした。

教材のブラウザー版では、遅れに弱かったのは、ごほうびで育てた AI の方でした。車の計算のしかたが違えば、弱い所も違います。だから、**自分の車で、自分で測る**ことが大切です。

弱い所が分かれば、手が打てます。その条件も混ぜて学ばせるか、使う場面を決めておきます。''')
md('''## 5. 自分の番：ごほうびを決めて、育てよう
1 つだけ変えて、予想して、確かめます。

- **壁の減点**を 0 にしたら、どんな走り方になる？
- **進んだ分**を 0 にして、線からのずれの減点だけを大きくしたら？
- **遅れのある条件**で育てたら、遅れに強くなる？''')
code('''
progress = 1.0 #@param {type:"slider", min:0, max:3, step:0.25}
wall = 1.0 #@param {type:"slider", min:0, max:5, step:0.5}
center = 0.5 #@param {type:"slider", min:0, max:5, step:0.5}
delay_steps = 0 #@param {type:"slider", min:0, max:2, step:1}
iters = 60 #@param {type:"slider", min:20, max:300, step:20}
mine, _ = L.ppo(taught, L.Reward(progress=progress, wall=wall, center=center, wall_every_step=True, lap_needs_progress=True), L.PPOConfig(iters=iters), cond=E.Cond(random_start=True, delay_steps=delay_steps))
a, b = test(mine), test(mine, COND['指令が 0.12 s 遅れて届く'])
draw({'お手本': (RES['お手本'][3], '#999'), '自分の AI': (a[3], '#7b2fbf')}, '自分のごほうびで育てた AI')
pd.DataFrame([row('自分の AI', a), row('自分の AI（指令が 0.12 秒遅れる）', b)])
''','実験室（値を変えて ▶）')
md('''## ふりかえり
- **AI コーチ**：渡した数字の分だけ、答えが具体的になる。助言は、テストしてから採る。
- **模倣学習**：足りないのは量より、場面の種類。迷った所を教え直す。まねの天井は、お手本。
- **強化学習**：お手本をこえられる。ただし、決めたごほうびのとおりにしか育たない。
- **弱い所**：条件が変わると、どの走り方も崩れることがある。どこで崩れるかは、測るまで分からない。

教材に戻る：[ミニカーバトル e-Learning](https://mizuno0522.github.io/e-Learning/minicarbattle/#try)　／　講座の内容を読む：[マンガで学ぶ AI プログラミングラボ](https://mizuno0522.github.io/aiprogramming/)

このノートのプログラムは MIT ライセンス、文章は CC BY 4.0 です。''')
for i,c in enumerate(C): c['id']=f'c{i:02d}'; c['source']=c['source'].splitlines(True)
json.dump(dict(cells=C,metadata=dict(colab=dict(provenance=[]),kernelspec=dict(name='python3',display_name='Python 3'),language_info=dict(name='python')),nbformat=4,nbformat_minor=5),open(sys.argv[2],'w'),ensure_ascii=False,indent=1)
