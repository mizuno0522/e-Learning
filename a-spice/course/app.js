{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const KEY='aspice-learn',hot=window.claude?.hot;let S={done:{},f:{},role:null,last:'',pv:{},mode:'solo'};
try{const o=JSON.parse(localStorage.getItem(KEY));if(o)S={...S,...o}}catch{}
if(hot?.data)S={...S,...hot.data};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}hot?.snapshot?.(()=>S)};
const keep=(el,k)=>{if(S.f[k]!=null)el.type==='checkbox'?el.checked=S.f[k]:el.value=S.f[k];el.addEventListener('input',()=>{S.f[k]=el.type==='checkbox'?el.checked:el.value;save()})};
const W=n=>$(`[data-w=${n}]`),on=(n,f)=>{const w=W(n);if(w)f(w)};
const P=Object.fromEntries(PR.map(p=>[p[0],p])),pid=x=>x.toLowerCase().replace('.','-');
const mine=x=>S.role!=null&&ROLE[S.role][5].some(r=>r[0]===x);
const plink=x=>HOW[x]?`<a href="#${pid(x)}">${x} ${P[x][1]}</a>`:`${x} ${P[x][1]}`;

/* ---- 用語マンガ ---- */
const EP=Object.keys(MANGA).map(Number),epAt=n=>Object.keys(MANGA_AT).find(k=>MANGA_AT[k].includes(n));
document.body.insertAdjacentHTML('beforeend',`<svg width="0" height="0" style="position:absolute" aria-hidden="true">${MANGA_CH.map((c,i)=>`<symbol id="mc${i}" viewBox="0 0 120 130">${c}</symbol>`).join('')}</svg>`);
const mangaHtml=n=>{const m=MANGA[n];return `<section class="ep" id="ep${n}"><h2><small>用語マンガ 第${n}話</small>${m.t}</h2><p class="note kw">${m.k}</p><div class="comic">${m.p.replace(/<p class="fk"/g,'<p class="fk" role="button" tabindex="0"')}</div><div class="zone"><h3>ここがポイント</h3><p>${m.pt}</p><p class="note min2">${m.r}</p></div><p class="eplk">${n>1?`<a href="#manga-${n-1}">前の話</a>`:''}<a href="#manga">全18話の一覧</a>${n<18?`<a href="#manga-${n+1}">次の話「${MANGA[n+1].t}」</a>`:''}</p></section>`};

/* ---- 章の組み立て ---- */
const A=$$('article'),L=A.filter(a=>a.dataset.m),ED=['概要編','応用編','実践編'],SUB={概要編:'Why なぜ必要か、What 全体はどうなっているか',応用編:'How 一つひとつをどう進めるか',実践編:'Do 手を動かし、話し合い、確かめる'};
const BK=[];L.forEach(a=>{const k=a.dataset.p+a.dataset.b;if(BK.at(-1)?.k!==k)BK.push({k,p:a.dataset.p,t:a.dataset.b,l:[]});const b=BK.at(-1);b.l.push(a);a.bk=b;a.no=b.t.split(' ')[0]+'-'+b.l.length});
// 章を、番号付きのタブ(ミニカーバトルと同じ表現)に分ける。プロセスの章は、1つのプロセスを1つのタブにする
A.forEach(a=>{const d=a.dataset,b=[...a.childNodes],l=document.createElement('div'),pr=$('[data-proc]',a),G=pr&&GROUP[a.id],mg=MANGA_AT[a.id],N=a.tabNames=[...(G&&!d.tab?G:[d.tab,...(G||[]),...$$('hr[data-tab]',a).map(h=>h.dataset.tab)].filter(Boolean)),...(mg?['マンガ']:[])];l.className='les';
 l.innerHTML=(d.m?'<nav class="ulist"></nav><nav class="pos" aria-label="いまの場所"></nav>':'')+`<h1 tabindex="-1">${d.t}</h1>${N.length>1?`<div class="tabs" role="tablist" aria-label="学ぶ順番" style="--n:${N.length}">${N.map((n,i)=>`<button type="button" role="tab" id="tb-${a.id}-${i}" aria-controls="pn-${a.id}-${i}"><b>${i+1}</b><span>${n}</span></button>`).join('')}</div>`:''}<section class="pane"></section>`;
 const ps=[$('.pane',l)],add=()=>{const s=document.createElement('section');s.className='pane';l.append(s);ps.push(s);return s};$('.pane',l).innerHTML=`<p class="aim">${d.m?`<b>ねらい</b>${d.g}<span class="min">目安${d.m}分</span>`:d.g}</p>`;
 if(G&&d.tab)b.forEach(x=>{if(x===pr)G.forEach(y=>{const c=document.createElement('div');c.className='pbody';c.dataset.x=y;add().append(c)});else if(x.nodeType===1&&x.matches('hr[data-tab]'))add();else ps.at(-1).append(x)});
 else if(G){const i=document.createElement('div');i.className='intro';b.filter(x=>x!==pr).forEach(x=>i.append(x));ps[0].append(i);G.forEach((x,k)=>{const s=k?add():ps[0],c=document.createElement('div');c.className='pbody';c.dataset.x=x;s.append(c)})}
 else b.forEach(x=>{if(x.nodeType===1&&x.matches('hr[data-tab]')){add();return}ps.at(-1).append(x)});
 if(mg)add().innerHTML=mg.map(mangaHtml).join('');
 if(N.length>1)ps.forEach((s,i)=>{s.id=`pn-${a.id}-${i}`;s.setAttribute('role','tabpanel');s.setAttribute('aria-labelledby',`tb-${a.id}-${i}`)});
 a.panes=ps;a.innerHTML='';a.append(l)});
// 文章を書く問い
$$('.ask').forEach(d=>{const ex=$('.ex',d);d.insertAdjacentHTML('afterbegin',`<label for="t-${d.id}">${d.dataset.q}</label><textarea id="t-${d.id}"></textarea><div class="row"><button class="b s" type="button" aria-expanded="false">例と比べる</button></div>`);ex.hidden=true;keep($('textarea',d),d.id);$('button',d).onclick=e=>{ex.hidden=!ex.hidden;e.target.textContent=ex.hidden?'例と比べる':'例を閉じる';e.target.setAttribute('aria-expanded',!ex.hidden)}});
// 確認テスト
$$('[data-quiz]').forEach(w=>{const qs=QUIZ[w.dataset.quiz]||[];w.innerHTML=`<h2>確かめる</h2>`+qs.map((q,i)=>`<div class="qz"><p>${qs.length>1?`問${i+1}. `:''}${q[0]}</p><div class="ch" data-i="${i}">${q[1].map((o,j)=>`<button type="button" data-j="${j}">${o[0]}</button>`).join('')}</div><p role="status"></p></div>`).join('');
 w.onclick=e=>{const b=e.target.closest('[data-j]');if(!b)return;const c=b.parentNode,q=qs[c.dataset.i],j=+b.dataset.j,ok=j===q[2];$$('button',c).forEach(x=>x.className='');b.className=ok?'y':'n';c.nextSibling.innerHTML=`<span class="${ok?'good':'ng'}">${ok?'正解です。':'もう一度考えてみましょう。'}</span>${q[1][j][1]}`}});

