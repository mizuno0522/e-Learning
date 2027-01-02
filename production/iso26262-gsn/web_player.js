/* =========================================================
   音声プレーヤーと進み具合（音声付き版で追加）
   VOICE[章id] = [{k:キー, w:話者, t:字幕, d:秒}]   音声は audio/<キー>.mp3
   ========================================================= */
const VNAME={n:'ナレーション',ha:'ハルト',mi:'ミナミ',ku:'クロダ部長',ke:'ケン',li:'リン'};
const PKEY='fsbVoice.progress.v1';
const PROG={done:{},pos:{},last:null,quiz:null,speed:1,auto:true};
try{Object.assign(PROG,JSON.parse(localStorage.getItem(PKEY)||'{}'));}catch(e){}
const saveProg=()=>{try{localStorage.setItem(PKEY,JSON.stringify(PROG));}catch(e){}};
const ICON={play:'<svg viewBox="0 0 20 20"><path d="M4 2l14 8-14 8z"/></svg>',pause:'<svg viewBox="0 0 20 20"><path d="M3 2h5v16H3zM12 2h5v16h-5z"/></svg>',
  prev:'<svg viewBox="0 0 20 20"><path d="M2 2h3v16H2zM18 2v16L6 10z"/></svg>',next:'<svg viewBox="0 0 20 20"><path d="M15 2h3v16h-3zM2 2v16l12-8z"/></svg>'};
const STUDY=CHAPTERS.filter(c=>c.panels).map(c=>c.id).concat('quiz');
const V={ch:null,i:0,playing:false,au:new Audio()};
V.au.preload='auto';
const vq=id=>document.getElementById(id);
const vlist=()=>VOICE[V.ch]||[];

