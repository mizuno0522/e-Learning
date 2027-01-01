{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const KEY='mbse-learn';let S={done:{},seen:{},f:{},mode:'solo',last:''};
try{const o=JSON.parse(localStorage.getItem(KEY));if(o)S={...S,...o}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
// 入力欄の値を保存し、次に開いたときに戻す
const keep=(el,k)=>{if(S.f[k]!=null)el.type==='checkbox'?el.checked=S.f[k]:el.value=S.f[k];el.addEventListener('input',()=>{S.f[k]=el.type==='checkbox'?el.checked:el.value;save()})};
const W=n=>$(`[data-w=${n}]`);

/* ---- 全体地図: 本線と支え。[章, 名前, 何のため, 受け取る, 渡す, 渡す先] ---- */
const MAP=[['a1','ニーズ','誰が、どんな場面で、何に困っているかをそろえる','企画の依頼、お客様や現場の声、法規','「夜の歩行者にぶつからないでほしい」(N1)と、使われる場面','要求へ'],
['a2','要求','困りごとを、合否が決まる言葉に変える','ニーズと場面','「50km/hの夜間に、3m以上手前で停止」(SR-01)と、確かめ方','アーキテクチャと検証へ'],
['a3','アーキテクチャ','働きを分け、各部門が受け持つ量を決める','要求、技術や費用の制約','確定0.37秒、判断0.24秒、立上り0.34秒の配分(CR-01〜03)と、頼っている前提','作る人と、インターフェースへ'],
['a7','統合・検証','つないで、要求どおりかを確かめる','できた部品とソフト、要求、境目の約束','停止位置の測定結果と、確かめた版の組み合わせ','妥当性確認と、出荷の判断へ'],
['a7','妥当性確認','実際の使われ方で、困りごとが解けたかを確かめる','検証を終えた車、もとのニーズ','夜に送り迎えをする人の反応と、残った困りごと','次のニーズへ'],
['a4','インターフェース','境目で起きる食い違いをなくす','要素の構成、取付けや通信の条件','距離の基準、単位、時刻、途絶したときの動き(IF-01)','両側の部門と、統合へ'],
['a5','意思決定','複数の案から、理由を説明できる形で選ぶ','候補の案、必ず守る条件','選んだ案、理由、見直す条件の記録','アーキテクチャと、変更管理へ'],
['a6','安全・セキュリティ','起きてほしくない結果を先に考え、守りを入れる','使われる場面、機能の構成、境目','新しい安全の要求と、必要な証拠','要求と、検証へ'],
['a8','変更管理','変えたときに崩れる前提と、確かめ直す範囲を出す','変更の依頼、つながり、前提、版の記録','影響の一覧と、やり直す試験','影響を受けるすべての箱へ'],
['a9','MBSE','情報の元を1つにし、知りたいことを取り出す','要求、構造、試験の情報','つながったモデルと、そこから出す表や図','すべての箱へ'],
['a10','リスク・計画','悪い知らせに早く気づき、順番を決める','心配ごと、日程、後戻りの記録','担当と期日のある行動、節目の判断','すべての箱へ']];
const mapHtml=(f,c='')=>`<div class="map ${c}"><b>本線</b><ol>${MAP.slice(0,5).map((m,i)=>`<li>${f(m,i)}</li>`).join('')}</ol><p class="bk">確かめた結果を持って、もとの困りごとへ戻る</p><b>どこでも使う支え</b><ul>${MAP.slice(5).map((m,i)=>`<li>${f(m,i+5)}</li>`).join('')}</ul></div>`;
const title=id=>$('#'+id).dataset.t;

/* ---- 章の組み立て: マンガ、くわしく、進め方、試す、確かめる ---- */
const V=window.VOICE||{},A=$$('article'),L=A.filter(a=>a.dataset.m),P=['基礎編','応用編','実践編'];
const cellHtml=(id,n,p,c='')=>`<button class="cell ${c}" data-v="${p[2].map((_,j)=>n.length>1?`${id}-${n}`:`${id}-${n}-${j+1}`).join(' ')}" type="button">${panel(p)}</button>`;
A.forEach(a=>{const d=a.dataset,id=a.id,M=MANGA[id],nodes=[...a.childNodes],parts={};let cur=d.p==='実践編'?'ワーク':'くわしく';
 const T=M?{'マンガ':document.createElement('section')}:{};
 nodes.forEach(n=>{if(n.nodeName==='HR'&&n.className==='t'){cur='試す';n.remove();return}if(n.nodeType===1&&n.dataset.quiz)cur='確かめる';if(n.nodeType===1){(parts[cur]??=document.createElement('section')).append(n)}});
 const H=HOW[id];
 if(H){const k=parts['くわしく'],g=document.createElement('section'),c=H.card;
  k.insertAdjacentHTML('afterbegin',`<h2>10の要素の中での位置</h2>${mapHtml(m=>m[0]===id?`<span class="here" aria-current="true">${m[1]}</span>`:`<a href="#${m[0]}">${m[1]}</a>`,'mini')}<dl class="card">${['何のため','受け取るもの','できあがるもの','一緒に進める人','終わりの目安'].map((n,i)=>`<div><dt>${n}</dt><dd>${c[i]}</dd></div>`).join('')}</dl>`);
  g.innerHTML=`<h2>K-01でたどる、${H.steps.length}つの手順</h2><ol class="steps">${H.steps.map(x=>`<li><h3>${x[0]}</h3><p>${x[1]}</p><div class="ex1"><b>K-01では</b>${x[2]}</div><p class="trip"><b>つまずき</b>${x[3]}<br><b>立て直し方</b>${x[4]}</p></li>`).join('')}</ol><p class="next"><b>次へ渡す</b>${H.next[1]}<a href="#${H.next[0]}">「${title(H.next[0])}」を開く</a></p><h2>あなたの領域では</h2><div class="mine"></div><details><summary>ほかの領域の見どころも読む</summary><dl>${H.f.map((t,i)=>`<dt>${FIELDS[i]}</dt><dd>${t}</dd>`).join('')}</dl></details>`;
  for(const n in parts){T[n]=parts[n];if(n==='くわしく')T['進め方']=g}}
 else Object.assign(T,parts);
 if(USE[id])T['ワーク'].insertAdjacentHTML('afterbegin',`<p class="use"><b>この演習で使う章</b>${USE[id].map(u=>`<a href="#${u}">${title(u)}</a>`).join('')}</p>`);
 if(M)T['マンガ'].innerHTML=`<div class="say"><button class="b" data-play type="button"${V[id+'-pt']?'':' hidden'}>声で読む</button><button class="b s auto" type="button" aria-pressed="false">自動で読む</button><label${V[id+'-pt']?'':' hidden'}><span>速さ </span><select class="rate" id="rt-${id}" aria-label="読む速さ"><option value="0.8">0.8倍</option><option value="1" selected>1倍</option><option value="1.25">1.25倍</option></select></label></div><p class="sayn">自動は、コマと章を順にめくります。${M.c?'選ぶ場面では少し待ち、先へ進みます。自分で選ぶと、自動が止まります。':''}${V[id+'-pt']?'コマをたたくと、そのセリフを読みます。':''}</p><div class="manga">${M.p.map((p,i)=>cellHtml(id,i+1+'',p).replace(/data-v="[^"]*"/,`data-v="${p[2].map((_,j)=>`${id}-${i+1}-${j+1}`).join(' ')}"`)).join('')}${M.c?`<div class="turn"><h2>${M.q}</h2><div class="ch">${M.c.map((c,i)=>`<button type="button" data-c="${i}">${c[0]}</button>`).join('')}</div><p role="status" hidden></p></div>`:''}</div><div class="pt" tabindex="-1"><b>ここがポイント</b>${M.pt}</div>`;
 const N=Object.keys(T);a.tabNames=N;
 a.innerHTML=`<div class="les">${d.m?'<nav class="ulist"></nav><p class="pos"></p>':''}<h1 tabindex="-1">${d.t}</h1>${N.length>1?'':`<p class="aim">${d.m?'目安'+d.m+'分。ねらい:':''}${d.g}</p>`}${N.length>1?`<div class="tabs" role="tablist" aria-label="学ぶ順番">${N.map((n,i)=>`<button type="button" role="tab" id="tb-${id}-${i}" aria-controls="pn-${id}-${i}"><b>${i+1}</b>${n}</button>`).join('')}</div>`:''}</div>`;
 N.forEach((n,i)=>{const s=T[n];s.className='pane';s.id=`pn-${id}-${i}`;s.setAttribute('role','tabpanel');$('.les',a).append(s)});if(N.length>1)$('.pane',a).insertAdjacentHTML('afterbegin',`<p class="aim">目安${d.m}分。ねらい:${d.g}</p>`)});

/* ---- 読み上げ ---- */
const au=new Audio();au.preservesPitch=true;let q=[],onEnd=null,mk=null,rate=S.rate||1,after=null;
const mark=e=>{if(mk)mk.classList.remove('on');mk=e;if(e){e.classList.add('on');const r=e.getBoundingClientRect();if(r.top<bar0.offsetHeight+70||r.bottom>innerHeight-80)e.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}};
const halt=()=>{clearTimeout(after);q=[];onEnd=null;au.pause();mark(null);$$('[data-play]').forEach(b=>b.textContent='声で読む')};
// 声がまだない所は、自動のときだけ、文字の量に合わせて時間を進める(minicarbattle と同じ)
const nextV=()=>{const x=q.shift();if(!x){const f=onEnd;halt();f&&f();return}mark(x[1]);if(auto&&now)now.pos=x[2];if(!V[x[0]]){after=setTimeout(nextV,(1000+140*(LINE[x[0]]||'').replace(/\s/g,'').length)/rate);return}au.src=`voice/${x[0]}.mp3`;au.playbackRate=rate;au.play().catch(()=>{autoOff();halt()})};
au.onended=()=>after=setTimeout(nextV,300);au.onerror=()=>{if(q.length||mk)nextV()};
const play=(list,f)=>{halt();q=list.filter(x=>auto||V[x[0]]);if(!q.length){f&&f();return}onEnd=f;const b=list[0][1].closest('.pane')?.querySelector('[data-play]');if(b)b.textContent='止める';nextV()};
const LINE=Object.fromEntries(daihon().map(x=>[x.id,x.text]));
// 自動で読む:コマ、選ぶ場面、ポイントを読み、次の章のマンガへ進む。自分で移動すると止まる
let auto=false,turning=false,tm;
const paintAuto=()=>$$('.auto').forEach(b=>{b.textContent=auto?'自動を止める':'自動で読む';b.setAttribute('aria-pressed',auto)});
const autoOff=()=>{auto=false;clearTimeout(tm);paintAuto()};
const autoEnd=a=>{a.pos=0;const n=L.slice(L.indexOf(a)+1).find(x=>MANGA[x.id]);if(!n){autoOff();return}tm=setTimeout(()=>{if(auto){turning=true;to(n.id,0)}},900)};
const autoRun=a=>{const M=MANGA[a.id],g=$('.manga',a),t=$('.turn',g),end=()=>autoEnd(a),all=$$('.cell:not(.wide)',g).flatMap(vs).map((x,i)=>[...x,i]),k=a.pos<all.length?a.pos:0;
 play(all.slice(k),()=>{if(!t){play([[a.id+'-pt',$('.pt',a)]],end);return}t.scrollIntoView({block:'center',behavior:'smooth'});after=setTimeout(()=>a.pick(Math.max(0,M.c.findIndex(o=>o[2])),end),5000/rate)})};
const vs=c=>c.dataset.v.split(' ').map(v=>[v,c]);
A.forEach(a=>{const M=MANGA[a.id];if(!M)return;const p=$('.pane',a),g=$('.manga',p),pt=$('.pt',p),pv=()=>[[a.id+'-pt',pt]];
 $('[data-play]',p).onclick=()=>{if(q.length||mk){autoOff();halt();return}const t=$('.turn',p);play($$('.cell:not(.wide)',g).flatMap(vs),()=>{if(!t)play(pv());else if($('.wide',g))play([...vs($('.wide',g)),...pv()]);else{t.scrollIntoView({block:'center',behavior:'smooth'});$('button',t).focus({preventScroll:true})}})};
 $('.auto',p).onclick=()=>{if(auto){autoOff();halt()}else{auto=true;paintAuto();autoRun(a)}};
 g.addEventListener('click',e=>{const c=e.target.closest('.cell'),C=$$('.cell:not(.wide)',g);if(c){if(auto&&C.includes(c)){a.pos=C.slice(0,C.indexOf(c)).flatMap(vs).length;autoRun(a)}else{autoOff();play(vs(c))}return}const b=e.target.closest('[data-c]');if(b){autoOff();a.pick(+b.dataset.c)}});
 a.pick=(i,f)=>{const o=M.c[i];$$('[data-c]',g).forEach(x=>x.setAttribute('aria-pressed',+x.dataset.c===i));$('.wide',g)?.remove();g.insertAdjacentHTML('beforeend',cellHtml(a.id,'x',o[1],'wide').replace(/data-v="[^"]*"/,`data-v="${a.id}-${'ab'[i]}"`));const st=$('.turn p',g);st.hidden=false;st.textContent=o[2]?'仲間が前に進みました。':'うまくいかなかったようです。もう一方も選んでみてください。';S.f['c-'+a.id]=i;save();
  play([...vs($('.wide',g)),...(o[2]||f?pv():[])],f);$('.wide',g).scrollIntoView({block:'center',behavior:'smooth'})}});
$$('.rate').forEach(s=>{s.value=rate;s.onchange=()=>{rate=S.rate=+s.value;au.playbackRate=rate;save();$$('.rate').forEach(x=>x.value=s.value)}});
if(Object.keys(V).length)$('#vcred').hidden=false;

/* ---- 画面の切り替え ---- */
// 上から順に 編、まとまり、進み具合。章の中に、そのまとまりの章番号を出す(minicarbattle と同じ並び)。
// 番号は通しにせず、編 › まとまり › 章 の階層で示す
const BK=[];L.forEach(a=>{if(a.dataset.s)BK.push({t:a.dataset.s,p:a.dataset.p,l:[]});const b=BK.at(-1);b.l.push(a);a.bk=b;a.no=b.t.split(' ')[0]+'-'+b.l.length});
const ok=a=>S.done[a.id],cur=c=>c?' aria-current="true"':'',bar0=$('.bar0');
const where=()=>{const a=now&&now.no?now:null,ref=a||L.find(x=>x.id===S.last)||L[0],p=ref.dataset.p;
 $('#ed').innerHTML=P.map(x=>`<a href="#${L.find(y=>y.dataset.p===x).id}"${cur(x===p)}>${x}</a>`).join('');
 $('#toc').innerHTML=`<a href="#home"${cur(!now)}>はじめに</a>`+BK.filter(b=>b.p===p).map(b=>`<a href="#${(b.l.find(x=>!ok(x))||b.l[0]).id}"${cur(a&&a.bk===b)}>${b.t}${b.l.every(ok)?' <i>✓</i>':''}</a>`).join('')+`<a href="#glossary"${cur(now&&now.id==='glossary')}>用語集</a>`;
 const g=$('#prog');const bar=(l,c)=>`<i${c?' class="now"':''}><u style="width:${l.filter(ok).length/l.length*100}%"></u></i>`;g.innerHTML=P.map(x=>`<span class="${x===p?'here':''}">${x===p?BK.filter(b=>b.p===x).map(b=>bar(b.l,a&&a.bk===b)).join(''):bar(L.filter(y=>y.dataset.p===x))}</span>`).join('');g.setAttribute('aria-label',(a?`いまは${p}の「${a.bk.t}」。`:'')+P.map(x=>{const l=L.filter(y=>y.dataset.p===x);return `${x}は${l.length}章中${l.filter(ok).length}章終了`}).join('、'));
 if(a){const b=a.bk;$('.ulist',a).setAttribute('aria-label',b.t+'の章');$('.ulist',a).innerHTML=b.l.map(x=>`<a href="#${x.id}" title="${x.dataset.t}"${x===a?' aria-current="page"':''}>${x.no}${ok(x)?'<i>✓</i>':''}</a>`).join('');$('.pos',a).innerHTML=`<a href="#${L.find(x=>x.dataset.p===p).id}">${p}</a><a href="#${b.l[0].id}">${b.t}</a><b>${b.l.length}章中の${b.l.indexOf(a)+1}番目</b>`}
 const o=$('#toc [aria-current]');if(o)o.parentNode.scrollLeft=o.offsetLeft-o.parentNode.clientWidth/2+o.offsetWidth/2};
const setH=()=>document.documentElement.style.setProperty('--h',bar0.offsetHeight+'px');new ResizeObserver(setH).observe(bar0);
$('#cast').innerHTML=[['a','ok','アオイ','入社4年目。真っすぐで、失敗を引きずりやすい。'],['m','ok','ミサキ先輩','システムズ・エンジニアリングの先輩。答えより先に、地図をくれる。'],['g','ok','ゲンさん','ブレーキ一筋のベテラン。現場の知恵と鋭い問いで、若手を支える。'],['s','ok','ソラ','評価担当。言いにくい結果も、きちんと言う。'],['k','joy','K-01','開発中の小さな電気自動車。ちゃんと止まれる車になりたい。']].map(([c,e,n,t])=>`<div><svg viewBox="${c==='k'?'-120 -40 300 155':'-70 -72 140 200'}" aria-hidden="true">${CAST[c](e)}</svg><b>${n}</b><p>${t}</p></div>`).join('');
$('.splash').innerHTML=panel(['night',[['k',140,'sad'],['a',320,'sad']],[['a','どうして\n止まれなかったの？']]]).replace('<svg ','<svg preserveAspectRatio="xMidYMid slice" ');
const home=()=>{$('#tracks').innerHTML=P.map(p=>{const l=L.filter(a=>a.dataset.p===p),c=l.filter(a=>S.done[a.id]).length;return `<section><h2>${p}</h2><div class="note">${{基礎編:'なぜ必要か(Why)、何をするのか(What)',応用編:'10の要素の進め方(How)',実践編:'手を動かす、対話する、確かめる'}[p]}。目安${Math.round(l.reduce((s,a)=>s+ +a.dataset.m,0)/6)/10}時間、${l.length}章中${c}章終了</div><div class="bar"><i style="width:${c/l.length*100}%"></i></div><ol>${l.map(a=>`${a.dataset.s?`<li class="sub">${a.dataset.s}</li>`:''}<li><a href="#${a.id}">${a.dataset.t}<span class="${S.done[a.id]?'d':''}">${S.done[a.id]?'終了':a.dataset.m+'分'}</span></a></li>`).join('')}</ol></section>`}).join('');
 const t=document.getElementById(S.last);if(t&&t.dataset.m){$('#resume').href='#'+S.last;$('#resume').textContent=`続きから「${t.dataset.t}」`}};
document.body.insertAdjacentHTML('beforeend','<nav class="dock" aria-label="前後へ移動"><button class="b s" id="bk" type="button">戻る</button><button class="b" id="nx" type="button"></button></nav>');
let now=null,tab=0;
const tabTo=(i,foc)=>{halt();const a=now,N=a.tabNames;tab=Math.max(0,Math.min(N.length-1,i));$$('.pane',a).forEach((p,j)=>p.hidden=j!==tab);$$('.tabs button',a).forEach((b,j)=>{b.setAttribute('aria-selected',j===tab);b.tabIndex=j===tab?0:-1;b.classList.toggle('past',j!==tab&&!!S.seen[a.id+'-'+j])});if(a.no&&!S.seen[a.id+'-'+tab]){S.seen[a.id+'-'+tab]=1;save()}const n=L.indexOf(a);$('.dock').hidden=n<0;$('#bk').disabled=!n&&!tab;$('#bk').textContent=tab?'戻る':'前の章';$('#nx').textContent=tab<N.length-1?`次へ:${N[tab+1]}`:n<L.length-1?`次の章へ:${L[n+1].dataset.t}`:'コースを終える';if(foc){scrollTo(0,0);($('.tabs button[aria-selected=true]',a)||$('h1',a)).focus({preventScroll:true})}};
A.forEach(a=>$$('.tabs button',a).forEach((b,i,B)=>{b.onclick=()=>to(a.id,i);b.onkeydown=e=>{const k={ArrowRight:1,ArrowLeft:-1}[e.key];if(k){to(a.id,(i+k+B.length)%B.length);B[tab].focus()}}}));
$('#nx').onclick=()=>{const n=L.indexOf(now);if(tab<now.tabNames.length-1)to(now.id,tab+1);else{S.done[now.id]=1;save();location.hash=n<L.length-1?L[n+1].id:'home'}};
$('#bk').onclick=()=>{const n=L.indexOf(now);tab>0?to(now.id,tab-1):n>0&&to(L[n-1].id,L[n-1].tabNames.length-1)};
// タブも行き先に含める(#a5/2)。ブラウザの「戻る」で1つ前のタブに戻れる
const to=(id,i)=>{history.pushState(null,'',`#${id}/${i+1}`);route()};
let first=true;
const route=()=>{if(!turning)autoOff();turning=false;halt();const[id,k]=location.hash.slice(1).split('/'),a=A.find(x=>x.id===id),t=Math.max(0,(+k||1)-1);if(a&&a===now&&!first){tabTo(t,1);return}now=a;A.forEach(x=>x.hidden=x!==a);$('#home').hidden=!!a;$('#foot').hidden=!!(a&&a.dataset.m);document.title=(a?a.dataset.t+' | ':'')+'マンガで学ぶ クルマ開発のシステムズ・エンジニアリング（音声は準備中）';if(a){if(a.dataset.m){S.last=id;save()}tabTo(t);a.pos=0;if(auto)tm=setTimeout(()=>auto&&autoRun(a),500)}else{$('.dock').hidden=true;home()}where();scrollTo(0,0);if(a&&!first)$('h1',a).focus({preventScroll:true});first=false};
addEventListener('hashchange',route);

/* ---- 記述して例と比べる ---- */
$$('.ask').forEach(d=>{const ex=$('.ex',d),id=d.id;d.insertAdjacentHTML('afterbegin',`<label class="q" for="${id}-t">${d.dataset.q}</label><textarea id="${id}-t" placeholder="ここに自分の考えを書きます"></textarea><div class="row"><button class="b s" aria-expanded="false">例と比べる</button><span class="note" role="status"></span></div>`);
 const t=$('textarea',d),b=$('button',d),n=$('.row span',d);keep(t,id);ex.hidden=true;let warned=false;
 b.onclick=()=>{if(ex.hidden&&t.value.trim().length<8&&!warned){warned=true;n.textContent='先に少しでも書くと、違いに気づきやすくなります。もう一度押すと、そのまま表示します。';t.focus();return}
  ex.hidden=!ex.hidden;b.setAttribute('aria-expanded',!ex.hidden);b.textContent=ex.hidden?'例と比べる':'例を閉じる';n.textContent=''}});
$$('.chk li').forEach((l,i)=>{l.innerHTML=`<label><input type="checkbox" id="ck${i}"><span>${l.textContent}</span></label>`;keep($('input',l),l.closest('.ask').id+'-c'+[...l.parentNode.children].indexOf(l))});

/* ---- 確認問題 ---- */
const Q={
o:[['初めの計算は正しく、部品もすべて合格しています。それでも開発の終盤に、車が計画どおりに止まれませんでした。最初に確かめることはどれですか。',['最も安い部品の品質','計算が頼っていた前提が、今も成り立つか','評価部門の試験の厳しさ'],1,'計算も合格も、ある前提の上で成り立っています。途中の変更や、離れた部品の故障で前提が崩れると、正しかった計算も今の車には合いません。'],
['「歩行者の手前で止まる」という働きは、どこにありますか。',['要素がつながった全体','カメラと認識ソフト','制御ECU'],0,'どの要素も単独では持たない働きが、つながって現れます。これが創発です。'],
['Vモデルの左側と右側の関係として適切なものはどれですか。',['左側が終わるまで右側の準備を始めない','左側は設計部門、右側は評価部門だけの仕事である','左側で決めた内容が、右側で確かめる基準になる'],2,'要求を書くときに確かめ方も考えます。評価の担当者は左側から参加します。'],
['システムズ・エンジニアリングの説明として最も適切なものはどれですか。',['目的から出発して、分野をまたぐ仕事をつなぎ、全体として成り立たせる','仕様書をそろえ、開発の記録を残す','専用ツールで車両のモデルを作る'],0,'文書やモデルは手段です。全体として目的を果たすことが中心にあります。'],
['故障していない認識機能が、雨の夜に黒い服の歩行者を見落としました。主に扱う規格はどれですか。',['ISO 26262(機能安全)','ISO 21448(SOTIF)','ISO/SAE 21434(サイバーセキュリティ)'],1,'故障ではなく性能の限界による危険なので、SOTIFが中心になります。'],
['腕の良い人が集まるすり合わせだけでは難しくなった、一番の理由はどれですか。',['会社や国をまたぐ開発が、最近始まったから','経験者の勘が、当たらなくなったから','独立していたシステムが、巨大なソフトウェアでつながったから'],2,'人の力や会社の数ではなく、クルマの作りが変わりました。離れた所の変更や故障が、自分の仕事の前提を崩します。すり合わせで分かったことを、遠くの人や後から来る人にも届く形で残します。'],
['受け取った要求に、通信が途切れたときの動きが書かれていません。どう進めますか。',['これまでの経験で補って、設計を進める','要求を渡した人に聞き返し、決めたことを残す','試験で問題が見つかってから考える'],1,'抜けを想像で埋めると、隣の人の想像と食い違います。たすきを渡した人に戻るのが、いちばん早い道です。']],
a1:[['「レーダーも付けてほしい」という依頼への、最初の対応として適切なものはどれですか。',['要求として登録し、担当を決める','費用がかかるため断る','どの場面で何に困っているのかを尋ねる'],2,'解決策の奥にある目的と場面を確かめると、他の手段と、達成の基準が見えてきます。']],
a2:[['検証できる要求に最も近いものはどれですか。',['車速0〜60km/hで、システムは故障の検出から2秒以内に警告を表示しなければならない','システムは故障時に適切な警告を速やかに表示しなければならない','システムは見やすい赤色LEDで故障を表示できることが望ましい'],0,'条件、主語、水準、動作がそろっています。「適切」「速やか」「見やすい」は人によって判断が分かれます。']],
a3:[['ブレーキの立上り時間が、配分より0.1秒延びると分かりました。50km/hのとき、停止位置はどう変わりますか。',['約0.14m前に出る','約1.4m前に出る','部品の問題なので、停止位置は変わらない'],1,'13.9m/s × 0.1秒 = 約1.4mです。他の要素で取り戻すか、全体の目標に戻って判断します。']],
a4:[['「距離」を受け渡す約束として、最も食い違いを防げるものはどれですか。',['変数名と32ビットの型を決める','最新値をいつでも読めるようにする','基準点、単位、時刻、無効時の表し方と受け側の動作を決める'],2,'型が合っていても、意味や時刻がずれれば誤って作動します。異常時の約束も必要です。']],
a5:[['重みを少し変えると、1位の案が入れ替わりました。どう扱いますか。',['差が小さいことを示し、追加の情報や必須条件に戻って判断する','最初に決めた重みの結果をそのまま採用する','望ましい案が1位になる重みを選ぶ'],0,'結論が弱いこと自体が大切な情報です。重みを後から都合よく選ぶと、比較の意味が失われます。']],
a6:[['自動ブレーキの危険を分析しています。「作動しない」以外に、必ず考えるべきものはどれですか。',['ボタンの色が好まれない','意図しないときに強く作動する','競合車より制動が弱い'],1,'不要な急制動は追突を招きます。働かない危険と、余計に働く危険の両方を見ます。']],
a7:[['すべての要求試験に合格しましたが、多くの利用者が警報の意味を理解できませんでした。何が起きていますか。',['検証は合格、妥当性確認で問題が見つかった','検証が不合格だった','利用者の問題なので、開発には関係しない'],0,'要求どおりに作れても、目的を果たせるとは限りません。要求とニーズに戻って見直します。']],
a8:[['開発評価の終盤、ある評価車で不具合が出ました。最初に確かめる情報として最も役立つものはどれですか。',['最新版ソフトの試験結果','開発に関わった人の一覧','その車のハードとソフトの版と、その組み合わせの検証記録'],2,'評価車ごとに版が違う可能性があります。構成が分からなければ、再現も影響範囲の判断もできません。']],
a9:[['MBSEの始め方として適切なものはどれですか。',['全車種の仕様書をモデルに置き換える','「変更の影響を早く知りたい」など、答えたい問いを1つ決める','最も高機能なツールを選び、全員に研修する'],1,'問いが決まると、モデルに入れる情報の範囲と、効果の測り方が決まります。']],
a10:[['行動につながるリスクの書き方はどれですか。',['認識性能に懸念がある','雨天対応は難易度が高い','雨の夜のデータが少なく確定が遅れ、停止の余裕3mを失うおそれがある'],2,'原因、起きること、影響がそろうと、対策と監視する指標を決められます。']]};
$$('[data-quiz]').forEach(el=>{const k=el.dataset.quiz;el.innerHTML=Q[k].map((q,i)=>`<div class="q" data-i="${i}"><p>${q[0]}</p>${q[1].map((o,j)=>`<button data-j="${j}">${o}</button>`).join('')}<p class="fb" role="status"></p></div>`).join('')+(k==='o'?'<p id="osc" role="status"><strong></strong></p>':'');
 const got={};el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.closest('.q'),i=+d.dataset.i,q=Q[k][i],ok=+b.dataset.j===q[2];$$('button',d).forEach(x=>x.className='');b.className=ok?'y':'n';const f=$('.fb',d);f.className='fb'+(ok?'':' bad');f.innerHTML=ok?`<b>正解です。</b>${q[3]}`:'<b>もう一度考えてみましょう。</b>別の選択肢を選べます。';if(!(i in got))got[i]=ok;
  if(k==='o'&&Object.keys(got).length===Q.o.length)$('#osc strong').textContent=`${Q.o.length}問中${Object.values(got).filter(Boolean).length}問に、最初の回答で正解しました。迷った問題は、もとの章に戻って確かめてください。`})});

/* ---- 試す: 仕分け ---- */
// 「試す」の仕分け問題: [説明, 選択肢, [[文, 正解の番号, 解説]...]]
const SORT={
w4:['場面に合う「渡すもの」を選んでください。',['ニーズ','要求','配分と約束','確かめた結果'],[['利用者の話を聞き終え、合否の基準を書く人へ渡す',0,'困っている人と場面が伝わると、基準の根拠になります。'],['車として満たす条件を決め、要素の分け方を考える人へ渡す',1,'「何を、どんな条件で、どれだけ」を渡します。どう作るかは、受け取った人が考えます。'],['要素の分け方を決め、カメラ、ECU、ブレーキの担当へ渡す',2,'受け持つ量と、隣との境目の約束を一緒に渡します。'],['夜間の試験を終え、発売を判断する人へ渡す',3,'合否だけでなく、確かめた版と、試していない条件も渡します。']]],
o4:['次の問いは、どの規格が中心になりますか。',['ISO 26262','ISO 21448','ISO/SAE 21434','Automotive SPICE'],[['制御ECUが故障したとき、危険な動きをしないか',0,'電気・電子系の故障による危険は、機能安全の問いです。'],['故障はないのに、逆光で歩行者を見落とさないか',1,'性能の限界による危険は、SOTIFの問いです。'],['偽の更新ソフトを送り込まれないか',2,'攻撃による危険は、サイバーセキュリティの問いです。'],['要求と試験のつながりが、開発の中で保たれているか',3,'開発プロセスの狙いが達成され、管理されているかを見ます。']]],
a1:['企画からの言葉を、「困りごと」と「解決策」に分けてください。',['困りごと','解決策'],[['雨の夕方、横断する人に気づくのが遅れて怖い',0,'場面と困っている内容があります。'],['カメラを2個に増やしてほしい',1,'「増やすと何が良くなりますか」と尋ねると、困りごとが見えてきます。'],['前の車種と同じ部品を使ってほしい',1,'費用や納期の困りごとが、奥に隠れているかもしれません。'],['ガラスを替えたあとの校正に半日かかり、お客様を待たせる',0,'整備する人の困りごとです。']]],
a2:['次の文の、一番の問題はどれですか。',['あいまい','1文に複数の要求','解決策を決めている','問題なし'],[['システムは適切なタイミングで警報を出さなければならない',0,'「適切」の判断が人によって変わります。'],['システムは警報を出し、制動し、記録を保存しなければならない',1,'1つだけ不合格のときに、合否を決められません。3つに分けます。'],['システムは800万画素カメラで歩行者を検知しなければならない',2,'必要なのは検知の性能です。画素数は設計で決めます。'],['車速10km/h未満のとき、システムは自動制動を開始してはならない',3,'条件、主語、してはならない動作がそろい、確かめられます。']]],
a3:['次の記述は、どの見方のものですか。',['機能','論理','物理'],[['歩行者を見つける',0,'何をするかを表します。部品が変わっても残ります。'],['衝突判断のまとまりが、物体情報を受けて制動の要否を決める',1,'役割のまとまりと、その間の受け渡しです。まだ部品は決まっていません。'],['前方カメラをフロントガラスの上部に取り付ける',2,'実際の部品と取付位置です。'],['運転者に危険を知らせる',0,'音、光、振動のどれで知らせるかは、まだ決めていません。']]],
a4:['次の約束には、何が抜けていますか。',['単位','時刻','異常時の動き','抜けなし'],[['「距離」を50ミリ秒ごとに送る。基準は前バンパー。撮影時刻を付ける。無効なら無効フラグを立て、受け側は制動を始めない',0,'メートルかセンチメートルかが分かりません。'],['「速度」をkm/hで送る。無効なら無効フラグを立て、受け側は前の値を使わない',1,'いつの速度かが分からず、他の情報と合わせられません。'],['「制動指令」をm/s²で、10ミリ秒ごとに、発行時刻を付けて送る',2,'途絶えたときに止めるのか、保つのかを決めます。'],['「カメラ状態」を正常、汚れ、故障の3値で、1秒ごとに時刻を付けて送る。2秒届かなければ故障として扱う',3,'意味、周期、時刻、途絶時の扱いがそろっています。']]],
a6:['次の危険の入口は、どれですか。',['故障','性能の限界・誤用','攻撃'],[['ブレーキの圧力センサーが断線し、減速が弱くなる',0,'断線は故障です。検出して、安全な状態に移す設計を考えます。'],['看板の人物写真を、歩行者と判断して急制動する',1,'壊れてはいません。認識の限界による、不要な作動です。'],['診断用の接続口から、ブレーキの設定を書き換えられる',2,'意図的な書き換えです。認証や権限の管理を考えます。'],['運転者が「自動で必ず止まる」と思い込み、前を見ない',1,'予見できる誤用です。表示、説明、監視のしかたを見直します。']]],
a7:['次の活動は、検証ですか、妥当性確認ですか。',['検証','妥当性確認'],[['50km/hで5回走り、停止位置を3mの基準と比べる',0,'要求SR-01と比べています。'],['夜に送り迎えをする人に使ってもらい、安心して運転できるか調べる',1,'もとの困りごとが解決したかを調べています。'],['HILで、制動指令が0.24秒以内に出るか測る',0,'配分した要求CR-02と比べています。'],['整備工場で、ガラス交換後の校正を実際の作業者に試してもらう',1,'現場で目的を果たせるかを確かめています。作業時間の要求と比べる部分は、検証にもあたります。']]],
a8:['知りたいことに答えるには、どちらへたどりますか。',['上流（ニーズの方向）','下流（試験の方向）'],[['この要求を削ると、誰が困るか',0,'要求から、もとのニーズへたどります。'],['この要求は、どの試験で確かめたか',1,'要求から、試験と結果へたどります。'],['この部品は、何のために付いているか',0,'部品から、要求とニーズへたどります。'],['N2を実現する設計と試験は、そろっているか',1,'ニーズから、要求、設計、試験へたどり、途切れを探します。']]],
a9:['次の仕事には、どれが向いていますか。',['MBSE','MBD'],[['要求と、それを担う要素、試験のつながりを1か所で管理する',0,'システム全体の要求と構造を扱います。'],['制動の強さを調整する制御を、シミュレーションで作り込む',1,'制御と物理現象の設計です。'],['部品を替えたときに、影響する試験の一覧を取り出す',0,'モデルの中のつながりをたどります。'],['設計した制御モデルから、ECU用のコードを自動で作る',1,'制御モデルを実装につなげます。']]],
a10:['このリスクの書き方には、何が足りませんか。',['原因','影響','足りている'],[['認識の確定が遅れ、SR-01の余裕3mを失うおそれがある',0,'なぜ遅れるのかが分からないと、手を打つ場所が決まりません。'],['新しい部品の納期が読めず、統合試験の開始が遅れるおそれがある',1,'遅れると何を失うかを書くと、優先順位が決まります。'],['担当者が1人しかいないため、不在時に判断が止まり、出荷判定が2週間遅れるおそれがある',2,'原因、起きること、影響がそろっています。']]]};
document.querySelectorAll('[data-sort]').forEach(w=>{const k=w.dataset.sort,[t,o,I]=SORT[k];w.innerHTML=`<p><strong>${t}</strong></p>`+I.map((x,i)=>`<div class="pickrow"><label for="sr${k}${i}">${x[0]}</label><select id="sr${k}${i}"><option value="">選ぶ</option>${o.map((n,j)=>`<option value="${j}">${n}</option>`).join('')}</select><p class="fb" role="status"></p></div>`).join('')+'<p class="score" role="status"></p>';
 const ss=$$('select',w),u=()=>{const d=ss.filter(s=>s.value!==''),c=ss.filter((s,i)=>+s.value===I[i][1]&&s.value!=='').length;$('.score',w).innerHTML=d.length===ss.length?`<strong>${ss.length}問中${c}問が、例と同じ答えです。</strong>`:''};
 ss.forEach((s,i)=>{const f=s.parentNode.lastChild,sh=()=>{const v=s.value;f.className='fb'+(v!==''&&+v!==I[i][1]?' bad':'');f.innerHTML=v===''?'':`<b>${+v===I[i][1]?'そのとおりです。':`例では「${o[I[i][1]]}」です。`}</b>${I[i][2]}`};keep(s,'sr'+k+i);s.addEventListener('change',()=>{sh();u()});sh()});u()});

/* ---- 停止距離の計算と図 ---- */
const calc=(kmh,D,t,a)=>{const v=kmh/3.6,stop=v*t+v*v/(2*a),m=D-stop;return{v,free:v*t,br:v*v/(2*a),stop,m,hit:m<0?Math.min(kmh,Math.sqrt(Math.max(0,m<-v*v/(2*a)?v*v:2*a*-m))*3.6):0}};
const roadSvg='<svg class="road" viewBox="0 0 760 190" role="img" aria-label="車が歩行者に近づき、停止する位置を示す図"><path d="M0 150H760" stroke="#fff" stroke-width="3"/><path d="M0 108H760" stroke="#fff" stroke-width="3" stroke-dasharray="26 20" opacity=".6"/><g class="c"></g></svg>';
const X=(m,D)=>90+m*(560/Math.max(D,36));
const drawRoad=(svg,c,D,pos,done)=>{const px=X(D,D),cx=X(Math.min(pos,D+2),D),fx=X(Math.min(c.free,D),D),sx=X(c.stop,D);
 $('.c',svg).innerHTML=`<path d="M${X(0,D)} 166H${fx}" stroke="#ffe9a8" stroke-width="8"/><path d="M${fx} 166H${Math.min(sx,752)}" stroke="#ff6b70" stroke-width="8"/><g fill="#fff" font-size="17" font-weight="700" font-family="inherit"><text x="${X(0,D)}" y="26">検知</text><text x="${(X(0,D)+fx)/2}" y="187" text-anchor="middle">遅れの間 ${c.free.toFixed(1)}m</text><text x="${(fx+Math.min(sx,752))/2}" y="187" text-anchor="middle">制動 ${c.br.toFixed(1)}m</text><text x="${px}" y="26" text-anchor="middle">歩行者 ${D.toFixed(1)}m</text>${done&&c.m<0?`<text x="${px-44}" y="56" text-anchor="end" fill="#ffb3b5">接触時 約${Math.round(c.hit)}km/h</text>`:''}</g><path d="M${X(0,D)} 34V160M${px} 34V46" stroke="#fff" stroke-dasharray="4 5"/>
 <g transform="translate(${px} 54)" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"><circle cy="6" r="8" fill="#fff" stroke="none"/><path d="M0 20V48L-9 74M0 48L10 74M0 26L-11 42M0 26L12 38"/></g>
 <g transform="translate(${cx} 100)"><path d="M0 -14L74 -26V22L0 2Z" fill="#ffe9a8" opacity=".35"/><path d="M-82 -14Q-80 -20 -66 -21L-52 -40H-24L-8 -21Q0 -19 0 -12V6H-82Z" fill="#fff"/><path d="M-60 -21L-49 -35H-39V-21ZM-35 -35H-26L-15 -21H-35Z" fill="#262b31"/><circle cx="-64" cy="7" r="10" fill="#9aa2aa"/><circle cx="-17" cy="7" r="10" fill="#9aa2aa"/><path d="M-82 -13h6v9h-6z" fill="#d9232e"/></g>`};
const run=(svg,c,D,t,a,cb)=>{const red=matchMedia('(prefers-reduced-motion:reduce)').matches,T=t+c.v/a,end=Math.min(c.stop,D);if(red){drawRoad(svg,c,D,end,true);cb();return}const t0=performance.now();const f=n=>{const s=(n-t0)/1000,x=s<t?c.v*s:c.free+c.v*Math.min(s-t,c.v/a)-a*Math.min(s-t,c.v/a)**2/2,fin=x>=end-.01||s>T;drawRoad(svg,c,D,fin?end:x,fin);fin?cb():requestAnimationFrame(f)};requestAnimationFrame(f)};

{const w=W('hook'),H=[[30,.37,.24,.34],[28,.45,.30,.40]],f=x=>x.toFixed(2)+'秒';let k=0;
w.innerHTML=`<div class="seg" role="group" aria-label="車の状態"><button type="button" data-k="0">初めの計画</button><button type="button" data-k="1">ふたの部品が故障中</button></div><table class="stack" style="margin-top:14px"><thead><tr><th>受け持ち</th><th>配分</th><th>部品だけの試験</th><th id="hk"></th></tr></thead><tbody></tbody></table><div style="height:16px"></div>${roadSvg}<label class="sl"><span>車の速度</span><input type="range" id="hv" min="30" max="60" step="5" value="50"><b id="hvo"></b></label><div class="row"><button class="b" id="hgo">走らせる</button></div><p id="hr" role="status"></p><p class="note">すべて架空の値です。</p>`;
 const s=$('svg',w),v=$('#hv'),t=()=>H[k][1]+H[k][2]+H[k][3],c=()=>calc(+v.value,H[k][0],t(),7),show=()=>{$('#hvo').textContent=v.value+'km/h';$$('[data-k]',w).forEach((b,i)=>b.setAttribute('aria-pressed',i===k));$('#hk').textContent=k?'今の車の中では':'車の中では';
  $('tbody',w).innerHTML=[['とらえる距離','30m','30m',H[k][0]+'m'],...['確定','判断','ブレーキの立上り'].map((n,i)=>[n,f(H[0][i+1]),f(H[0][i+1]),f(H[k][i+1])])].map(r=>`<tr><td>${r[0]}</td><td data-l="配分">${r[1]}</td><td data-l="部品だけの試験">${r[2]} 合格</td><td data-l="車の中では">${k?`<strong style="color:var(--red)">${r[3]}</strong>`:r[3]}</td></tr>`).join('');drawRoad(s,c(),H[k][0],0,false);$('#hr').textContent=''};v.oninput=show;
 $('.seg',w).onclick=e=>{const b=e.target.closest('[data-k]');if(b&&!v.disabled){k=+b.dataset.k;show()}};show();
 $('#hgo').onclick=e=>{const r=c();e.target.disabled=v.disabled=true;run(s,r,H[k][0],t(),7,()=>{e.target.disabled=v.disabled=false;$('#hr').innerHTML=r.m<0?`<strong>${(-r.m).toFixed(1)}m足りず、約${Math.round(r.hit)}km/hで接触しました。</strong>`+(k?'カメラもECUもブレーキも正常です。充電口のふたの故障で通信が遅れ、計算が頼っていた前提が崩れました。':'この速度は、初めの計画の範囲(50km/h)を超えています。'):`<strong>${r.m.toFixed(1)}m手前で止まりました。</strong>`+(k?'この速度では、前提が崩れたことに気づけません。50km/hも試してください。':'初めの計画は成り立っていました。「ふたの部品が故障中」に切り替えて、同じ速度で走らせてください。')})}}

/* ---- 境界の仕分け ---- */
{const it=[['認識ソフト',0,'機能の中心で、自分たちが設計を決めます。'],['歩行者',1,'設計で変えられない環境です。ただし、どんな歩行者を想定するかは決めます。'],['ブレーキへの制動指令',0,'内側で作り、境目で渡す情報です。相手がどう受けるかまで約束します。'],['後続車',1,'外側ですが、不要な急制動の影響を受ける利害関係者です。'],['雨でぬれた路面',1,'変えられませんが、減速度を左右する重要な条件です。'],['作動を知らせる表示',0,'運転者に状態を伝えることも機能の一部です。']],w=W('sort');
w.innerHTML=it.map((x,i)=>`<div class="sl" style="grid-template-columns:minmax(0,1fr) 9em"><label for="so${i}">${x[0]}</label><select id="so${i}"><option value="">選ぶ</option><option value="0">内側</option><option value="1">外側</option></select></div><p class="fb" id="sf${i}" role="status"></p>`).join('')+'<p class="note">境界に唯一の正解はありません。大切なのは、関係者全員が同じ線を見ていることです。</p>';
it.forEach((x,i)=>$('#so'+i).onchange=e=>{const v=e.target.value,f=$('#sf'+i);f.className='fb'+(v!==''&&+v!==x[1]?' bad':'');f.innerHTML=v===''?'':`<b>${+v===x[1]?'その見方が一般的です。':'別の見方もできますが、一般には'+['内側','外側'][x[1]]+'です。'}</b>${x[2]}`})}

/* ---- Vモデル ---- */
{const n=[['ニーズ',10,20,'誰が、どんな場面で、何に困っているか','夜の送り迎えで、歩行者にぶつからないでほしい(N1)。対応する確認は「妥当性確認」です。'],['要求',70,105,'車やシステムは、どんな条件で、何をどれだけ満たすか','50km/h、夜間、乾燥路で、歩行者の3m以上手前で停止する(SR-01)。対応する確認は「検証」です。'],['設計と配分',130,190,'どんな要素に分け、どうつなぎ、どれだけ受け持たせるか','認識0.37秒、判断0.24秒、立上り0.34秒に配分する。対応する確認は「統合」です。'],['実装',290,275,'配分された仕様のとおりに作れるか','認識ソフト、ECU、ブレーキを作り、部品ごとに確かめる。'],['統合',450,190,'つないだとき、境目の約束どおりに働くか','実ECUをつなぎ、検知から制動指令までの遅れを測る。'],['検証',510,105,'要求を満たしているか','夜間の試験コースで、停止位置を測る。'],['妥当性確認',570,20,'実際の使われ方で、目的を果たすか','一般の運転者に使ってもらい、警報の理解と不要作動の不満を調べる。']],w=W('vmodel');
w.innerHTML=`<svg class="fig" viewBox="0 0 720 340" aria-label="Vモデル。箱を選ぶと説明が出ます"><path d="M80 46L360 300L640 46" fill="none" stroke="var(--line)" stroke-width="30" stroke-linejoin="round"/><path d="M150 46H570M210 131H510M270 216H450" stroke="var(--ink)" stroke-width="2" stroke-dasharray="4 7"/>${n.map((x,i)=>`<g class="vg" data-i="${i}" tabindex="0" role="button" aria-label="${x[0]}"><rect x="${x[1]}" y="${x[2]}" width="140" height="52" rx="6"/><text x="${x[1]+70}" y="${x[2]+34}" text-anchor="middle" font-size="23" font-weight="700">${x[0]}</text></g>`).join('')}</svg><div aria-live="polite" id="vd" style="min-height:130px"></div>`;
const pick=i=>{$$('.vg',w).forEach((g,j)=>{g.classList.toggle('on',i===j);g.setAttribute('aria-pressed',i===j)});$('#vd').innerHTML=`<h3>${n[i][0]}</h3><p><strong>問い:</strong>${n[i][3]}</p><p><strong>自動ブレーキでは:</strong>${n[i][4]}</p>`};
$$('.vg',w).forEach((g,i)=>{g.onclick=()=>pick(i);g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(i)}}});pick(1)}

