/* ---------- 音声プレーヤー（音声付き版で追加） ----------
   VOICE[章id] = [{k:キー, w:話者, t:字幕, d:秒}]   音声は audio/<キー>.mp3
   確認クイズは「問題→選択肢→考える時間」で止まり、答えを選ぶと正解と解説を読む。答える前に正解は再生・表示しない */
const VNAME={n:"ナレーション",k:"ひかり",s:"雷堂先輩"};
const VP={speed:1,auto:true,pos:{}};
try{Object.assign(VP,JSON.parse(localStorage.getItem("lv-elearn-voice")||"{}"));}catch(e){}
const vSave=()=>{try{localStorage.setItem("lv-elearn-voice",JSON.stringify(VP));}catch(e){}};
const VI={play:'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 2l14 8-14 8z"/></svg>',pause:'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 2h5v16H3zM12 2h5v16h-5z"/></svg>',
  prev:'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 2h3v16H2zM18 2v16L6 10z"/></svg>',next:'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M15 2h3v16h-3zM2 2v16l12-8z"/></svg>'};
document.body.insertAdjacentHTML("beforeend",`<div class="vbar" id="vbar" role="region" aria-label="音声プレーヤー" hidden><div class="vin">
 <div class="vbtns"><button type="button" id="vprev" aria-label="前のセリフ">${VI.prev}</button><button type="button" id="vplay" aria-label="再生">${VI.play}</button><button type="button" id="vnext" aria-label="次のセリフ">${VI.next}</button></div>
 <div class="vcap"><b id="vwho"></b><span id="vtext"></span></div>
 <div class="vopts"><button type="button" id="vspd"></button><button type="button" id="vauto">自動で次の章へ</button></div>
 <div class="vseek"><i id="vfill"></i></div></div></div>`);