/* ---- 用語集と、マンガの一覧 ---- */
on('mlist',w=>w.innerHTML=`<ol class="mlist">${EP.map(n=>{const a=$('#'+epAt(n));return `<li><a href="#manga-${n}"><b>第${n}話</b><span>${MANGA[n].t}<small>${MANGA[n].k}</small></span></a></li>`}).join('')}</ol>`);
const KWS=EP.map(n=>[n,MANGA[n].k.replace(/（[^）]*）/g,'').split('／')]),gEp=t=>{const k=t.replace(/（[^）]*）/g,'').split('／');return KWS.find(([,l])=>l.some(x=>k.includes(x)))?.[0]};
const gItem=g=>{const e=gEp(g[0]);return `<details class="gl"><summary><b>${g[0]}</b><i lang="en">${g[1]}</i><span>${g[2]||g[3]}</span></summary><dl>${g[2]?`<dt>規格での意味</dt><dd>${g[3]}</dd>`:''}<dt>つまずきやすい所</dt><dd>${g[4]}</dd>${g[6]?`<dt>ほかの資料での呼び方</dt><dd>${g[6]}</dd>`:''}<dt>規格の中の場所</dt><dd>${g[5]}</dd></dl>${e?`<p><a href="#manga-${e}">マンガで読む(第${e}話)</a></p>`:''}</details>`};
$$('[data-w=gloss]').forEach(w=>w.innerHTML=GLOSS[w.dataset.k][1].map(gItem).join(''));
on('gid',w=>w.innerHTML=`<table class="stack"><thead><tr><th>記号</th><th>日本語</th><th>英語</th></tr></thead><tbody>${GLOSS_ID.map(r=>`<tr><td>${HOW[r[0]]?`<a href="#${pid(r[0])}">${r[0]}</a>`:r[0]}</td><td>${r[1]}</td><td lang="en">${r[2]}</td></tr>`).join('')}</tbody></table>`);
on('gix',w=>w.innerHTML=`<table class="stack"><thead><tr><th>英語</th><th>PAM 4.1の日本語版</th><th>ほかの資料での呼び方</th></tr></thead><tbody>${GLOSS_IX.map(r=>`<tr><td lang="en">${r[0]}</td><td>${r[1]}</td><td>${r[2]||'同じ'}</td></tr>`).join('')}</tbody></table>`);
on('gfind',w=>{w.innerHTML='<label for="gq"><b>言葉を探す</b></label><input type="text" id="gq" placeholder="例: 検証、baseline" autocomplete="off"><div id="gr" role="status"></div>';const n=s=>s.normalize('NFKC').toLowerCase(),all=GLOSS.flatMap(g=>g[1]);
 $('#gq').oninput=e=>{const q=n(e.target.value.trim());if(!q){$('#gr').innerHTML='';return}const a=all.filter(g=>n(g[0]+' '+g[1]+' '+g[6]).includes(q)),b=all.filter(g=>!a.includes(g)&&n(g.join(' ')).includes(q)),l=[...a,...b].slice(0,12);$('#gr').innerHTML=l.length?l.map(gItem).join(''):`<p>「${esc(e.target.value.trim())}」は見つかりませんでした。別の言い方でも試してください。</p>`}});

/* ---- 車の絵 ---- */
// deg: 0で閉、75で全開。opt.box: 挟まる箱、opt.snow: 雪
const car=(deg,o={})=>`<rect width="640" height="420" fill="${o.sky||'#22303a'}"/><path d="M0 300 90 262 190 292 320 246 450 288 560 256 640 280V420H0Z" fill="${o.hill||'#31434f'}"/><path d="M0 352H640V420H0Z" fill="${o.ground||'#dcebf1'}"/><ellipse cx="300" cy="360" rx="262" ry="11" fill="#0005"/>${o.back||''}
<path d="M468 128 508 208 520 262 470 268 430 200Z" fill="#10161b"/><path d="M58 306Q52 262 72 244 86 228 138 219L212 206 282 138Q296 122 326 120H452Q470 120 476 132L492 250 536 262Q546 268 545 300 544 322 522 322H78Q60 322 58 306Z" fill="#f4f7f8"/><path d="M58 306Q56 284 62 268H540Q546 280 545 300 544 322 522 322H78Q60 322 58 306Z" fill="#cdd9df"/>
<path d="M232 206 292 146Q300 138 318 138H344V206Z" fill="#2b3b46"/><path d="M356 138H440Q452 138 456 148L470 206H356Z" fill="#2b3b46"/><path d="M350 138V312M232 210 226 300M476 210 480 262" stroke="#9fb0ba" stroke-width="3" fill="none"/><path d="M62 250 108 236 112 252 64 266Z" fill="#ffe9b0"/><rect x="368" y="224" width="32" height="7" rx="3" fill="#9fb0ba"/><rect x="250" y="224" width="32" height="7" rx="3" fill="#9fb0ba"/>
${[150,440].map(x=>`<circle cx="${x}" cy="318" r="41" fill="#161d22"/><circle cx="${x}" cy="318" r="23" fill="#b9c6cd"/><circle cx="${x}" cy="318" r="7" fill="#56656f"/>`).join('')}
${o.box?'<g><rect x="496" y="222" width="54" height="42" fill="#d3a36a"/><path d="M496 236H550M523 222V264" stroke="#a87c48" stroke-width="3"/></g>':''}
<path d="M492 246 ${474+62*Math.sin((28+deg)*Math.PI/180)} ${126+62*Math.cos((28+deg)*Math.PI/180)}" stroke="#8fa1ab" stroke-width="7" stroke-linecap="round"/><g transform="rotate(${-deg} 474 124)"><path d="M466 120Q478 118 484 128L526 212 538 262Q539 268 530 268L514 266 506 216 466 134Z" fill="#e6edf0"/><path d="M484 138 516 204 510 212 476 142Z" fill="#2b3b46"/><path d="M519 222 528 220 536 256 524 257Z" fill="#b8202a"/></g>
${o.snow?Array.from({length:34},(_,i)=>`<circle cx="${(i*97+31)%640}" cy="${(i*61+17)%340}" r="${1.6+i%3}" fill="#fff" opacity=".85"/>`).join(''):''}`;
const ROOM='<path d="M0 352V0H640V352" fill="#2c3e48"/><path d="M107 70V352M214 70V352M321 70V352M428 70V352M535 70V352M0 70H640" stroke="#3d525e" stroke-width="3"/><rect x="24" y="18" width="300" height="36" rx="4" fill="#43596500" stroke="#4f6672" stroke-width="3"/><path d="M36 28H312M36 36H312M36 44H312" stroke="#4f6672" stroke-width="3"/><path d="M60 78q14 22 0 44t0 44M120 78q14 22 0 44t0 44M180 78q14 22 0 44" stroke="#b9dcea" stroke-width="4" fill="none" stroke-linecap="round" opacity=".55"/><rect x="500" y="16" width="118" height="46" rx="5" fill="#10181d" stroke="#5b727e" stroke-width="3"/><text x="559" y="48" text-anchor="middle" font-size="27" font-weight="700" fill="#a9e2f5">−20℃</text><ellipse cx="300" cy="360" rx="262" ry="11" fill="#0005"/>';
$('#heroart').innerHTML=car(44,{sky:'#2c3e48',hill:'#2c3e48',ground:'#93a5ae',back:ROOM})+`<path d="M560 130 A104 104 0 0 1 552 214" fill="none" stroke="#ffb5b2" stroke-width="6" stroke-linecap="round" transform="translate(18 -30)"/><path d="M582 92 566 106 588 112Z" fill="#ffb5b2"/><g transform="translate(594 244)"><path d="M-17 118 -15 52H15L17 118H4L0 70-4 118Z" fill="#8fa9b8"/><path d="M-21 58 -18 4Q0-10 18 4L21 58Z" fill="#b8202a"/><circle cx="0" cy="-20" r="15" fill="#f0c6a4"/><path d="M-17-22Q-15-41 0-41 15-41 17-22Z" fill="#d3ebf4"/><circle cx="0" cy="-42" r="5" fill="#fff"/><path d="M-40 16 -10 22 -14 56 -44 50Z" fill="#fff"/><path d="M-35 26 -16 30M-36 34-17 38M-37 42-24 45" stroke="#7b8f9a" stroke-width="3"/><path d="M14 12Q4 36-10 42" stroke="#9a1a23" stroke-width="11" stroke-linecap="round" fill="none"/></g>`;

