/* 音声プレーヤー。VOICE[話] = [{k:キー, w:話者, t:字幕, d:秒}]（voice.js）。声は audio/<キー>.mp3
   声のない話ではプレーヤーを出さない。index.html からは vEnter（話を移る前）と vRender（描いた後）を呼ぶ */
const VNAME={n:'ナレーション',m:'ミユ',s:'品田先生'};
const VKEY='qc7sim-voice', VS={pos:{},speed:1};
try{Object.assign(VS,JSON.parse(localStorage.getItem(VKEY)||'{}'));}catch(e){}
const vSave=()=>{try{localStorage.setItem(VKEY,JSON.stringify(VS));}catch(e){}};
const VI={play:'<svg viewBox="0 0 20 20"><path d="M4 2l14 8-14 8z"/></svg>',pause:'<svg viewBox="0 0 20 20"><path d="M3 2h5v16H3zM12 2h5v16h-5z"/></svg>',
  prev:'<svg viewBox="0 0 20 20"><path d="M2 2h3v16H2zM18 2v16L6 10z"/></svg>',next:'<svg viewBox="0 0 20 20"><path d="M15 2h3v16h-3zM2 2v16l12-8z"/></svg>'};
const V={ch:null,i:0,playing:false,au:new Audio(),msg:'',tm:0};
V.au.preload='auto';
const vq=id=>document.getElementById(id), vlist=()=>VOICE[V.ch]||[];

document.body.insertAdjacentHTML('beforeend',`<div class="vplayer" id="vbar" role="region" aria-label="音声プレーヤー" hidden><div class="vin">
 <div class="vbtns"><button id="vprev" aria-label="前へ">${VI.prev}</button><button id="vplay" aria-label="再生">${VI.play}</button><button id="vnext" aria-label="次へ">${VI.next}</button></div>
 <div class="vcap"><b id="vwho"></b><span id="vtext"></span></div>
 <button id="vspd" aria-label="再生の速さ"></button>
 <div class="vseek"><i id="vfill"></i></div></div></div>`);

function vShow(scroll){
  const L=vlist(), x=L[V.i];
  vq('vbar').hidden=!x; document.body.classList.toggle('hasv',!!x); if(!x) return;
  vq('vwho').textContent=`${VNAME[x.w]}　${V.i+1} / ${L.length}`;
  vq('vtext').textContent=V.msg||x.t;
  vq('vplay').innerHTML=V.playing?VI.pause:VI.play; vq('vplay').setAttribute('aria-label',V.playing?'一時停止':'再生');
  vq('vspd').textContent=VS.speed+'倍';
  const b=vq('vstartb'); if(b) b.textContent=V.playing?'一時停止':V.i?'続きから聞く':'音声で聞く';
  document.querySelectorAll('.speaking').forEach(e=>e.classList.remove('speaking'));
  const t=V.playing&&document.querySelector(`[data-k="${x.k}"]`); if(!t) return;
  t.classList.add('speaking');
  if(scroll){ const r=(t.closest('.panel')||t).getBoundingClientRect(), bot=innerHeight-vq('vbar').offsetHeight-16;
    if(r.top<12||r.bottom>bot) scrollTo({top:Math.max(0,scrollY+r.top-Math.max(16,(bot-r.height)/2)),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'}); }
}
function vLoad(){ const x=vlist()[V.i]; if(!x) return; V.au.src='audio/'+x.k+'.mp3'; V.au.playbackRate=V.au.defaultPlaybackRate=VS.speed; vq('vfill').style.width='0'; }
function vPlay(){
  const x=vlist()[V.i]; if(!x) return;
  if(!V.au.src.endsWith('/'+x.k+'.mp3')) vLoad();
  V.playing=true; V.msg=''; vShow(true);
  V.au.play().catch(e=>{ if(e.name==='AbortError') return; V.playing=false;
    V.msg=e.name==='NotAllowedError'?'再生ボタンを押すと、音声が始まります。':'音声を読み込めませんでした。もう一度、再生ボタンを押してください。'; vShow(); });
  const n=vlist()[V.i+1]; if(n){ V.pre=new Audio(); V.pre.preload='auto'; V.pre.src='audio/'+n.k+'.mp3'; }
}
function vPause(){ clearTimeout(V.tm); V.playing=false; V.au.pause(); vShow(); }
function vGo(i,play){
  clearTimeout(V.tm); V.msg=''; V.i=Math.max(0,Math.min(i,vlist().length-1)); VS.pos[V.ch]=V.i; vSave();
  V.au.pause(); vLoad(); if(play) vPlay(); else vShow();
}
V.au.addEventListener('timeupdate',()=>{ if(V.au.duration) vq('vfill').style.width=V.au.currentTime/V.au.duration*100+'%'; });
V.au.addEventListener('ended',()=>{
  if(!V.playing) return; const L=vlist();
  if(V.i<L.length-1){ V.tm=setTimeout(()=>vGo(V.i+1,true),L[V.i+1].w===L[V.i].w?350:550); return; }
  // 話の終わり：手を動かしてから進むように、自動では次へ移らない
  V.playing=false; V.i=0; VS.pos[V.ch]=0; vSave(); vLoad();
  V.msg=V.ch==='summary'?'音声は終わりです。確認テストに挑戦しましょう。':'この話の音声は終わりです。「やってみよう」を動かしてから、次の話へ進みましょう。';
  vShow();
});
function vEnter(id){ if(id===V.ch) return; clearTimeout(V.tm); V.au.pause(); V.playing=false; V.msg=''; V.ch=id; V.i=Math.min(VS.pos[id]||0,Math.max(0,vlist().length-1)); vLoad(); }
function vRender(){
  const m=document.getElementById('main'), L=vlist(), h=m.querySelector('.ep-head');
  L.forEach(x=>{ const e=m.querySelector(`[data-k="${x.k}"]`); if(e) e.classList.add('v'); });
  h.insertAdjacentHTML('afterend',L.length?'<div class="vstart"><button class="btn pri" id="vstartb"></button><span>読んでいる場所に色が付きます。セリフや文を押すと、そこから聞けます。</span></div>':'<div class="vstart">この話の音声は準備中です。</div>');
  if(L.length) vq('vstartb').onclick=()=>V.playing?vPause():vPlay();
  vShow();
}
document.getElementById('main').addEventListener('click',e=>{ const t=e.target.closest('[data-k].v'); if(!t||String(getSelection())) return; const i=vlist().findIndex(x=>x.k===t.dataset.k); if(i>=0) vGo(i,true); });
vq('vplay').onclick=()=>V.playing?vPause():vPlay();
vq('vprev').onclick=()=>vGo(V.i-1,V.playing);
vq('vnext').onclick=()=>vGo(V.i+1,V.playing);
vq('vspd').onclick=()=>{ const S=[1,1.25,1.5,0.8]; VS.speed=S[(S.indexOf(VS.speed)+1)%S.length]; V.au.playbackRate=V.au.defaultPlaybackRate=VS.speed; vSave(); vShow(); };