/* ---- 比較表 ---- */
{const cr=['夜間の検知性能','費用の低さ','不要作動の少なさ','整備のしやすさ'],al=[['カメラ強化',[3,5,3,4]],['カメラとレーダー',[4,3,4,3]],['カメラと赤外線',[5,2,4,2]]],d=[4,3,3,1],w=W('trade');
w.innerHTML=`<h3>夜間の歩行者を見つける手段</h3><p class="note">採点は5点満点、架空の値です。3案とも必須条件は満たすものとします。</p>${cr.map((c,i)=>`<label class="sl"><span>${c}</span><input type="range" id="tw${i}" min="0" max="5" value="${d[i]}"><b id="tv${i}"></b></label>`).join('')}<table class="stack" style="margin-top:14px"><thead><tr><th>案</th>${cr.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${al.map(a=>`<tr><td>${a[0]}</td>${a[1].map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table><div class="lad" id="tb"></div><p id="tt" role="status"></p>`;
cr.forEach((_,i)=>keep($('#tw'+i),'tw'+i));
const score=ws=>{const s=ws.reduce((a,b)=>a+b,0);return al.map(a=>s?a[1].reduce((t,x,i)=>t+x*ws[i],0)/s:0)},top=s=>{const m=Math.max(...s);return s.map((x,i)=>m-x<1e-9?i:-1).filter(i=>i>=0).join()};
const u=()=>{const ws=cr.map((_,i)=>+$('#tw'+i).value),s=score(ws),t=top(s);ws.forEach((x,i)=>$('#tv'+i).textContent='重み '+x);$('#tb').innerHTML=al.map((a,i)=>`<div style="grid-template-columns:8.5em minmax(0,1fr) 3em"><span>${a[0]}</span><i style="width:${s[i]/5*100}%"></i><b>${s[i].toFixed(2)}</b></div>`).join('');
 const ch=cr.filter((c,i)=>[-1,1].some(k=>{const q=[...ws];q[i]+=k;return q[i]>=0&&q[i]<=5&&top(score(q))!==t}));const nm=t.split(',').map(i=>al[i][0]).join('と');
 $('#tt').innerHTML=!ws.some(Boolean)?'重みを1つ以上付けてください。':`<strong>1位は${nm}${t.includes(',')?'(同点)':''}です。</strong>`+(ch.length?`ただし「${ch.join('」「')}」の重みを1動かすと、1位の顔ぶれが変わります。結論は弱いと考えてください。`:'どの重みを1動かしても、1位は変わりません。')};
w.addEventListener('input',u);u()}

/* ---- 要求文の点検 ---- */
{const it=[['夜間でも歩行者を十分早く検知し、適切にブレーキをかけること。','街灯のある夜間の市街地で、自車が50km/hで走行中に歩行者が前方を横断するとき、自動ブレーキシステムは、歩行者の3m以上手前で車両を停止させなければならない。'],['カメラが汚れたらなるべく速やかに運転者に知らせること。','カメラの視野の30%以上が遮られたとき、自動ブレーキシステムは、2秒以内に機能が使えないことをメーターに表示しなければならない。(30%と2秒は架空値)'],['OTA更新は安全にできること。','更新ソフトウェアの署名を検証できないとき、自動ブレーキシステムは、更新を適用せず、直前の版で動作を続けなければならない。']],w=W('lint');
w.innerHTML=it.map((x,i)=>`<div style="margin-bottom:30px"><h3>もとの文:「${x[0]}」</h3><label for="li${i}">書き直した要求</label><textarea id="li${i}"></textarea><div class="row"><button class="b" data-i="${i}">点検する</button><button class="b s" data-x="${i}">例を見る</button></div><div id="lo${i}" role="status"></div><p class="ex" style="background:var(--bg)" id="lx${i}" hidden>${x[1]}</p></div>`).join('');
it.forEach((_,i)=>keep($('#li'+i),'li'+i));
const test=s=>{const v=(s.match(/十分|適切|できるだけ|なるべく|速やか|早く|など|等の|安全に|しっかり|可能な限り|見やす/g)||[]);return[[!v.length,v.length?`人によって解釈が変わる言葉があります:${[...new Set(v)].join('、')}`:'あいまいな言葉は見つかりません'],[/とき|場合|時に|において|中に|状態で|[でに]、/.test(s),'いつ、どこで働くかの条件がある'],[/システム|車両は|ECUは|カメラは|ソフトウェアは|機能は|ブレーキは/.test(s),'何が満たすのか、主語がある'],[/[0-90-9]/.test(s)||/検証できない|しない|適用せず|禁止/.test(s),'数値、または合否が決まる動作がある'],[/なければならない|すること|しないこと|してはならない/.test(s),'必須であることが分かる文末になっている'],[(s.match(/。/g)||[]).length<=1,'1つの文に収まっている(複数あれば分ける)']]};
w.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.x){const p=$('#lx'+b.dataset.x);p.hidden=!p.hidden;b.textContent=p.hidden?'例を見る':'例を閉じる';return}const s=$('#li'+b.dataset.i).value.trim(),o=$('#lo'+b.dataset.i);if(!s){o.innerHTML='<p>先に文を書いてください。</p>';return}const r=test(s),k=r.filter(x=>x[0]).length;o.innerHTML=`<p><strong>${r.length}項目中${k}項目が確認できました。</strong></p><ul>${r.map(x=>`<li>${x[0]?'確認できた':'<strong style="color:var(--red)">要確認</strong>'}:${esc(x[1])}</li>`).join('')}</ul>${k===r.length?'<p>形は整っています。数値の根拠と、もとのニーズを満たすかは、人が確かめてください。</p>':''}`}}

/* ---- 性能の配分 ---- */
{const sl=[['D','検知できる距離','m',28,36,.5,28,1],['tc','確定時間','秒',.2,.45,.01,.45,2],['td','判断時間','秒',.1,.3,.02,.3,2],['tb','立上り時間','秒',.2,.4,.02,.4,2]],w=W('budget');
w.innerHTML=`${sl.map(s=>`<label class="sl"><span>${s[1]}</span><input type="range" id="b${s[0]}" min="${s[3]}" max="${s[4]}" step="${s[5]}" value="${s[6]}"><b id="o${s[0]}"></b></label>`).join('')}<div class="row"><div class="seg" role="group" aria-label="路面"><button data-a="7" aria-pressed="true">乾燥路</button><button data-a="5" aria-pressed="false">ぬれた路面</button></div><button class="b s" id="brs">最初に戻す</button></div>${roadSvg}<div class="kpi" id="bkp"></div><p id="bm" role="status"></p>`;
let a=7;const g=k=>+$('#b'+k).value;sl.forEach(s=>keep($('#b'+s[0]),'b'+s[0]));
const u=()=>{const D=g('D'),tc=g('tc'),td=g('td'),tb=g('tb');sl.forEach(s=>$('#o'+s[0]).textContent=g(s[0]).toFixed(s[7])+s[2]);
 const c=calc(50,D,tc+td+tb,a),cost=4*((D-28)/2)**2+4*((.3-td)/.1)**2+4*((.4-tb)/.1)**2,f=(.37/tc)**2;drawRoad($('svg',w),c,D,Math.min(c.stop,D),true);
 const ok=[c.m>=3-1e-9,cost<=8+1e-9,f<=1+1e-9];
 $('#bkp').innerHTML=[[c.m.toFixed(2)+'m','歩行者までの余裕(目標 3m以上)'],[cost.toFixed(1),'費用ポイント(予算 8以下)'],[f.toFixed(2)+'回','10万kmあたりの不要作動(目標 1回以下)']].map((x,i)=>`<div class="${ok[i]?'':'bad'}"><b>${x[0]}</b>${x[1]}<br>${ok[i]?'達成':'未達成'}</div>`).join('');
 const gain=[(D-28)/2,(.3-td)/.1,(.4-tb)/.1],solo=gain.filter(x=>x>.1).length===1;
 $('#bm').innerHTML=a===5?(c.m<0?`<strong>ぬれた路面では${(-c.m).toFixed(1)}m足りず、約${Math.round(c.hit)}km/hで接触します。</strong>減速度が7から5m/s²に下がったためです。部品の改善だけで取り戻すには、大きな費用がかかります。`:`<strong>ぬれた路面での余裕は${c.m.toFixed(1)}mです。</strong>乾燥路の目標と予算も確かめてください。`):ok.every(Boolean)?'<strong>3つの目標をすべて達成しました。</strong>この配分を選んだ理由を下に書いてください。':!ok[2]?'確定を急ぎすぎて、不要作動が増えています。確定時間を少し延ばしてください。':!ok[1]?(solo?'1つの部門に改善を集めると、費用が急に増えます。他のつまみにも分けてください。':'予算を超えています。大きく動かしたつまみを少し戻してください。'):'まだ余裕が足りません。遅れを縮めるか、検知距離を延ばしてください。'};
w.addEventListener('input',u);w.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b){a=+b.dataset.a;$$('[data-a]',w).forEach(x=>x.setAttribute('aria-pressed',x===b));u()}});$('#brs').onclick=()=>{sl.forEach(s=>{$('#b'+s[0]).value=s[6];S.f['b'+s[0]]=s[6]});save();u()};u()}

/* ---- 対話 ---- */
{const T=[{s:['評価','ぬれた路面では2.5m足りませんでした。このまま合格にはできません。'],q:'最初に何と言いますか。',o:[['カメラの検知距離をすぐ延ばしましょう。','認識ソフト','どれだけ延ばせばよいのか、根拠がありません。雨そのものの影響もまだ測っていませんよ。','対策を急ぎ、条件と目標の確認が抜けました。'],['今の要求に、ぬれた路面は含まれていますか。配分の前提も確認させてください。','評価','SR-01は乾燥路だけです。初めは、雨の夜は約束しないと決めていました。でも発表の言葉が変わり、その前提が合わなくなりました。','事実と要求の範囲を分けたので、議論の出発点がそろいました。',1],['要求の範囲外なので、今回の結果は議題から外しましょう。','安全・法規','範囲外と決めたときは、そう説明する前提でした。発表の言葉が変わった今、利用者にはどう伝えますか。','決めたときの前提が変わったことを、見落としています。']]},
{s:['ブレーキ','減速度7m/s²は乾燥路の前提です。ぬれた路面でも7を出せと言われても、物理的に無理です。'],s2:['企画','でも、お客様が一番不安なのは雨の夜です。'],q:'2人の対立にどう応じますか。',o:[['N1の使われ方に雨の夜が入るかを確かめ、入るなら要求を追加する相談をしましょう。','企画','送り迎えは雨の日こそ増えます。入れるべきです。ただ、乾燥路と同じ性能でなくてもよいかもしれません。','部門の対立から、ニーズと要求の関係に話が移りました。',1],['仕様は全員満たしているので、このまま進めましょう。','企画','「仕様どおりです」と、雨の夜に使うお客様に言えますか。','検証の合格と、目的を果たすことを混同しています。'],['ブレーキ担当で、雨でも7m/s²を出す方法を考えてください。','ブレーキ','タイヤと路面の摩擦で決まる値です。部品の努力では変えられません。','自分たちで変えられない環境条件を、部品の要求にしています。']]},
{s:['認識ソフト','案は3つあります。検知距離を延ばす、確定を早める、雨では接触速度の低減を目標にして限界を知らせる。'],s2:['安全・法規','確定を早めると、不要作動が増えるはずです。'],q:'どう決めますか。',o:[['確定時間を半分にしましょう。費用がかかりません。','認識ソフト','半分にすると、看板や影でも止まります。後ろの車に追突されますよ。','SR-02との対立を見ていません。'],['発表会に間に合う案を、多数決で選びましょう。','評価','何を満たせば良い案なのか、まだ決めていません。','人数は根拠になりません。基準が先です。'],['3案を、停止性能、不要作動、費用、時期の同じ基準で比べましょう。必須条件も先に決めます。','安全・法規','それなら判断の理由を残せます。利用者への説明のしやすさも基準に入れてください。','比較の基準がそろい、新しい観点も引き出せました。',1]]},
{s:['企画','発表会は2か月後です。今日はどこまで決まりますか。'],q:'会議をどう締めますか。',o:[['引き続き、関係者で検討することにします。','評価','前回も同じ締め方でした。私の試験は何を基準に準備すればよいですか。','次に動く人と期限がなく、止まってしまいます。'],['決めたこと、根拠、残る懸念、影響する要求と試験、担当と期限を読み上げて確認します。','企画','分かりました。数値が決まるまで、雨の夜についての発表文言は保留します。','決定と未決定が分かれ、全員が次に動けます。',1],['発表資料に「雨天は性能が低下します」と小さく書いておきましょう。','安全・法規','注意書きだけで、どの危険がどれだけ減るのですか。要求と試験の見直しが先です。','設計の問題を、説明文だけで済ませようとしています。']]}],w=W('dialog');
let r=0,tries=0,log=[];const ln=(who,t,me)=>`<p class="${me?'me':''}"><b>${who}</b>${t}</p>`;
const d=()=>{const t=T[r];w.innerHTML=`<div class="log">${log.join('')}${t?ln(...t.s)+(t.s2?ln(...t.s2):''):''}</div>${t?`<h3>${t.q}</h3><div class="ch">${t.o.map((o,i)=>`<button data-i="${i}">${o[0]}</button>`).join('')}</div>`:`<h3>レビューが終わりました</h3><p>${tries===4?'4つの場面とも、最初の発言で議論を前に進めました。':`${tries}回の発言で、議論を前に進めました。遠回りした場面で、相手が何を心配していたかを思い出してください。`}決定の内容は、下の欄に自分の言葉で記録してください。</p><button class="b s" data-r="1">最初からやり直す</button>`}`};
w.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.r){r=0;tries=0;log=[];d();return}if(b.dataset.n){r++;d();return}if(!b.dataset.i)return;const t=T[r],o=t.o[+b.dataset.i];tries++;
 if(o[4]){log.push(ln(...t.s)+(t.s2?ln(...t.s2):'')+ln('あなた',o[0],1)+ln(o[1],o[2]));w.innerHTML=`<div class="log">${log.join('')}</div><p role="status"><strong>議論が進みました。</strong>${o[3]}</p><button class="b" data-n="1">続ける</button>`;$('[data-n]',w).focus({preventScroll:true})}
 else{d();$('.log',w).insertAdjacentHTML('beforeend',ln('あなた',o[0],1)+ln(o[1],o[2]));$('h3',w).insertAdjacentHTML('beforebegin',`<p role="status"><strong style="color:var(--red)">議論が止まりました。</strong>${o[3]}別の発言を選んでください。</p>`)}};d()}

/* ---- 変更の影響 ---- */
{const it=[['CR-01 カメラ・認識への配分',1,'0.37秒以内を満たさなくなります。'],['CR-02 制御ECUへの配分',1,'遅れを取り戻す再配分の候補です。'],['CR-03 ブレーキへの配分',1,'遅れを取り戻す再配分の候補です。'],['SR-01 3m以上手前で停止',1,'余裕が約1.9mになり、満たせません。'],['SR-02 不要作動は10万kmに1回以下',1,'確定のしかたが変わるため、改善する可能性も含めて再評価します。'],['SR-03 運転者の操作で解除',0,'確定時間を使いません。ただし同じソフトの入れ替えなら、回帰試験は行います。'],['SR-04 署名のない更新を拒否',0,'更新の仕組みは変わりません。'],['IF-01 物体情報',1,'撮影時刻と届く時刻の差が変わり、受け側の途絶判定にも関わります。'],['VT-01 夜間の実車試験',1,'以前の結果は旧版のものです。停止位置を測り直します。'],['VT-02 HILでの遅れ計測',1,'遅れの前提が変わります。'],['整備工場での校正手順',0,'カメラ本体と取付けは変わりません。校正に使うソフトが変わらないことは確認します。'],['機能安全とSOTIFの分析',1,'危険に至る時間と、認識の限界条件を見直します。'],['AS-02 統合ECUの処理能力の60%',1,'新しい版が使う処理能力を確かめます。画面と合わせて枠を超えると、ほかの時間まで延びます。']],w=W('trace');
w.innerHTML=`<div class="tr">${it.map((x,i)=>`<label class="opt"><input type="checkbox" id="tc${i}"><span>${x[0]}<small></small></span></label>`).join('')}</div><div class="row"><button class="b">答えを確かめる</button></div><p role="status"></p>`;
it.forEach((_,i)=>keep($('#tc'+i),'tc'+i));
$('button',w).onclick=()=>{let m=0,o=0;it.forEach((x,i)=>{const c=$('#tc'+i).checked,g=!!x[1]===c,s=$('#tc'+i).nextSibling.lastChild;if(!g)x[1]?m++:o++;s.className=g?'hit':'miss';s.textContent=(g?'':x[1]?'見落とし。':'広げすぎ。')+x[2]});$('p',w).innerHTML=m+o?`<strong>見落とし${m}件、広げすぎ${o}件です。</strong>見落としは終盤の手戻りに、広げすぎは費用と日程に響きます。`:'<strong>過不足なく選べました。</strong>影響がないとした項目の根拠も読んでください。'}}

/* ---- 検証の方法と環境 ---- */
{const M=['試験','解析','実演','検査'],E=['SIL','HIL','テストコース','公道・走行データ'],it=[['SR-01 夜間に歩行者の3m以上手前で停止','試験','テストコース','停止位置は実際の光、路面、車両の動きで決まります。ばらつきの組み合わせは解析で補います。'],['CR-02 確定から0.24秒以内に制動を指令','試験','HIL','実ECUの処理時間と通信の遅れを、繰り返し正確に測れます。SILでは実ECUの時間が分かりません。'],['SR-02 規定の走行データ集による評価で、不要作動は10万kmに1回以下','解析','SIL','記録した大量の走行データを実ソフトに流して数えます。「試験」と分類する組織もあります。公道の実走で、データの偏りを確かめます。'],['SR-04 署名を検証できない更新を拒否','試験','HIL','壊れた署名や途中の電源断を、安全に繰り返し注入できます。']],w=W('plan');
w.innerHTML=it.map((x,i)=>`<h3>${x[0]}</h3><div class="row"><label>方法 <select id="pm${i}"><option value="">選ぶ</option>${M.map(m=>`<option>${m}</option>`).join('')}</select></label><label>環境 <select id="pe${i}"><option value="">選ぶ</option>${E.map(m=>`<option>${m}</option>`).join('')}</select></label></div><p class="fb" id="pf${i}" role="status"></p>`).join('');
it.forEach((x,i)=>{const a=$('#pm'+i),b=$('#pe'+i);keep(a,'pm'+i);keep(b,'pe'+i);const u=()=>{const f=$('#pf'+i);if(!a.value||!b.value){f.textContent='';return}const k=(a.value===x[1])+(b.value===x[2]);f.className='fb'+(k===2?'':' bad');f.innerHTML=`<b>${k===2?'適切な組み合わせです。':`この教材の例は「${x[1]}」と「${x[2]}」です。`}</b>${x[3]}`};a.addEventListener('change',u);b.addEventListener('change',u);u()})}

/* ---- 試験ケースの選択 ---- */
{const F=['30km/h','50km/h','60km/h','街灯あり','街灯なし','乾燥','ぬれ','横断する','歩道で立ち止まる'],C=[[0,3,5,7],[1,3,5,7],[1,4,5,7],[1,3,6,7],[2,3,5,7],[2,4,6,7],[1,3,5,8],[0,4,6,8],[2,3,5,8],[0,3,6,7]],w=W('cover');
w.innerHTML=`<div class="tr">${C.map((c,i)=>`<label class="opt"><input type="checkbox" id="cc${i}"><span>${c.map(x=>F[x]).join('、')}</span></label>`).join('')}</div><p id="cn" role="status"></p>`;C.forEach((_,i)=>keep($('#cc'+i),'cc'+i));
const u=()=>{const p=C.filter((_,i)=>$('#cc'+i).checked),n=p.length,miss=F.filter((_,i)=>!p.some(c=>c.includes(i))),base=$('#cc1').checked;C.forEach((_,i)=>$('#cc'+i).disabled=n>=6&&!$('#cc'+i).checked);
$('#cn').innerHTML=`<strong>${n}ケースを選択中。</strong>`+(miss.length?`まだ入っていない条件:${miss.join('、')}`:`9つの条件がすべて入りました。${base?'':'ただし、SR-01の条件そのもの(50km/h、街灯あり、乾燥、横断する)が入っていません。'}${n<6?`残り${6-n}ケースは、危険の大きい組み合わせや、基準に近い条件に使えます。`:''}条件を1回ずつ含むことと、組み合わせを網羅することは別です。残した組み合わせは、シミュレーションで補う計画を立ててください。`)};w.addEventListener('input',u);u()}

/* ---- 自己評価、記録、コピー ---- */
const SK=['解決策の奥にある目的と困りごとを聞き出せる','検証できる要求文を書ける','全体の目標を要素に配分し、理由を説明できる','立場の違う関係者の懸念を、決定の記録にまとめられる','変更の影響範囲をたどれる','検証と妥当性確認を分けて計画できる'];
W('self').innerHTML=SK.map((s,i)=>`<div class="sl" style="grid-template-columns:minmax(0,1fr) 6.5em"><label for="se${i}">${s}</label><select id="se${i}"><option value="">選ぶ</option><option>1</option><option>2</option><option>3</option></select></div>`).join('');SK.forEach((_,i)=>keep($('#se'+i),'se'+i));
const copy=async(el,st)=>{try{await navigator.clipboard.writeText(el.textContent);st.textContent='コピーしました。'}catch{const r=document.createRange();r.selectNodeContents(el);const s=getSelection();s.removeAllRanges();s.addRange(r);st.textContent='文章を選択しました。Ctrl+C(MacはCommand+C)でコピーしてください。'}};
$('#cprm').onclick=()=>copy($('#prm'),$('#prst'));
$('#mk').onclick=()=>{const v=k=>S.f[k]||'(未記入)';let o='# システムズ・エンジニアリング 実践編の記録\n';L.filter(a=>a.dataset.p==='実践編').forEach(a=>{const q=$$('.ask',a);if(!q.length)return;o+=`\n## ${a.dataset.t}\n`;if(a.id==='p3')o+=[0,1,2].map(i=>`\n書き直した要求${i+1}\n${v('li'+i)}\n`).join('');if(a.id==='p4')o+=`\n選んだ配分\n検知距離${$('#bD').value}m、確定${$('#btc').value}秒、判断${$('#btd').value}秒、立上り${$('#btb').value}秒\n`;q.forEach(d=>o+=`\n${d.dataset.q}\n${v(d.id)}\n`)});o+='\n## 自己評価(1〜3)\n'+SK.map((s,i)=>`- ${s}:${v('se'+i)}`).join('\n');$('#rec').textContent=o;$('#rec').hidden=$('#cp').hidden=$('#dl').hidden=false};
$('#cp').onclick=()=>copy($('#rec'),$('#cpst'));
$('#dl').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([$('#rec').textContent],{type:'text/markdown'}));a.download='se-practice-record.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1e3)};
const mode=()=>{$$('[data-for]').forEach(x=>x.hidden=x.dataset.for!==S.mode);$$('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===S.mode))};$$('[data-mode]').forEach(b=>b.onclick=()=>{S.mode=b.dataset.mode;save();mode()});mode();
/* ---- あなたの現場 ---- */
// [場面, 切れているもの, 何が変わるか, 明日からの一歩, 関係する章]
const FIELD=[
['競合が「夜間対応」をうたったので、発表資料の言葉を「夜も安心」に強めた。発表の2週間前に、雨の夜は約束しない計画だと知らされ、資料を全部作り直した。計画の前提は開発の資料にあったが、言葉を変えた企画からは見えなかった。','範囲と数字。「雨の夜は対象外」という計画の前提が、発表の言葉を決める場に届いていなかった。','お客様への約束と、車ができることの範囲を、同じ表で見ながら決められる。言えないことが早く分かれば、伝え方も工夫できる。','次の企画書で、売りにしたい言葉の下に「どんな場面まで」を3つ書き、開発の人に見せる。',['a1','a2']],
['回生ブレーキと分担する前提で、摩擦ブレーキの部品を軽くした。計算は合っていた。ところが、電池を守るソフトが変わり、長い下り坂で使える回生の量が減った。熱の余裕が足りないと分かったのは、型を起こした後だった。','境目。電池の担当は、電池の中の影響を確かめていた。ブレーキの設計が頼る前提でもあることは、表のどこにも出ていなかった。','自分の設計が頼っている前提が見える。前提が変わる日も分かるので、必要な大きさや余裕を、自分の判断で決められる。','今の図面が頼っている「隣の部門の前提」を3つ書き、変わる予定がないかを聞く。',['a3','a4']],
['機能が1つ増えるたびに、ECUの処理、通信、電源の余裕が減る。離れた部署が画面に足した機能が、同じECUを使う自動ブレーキの処理まで遅らせていた。','範囲と数字。使ってよい量は初めに配っていたが、機能が増えるたびに残りを見直す人がいなかった。','余裕を全員の財産として配れる。足りなくなる時期を予測し、機能を足す前に、何をあきらめるかを話し合える。','処理能力、通信、電源の「全体」「使用ずみ」「約束ずみ」「残り」を、1枚の表にする。',['a3','a5']],
['要求が固まらないまま開発が始まり、納期だけは動かない。自分の担当を直すと、別のシステムの担当から「急に動きが変わった」と連絡が来る。どこまで影響するか、誰も一覧を持っていない。','目的と境目。誰のどんな困りごとを解くのかも、自分のソフトがどの機能とつながっているのかも、届いていなかった。','なぜ必要かが分かるので、書かれていない場面でも自分で判断できる。変更が来ても、守る所と変える所を分けられる。','次に受け取る要求1件について、「これがないと、誰がどんな場面で困りますか」と聞く。',['a1','a2']],
['開発評価の終盤。合格の線は、前の版のソフトで走って決めたものだった。画面のソフトを更新した後で止まる位置が変わり、その線のままでよいのか、何を試し直せばよいのか、急いで決めることになった。','範囲と数字、境目。合格の線が、どの版を前提にしたものかが書かれず、どの変更がどの試験に関係するかも見えなかった。','要求を書く日から参加し、測り方を一緒に決められる。試験は「もめる場」から「確かめる場」になる。','次の要求の読み合わせに出て、1件ずつ「何を測って、いくつなら合格ですか」と聞く。',['a2','a7']],
['車線を保つ機能がソフトで加わり、カメラの小さな角度のずれが、ハンドルの動きにまで響くようになった。角度を合わせる作業に20分と広い場所が必要だと、量産準備で分かった。ラインは1台1分で流れている。','境目。機能が加わったことは知っていたが、角度の前提が厳しくなったことは、工場まで届いていなかった。','組み立てる側の条件が、初めから要求に入る。設計が形を工夫できる時期に、工程の知恵を生かせる。','「設計に初めから知っておいてほしい工場の条件」を5つ書き、次の構想の会議に出す。',['a1','a4']],
['開発評価の終盤で見つかった、ブレーキの不具合。原因をたどると、離れた通信ソフトの設定値に行き着いた。なぜその値なのかは誰も知らず、「昔からそうだった」で調査が止まった。','理由。値は残っていたが、決めた理由と、変えてはいけない条件が残っていなかった。','決めた人がいなくても、理由と証拠までたどれる。発売前の限られた日数でも、直す所と確かめ直す範囲を早く決められる。','最近の不具合1件で、要求、決定の理由、試験のどこでつながりが途切れたかを印す。',['a8','a9']],
['別の会社が作る装置のソフトが変わり、見積もりずみの部品まで仕様が変わった。価格も納期もやり直しになった。取引先からは「どれが決まった数字ですか」と聞かれた。','範囲と数字。決まった値、仮の値、これから変わる値の区別が、社外に渡っていなかった。','変わりやすい所を先に伝えられる。取引先も、柔軟に作るか、待つかを選べる。互いの責任の境目もはっきりする。','次の見積もり依頼で、仕様を「決定」「仮」「未定」の3つに色分けしてもらう。',['a4','a10']],
['発売前の試乗会で、販売店の人に「なぜ今止まったの？」と聞かれ、答えられなかった。前の週に画面のソフトが更新され、作動の条件が変わっていた。説明の資料と整備の手順書は、仕上げの直前に作り直しになった。','目的と理由。変更の知らせは設計と評価で止まり、説明する人、整備する人には届いていなかった。','作動する条件と、できないことを、普段の言葉で説明できる。変更があれば、資料を直す時間があるうちに分かる。','今作っている説明資料が頼っている開発の数字を3つ書き、変わったら知らせてほしいと伝える。',['a1','a7']],
['部門ごとの報告は、ずっと「順調」だった。どのシステムも、単体では仕上がっていた。ところが開発評価の終盤、車両でつないだ週に、ソフトの食い違いが一度に出て、日程が崩れた。','境目。部門の中の進み具合は見えても、部門の間に残っている危険は、どの報告にも載っていなかった。','節目で「何が決まっていないか」が見える。人や日程を、手遅れになる前に動かせる。','次の会議で「進み具合」の前に、「まだ合意できていない境目は何ですか」を聞く。',['a10','a3']]];
const setField=i=>{S.field=i;save();$$('[data-f]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.f===i));$$('.mine').forEach(m=>{const h=HOW[m.closest('article').id].f;m.innerHTML=`<label>領域 <select>${i==null?'<option value="">選ぶ</option>':''}${FIELDS.map((f,j)=>`<option value="${j}"${j===i?' selected':''}>${f}</option>`).join('')}</select></label>${i==null?'<p class="note">領域を選ぶと、この章で特に見てほしい所が出ます。選んだ領域は、ほかの章でも使います。</p>':`<p class="tip">${h[i]}</p>`}`;$('select',m).onchange=e=>{setField(+e.target.value);$('select',m).focus()}});
 const o=$('#fo');if(i==null){o.innerHTML='';return}const F=FIELD[i],n=['困っているとき','つながったあと'];
 o.innerHTML=`<h3 tabindex="-1">${FIELDS[i]}</h3><div class="manga two">${[0,1].map(b=>`<div><p><b>${n[b]}</b></p>${cellHtml('',['f-'+i+'ab'[b]],koe(i,b)).replace(/data-v="[^"]*"/,`data-v="f-${i}${'ab'[b]}"`)}</div>`).join('')}</div><dl class="card">${['よくある場面','切れているもの','何が変わるか','明日からの一歩'].map((t,j)=>`<div><dt>${t}</dt><dd>${F[j]}</dd></div>`).join('')}</dl><p class="use"><b>くわしく学ぶ章</b>${F[4].map(c=>`<a href="#${c}">${title(c)}</a>`).join('')}</p>`;
 $$('.cell',o).forEach(c=>c.onclick=()=>play(vs(c)))};
W('field').innerHTML=`<div class="pick" role="group" aria-label="領域">${FIELDS.map((f,i)=>`<button type="button" data-f="${i}">${f}</button>`).join('')}</div><div id="fo"></div>`;
W('field').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b)return;halt();setField(+b.dataset.f);$('#fo').scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
setField(S.field??null);

/* ---- 以前と今のつながり ---- */
// 影響: [届く先, 理由, 思いがけない所なら1]
{const N=['カメラ','ブレーキ','動力・電池','ハンドル','空調','画面・ナビ','通信・更新','メーター・警報'],
B=[[[5,'後ろの映像の映り方が変わります。']],[[7,'警告灯のつき方が変わります。']],[[4,'エンジンの力で冷房を動かしていたため、冷え方が変わります。'],[7,'回転数や水温の表示が変わります。']],[[2,'油圧で軽くする仕組みが、エンジンの力を使います。']],[[2,'冷房を強めると、エンジンの負担が増えます。']],[],[],[]],
A=[[[1,'自動ブレーキが始まる時期が変わります。'],[3,'車線を保つ支援の動きが変わります。'],[7,'警報が鳴る回数が変わります。'],[2,'前の車に合わせた減速が変わり、電池に戻る電気の量も変わります。',1]],
[[2,'モーターでの減速との分担が変わり、走れる距離に響きます。'],[3,'横すべりを抑える制御の前提が変わります。'],[7,'警告の条件が変わります。'],[0,'止まれる距離が変わるので、もっと遠くから見つける必要が出ます。',1]],
[[1,'満充電ではモーターで減速できず、ブレーキの負担が増えます。'],[4,'電池を冷やすため、冷房の力を分け合います。'],[5,'走れる距離の表示と、充電の案内が変わります。'],[6,'電池の残りが少ないと、ソフトの更新を始められないことがあります。',1]],
[[1,'危険を避けるとき、ブレーキとの力の合わせ方が変わります。'],[7,'手を離したときの警告が変わります。'],[0,'車の向きの変わり方が違い、進む先の読み方を合わせ直します。',1]],
[[2,'使う電気が増え、走れる距離が変わります。'],[5,'充電の案内が変わります。',1],[1,'電池を冷やす力が足りないと、モーターでの減速が弱まり、ブレーキの出番が増えます。',1]],
[[6,'地図を取り込む通信の量が変わります。'],[2,'目的地に合わせて電池を温める時期が変わります。',1],[0,'同じコンピューターを使う場合、認識の処理が遅れるおそれがあります。',1],[1,'地図の情報で減速を始める時期が変わります。',1]],
[[5,'画面の機能が変わります。'],[0,'人の見つけ方が、更新で変わります。'],[1,'効き方の設定が、更新で変わります。'],[2,'やり取りの順番が変わると、動力の制御が始まる時期がずれるおそれがあります。',1]],
[[5,'同じ画面と処理能力を分け合います。'],[1,'警報が遅れると、運転者がブレーキを踏むのも遅れます。',1]]],
none=['','','','','','ほかのシステムは、そのまま使えました。','以前の多くの車には、なかった仕組みです。','表示が変わるだけで、ほかの働きはそのままでした。'],
w=W('web'),XY=[[190,26],[318,80],[318,170],[318,260],[190,314],[62,260],[62,170],[62,80]];let k=5,era=0;
w.innerHTML=`<div class="seg" role="group" aria-label="時代"><button type="button" data-e="0">以前</button><button type="button" data-e="1">今</button></div><svg class="fig web" viewBox="0 0 380 340" aria-label="8つのシステムのつながり。箱を選ぶと影響する所が出ます"></svg><p role="status"></p><ul class="eff"></ul><p class="note">考え方を示すための例です。実際のつながりは車種によって違います。</p>`;
const u=()=>{const E=era?A:B,e=E[k],hit=Object.fromEntries(e.map(x=>[x[0],x])),lines=new Set;E.forEach((r,i)=>r.forEach(x=>lines.add([i,x[0]].sort().join())));
$$('[data-e]',w).forEach((b,i)=>b.setAttribute('aria-pressed',i===era));
$('svg',w).innerHTML=[...lines].map(t=>{const[a,b]=t.split(',');return `<path d="M${XY[a]}L${XY[b]}" stroke="var(--mut)" stroke-width="1.5" opacity=".55"/>`}).join('')+e.map(x=>`<path d="M${XY[k]}L${XY[x[0]]}" stroke="${x[2]?'#e0243a':'var(--link)'}" stroke-width="5"/>`).join('')+N.map((n,i)=>{const h=hit[i],f=i===k?'#ffd23f':h?(h[2]?'#c81e2b':'#0a4da3'):'var(--bg)',c=i===k?'#14171a':h?'#fff':'var(--ink)';return `<g data-n="${i}" tabindex="0" role="button" aria-pressed="${i===k}" aria-label="${n}を変える"><rect x="${XY[i][0]-58}" y="${XY[i][1]-22}" width="116" height="44" rx="6" style="fill:${f};stroke:var(--ink);stroke-width:${i===k?3:1.5}"/><text x="${XY[i][0]}" y="${XY[i][1]+5}" text-anchor="middle" font-size="14.5" font-weight="700" style="fill:${c}">${n}</text></g>`}).join('');
const far=e.filter(x=>x[2]).length;$('[role=status]',w).innerHTML=`<strong>${era?'今':'以前'}、「${N[k]}」を変えると、${e.length?`${e.length}か所に影響します。${far?`うち${far}か所は、思いもよらない所です。`:''}`:'影響はほとんど広がりません。'}</strong>${e.length?'':none[k]}`;
$('.eff',w).innerHTML=e.map(x=>`<li class="${x[2]?'far':''}"><b>${N[x[0]]}</b>${x[1]}</li>`).join('')};
const act=g=>{k=+g.dataset.n;u();$(`[data-n="${k}"]`,w).focus({preventScroll:true})};
w.onclick=e=>{const b=e.target.closest('[data-e]'),g=e.target.closest('[data-n]');if(b){era=+b.dataset.e;u()}else if(g)act(g)};
w.onkeydown=e=>{const g=e.target.closest('[data-n]');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();act(g)}};u()}

/* ---- 見つけた時期と、直すもの ---- */
{const G=[['替えると決める日',['カメラを選ぶ条件を1行足す'],'「今の整備工場の広さで校正できること」を、選ぶ条件に加えれば終わりです。'],['設計の途中',['カメラの取付けの図面','校正の方法','関係する部門との配分'],'まだ物はありません。図面と約束の描き直しで済みますが、考え直す人が増えます。'],['部品を作った後',['作った部品とソフト','取引先との契約と納期'],'社外の人の仕事もやり直しになります。'],['試作車の試験',['取付け金具の型','終えた試験のやり直し','発売までの日程'],'型、試験、日程が一緒に動きます。ほかの機能の試験も待つことになります。'],['開発評価の終盤',['量産用の型と設備','整備工場へ配る手順書','ほかの機能の試験と仕上げ'],'発売が目の前です。直す時間が足りず、関係のなかった部門の仕上げまで止まります。']],w=W('late');
w.innerHTML=`<div class="pick" role="group" aria-label="気づいた時期">${G.map((g,i)=>`<button type="button" data-g="${i}">${g[0]}</button>`).join('')}</div><div class="pile"></div><p role="status"></p><p class="note">架空の例です。直す費用が何倍になるかは製品によって違うため、ここでは倍率ではなく、直すものの種類で示しています。</p>`;
const u=k=>{$$('[data-g]',w).forEach((b,i)=>b.setAttribute('aria-pressed',i===k));$('.pile',w).innerHTML=G.slice(0,k+1).map((g,i)=>`<div class="${i===k?'now':''}"><span>${g[0]}</span>${g[1].map(x=>`<i>${x}</i>`).join('')}</div>`).join('');const n=G.slice(0,k+1).reduce((s,g)=>s+g[1].length,0);$('[role=status]',w).innerHTML=`<strong>直すものは${n}種類です。</strong>${G[k][2]}`};
w.onclick=e=>{const b=e.target.closest('[data-g]');if(b)u(+b.dataset.g)};u(0)}

/* ---- 全体地図 ---- */
{const w=W('map');w.innerHTML=mapHtml((m,i)=>`<button type="button" data-m="${i}">${m[1]}</button>`)+'<div class="zone" id="mo" aria-live="polite"></div>';
const u=k=>{const m=MAP[k];$$('[data-m]',w).forEach((b,i)=>b.setAttribute('aria-pressed',i===k));$('#mo').innerHTML=`<h3>${m[1]}</h3><dl class="card"><div><dt>何のため</dt><dd>${m[2]}</dd></div><div><dt>受け取る</dt><dd>${m[3]}</dd></div><div><dt>渡す</dt><dd>${m[4]}</dd></div><div><dt>渡す先</dt><dd>${m[5]}</dd></div></dl><p class="use"><b>くわしく</b><a href="#${m[0]}">${title(m[0])}</a></p>`};
w.onclick=e=>{const b=e.target.closest('[data-m]');if(b)u(+b.dataset.m)};u(0)}

$$('table.stack').forEach(t=>{const h=$$('thead th',t).map(x=>x.textContent);$$('tbody tr',t).forEach(r=>[...r.children].forEach((c,i)=>c.dataset.l=h[i]||''))});
route();
}