/* ---- ドアの実験 ---- */
// 電流 = 4.0 + 傾き×(20-気温)。挟んだ力 = 20 + 28×(判定値 - 電流)。すべて学習用の架空モデル
const phys=(nw,t,th,comp)=>{const a=4+(nw?.065:.04)*(20-t),T=comp?a+1.8:th;return{a,T,back:a>=T,F:20+28*(T-a)}};
on('sim',w=>{let nw=S.pv.nw||0,cp=S.pv.cp||0;
 w.innerHTML=`<h3>バックドアの実験室</h3><p style="margin-bottom:4px"><b>ダンパー</b></p><div class="seg" data-k="nw"><button type="button" data-v="0">これまで</button><button type="button" data-v="1">新型</button></div><label class="sl" for="st"><span>気温</span><b id="stv"></b><input type="range" id="st" min="-20" max="40" step="5" value="20"></label><label class="sl" for="sh"><span>挟み込みと判定する電流</span><b id="shv"></b><input type="range" id="sh" min="5" max="7.5" step="0.1" value="5.8"></label><svg class="sim" viewBox="60 60 580 360" role="img" aria-label="バックドアの動き"></svg><div class="kpi"><div><b id="k1"></b>何も挟んでいないとき</div><div><b id="k2"></b>挟んだときの力(目標100N以下)</div></div><p id="sm" role="status"></p><h4>−20℃から40℃まで通して見る</h4><div class="rows" id="sr"></div><p style="margin:16px 0 4px"><b>判定のしかた</b></p><div class="seg" data-k="cp"><button type="button" data-v="0">いつも同じ値</button><button type="button" data-v="1">気温で値を変える</button></div><p class="note">動きを理解するための架空のモデルです。100Nも学習用の値で、法規や実際の製品の基準ではありません。</p>`;
 keep($('#st'),'st');keep($('#sh'),'sh');
 const u=()=>{const t=+$('#st').value,th=+$('#sh').value,r=phys(nw,t,th,cp),bad=!r.back&&r.F>100;
  $$('.seg',w).forEach(g=>$$('button',g).forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===(g.dataset.k==='nw'?nw:cp))));
  $('#sh').disabled=!!cp;$('#stv').textContent=t+'℃';$('#shv').textContent=r.T.toFixed(1)+'A'+(cp?'(自動)':'');
  $('.sim',w).innerHTML=car(r.back?46:bad?13:0,{snow:t<=0,box:bad,sky:t>=30?'#5b8fa6':'#22303a',hill:t>=30?'#4c7461':'#31434f',ground:t<=0?'#dcebf1':'#77858e'});
  $('#k1').textContent=r.back?'途中で戻る':'閉まる';$('#k1').className=r.back?'ng':'good';$('#k2').textContent=r.back?'測れない':Math.round(r.F)+'N';$('#k2').className=!r.back&&!bad?'good':'ng';
  const c=[-20,0,20,40].map(x=>[x,phys(nw,x,th,cp)]),all=c.every(([,q])=>!q.back&&q.F<=100);
  $('#sr').innerHTML=c.map(([x,q])=>`<div><b>${x}℃</b><span class="${q.back?'ng':'good'}">${q.back?'途中で戻る':'閉まる'}</span><span class="${!q.back&&q.F<=100?'good':'ng'}">${q.back?'測れない':`${Math.round(q.F)}N ${q.F<=100?'目標内':'強すぎる'}`}</span></div>`).join('');
  $('#sm').innerHTML=all?(cp?'<strong>すべての気温で両立しました。</strong>気温を測る部品、判定の計算、試験の条件が一緒に変わります。1つの部門だけでは、この答えに届きません。':nw?'':'<strong>これまでのダンパーなら、この値ですべての気温に対応できます。</strong>ダンパーを新型に変えてみてください。'):r.back?'何も挟んでいないのに、電流が判定の値に届いて戻りました。判定の値を上げれば直りそうに見えます。':bad?'<strong>閉まりますが、挟んだときの力が強すぎます。</strong>低温の不具合を直した値が、高温では危険になります。':nw?'この気温では問題なく見えます。下の一覧で、ほかの気温も見てください。':'この気温では合格です。ほかの気温も見てください。'};
 w.addEventListener('input',u);w.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b)return;if(b.parentNode.dataset.k==='nw')nw=S.pv.nw=+b.dataset.v;else cp=S.pv.cp=+b.dataset.v;save();u()});u()});

/* ---- 立場 ---- */
const roleHtml=i=>{const r=ROLE[i];return `<h3 tabindex="-1">${r[0]}</h3><dl class="card">${['よくある場面','切れていたもの','つながりが戻ると','明日の一歩'].map((n,j)=>`<div><dt>${n}</dt><dd>${r[j+1]}</dd></div>`).join('')}</dl><h4>最初に学ぶとよい4つ</h4><ul class="route">${r[5].map(x=>`<li><b>${plink(x[0])}</b><span>${x[1]}</span></li>`).join('')}</ul>`};
on('role',w=>{w.innerHTML=`<div class="pick" role="group" aria-label="立場">${ROLE.map((r,i)=>`<button type="button" data-r="${i}">${r[0]}</button>`).join('')}</div><div id="ro"></div>`;
 const u=()=>{$$('[data-r]',w).forEach(b=>b.setAttribute('aria-pressed',+b.dataset.r===S.role));$('#ro').innerHTML=S.role==null?'':roleHtml(S.role)};
 w.addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(!b)return;S.role=+b.dataset.r;save();u();drawMap();drawHome();$('#ro').scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});u()});

on('cases',w=>w.innerHTML=CASE.map(c=>`<div class="case"><h3>${c[0]}</h3><p>${c[1]}</p><p><b>報告書が述べる原因</b><br>${c[2]}<a href="#sources">[${c[5]}]</a></p><p class="q"><b>考えたい問い</b><br>${c[3]}<br><span class="note">関係するプロセス: ${c[4].map(plink).join('、')}</span></p></div>`).join(''));

/* ---- 気づく時期 ---- */
on('late',w=>{const T=[['変更を相談した日(15か月前)',['ダンパーの仕様を見直す、または気温を測る案を足す'],'3人で1時間話せば、選べる案がそろいます。'],['机の上でつないだ試験の日(12か月前)',['判定の計算を直す','関係する試験をやり直す'],'部品はまだ試作なので、設計に戻れます。'],['終盤の完成車の試験(物語)',['気温を測る回路を足し、基板を作り直す','カバーの図面と型を直す','ソフトの検証と、環境試験をやり直す','生産の設備と、発売の案内を見直す'],'設計、取引先、工場、販売の予定が一緒に動きます。'],['もし、発売した後だったら',['対象の車と版を調べる','お客様と当局に知らせる','修理の部品と手順を用意する','開発もやり直す','信頼を取り戻す'],'困るのは、社内の人だけではなくなります。']];
 w.innerHTML=`<label for="lt"><b>気づいた時期</b></label><div class="row"><select id="lt">${T.map((t,i)=>`<option value="${i}">${t[0]}</option>`).join('')}</select></div><div id="lo" role="status"></div>`;const s=$('#lt');keep(s,'lt');const u=()=>{const n=+s.value;$('#lo').innerHTML=`<ul>${T[n][1].map(x=>`<li>${x}</li>`).join('')}</ul><p><strong>${T[n][2]}</strong></p>`};s.addEventListener('input',u);u()});

/* ---- 地図 ---- */
let sel='SYS.2';const cell=x=>`<button type="button" data-p="${x}" class="${mine(x)?'mine':''}" aria-pressed="${x===sel}"><b>${x}</b>${P[x][1]}</button>`,cells=l=>`<div class="cells">${l.map(cell).join('')}</div>`;
const drawMap=()=>on('map',w=>{const g=k=>PR.filter(p=>p[3]===k).map(p=>p[0]),p=P[sel];w.innerHTML=`<div class="pinfo" style="margin:0 0 14px" role="status"><h4>${sel} ${p[1]}</h4><p>${p[2]}</p>${HOW[sel]?`<p><a href="#${pid(sel)}">詳しく学ぶ</a></p>`:''}</div><h3>製品全体</h3><div class="vee"><div class="cells">${['SYS.1','SYS.2','SYS.3'].map(cell).join('')}</div><div class="cells">${['VAL.1','SYS.5','SYS.4'].map(cell).join('')}</div></div><h3>ソフトウェア</h3><div class="vee"><div class="cells">${['SWE.1','SWE.2','SWE.3'].map(cell).join('')}</div><div class="cells">${['SWE.6','SWE.5','SWE.4'].map(cell).join('')}</div></div><h3>ハードウェア</h3><p class="note" style="margin:0 0 8px">規格の対象は電気・電子です。<a href="#a4/6">機械設計での使い方</a></p><div class="vee"><div class="cells">${['HWE.1','HWE.2'].map(cell).join('')}</div><div class="cells">${['HWE.4','HWE.3'].map(cell).join('')}</div></div><h3>機械学習を使うとき</h3><div class="vee"><div class="cells">${['MLE.1','MLE.2'].map(cell).join('')}</div><div class="cells">${['MLE.4','MLE.3'].map(cell).join('')}</div></div><h3>仕事を支える</h3>${cells(g('支える'))}<h3>仕事を動かす</h3>${cells(g('動かす'))}<h3>外とつなぐ、渡す、次に生かす</h3>${cells(['ACQ.4','SPL.2','PIM.3','REU.2'])}`});
drawMap();W('map')?.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;sel=b.dataset.p;const y=b.getBoundingClientRect().top;drawMap();const n=$(`[data-p="${sel}"]`,W('map'));scrollBy(0,n.getBoundingClientRect().top-y);const i=$('.pinfo',W('map'));if(i.getBoundingClientRect().top<topH()){n.insertAdjacentElement('afterend',i);i.style.margin='0'}n.focus({preventScroll:true})});