function markDone(id){if(STUDY.includes(id)&&!PROG.done[id]){PROG.done[id]=1;saveProg();renderToc(currentId);}}
function vTarget(k){
  const m=k.match(/_(t|l\d+|p(\d+)_(n|c|b(\d+)))$/);if(!m)return null;
  if(m[1]==='t')return $book.querySelector('.chead,.cover');
  if(m[1][0]==='l')return $book.querySelector('.lesson');
  const p=$book.querySelectorAll('.panel')[+m[2]];if(!p)return null;
  if(m[3]==='n')return p.querySelector('.narr');
  if(m[3]==='c')return p.querySelector('.gsnwrap');
  return p.querySelectorAll('.bub')[+m[4]];
}
function vShow(scroll){
  const L=vlist(),x=L[V.i];
  vq('vbar').hidden=!L.length;if(!x)return;
  vq('vwho').textContent=`${VNAME[x.w]}　${V.i+1} / ${L.length}`;
  vq('vtext').textContent=x.t;
  vq('vplay').innerHTML=V.playing?ICON.pause:ICON.play;
  vq('vplay').setAttribute('aria-label',V.playing?'一時停止':'再生');
  vq('vspd').textContent=PROG.speed+'倍';
  vq('vauto').setAttribute('aria-pressed',PROG.auto);
  const sb=vq('vstartb');if(sb)sb.textContent=V.playing?'一時停止':(V.i?'続きから聞く':'音声で聞く');
  $book.querySelectorAll('.speaking').forEach(e=>e.classList.remove('speaking'));
  if(V.playing){
    const t=vTarget(x.k);
    if(t){t.classList.add('speaking');
      if(scroll){const r=t.getBoundingClientRect(),top=70,bot=innerHeight-vq('vbar').offsetHeight-20;
        if(r.top<top||r.bottom>bot){const tall=r.height>bot-top;
          scrollTo({top:scrollY+(tall?r.top-top-20:r.top-(top+(bot-top-r.height)/2)),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});}}}
  }
}
function vLoad(){const x=vlist()[V.i];if(!x)return;V.au.src='audio/'+x.k+'.mp3';V.au.playbackRate=V.au.defaultPlaybackRate=PROG.speed;vq('vfill').style.width='0';}
function vPlay(){
  const x=vlist()[V.i];if(!x)return;
  if(!V.au.src.endsWith('/'+x.k+'.mp3'))vLoad();
  V.playing=true;vShow(true);
  V.au.play().catch(e=>{if(e.name==='AbortError')return;V.playing=false;vShow();
    vq('vtext').textContent=e.name==='NotAllowedError'?'再生ボタンを押すと、音声が始まります。':'音声を読み込めませんでした。もう一度、再生ボタンを押してください。';});
  const n=vlist()[V.i+1];if(n){V.pre=new Audio();V.pre.preload='auto';V.pre.src='audio/'+n.k+'.mp3';}
}
function vPause(){clearTimeout(V.tm);V.playing=false;V.au.pause();vShow();}
function vGo(i,play){
  clearTimeout(V.tm);const L=vlist();V.i=Math.max(0,Math.min(i,L.length-1));
  PROG.pos[V.ch]=V.i;PROG.last=V.ch;saveProg();V.au.pause();vLoad();
  if(play)vPlay();else vShow();
}
V.au.addEventListener('timeupdate',()=>{if(V.au.duration)vq('vfill').style.width=V.au.currentTime/V.au.duration*100+'%';});
V.au.addEventListener('ended',()=>{
  if(!V.playing)return;
  const L=vlist(),cc=CHAPTERS.find(c=>c.id===V.ch);
  // 演習が話の途中にあるとき（後半のコマがある話）は、演習の前でいったん止める
  const pn=x=>{const m=x&&x.k.match(/_p(\d+)_/);return m?+m[1]:-1;};
  if(cc&&cc.lab&&cc.panels2&&pn(L[V.i])<cc.panels.length&&pn(L[V.i+1])>=cc.panels.length){V.playing=false;vGo(V.i+1,false);vq('vtext').textContent='ここで「やってみよう」を試してみましょう。再生ボタンを押すと、話の続きが始まります。';return;}
  if(V.i<L.length-1){const same=L[V.i+1].w===L[V.i].w;V.tm=setTimeout(()=>vGo(V.i+1,true),same?350:550);return;}
  const id=V.ch;PROG.pos[id]=0;saveProg();markDone(id);
  const ch=CHAPTERS.find(c=>c.id===id),nx=CHAPTERS[CHAPTERS.indexOf(ch)+1];
  V.i=0;vPause();vLoad();
  // 演習のある話は、手を動かしてから進めるように止める
  if(PROG.auto&&nx&&VOICE[nx.id]&&!ch.lab){V.tm=setTimeout(()=>{go(nx.id);vPlay();},1200);}
  else vq('vtext').textContent=ch.lab?'この話の音声は終わりです。「やってみよう」を試してから、次の話へ進みましょう。':'この章の音声は終わりです。';
});