const ve=id=>document.getElementById(id);
const V={ch:null,key:null,playing:false,wait:null,ans:new Set(),used:false,tm:0,au:new Audio()};
V.au.preload="auto";
const vq=k=>{const m=k.match(/_q(\d+)_([qowae])$/);return m?{n:+m[1],p:m[2]}:null;};
/* いま再生してよい行。答える前は正解と解説を、答えた後は「考えてみよう」を除く */
function vList(){return (VOICE[V.ch]||[]).filter(x=>{const q=vq(x.k);return !q||(V.ans.has(q.n)?q.p!=="w":q.p!=="a"&&q.p!=="e");});}
const vHas=k=>(VOICE[V.ch]||[]).some(x=>x.k===k);  /* 声のない行（remake.py --mute）は再生しない */
const vIdx=L=>Math.max(0,L.findIndex(x=>x.k===V.key));
function vTarget(k){
  const s=k.slice(V.ch.length+1),$=x=>main.querySelector(x);let m;
  if(V.ch==="top"){if(s==="a1")return main.querySelectorAll(".cast")[0];if(s==="a2"||s==="a3")return main.querySelectorAll(".cast")[1];if(s==="b1")return $(".step");if(s==="b2")return $(".card");return $(".cover-hero h1");}
  if(s==="t")return $(".chap-head");
  if(m=s.match(/^p(\d+)_(n|b(\d+))$/)){const p=main.querySelectorAll(".panel")[+m[1]];return m[2]==="n"?p.querySelector(".narr"):p.querySelectorAll(".bub")[+m[3]];}
  if(s==="l")return $(".points h3");
  if(m=s.match(/^l(\d+)$/))return main.querySelectorAll(".points li")[+m[1]];
  if(m=vq(k)){const c=ve("cq"+m.n);return c.querySelector({q:".qt",o:".opts",w:".opts",a:".exp",e:".exp"}[m.p]);}
  return $(".cert");
}
function vShow(scroll){
  const L=vList(),i=vIdx(L),x=L[i];ve("vbar").hidden=!x;
  main.querySelectorAll(".speaking").forEach(e=>e.classList.remove("speaking"));if(!x)return;
  ve("vwho").textContent=`${VNAME[x.w]}　${i+1} / ${L.length}`;ve("vtext").textContent=x.t;
  ve("vplay").innerHTML=V.playing?VI.pause:VI.play;ve("vplay").setAttribute("aria-label",V.playing?"一時停止":"再生");
  ve("vprev").disabled=i===0;ve("vnext").disabled=i===L.length-1;
  ve("vspd").textContent=VP.speed+"倍";ve("vspd").setAttribute("aria-label",`再生の速さ ${VP.speed}倍`);ve("vauto").setAttribute("aria-pressed",VP.auto);
  const sb=ve("vstartb");if(sb)sb.textContent=V.playing?"一時停止":i?"続きから聞く":"音声で聞く";
  if(!V.playing)return;
  const t=vTarget(x.k);if(!t)return;t.classList.add("speaking");
  if(!scroll)return;
  const top=16,bot=innerHeight-ve("vbar").offsetHeight-16,box=t.closest(".panel")||t.closest(".q")||t;
  const el=box.getBoundingClientRect().height<=bot-top?box:t,r=el.getBoundingClientRect();
  if(r.top<top||r.bottom>bot)scrollTo({top:scrollY+(r.height>bot-top?r.top-top:r.top-(top+(bot-top-r.height)/2)),behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"instant":"smooth"});
}
const vMsg=t=>{ve("vtext").textContent=t;};
function vLoad(){V.au.src="audio/"+V.key+".mp3";V.au.defaultPlaybackRate=V.au.playbackRate=VP.speed;ve("vfill").style.width="0";}
function vPause(){clearTimeout(V.tm);V.playing=false;V.au.pause();vShow();}
function vPlay(){
  const L=vList();if(!L.length)return;clearTimeout(V.tm);
  // 答えを待っている問題で再生を押したら、その問題をもう一度読む
  if(V.wait!==null){const k=`${V.ch}_q${V.wait}_q`;V.wait=null;V.key=k;vLoad();}
  if(!V.au.src.endsWith("/"+V.key+".mp3"))vLoad();
  V.playing=V.used=true;vShow(true);
  V.au.play().catch(e=>{if(e.name==="AbortError")return;V.playing=false;vShow();vMsg(e.name==="NotAllowedError"?"再生ボタンを押すと、音声が始まります。":"音声を読み込めませんでした。もう一度、再生ボタンを押してください。");});
  const n=L[vIdx(L)+1];if(n){V.pre=new Audio();V.pre.preload="auto";V.pre.src="audio/"+n.k+".mp3";}
}
function vGo(key,play){
  clearTimeout(V.tm);V.wait=null;V.key=key;VP.pos[V.ch]=key;vSave();V.au.pause();vLoad();
  if(play)vPlay();else{V.playing=false;vShow();}
}
V.au.addEventListener("timeupdate",()=>{if(V.au.duration)ve("vfill").style.width=V.au.currentTime/V.au.duration*100+"%";});
V.au.addEventListener("ended",()=>{
  if(!V.playing)return;
  const L=vList(),i=vIdx(L),q=vq(V.key),n=L[i+1];
  if(q&&q.p==="w"){vPause();V.wait=q.n;vMsg("答えを選んでください。選ぶと、正解と解説を読み上げます。");return;}
  if(n){V.tm=setTimeout(()=>vGo(n.k,true),n.w===L[i].w?350:550);return;}
  const ci=CH.findIndex(c=>c.id===V.ch),next=V.ch==="top"?CH[0]:CH[ci+1],left=ci>=0&&V.ans.size<CH[ci].quiz.length;
  delete VP.pos[V.ch];vSave();vPause();V.key=L[0].k;vLoad();
  if(V.ch==="test")vMsg("音声は終わりです。");
  else if(left)vMsg("この章の音声は終わりです。まだ答えていない問題があります。");
  else if(VP.auto&&next){vMsg("次の章へ進みます。");V.tm=setTimeout(()=>{V.cont=true;location.hash=next.id;},1400);}
  else vMsg(next?"音声は終わりです。次の章へ進みましょう。":"全8章の音声が終わりました。修了テストへ進みましょう。");
});
/* 画面が変わったとき */
function vEnter(id){
  clearTimeout(V.tm);V.au.pause();V.playing=false;V.wait=null;V.ans=new Set();
  const cont=V.cont;V.cont=false;
  V.ch=id==="test"&&!state.done.test?null:id;
  const L=vList();if(!L.length){vShow();return;}
  V.key=L.some(x=>x.k===VP.pos[id])?VP.pos[id]:L[0].k;vLoad();
  if(id!=="test"){
    const min=Math.max(1,Math.round(VOICE[id].reduce((a,x)=>a+x.d,0)/60));
    const box=`<div class="vstart"><button type="button" class="btn pri" id="vstartb">音声で聞く</button><span>${id==="top"?"マンガのセリフ、各章のポイント、確認クイズを声で読み上げます。":`音声は約${min}分。読んでいる場所に黄色い印が付きます。吹き出しを押すと、そのセリフから聞けます。`}</span></div>`;
    const h=main.querySelector(".chap-head");if(h)h.insertAdjacentHTML("afterend",box);else main.insertAdjacentHTML("afterbegin",box);
    ve("vstartb").onclick=()=>V.playing?vPause():vPlay();
    main.querySelectorAll(".quiz .q").forEach((c,n)=>{
      if(!vHas(`${id}_q${n}_q`))return;
      c.querySelector(".opts").insertAdjacentHTML("beforebegin",'<button type="button" class="qv">問題を聞く</button>');
      c.querySelector(".qv").onclick=()=>vGo(`${id}_q${n}_${V.ans.has(n)?"a":"q"}`,true);
    });
  }
  vShow();if(cont)vPlay();
}
/* 確認クイズに答えたとき：音声で進めていた問題なら、そのまま解説を読む */
function vAnswered(n){
  const q=vq(V.key||""),now=V.wait===n||(V.playing&&q&&q.n===n);
  V.ans.add(n);if(!vHas(`${V.ch}_q${n}_q`)){vShow();return;}ve("cq"+n).querySelector(".qv").textContent="解説を聞く";
  if(now)vGo(`${V.ch}_q${n}_a`,true);
  else if(q&&q.n===n&&q.p==="w")vGo(`${V.ch}_q${n}_a`,false);else if(V.wait===null)vShow();
}
main.addEventListener("click",e=>{
  const b=e.target.closest(".page .bub,.page .narr");if(!b)return;
  const p=b.closest(".panel"),n=[...main.querySelectorAll(".panel")].indexOf(p);
  const k=`${V.ch}_p${n}_${b.classList.contains("narr")?"n":"b"+[...p.querySelectorAll(".bub")].indexOf(b)}`;if(vHas(k))vGo(k,true);
});
ve("vplay").onclick=()=>V.playing?vPause():vPlay();
ve("vprev").onclick=()=>{const L=vList();vGo(L[Math.max(0,vIdx(L)-1)].k,V.playing);};
ve("vnext").onclick=()=>{const L=vList();vGo(L[Math.min(L.length-1,vIdx(L)+1)].k,V.playing);};
ve("vspd").onclick=()=>{const S=[1,1.25,1.5,0.8];VP.speed=S[(S.indexOf(VP.speed)+1)%S.length];V.au.defaultPlaybackRate=V.au.playbackRate=VP.speed;vSave();ve("vspd").textContent=VP.speed+"倍";ve("vspd").setAttribute("aria-label",`再生の速さ ${VP.speed}倍`);};
ve("vauto").onclick=()=>{VP.auto=!VP.auto;vSave();ve("vauto").setAttribute("aria-pressed",VP.auto);};