/* ---- 能力レベル ---- */
on('levels',w=>{const T=[['不完全なプロセス','変更は口頭で伝わり、影響を調べないまま実装されることがある。狙いが果たされていない。'],['実施されたプロセス','変更は記録され、影響を調べ、承認してから実装されている。ただし、うまくいくかは担当者の経験と頑張りに左右されやすい。'],['管理されたプロセス','いつまでに、誰が、どう進めるかを計画し、遅れを見つけて調整している。変更票の中身も決めた基準で見直し、版を管理している。'],['確立されたプロセス','会社としての進め方があり、プロジェクトに合わせて調整して使っている。使って分かったことが、会社の進め方に戻ってくる。'],['予測可能なプロセス','影響の見落とし件数などを数字で捉え、ばらつきの範囲から、次の結果を予測して制御している。'],['革新しているプロセス','会社の目標の変化に合わせて、進め方そのものを計画的に新しくし、効果を確かめている。']];let n=1;
 const u=()=>{w.innerHTML=`<ul class="lv">${T.map((t,i)=>`<li><button type="button" data-n="${i}" style="--n:${i}" aria-pressed="${i===n}">レベル${i} ${t[0]}</button></li>`).join('')}</ul><div class="pinfo" role="status"><h4>変更依頼管理が、レベル${n}のとき</h4><p>${T[n][1]}</p></div>`};w.onclick=e=>{const b=e.target.closest('[data-n]');if(b){n=+b.dataset.n;u();$(`[data-n="${n}"]`,w).focus({preventScroll:true})}};u()});
const level=v=>{const G=[['1.1'],['2.1','2.2'],['3.1','3.2']];let l=0;for(let i=0;i<3;i++){if(G[i].every(k=>'LF'.includes(v[k]))&&G.slice(0,i).flat().every(k=>v[k]==='F'))l=i+1;else break}return l};
on('calc',w=>{const N=[['1.1','狙いを果たしているか'],['2.1','進め方を管理しているか'],['2.2','作ったものを管理しているか'],['3.1','会社の標準があるか'],['3.2','標準を現場で使えているか']],D=['F','L','L','P','N'];
 w.innerHTML=`<h3>レベル3までの判定</h3>${N.map((x,i)=>`<label class="opt" style="align-items:center" for="c${i}"><span style="flex:1"><b>PA ${x[0]}</b><small>${x[1]}</small></span><select id="c${i}">${['N','P','L','F'].map(v=>`<option${v===D[i]?' selected':''}>${v}</option>`).join('')}</select></label>`).join('')}<p class="big" id="co" role="status" style="margin-top:16px"></p><p id="cw"></p>`;
 N.forEach((_,i)=>keep($('#c'+i),'c'+i));const u=()=>{const v=Object.fromEntries(N.map((x,i)=>[x[0],$('#c'+i).value])),l=level(v),low=N.slice(0,l===0?0:l===1?1:3).filter(x=>v[x[0]]!=='F'),nx=[['1.1'],['2.1','2.2'],['3.1','3.2'],[]][l].filter(k=>!'LF'.includes(v[k]));$('#co').textContent=`結果: レベル${l}`;$('#cw').textContent=l===3?'この画面で見るのはレベル3までです。レベル4に進むには、ここにある5つがすべてFで、さらに上の属性も満たす必要があります。':`レベル${l+1}に届かない理由: ${[...low.map(x=>`PA ${x[0]}がFではない`),...nx.map(k=>`PA ${k}がLにもFにも届いていない`)].join('、')}。`};w.addEventListener('input',u);u()});

/* ---- プロセスの詳細 ---- */
const procHtml=x=>{const h=HOW[x],p=P[x];return `<h2>${x} ${p[1]}</h2><p class="big">${p[2]}</p>${mine(x)?`<p class="good">${ROLE[S.role][0]}の方に、特に関係の深いプロセスです。</p>`:''}<h3>なぜ要るか</h3><p>${h.w}</p><dl class="card"><div><dt>受け取るもの</dt><dd>${h.i}</dd></div><div><dt>うまくいった状態</dt><dd>${h.o}</dd></div></dl><h3>進め方</h3><ol class="bp">${h.bp.map((b,i)=>`<li><i>BP${i+1}</i><div><b>${b[0]}</b>${b[1]}</div></li>`).join('')}</ol><div class="zone"><h3>バックドアの例</h3><p>${h.x}</p></div>${h.m?`<div class="zone"><h3>機械設計に当てはめると</h3><p>${h.m}</p></div>`:''}<h3>つまずきやすい所と、立て直し方</h3><div class="trap">${h.t.map(t=>`<p><span class="ng">${t[0]}</span><br>${t[1]}</p>`).join('')}</div><h3>自分への3つの質問</h3><ul>${h.a.map(a=>`<li>${a}</li>`).join('')}</ul>`};
const drawProc=a=>$$('.pbody',a).forEach(c=>c.innerHTML=procHtml(c.dataset.x));
const drawRoute=()=>on('myroute',w=>w.innerHTML=S.role==null?'<p>立場を選ぶと、先に読むとよいプロセスが出ます。<a href="#w2">立場を選ぶ</a></p>':`<div class="zone"><h3>${ROLE[S.role][0]}の方が、先に読むとよい4つ</h3><ul class="route">${ROLE[S.role][5].map(x=>`<li><b>${plink(x[0])}</b><span>${x[1]}</span></li>`).join('')}</ul></div>`);

/* ---- ワーク1 要求の点検 ---- */
on('lint',w=>{const T=[['ドアは冬でもスムーズに閉まること。','気温−20℃から0℃で、何も挟んでいないとき、電動バックドアは、ボタンを押してから30秒以内に全閉しなければならない。'],['異常があったら、なるべく早く運転者に知らせること。','電動バックドアは、電流センサーの信号が0.5秒以上届かないとき、1秒以内に動きを止め、メーターに故障を表示しなければならない。'],['整備がしやすいこと。','ダンパーを交換した後、整備士が専用の診断機を使うとき、電動バックドアの調整は、10分以内に完了できなければならない。'],['寒くても、ダンパーが重くなりすぎないこと。','気温−20℃から40℃で、ドアを開閉するとき、ダンパーの抵抗力は、300Nから450Nの範囲でなければならない。']];
 w.innerHTML=T.map((t,i)=>`<div style="margin-bottom:26px"><h3>「${t[0]}」</h3><label for="li${i}">書き直した要求</label><textarea id="li${i}"></textarea><div class="row"><button class="b" type="button" data-c="${i}">点検する</button><button class="b s" type="button" data-e="${i}">例を見る</button></div><div id="lr${i}" role="status"></div><p id="le${i}" class="pinfo" hidden>${t[1]}</p></div>`).join('');T.forEach((_,i)=>keep($('#li'+i),'li'+i));
 w.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.e){const p=$('#le'+b.dataset.e);p.hidden=!p.hidden;b.textContent=p.hidden?'例を見る':'例を閉じる';return}const s=$('#li'+b.dataset.c).value.trim(),o=$('#lr'+b.dataset.c);if(!s){o.innerHTML='<p>先に文を書いてください。</p>';return}
  const v=[...new Set(s.match(/十分|適切|できるだけ|なるべく|速やか|早く|スムーズ|しやす|など|安全に|しっかり|可能な限り/g)||[])],R=[[!v.length,v.length?`人によって受け取り方が変わる言葉: ${v.join('、')}`:'あいまいな言葉は見つかりません'],[/とき|場合|℃|際|後、|状態で|において/.test(s),'どんなときの話か、条件がある'],[/(ドア|ダンパー|抵抗力|部品|システム|装置|ソフトウェア|制御|調整|機能|センサー)[^。]{0,8}[はが]/.test(s),'何が満たすのか、主語がある'],[/[0-90-9]/.test(s),'合否の分かる数字がある'],[(s.match(/。/g)||[]).length<=1,'1つの文に収まっている']];
  o.innerHTML=`<ul>${R.map(r=>`<li><span class="${r[0]?'good':'ng'}">${r[0]?'確認できた':'見直す'}</span> ${esc(r[1])}</li>`).join('')}</ul>${R.every(r=>r[0])?'<p>言葉の形は整いました。数字の根拠と、使う人の目的に合うかは、人が確かめてください。</p>':''}`}});

/* ---- 選んで確かめる表(ワーク2、5、6) ---- */
const picks=(w,k,opts,rows,name)=>{w.innerHTML=rows.map((r,i)=>`<div style="padding:12px 0;border-bottom:1px solid var(--line)"><label for="${k}${i}" style="display:block;margin-bottom:8px">${r[0]}</label><select id="${k}${i}"><option value="">${name}</option>${opts.map(o=>`<option>${o}</option>`).join('')}</select><p id="${k}f${i}" role="status" style="margin:8px 0 0"></p></div>`).join('');
 rows.forEach((r,i)=>{const s=$('#'+k+i);keep(s,k+i);const u=()=>{const f=$('#'+k+'f'+i);if(!s.value){f.textContent='';return}const ok=[].concat(r[1]).includes(s.value);f.innerHTML=`<span class="${ok?'good':'ng'}">${ok?'同じ見立てです。':`この教材の見立ては「${[].concat(r[1]).join('」または「')}」です。`}</span>${r[2]}`};s.addEventListener('input',u);u()})};