/* 表紙の進み具合 */
function progressBox(){
  const n=STUDY.filter(i=>PROG.done[i]).length,next=STUDY.find(i=>!PROG.done[i]);
  return `<div class="goalsbox" id="pbox"><h3>学習の進み具合</h3><div>${n} / ${STUDY.length} 完了</div>
   <div class="pbar"><i style="width:${n/STUDY.length*100}%"></i></div>
   ${n===STUDY.length?`<p class="pfin">すべて完了しました。おつかれさまでした！${PROG.quiz?`（確認テスト 最高 ${PROG.quiz.best} / ${PROG.quiz.of} 問正解）`:''}</p>`:''}
   <ul class="plist">${STUDY.map(id=>{const c=CHAPTERS.find(x=>x.id===id),d=PROG.done[id],L=VOICE[id],s=L?Math.round(L.reduce((a,x)=>a+x.d,0)/60*2)/2:0;
     const st=d?(id==='quiz'&&PROG.quiz?`完了　最高 ${PROG.quiz.best}/${PROG.quiz.of}`:'完了'):PROG.pos[id]?'途中':(id===next?'次はここ':'まだ');
     return `<li><button class="${d?'done':id===next?'now':''}" data-go="${id}"><span>${c.menu}${c.title?'　'+c.title:''}${s?`<br><small>音声 約${s}分</small>`:''}</span><span class="st">${st}</span></button></li>`;}).join('')}</ul>
   <p style="margin:10px 0 0;font-size:12.5px;color:#555">各話は、音声を最後まで聞くか、ページの下まで読むと「完了」になります。記録は、お使いのブラウザの中だけに保存されます。</p>
   ${n?'<button class="btn alt" id="preset" style="margin-top:8px;font-size:13px">記録を消してはじめから</button>':''}</div>`;
}
function vEnter(id){
  clearTimeout(V.tm);V.au.pause();V.playing=false;V.ch=id;V.armed=false;
  const L=vlist();V.i=Math.min(PROG.pos[id]||0,Math.max(0,L.length-1));
  document.body.style.setProperty('--x','0');
  if(id==='cover'){
    const g=$book.querySelector('.goalsbox');g.insertAdjacentHTML('beforebegin',progressBox());
    const rs=vq('preset');if(rs)rs.onclick=()=>{if(rs.dataset.ok){PROG.done={};PROG.pos={};PROG.quiz=null;PROG.last=null;saveProg();go('cover');}else{rs.dataset.ok=1;rs.textContent='もう一度押すと、記録を消します';}};
    const nx=STUDY.find(i=>!PROG.done[i]),b=$book.querySelector('.start .btn');
    if(b&&Object.keys(PROG.done).length&&nx){b.dataset.go=nx;b.textContent='続きから読む →';}
  }else if(L.length){
    $book.querySelector('.chead').insertAdjacentHTML('afterend','<div class="vstart"><button class="btn" id="vstartb">音声で聞く</button><span>読んでいる場所が黄色い枠で示されます。吹き出しを押すと、そのセリフから聞けます。</span></div>');
    vq('vstartb').onclick=()=>V.playing?vPause():vPlay();
    PROG.last=id;saveProg();
  }
  if(L.length)vLoad();
  vShow();
  setTimeout(()=>{V.armed=true;},600);
}
/* 下まで読んだら完了 */
addEventListener('scroll',()=>{if(V.armed&&V.ch!=='quiz'&&scrollY>200&&innerHeight+scrollY>=document.documentElement.scrollHeight-160)markDone(V.ch);},{passive:true});
/* 吹き出しを押すと、そこから再生（略語の説明は元のまま） */
$book.addEventListener('click',e=>{
  const b=e.target.closest('.panel .bub');if(!b||e.target.closest('.ab'))return;
  const ps=[...$book.querySelectorAll('.panel')],p=b.closest('.panel');
  const k=`${V.ch}_p${ps.indexOf(p)}_b${[...p.querySelectorAll('.bub')].indexOf(b)}`,i=vlist().findIndex(x=>x.k===k);
  if(i>=0)vGo(i,true);
});
document.body.insertAdjacentHTML('beforeend',`<div class="vbar" id="vbar" role="region" aria-label="音声プレーヤー" hidden><div class="vin">
 <div class="vbtns"><button id="vprev" aria-label="前のセリフ">${ICON.prev}</button><button id="vplay" aria-label="再生">${ICON.play}</button><button id="vnext" aria-label="次のセリフ">${ICON.next}</button></div>
 <div class="vcap"><b id="vwho"></b><span id="vtext"></span></div>
 <div class="vopts"><button id="vspd" aria-label="再生の速さ"></button><button id="vauto" title="章の終わりで次の章へ進む">自動で次へ</button></div>
 <div class="vseek"><i id="vfill"></i></div></div></div>`);
vq('vplay').onclick=()=>V.playing?vPause():vPlay();
vq('vprev').onclick=()=>vGo(V.i-1,V.playing);
vq('vnext').onclick=()=>vGo(V.i+1,V.playing);
vq('vspd').onclick=()=>{const S=[1,1.25,1.5,0.8];PROG.speed=S[(S.indexOf(PROG.speed)+1)%S.length];V.au.playbackRate=V.au.defaultPlaybackRate=PROG.speed;saveProg();vShow();};
vq('vauto').onclick=()=>{PROG.auto=!PROG.auto;saveProg();vShow();};
