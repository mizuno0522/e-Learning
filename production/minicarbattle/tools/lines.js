// 読み上げる文を取り出す（jsc で course.js lib.js sim.js units.js units2.js units3.js units4.js units5.js manga.js manga3.js manga4.js manga5.js pdata.js units6.js rlab.js pit.js のあとに実行）
const out = {};
for (const u of UNITS) {
  out[u.id] = u.sc.map(s => [['k', s[0], 'ok']]);
  out['t' + u.id] = [[['k', u.task, 'ok']], [['k', u.desc, 'ok']]];
  out['m' + u.id] = MANGA[u.id].map(p => p.say.map(([s, x, , t]) => {
    const dx = { l: -60, r: 60 }[t] || 0, w = [...p.who].sort((a, b) => Math.abs(a[1] - x - dx) - Math.abs(b[1] - x - dx))[0];
    return [w[0], s.replace(/\n/g, ''), w[2]];
  }));
}
const LAB = {
  'l-0': '走行ラボです。車を、自分で改善して速くします。予想を立て、1 か所だけ直し、テストで確かめ、採用するか戻すかを決めて、本番で走らせます。',
  'l-plan': '計画です。いまの走りを見て、変える所を 1 つ選びましょう。どうなるかも、予想しておきます。',
  'l-do': '直す番です。選んだ所だけを変えて、試しに走らせてみましょう。ほかの設定は、そのままにします。',
  'l-check': 'テストです。同じ条件で 6 本走らせて、新しい設定と、いまの版をくらべます。',
  'l-act': '判断です。採用するか、元に戻すかを決めます。予想が外れたら、なぜ違ったのかを考えてみましょう。',
  'l-race': '本番です。テストと同じとは限りません。5 本走って、いちばん速い 1 本が記録になります。',
  'l-hand': '自分で運転してみよう。車のカメラの絵だけを見て、1 周できますか。',
  'l-code': 'プログラムを書いて走らせよう。数字や条件を変えて、3 周を速く、当たらずに走らせましょう。',
  'r-0': 'つなぎラボです。画面の中の小さな ROS 2 に、本物と同じ命令を打って、走っている車を調べて直します。',
};
for (const k in LAB) out[k] = [[['k', LAB[k], 'ok']]];
out['p-0'] = [[['k', 'ピットラボです。調子の悪い車が 7 台。あてずっぽうで直す前に、どこを測れば分かるかを考えます。', 'ok']]];
PITM.forEach((m, i) => { out['p-' + (i + 1)] = [[['k', m[0] + '。' + m[1], 'ok']]]; });
RM.forEach((m, i) => { out['r-' + (i + 1)] = [[['k', m.t + '。' + m.s, 'ok']]]; });
print(JSON.stringify(out));