on('trace',w=>picks(w,'tr',['問題なし','条件が合わない','確かめる先がない','もとの要求がない'],[
['<b>R1</b> −20℃から40℃で、挟んだときの力は100N以下<br><b>試験</b> ドア単体で、20℃で5回測り、すべて100N以下。低温と高温は「完成車の環境試験で確認」とあるが、その計画には「最後まで閉まること」しかない','条件が合わない','環境試験があるので安心に見えます。しかし、両端の温度で力を測る計画はどこにもありません。計画のつなぎ目に落ちた条件です。'],
['<b>R1の低温</b> −20℃で、何も挟んでいないとき、最後まで閉まる<br><b>試験</b> 2号車で、−20℃で合格。管理表のダンパーは新型のB。整備の作業記録には「旧型のAに付け替え」とある','条件が合わない','結果は本物でも、付いていたのは変更前の部品です。今のダンパーで要求を満たす証拠にはなりません。'],
['<b>R2</b> 電流センサーの信号が途切れたら、ドアを止める<br><b>試験</b> 閉まる途中で信号を切り、止まることを確かめる','問題なし','要求した場面と結果を確かめています。信号が遅れる場合は、別の要求があるかを見ます。'],
['<b>R3</b> ダンパー交換後の調整は、10分以内に終わる<br><b>試験</b> 調整用の画面が開くことを確かめる','条件が合わない','画面が開くことと、10分で終わることは別です。整備する人の作業時間を測ります。'],
['<b>R4</b> 急な坂でも、手を離したドアが勢いよく落ちない<br><b>試験</b> 「設計レビューで確認予定」と書かれ、実施日も担当もない','確かめる先がない','予定だけでは、確かめる方法も結果もありません。レビューを使う場合も、条件、基準、結果が必要です。'],
['<b>機能</b> スマートフォンから、ドアの色を変えた絵を表示する<br><b>もと</b> 空欄。担当者は「あると良いと思った」と説明','もとの要求がない','良い案かもしれませんが、必要性と影響を話し合い、要求として合意してから進めます。']],'問題の種類を選ぶ'));
on('where',w=>picks(w,'wh',['SWE.4','SWE.5','SWE.6','SYS.4','SYS.5','VAL.1'],[
['補正の計算が、詳細設計の式どおりか','SWE.4','ユニットを詳細設計と比べます。'],
['「気温の補正」と「挟み込みの判定」をつなぎ、値の受け渡しが設計どおりか','SWE.5','ソフトウェアの部分どうしのつなぎ目を見ます。'],
['統合したソフトウェアが、気温の信号が途切れたときの要求を満たすか','SWE.6','ソフトウェア全体を、ソフトウェアの要求と比べます。'],
['ダンパー、モーター、制御装置をつなぎ、境目の約束どおりに動くか','SYS.4','システムの要素どうしを、アーキテクチャと比べます。'],
['車のドアが、−20℃から40℃で100N以下の要求を満たすか','SYS.5','製品全体を、システムの要求と比べます。'],
['荷物を抱えた人が、冬の駐車場で迷わず使えるか','VAL.1','使う人の目的と比べます。']],'プロセスを選ぶ'));
on('rate',w=>picks(w,'ra',['N','P','L','F'],[
['<b>変更依頼管理</b><br>20件の変更のうち、調べた5件すべてに影響の調査と承認があった。1件は、整備への影響を調べた記録がなかったが、担当者は後から気づき、対応を終えていた。','L','狙いの大部分は果たしていますが、影響の調査に弱みがあります。1件の重さや、ほかの変更の様子によって、判断は変わります。'],
['<b>システム検証</b><br>要求と試験はすべて線でつながり、結果と版も残っている。環境試験も行っている。しかし、終盤に変わった部品が付いた状態では、低温と高温の要求の多くをまだ確かめていなかった。未確認であることは、報告にも書かれていなかった。',['P','L'],'仕組みと記録は働いていますが、要求を満たすという証拠が足りません。抜けた条件の多さと重要さで、PとLのどちらかを判断します。'],
['<b>問題解決管理</b><br>問題は表に一覧になっている。最近の6件のうち、原因が調べられていたのは1件。多くは「再現しないため終了」とされ、同じ問題が2回起きていた。ほかの製品への影響を調べた例はなかった。','P','記録はありますが、原因と影響の分析、再発防止という大事な成果の多くが得られていません。']],'評定を選ぶ'));
on('asks',w=>{const Q=[['変更はきちんと管理していますか。','「はい」で終わりやすく、事実が出てきません。何が「きちんと」かも人によって違います。'],['最近の変更を1件、見つけた所から完了まで、画面を見ながら教えてください。','その通りです。実際の1件をたどると、影響、承認、確認、伝達の様子が自然に見えてきます。',1],['変更票の書式が古いのは、なぜですか。','書式に目が向き、狙いを果たせているかが分かりません。責められていると感じさせるおそれもあります。']];w.innerHTML=`<div class="ch">${Q.map((q,i)=>`<button type="button" data-i="${i}">${q[0]}</button>`).join('')}</div><p role="status"></p>`;w.onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;const q=Q[b.dataset.i];$$('button',w).forEach(x=>x.className='');b.className=q[2]?'y':'n';$('[role=status]',w).innerHTML=`<span class="${q[2]?'good':'ng'}">${q[2]?'良い聞き方です。':'別の聞き方も考えてみましょう。'}</span>${q[1]}`}});

/* ---- ワーク3 影響 ---- */
on('impact',w=>{const T=[['システムの要求(力と閉まり方)',1,'要求の値を変えなくても、満たせるかを確かめ直します。'],['境目の約束(電流の範囲)',1,'−20℃の電流が増え、前提の範囲を超えるおそれがあります。'],['ソフトウェアの補正データ',1,'今の補正で足りるかを確かめます。'],['モーターと電源の余裕',1,'重くなる分だけ、電流と熱が増えます。'],['電流センサーの測れる範囲',1,'最大の電流が、測れる範囲に収まるかを見ます。'],['−20℃の試験',1,'以前の結果は、前のオイルのものです。測り直します。'],['40℃の試験',1,'連絡には40℃の情報がありません。取引先に聞き、性質を確かめます。'],['耐久性と、ほかの材料との相性',1,'オイルが変わると、寿命や部品への影響も変わるかもしれません。'],['整備で使う部品番号と交換手順',1,'新旧の混在や、補正データの入れ替えが必要かを調べます。'],['試作車ごとの版の記録',1,'どの試験が新旧どちらのオイルで行われたかを、後から言えるようにします。'],['取引先との変更の合意',1,'切り替えの時期、試験データ、今の部品の確保を話し合います。'],['ドアの外側の色の仕様',0,'オイルの性質と関係する前提は、ここまでの情報にはありません。'],['ナビゲーションの地図データ',0,'このドアと共有する資源がないことが、設計から確かめられれば対象外です。']];
 w.innerHTML=T.map((t,i)=>`<label class="opt"><input type="checkbox" id="im${i}"><span>${t[0]}<small></small></span></label>`).join('')+'<div class="row"><button class="b" type="button">答えを確かめる</button></div><p role="status"></p>';T.forEach((_,i)=>keep($('#im'+i),'im'+i));
 $('button',w).onclick=()=>{let m=0,o=0;T.forEach((t,i)=>{const c=$('#im'+i).checked,g=c===!!t[1],s=$('small',$('#im'+i).parentNode);if(!g)t[1]?m++:o++;s.className=g?'good':'ng';s.textContent=(g?'':t[1]?'見落とし。':'広げすぎ。')+t[2]});$('[role=status]',w).innerHTML=m+o?`<strong>見落とし${m}件、広げすぎ${o}件です。</strong>見落としは事故や手戻りに、広げすぎは費用と日程に響きます。`:'<strong>過不足なく選べました。</strong>対象外とした理由も読んでください。'}});

/* ---- ワーク4 対話 ---- */
on('dialog',w=>{const T=[
{s:[['購買','寸法も20℃の重さも同じです。来月から切り替えたいので、今日承認してください。']],q:'最初に何と言いますか。',o:[['同じなら問題ありません。承認します。','評価','−20℃では15%重くなると書いてあります。低温の試験を、もう一度しなくてよいのですか。','変わる所を確かめる前に、結論を出しました。'],['急ぐ理由を教えてください。あわせて、変わることと、まだ分からないことを全員で並べましょう。','購買','今のオイルが3か月分しかありません。部品が切れて、量産の立ち上げが止まるのが一番心配です。','相手の心配が分かり、事実をそろえる話に進みました。',1],['急に言われても困ります。元のオイルに戻してもらってください。','購買','取引先も、材料が手に入らず困っているのです。','断る前に、背景と選べる案を確かめる必要があります。']]},
{s:[['機械設計','部品としての基準には合格しています。影響は小さいはずです。'],['ソフトウェア','そう言われて、前回も最後に直したのは私たちでした。']],q:'2人に何と言いますか。',o:[['ソフトウェアで直せるか、今週中に試してください。','ソフトウェア','何A増えるのかも分からないのに、何を試せばよいのですか。','必要なデータがないまま、片方に負担を渡しました。'],['前回のことは忘れて、前向きに進めましょう。','ソフトウェア','忘れたら、また同じことになります。','心配を受け止めず、原因も確かめていません。'],['「小さい」を数字にしましょう。−20℃、20℃、40℃の電流が分かれば、補正で足りるか判断できますか。','機械設計','実は、低温のデータは2個分しかありません。5個測れば、ばらつきも見られます。','感覚の違いが、確かめられる問いに変わりました。',1]]},
{s:[['評価','見落としが怖いので、ドアの試験を120項目、全部やり直したいです。'],['購買','それでは6週間かかります。']],q:'どう進めますか。',o:[['電流と力に関係するものを先に選び、選ばない項目は理由を残しましょう。危険の大きい条件は広めに見ます。','評価','それなら18項目に絞れます。選ばなかった理由を、全員で確認してもらえると安心です。','変更の影響と危険から、範囲を決められました。責任も1人に偏りません。',1],['時間がないので、−20℃だけにしましょう。','評価','40℃で力が強すぎたことを、もう忘れたのですか。','時間だけで範囲を決めると、別の危険を見落とします。'],['安全が一番なので、120項目を全部行いましょう。','購買','その間に部品がなくなる場合の手当ては、誰が考えますか。','全部行うことが必要な場合もあります。今回は、影響を調べてから範囲を決められます。']]},
{s:[['サービス','聞いていて気づきました。修理のときに、古いダンパーの車へ新しい部品を付けるかもしれません。']],q:'会議をどう締めますか。',o:[['大事な話なので、次回また考えましょう。','購買','次回までに、取引先へ何と返事をすればよいですか。','担当と期限がなく、止まってしまいます。'],['評価を進めることは決め、量産への適用はまだ決めない、と分けましょう。担当、期限、判断の基準を読み上げます。','サービス','私は、新旧の見分け方と交換の手順を、1週間で案にします。','決めたことと、決めていないことが分かれ、全員が次に動けます。',1],['部品の番号は同じにして、現場で見分けてもらいましょう。','サービス','外から見ても分かりません。間違った補正データを入れたら危険です。','設計と版の管理で防ぐべきことを、人の注意に任せています。']]}];
 let r=0,n=0,log=[];const ln=(a,b,m)=>`<p class="${m?'me':''}"><b>${a}</b>${b}</p>`,say=t=>t.s.map(x=>ln(...x)).join('');
 const d=x=>{const t=T[r];w.innerHTML=`<div class="log">${log.join('')}${t?say(t):''}${x||''}</div>${t?`<h4>${t.q}</h4><div class="ch">${t.o.map((o,i)=>`<button type="button" data-i="${i}">${o[0]}</button>`).join('')}</div>`:`<h3>会議が終わりました</h3><p>${n===4?'4つの場面とも、最初の発言で話を前に進めました。':`${n}回の発言で、話を前に進めました。止まった場面で、相手が何を心配していたかを思い出してください。`}決定は、下の欄に自分の言葉で記録しましょう。</p><button class="b s" type="button" data-r>最初からやり直す</button>`}`};
 w.onclick=e=>{const b=e.target.closest('button');if(!b)return;if('r' in b.dataset){r=n=0;log=[];d();return}if('n' in b.dataset){r++;d();return}const t=T[r],o=t.o[b.dataset.i],a=ln('あなた',o[0],1)+ln(o[1],o[2]);n++;if(o[4]){log.push(say(t)+a);w.innerHTML=`<div class="log">${log.join('')}</div><p role="status"><span class="good">話が前に進みました。</span>${o[3]}</p><button class="b" type="button" data-n>続ける</button>`;$('[data-n]',w).focus({preventScroll:true})}else{d(a);$('h4',w).insertAdjacentHTML('beforebegin',`<p role="status"><span class="ng">話が止まりました。</span>${o[3]} 別の発言を選んでください。</p>`)}};d()});

/* ---- ワーク5 試験の選択 ---- */
on('cover',w=>{const F=['−20℃','20℃','40℃','平地','上り坂','下り坂','荷物あり','荷物なし','挟む','挟まない'],C=[[0,3,7,8],[0,4,6,9],[0,5,7,9],[1,3,7,8],[1,4,6,8],[1,5,7,9],[2,3,7,8],[2,4,6,8],[2,5,6,9],[2,3,7,9]];
 w.innerHTML=C.map((c,i)=>`<label class="opt"><input type="checkbox" id="cv${i}"><span>${c.map(x=>F[x]).join('、')}</span></label>`).join('')+'<p id="cvo" role="status" style="margin-top:14px"></p>';C.forEach((_,i)=>keep($('#cv'+i),'cv'+i));
 const u=()=>{const s=C.filter((_,i)=>$('#cv'+i).checked),m=F.filter((_,i)=>!s.some(c=>c.includes(i))),e=[0,2].filter(t=>!s.some(c=>c.includes(t)&&c.includes(8)));C.forEach((_,i)=>{const b=$('#cv'+i);b.disabled=s.length>=6&&!b.checked});$('#cvo').innerHTML=`<strong>${s.length}回分を選択中。</strong>${m.length?`まだ入っていない条件: ${m.join('、')}。`:'条件はすべて入りました。'}${e.length?`挟む試験が入っていない気温: ${e.map(x=>F[x]).join('、')}。`:''}${!m.length&&!e.length?'<br>良い出発点です。ただし、条件を1回ずつ入れることと、組み合わせを全部試すことは違います。選ばなかった組み合わせは、計算や模擬の試験で補うか、残る危険として伝えてください。':''}`};w.addEventListener('input',u);u()});

/* ---- ワーク7 自己点検、記録 ---- */
const SK=['なぜ必要かを、相手の困りごとから説明できる','要求の条件と、合否の線を確かめられる','線だけでなく、中身のつながりを点検できる','変更の影響を、関係する人と一緒に調べられる','検証と妥当性確認を分けて計画できる','事実に基づき、改善に役立つ言葉で返せる'];
on('self',w=>{w.innerHTML=SK.map((s,i)=>`<label class="opt" style="align-items:center" for="se${i}"><span style="flex:1">${s}</span><select id="se${i}"><option value="">選ぶ</option><option>1</option><option>2</option><option>3</option></select></label>`).join('');SK.forEach((_,i)=>keep($('#se'+i),'se'+i))});
if($('#mk'))$('#mk').onclick=()=>{const v=k=>S.f[k]||'(未記入)';let o='# Automotive SPICE 実践編の記録\n';L.filter(a=>a.dataset.p==='実践編').forEach(a=>{const q=$$('.ask',a);if(!q.length)return;o+=`\n## ${a.dataset.t}\n`;if(a.id==='p2')o+=[0,1,2].map(i=>`\n書き直した要求${i+1}\n${v('li'+i)}\n`).join('');q.forEach(d=>o+=`\n${d.dataset.q}\n${v(d.id)}\n`)});o+='\n## 自己点検(1から3)\n'+SK.map((s,i)=>`- ${s}: ${v('se'+i)}`).join('\n');$('#rec').textContent=o;$('#rec').hidden=$('#cp').hidden=false};
$$('[data-copy]').forEach(b=>b.onclick=async()=>{const el=$('#'+b.dataset.copy),st=$('[role=status]',b.parentNode);try{await navigator.clipboard.writeText(el.textContent);st.textContent='コピーしました。'}catch{const r=document.createRange();r.selectNodeContents(el);const s=getSelection();s.removeAllRanges();s.addRange(r);st.textContent='文章を選択しました。長押しなどでコピーしてください。'}});
const mode=()=>{$$('[data-for]').forEach(x=>x.hidden=x.dataset.for!==S.mode);$$('#mode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===S.mode))};$('#mode')?.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(b){S.mode=b.dataset.m;save();mode()}});mode();

/* ---- 移動 ---- */
const topH=()=>$(".top").offsetHeight+($(".saybar",now||document)?.offsetHeight||0)+8;
const hrs=l=>{const m=l.reduce((a,x)=>a+ +x.dataset.m,0);return m<60?`約${m}分`:`約${Math.round(m/30)/2}時間`};
const drawHome=()=>{$('#tracks').innerHTML=ED.map(e=>`<div><p class="k">${SUB[e]}</p><h2>${e}</h2>${BK.filter(b=>b.p===e).map(b=>`<h3>${b.t}<small>${b.l.every(x=>S.done[x.id])?'できた':hrs(b.l)}</small></h3><ol>${b.l.map(a=>`<li class="${S.done[a.id]?'d':''}"><a href="#${a.id}"><b>${a.no}</b>${a.dataset.t}<span>${S.done[a.id]?'✓':''}</span></a></li>`).join('')}</ol>`).join('')}</div>`).join('');const r=$('#resume'),[id,k]=S.last.split('/'),x=L.find(a=>a.id===id);if(x){r.href='#'+S.last;r.textContent=`続きから(${x.dataset.p} ${x.no})`}};
let now=null,tab=0;S.seen=S.seen||{};const ok=a=>S.done[a.id],cur=c=>c?' aria-current="true"':'';
const setH=()=>document.documentElement.style.setProperty('--h',$('.top').offsetHeight+'px');new ResizeObserver(setH).observe($('.top'));
// 上の帯: 編 › まとまり › 進み具合。章の中に、そのまとまりの章番号を出す
const where=()=>{const a=now,m=a?.bk,p=m?m.p:(L.find(x=>x.id===S.last.split('/')[0])||L[0]).dataset.p;
 $('#ed').innerHTML=ED.map(e=>`<a href="#${L.find(x=>x.dataset.p===e).id}"${cur(e===p)}>${e}</a>`).join('');
 $('#toc').innerHTML=`<a href="#home"${cur(!a)}>はじめに</a>`+BK.filter(b=>b.p===p).map(b=>`<a href="#${(b.l.find(x=>!ok(x))||b.l[0]).id}"${cur(m===b)}>${b.t}${b.l.every(ok)?' <i>✓</i>':''}</a>`).join('')+['manga','glossary','sources'].map(x=>`<a href="#${x}"${cur(a?.id===x)}>${$('#'+x).dataset.n}</a>`).join('');
 const bar=(l,c)=>`<i class="${c?'now':''}"><s style="width:${l.filter(ok).length/l.length*100}%"></s></i>`,g=$('#prog');
 g.innerHTML=ED.map(e=>e===p?`<span class="here">${BK.filter(b=>b.p===e).map(b=>bar(b.l,b===m)).join('')}</span>`:`<span>${bar(L.filter(x=>x.dataset.p===e))}</span>`).join('');
 g.setAttribute('aria-label',m?`いまは${p}の「${m.t}」。${m.l.length}章のうち${m.l.filter(ok).length}章できた`:`いまは${p}`);
 if(m){$('.ulist',a).setAttribute('aria-label',m.t+'の章');$('.ulist',a).innerHTML=m.l.map(x=>`<a href="#${x.id}" title="${x.dataset.t}"${x===a?' aria-current="page"':''}>${x.no}${ok(x)?'<i>✓</i>':''}</a>`).join('');
  $('.pos',a).innerHTML=`<a href="#home">${p}</a><a href="#${m.l[0].id}">${m.t}</a><b>${m.l.length>1?`${m.l.length}章の${m.l.indexOf(a)+1}つ目`:a.dataset.n}</b>`}
 const o=$('#toc [aria-current]');if(o)o.parentNode.scrollLeft=o.offsetLeft-o.parentNode.clientWidth/2+o.offsetWidth/2;setH()};
const dock=()=>{const k=$('#dock'),a=now,i=L.indexOf(a),N=a?.tabNames||[];k.hidden=!a;if(!a)return;if(i<0){k.innerHTML='<a class="b" href="#home">はじめにへ</a>';return}const n=L[i+1];
 k.innerHTML=`<button class="b s" type="button" data-bk${!i&&!tab?' disabled':''}>${tab?'戻る':'前の章'}</button><button class="b" type="button" data-nx>${tab<N.length-1?'次へ：'+N[tab+1]:n?'次の章へ：'+n.dataset.t:'学び終える'}</button>`};
const showTab=k=>{const a=now;tab=Math.max(0,Math.min(a.panes.length-1,k));a.panes.forEach((p,j)=>p.hidden=j!==tab);const s=S.seen[a.id]=S.seen[a.id]||[];if(!s.includes(tab))s.push(tab);if(a.bk)S.last=a.id+(tab?'/'+(tab+1):'');save();
 $$('.tabs button',a).forEach((b,j)=>{b.setAttribute('aria-selected',j===tab);b.tabIndex=j===tab?0:-1;b.classList.toggle('past',j!==tab&&s.includes(j))});dock();dispatchEvent(new Event('resize'))};
const step=d=>{const i=L.indexOf(now),n=tab+d;if(n>=0&&n<now.panes.length)location.hash=now.id+'/'+(n+1);else if(d>0){S.done[now.id]=1;save();location.hash=L[i+1]?L[i+1].id:'home'}else if(i>0){const p=L[i-1];location.hash=p.id+'/'+p.panes.length}};
const show=first=>{let [h,k]=location.hash.slice(1).split('/');const me=+(h.match(/^manga-(\d+)$/)||[])[1];if(MANGA[me]){h=epAt(me);k=$('#'+h).panes.length}const pr=PR.find(p=>pid(p[0])===h&&HOW[p[0]]);if(pr){h=Object.keys(GROUP).find(g=>GROUP[g].includes(pr[0]));k=GROUP[h].indexOf(pr[0])+($('#'+h).dataset.tab?2:1)}
 const a=A.find(x=>x.id===h)||null,same=a&&a===now&&!first;now=a;
 if(!same){$('#home').hidden=!!a;$('footer').hidden=!!a;A.forEach(x=>x.hidden=x!==a);if(a&&GROUP[a.id])drawProc(a)}
 if(a)showTab((+k||1)-1);else dock();where();drawHome();drawRoute();document.title=(a?a.dataset.t+' | ':'')+'クルマ開発のASPICE教材';
 if(!first||h)scrollTo(0,0);if(me&&MANGA_AT[h][0]!==me)scrollBy(0,$('#ep'+me).getBoundingClientRect().top-topH()-4);if(!first)(me&&$('#ep'+me+' h2')||same&&$('.tabs [aria-selected=true]',a)||$('h1',a||$('#home'))).focus?.({preventScroll:true})};
$('#dock').addEventListener('click',e=>{if(e.target.closest('[data-nx]'))step(1);else if(e.target.closest('[data-bk]'))step(-1)});
A.forEach(a=>$$('.tabs button',a).forEach((b,i,T)=>{b.onclick=()=>location.hash=a.id+'/'+(i+1);b.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d)location.hash=a.id+'/'+((i+d+T.length)%T.length+1)}}));
$$('table.stack').forEach(t=>{const h=$$('thead th',t).map(x=>x.textContent);$$('tbody tr',t).forEach(r=>[...r.cells].forEach((c,i)=>c.dataset.l=h[i]))});
/* ---- 読み上げ ---- */
// 端末の日本語音声で読む。使えないときは Claude の音声に切り替える
const syn=window.speechSynthesis;let tts=null,rate=S.rate||1,q=[],mk=null,run=0,keepU=null,viaTts=false,wait=0;
try{window.claude?.use?.('tts').then(t=>{tts=t;sayShow()},()=>{})}catch{}
const jaV=()=>{const v=(syn?.getVoices()||[]).filter(x=>/^ja/i.test(x.lang)),g=x=>(/premium|enhanced|プレミアム|拡張|natural|siri/i.test(x.name)?4:0)+(/kyoko|o-?ren|hattori|otoya|nanami|google|日本語/i.test(x.name)?2:0)+(x.default?1:0);return v.sort((a,b)=>g(b)-g(a))[0]};
if(syn){syn.getVoices();syn.addEventListener?.('voiceschanged',()=>syn.getVoices())}
const SKIPW='[data-w=sim],[data-w=map],[data-w=calc],[data-w=lint],[data-w=cover],[data-w=self],[data-w=impact]';
const RSEL='h1,h2,h3,h4,p,li,dt,dd,tbody tr,.ask>label,[data-w] select,.ch button,.zone label';
// 画面の文章を、読む順の一覧にする
const bits=()=>{const o=[];$$(RSEL,now).forEach(e=>{if(e.closest('.zu,.kw,.min2,.eplk'))return;if(tab&&e.tagName==='H1'||!e.offsetParent&&e.tagName!=='TR'||!e.getClientRects().length||e.closest(SKIPW+',.saybar,.saynote,.row,.pos,pre,.pills,.pick,[data-w=role] button')||e.tagName==='SELECT'||o.some(x=>x.contains(e)))return;o.push(e)});return o};
const dot=s=>s&&!/[。、？！?!:]$/.test(s.trim())?s.trim()+'。':s;
const textOf=e=>{if(e.tagName==='TR'){const h=$$('thead th',e.closest('table')).map(x=>x.textContent);return [...e.cells].map((c,i)=>i?(e.cells.length>2?h[i]+'、':'')+dot(c.innerText.replace(/\[\d+\]/g,'')):dot(c.textContent)).join('')}
 const c=e.cloneNode(true);$$('svg,a[href="#sources"],select,input,textarea,.min',c).forEach(x=>x.remove());$$('br',c).forEach(x=>x.replaceWith('\n'));const b=c.querySelector('li>b,li>div>b,p>b:first-child,.aim>b')||(c.tagName==='LI'||c.tagName==='P'?c.firstElementChild:null);if(b?.tagName==='B'&&!b.previousSibling?.textContent.trim()&&b.nextSibling&&!/^\s*([、。」をがの]|は(?![っじや])|に(?!く)|で(?!き))/.test(b.nextSibling.textContent))b.textContent=dot(b.textContent);$$('.bp b,div>b:first-child',c).forEach(x=>x.textContent=dot(x.textContent));const i=c.querySelector(':scope>i');if(i)i.textContent=(/^\d+$/.test(i.textContent)?i.textContent+'番。':i.textContent+'。');
 return dot(c.textContent.split('\n').map(dot).join(''))};
const sents=s=>(yomi(s).match(/[^。？！?!]+[。？！?!]*[」』）)]*/g)||[]).flatMap(x=>x.length<140?[x]:x.match(/.{1,110}(?:、|$)|.{1,140}/g)).filter(x=>/[^\s。、「」()（）]/.test(x));
const pack=l=>l.reduce((o,x)=>{if(o.length&&(o.at(-1)+x).length<=110)o[o.length-1]+=x;else o.push(x);return o},[]);
const vid=t=>{let a=0xdeadbeef,b=0x41c6ce57;for(const c of t){const k=c.codePointAt(0);a=Math.imul(a^k,2654435761);b=Math.imul(b^k,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return(b>>>0).toString(16).padStart(8,'0')+(a>>>0).toString(16).padStart(8,'0').slice(0,4)};
const REC=new Set(window.VOICE||[]),au=new Audio();au.preservesPitch=true;let unlocked=false;
// iPhoneでは、押したときに鳴らした音だけが続けて鳴る。録音と端末の声の両方を、最初の操作で使えるようにする
const unlock=()=>{if(unlocked)return;unlocked=true;try{au.src='data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==';au.play().catch(()=>{})}catch{}};
const mark=e=>{if(mk===e)return;mk?.classList.remove('on');mk=e;if(!e)return;e.classList.add('on');const r=e.getBoundingClientRect(),t=sayTop();if(r.top<t||r.bottom>innerHeight-90)scrollBy({top:r.height>innerHeight-t-100?r.top-t-8:r.top-t-Math.min(90,innerHeight*.15),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
const sayTop=()=>$('.top').offsetHeight+($('.saybar',now)?.offsetHeight||0),sayBtn=t=>$$('[data-say]').forEach(b=>b.textContent=t),sayMsg=t=>{const m=now&&$('.saymsg',now);if(m)m.textContent=t};
let auto=false,flip=0;const autoSet=v=>{auto=v;$$('[data-auto]').forEach(b=>{b.setAttribute('aria-pressed',v);b.textContent=v?'自動を止める':'自動で読む'})};
const halt=()=>{run++;clearTimeout(wait);au.onended=au.onerror=null;au.pause();q=[];mark(null);try{if(syn?.speaking||syn?.pending)syn.cancel()}catch{}if(viaTts)try{tts?.stop()}catch{}sayBtn('声で読む')};
const fail=()=>{autoSet(false);halt();sayMsg('この画面では音声を再生できませんでした。ブラウザで開くと聞ける場合があります。')};
const next=()=>{clearTimeout(wait);const r=run,x=q[0];if(!x){halt();if(auto){const i=L.indexOf(now);if(tab<now.panes.length-1||L[i+1]){flip=1;step(1)}else autoSet(false)}return}mark(x[0]);const done=()=>{if(r!==run)return;q.shift();next()}; const src=recOf(x);if(src&&!x[2]){const dev=()=>{if(r!==run)return;au.onended=au.onerror=null;x[2]=1;next()};au.onended=done;au.onerror=dev;au.src=src;au.playbackRate=rate;au.play().catch(dev);const y=q[1]&&recOf(q[1]);if(y)fetch(y).catch(()=>{});return}
 if(viaTts){if(!tts){fail();return}tts.speak(x[1],{rate}).then(done,e=>{if(r!==run)return;e?.code==='rate_limited'?(autoSet(false),halt(),sayMsg('音声の利用が混み合っています。少し待ってから、もう一度押してください。')):e?.code==='viewer_stopped'?(autoSet(false),halt()):fail()});return}
 const u=keepU=new SpeechSynthesisUtterance(x[1]),v=jaV();u.lang='ja-JP';if(v)u.voice=v;u.rate=rate;u.onend=done;
 const sw=()=>{if(r!==run)return;if(tts){viaTts=true;try{syn.cancel()}catch{}run++;next()}else fail()};
 let started=false;u.onstart=()=>{started=true;clearTimeout(wait)};u.onerror=e=>{if(r!==run)return;started||x!==q[0]?done():sw()};wait=setTimeout(()=>{if(!started&&!syn.speaking)sw()},5000);syn.speak(u)};
const recOf=x=>x[3]?`../manga/voices/${x[3]}.mp3`:REC.has(vid(x[1]))?`voice/${vid(x[1])}.mp3`:'';
const sayFrom=(i,one)=>{const l=bits();halt();sayMsg('');q=l.slice(i,one?i+1:undefined).flatMap(e=>e.dataset.rec?[[e,yomi(e.textContent),0,e.dataset.rec]]:pack(sents(textOf(e))).map(s=>[e,s]));if(!q.length)return;viaTts=!syn||!!(syn.getVoices().length&&!jaV()&&tts);if(viaTts&&!tts&&!q.some(recOf)){fail();return}if(recOf(q[0])){try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;syn?.speak(u)}catch{}}else if(q.some(recOf))unlock();sayBtn('止める');next()};
L.forEach(a=>$('.pane',a).insertAdjacentHTML('beforebegin',`<div class="saybar"><button class="b" type="button" data-say>声で読む</button><button class="b s" type="button" data-auto aria-pressed="false">自動で読む</button><label>速さ <select class="rate" id="rt-${a.id}"><option value="0.8">0.8倍</option><option value="1">1倍</option><option value="1.25">1.25倍</option></select></label></div><p class="note saynote">自動は、タブと章を順にめくりながら読みます。読んでいる間に文章を押すと、そこへ移ります。<span class="saymsg" role="status"></span></p>`));
if(REC.size)$('#vcredit').textContent='声は合成音声です(Irodori-TTSで作成)。実在の人の声ではありません。';
const sayShow=()=>{$$('.saybar,.saynote').forEach(x=>x.hidden=!(syn||tts||REC.size||MANGA_AT[x.closest('article').id]))};sayShow();
$$('.rate').forEach(s=>{s.value=rate;s.onchange=()=>{rate=S.rate=+s.value;save();if(q.length&&!au.paused){au.playbackRate=rate;$$('.rate').forEach(x=>x.value=s.value);return}$$('.rate').forEach(x=>x.value=s.value);if(q.length){const k=q;run++;clearTimeout(wait);try{if(syn?.speaking||syn?.pending)syn.cancel()}catch{}if(viaTts)try{tts.stop()}catch{}q=k;next()}}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-say]');
 const au=e.target.closest('[data-auto]');if(au){if(auto){autoSet(false);halt();return}autoSet(true);if(!q.length)sayFrom(Math.max(0,scrollY<60?0:bits().findIndex(x=>x.getBoundingClientRect().top>=sayTop()-6)));return}
 if(b){if(q.length){autoSet(false);halt();return}const l=bits(),t=sayTop();let i=scrollY<60?0:l.findIndex(x=>x.getBoundingClientRect().top>=t-6);sayFrom(Math.max(0,i));return}
 const fk=e.target.closest('.fk');if(!q.length&&fk){sayFrom(bits().indexOf(fk),1);return}
 if(!q.length)return;if(e.target.closest('button,a,input,select,textarea')){return}
 const l=bits(),i=l.findIndex(x=>x.contains(e.target));if(i>=0)sayFrom(i)});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList?.contains('fk')){e.preventDefault();e.target.click()}});
window.sayScript=()=>bits().filter(e=>!e.dataset.rec).flatMap(e=>pack(sents(textOf(e)))).map(t=>[vid(t),t]);addEventListener('pagehide',halt);
addEventListener('hashchange',()=>{halt();const f=flip;flip=0;if(!f)autoSet(false);show();if(f&&auto)setTimeout(()=>{if(auto)sayFrom(0)},400)});show(1);
}
