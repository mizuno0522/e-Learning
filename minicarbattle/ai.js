// 実践編 16・17 章の、小さな AI（ブラウザの中で本当に学習する）。入力 7 個 → 出力 2 個（ハンドル、速さ）
// 入力: 線からのずれ、向きのずれ、いまの速さ、0.3 / 0.6 / 1.0 / 1.5 m 先の曲がり具合
const AIK=[.3,.6,1,1.5];
function aiIn(p,i,x,y,th,v){const[b]=near(p,i,x,y),q=p.P[b],e=Math.atan2(Math.sin(th-q.th),Math.cos(th-q.th)),d=-(x-q.x)*Math.sin(q.th)+(y-q.y)*Math.cos(q.th);return[d*5,e*2,v-1.5,...AIK.map(a=>{const j=b+Math.round(a/p.ds);let s=0;for(let k=-2;k<3;k++)s+=p.P[(j+k+p.n)%p.n].k;return s/5*.7})]}
// お手本を集める。wide: 線からのずれ（m）。0.03 なら上手な走りだけ、0.25 なら外れた所からの戻り方も入る
function aiData(set,n,wide,seed=1){const m=runNew(full(set),seed),r=rng(seed*31+7),X=[],Y=[];for(let k=0;k<n;k++){const i=r()*m.p.n|0,q=m.p.P[i],d=wide*clamp(gauss(r),-2,2),e=wide*1.6*clamp(gauss(r),-2,2),x=q.x-Math.sin(q.th)*d,y=q.y+Math.cos(q.th)*d;if(wallDist(x,y)<.1)continue;const v=clamp(m.p.v[i]+gauss(r)*.2,.3,4);m.i=i;m.v=v;const c=follow(m,x,y,q.th+e);X.push(aiIn(m.p,i,x,y,q.th+e,v));Y.push([clamp(c.steer,-JR.smax,JR.smax)/.3,c.speed-1.5])}return{X,Y}}
// 重みを持つ層をならべる。h: 中の層の大きさ（[] なら直線だけの AI）
function aiNew(h,seed=1){const r=rng(seed*977+5),L=[7,...h,2],W=[];for(let l=0;l<L.length-1;l++){const a=L[l],b=L[l+1],w=new Float32Array((a+1)*b);for(let k=0;k<w.length;k++)w[k]=gauss(r)*Math.sqrt(1/a)*((k+1)%(a+1)?1:0);W.push(w)}return{L,W,M:W.map(w=>new Float32Array(w.length)),V:W.map(w=>new Float32Array(w.length)),t:0,r}}
const aiSize=n=>n.W.reduce((a,w)=>a+w.length,0);
function aiRun(n,x,keep){let a=x;const A=[a];for(let l=0;l<n.W.length;l++){const I=n.L[l],O=n.L[l+1],w=n.W[l],o=new Array(O);for(let j=0;j<O;j++){let s=w[j*(I+1)+I];for(let i=0;i<I;i++)s+=w[j*(I+1)+i]*a[i];o[j]=l<n.W.length-1?Math.tanh(s):s}a=o;A.push(a)}return keep?A:a}
// 1 回り学習する（32 個ずつ、Adam）。戻り値は間違いの大きさ
function aiFit(n,D,lr=.004){const N=D.X.length,ix=Array.from({length:N},(_,i)=>i);for(let i=N-1;i>0;i--){const j=n.r()*(i+1)|0;[ix[i],ix[j]]=[ix[j],ix[i]]}let L=0;const G=n.W.map(w=>new Float32Array(w.length));
  for(let s=0;s<N;s+=32){G.forEach(g=>g.fill(0));const e=Math.min(N,s+32);for(let z=s;z<e;z++){const y=D.Y[ix[z]],A=aiRun(n,D.X[ix[z]],1),o=A.at(-1);let d=[o[0]-y[0],o[1]-y[1]];L+=d[0]*d[0]+d[1]*d[1];for(let l=n.W.length-1;l>=0;l--){const I=n.L[l],O=n.L[l+1],w=n.W[l],g=G[l],a=A[l],p=new Array(I).fill(0);for(let j=0;j<O;j++){const q=d[j];for(let i=0;i<I;i++){g[j*(I+1)+i]+=q*a[i];p[i]+=q*w[j*(I+1)+i]}g[j*(I+1)+I]+=q}if(l)d=p.map((q,i)=>q*(1-a[i]*a[i]))}}
    n.t++;const c=lr*Math.sqrt(1-.999**n.t)/(1-.9**n.t),B=e-s;n.W.forEach((w,l)=>{const g=G[l],m=n.M[l],v=n.V[l];for(let k=0;k<w.length;k++){const q=g[k]/B;m[k]=.9*m[k]+.1*q;v[k]=.999*v[k]+.001*q*q;w[k]-=c*m[k]/(Math.sqrt(v[k])+1e-7)}})}return L/N}
const aiProg=n=>Object.assign((c,m)=>{const o=aiRun(n,aiIn(m.p,m.i,m.x+m.ex,m.y+m.ey,m.th+m.eth,m.v));return{steer:o[0]*.3/deg,speed:clamp(o[1]+1.5,-.5,4)}},{ai:1});
// 点数: 見せていない場面での、ハンドルのずれ（度）
const aiErr=(n,D)=>D.X.reduce((a,x,i)=>a+Math.abs(aiRun(n,x)[0]-D.Y[i][0]),0)/D.X.length*.3/deg;

// お手本の車（または学習中の AI）を走らせ、そのときお手本ならどう動かすかを 0.02 秒ごとに書きとめる
function aiLog(set,prog,seed,max=1e9){const X=[],Y=[],P=[],m=runNew(full(set),seed,Object.assign((c,m)=>{const x=aiIn(m.p,m.i,m.x+m.ex,m.y+m.ey,m.th+m.eth,m.v),t=m.target;X.push(x);Y.push([clamp(t.steer,-JR.smax,JR.smax)/.3,t.speed-1.5]);P.push([m.x,m.y,m.th]);return prog?prog(c,m):{steer:t.steer/deg,speed:t.speed}},{ai:1}));while(!m.done&&X.length<max)runStep(m);return{X,Y,P,m}}
// 画面が止まらないように、少しずつ進める形（yield）にしてある。drain は最後まで一気に進める
function*aiTrainG(h,D,seed=1){const n=aiNew(h,seed),ep=Math.min(200,Math.ceil(60000/D.X.length));for(let e=0;e<ep;e++){aiFit(n,D,e>ep*.7?.0015:.006);yield(e+1)/ep}return n}
const drain=g=>{let r;do r=g.next();while(!r.done);return r.value},aiTrain=(h,D,seed)=>drain(aiTrainG(h,D,seed));
// g を、画面を動かしながら最後まで進める。box が消えたらやめる
function slowly(box,g,tick,end){const f=()=>{if(!box.isConnected)return;const t=performance.now();let r;do r=g.next();while(!r.done&&performance.now()-t<14);if(r.done)return end(r.value);tick?.(r.value);c.port2.postMessage(0)},c=new MessageChannel();c.port1.onmessage=f;c.port2.postMessage(0)}
function*testG(set,n,prog){const R=[];for(let k=0;k<n;k++){const m=runNew(set,11+k,prog);let c=0;while(!m.done){runStep(m);if(++c%150===0)yield k}R.push({laps:m.laps,hits:m.hits,rescue:m.rescue,ok:m.laps.length>=3,total:m.laps.length>=3?m.laps.reduce((a,b)=>a+b,0):null,spots:m.spots,trail:m.trail,err:m.err})}return stat(R)}
// ごほうびで覚える。重みを少しずつ変えた仲間を走らせ、ごほうびの多かった方へ寄せる（進化戦略。強化学習のなかまで、いちばん仕組みが見えやすい形）
const GOAL={go:{t:'進んだ道のり − 壁 1 回で 2 点',f:r=>r.way-2*r.hits-10*r.rescue},safe:{t:'壁に触れたら −2 点だけ',f:r=>-2*r.hits-10*r.rescue},low:{t:'走っている間ずっと減点、壁に触れたら終わり',f:r=>-r.t,end:1}};
function aiReward(n,set,seed,goal,T=14){const G=GOAL[goal],m=runNew(full(set),seed,aiProg(n));let way=0;while(!m.done&&m.t<T&&!(G.end&&m.hits)){const a=m.i;runStep(m);let d=m.i-a;if(d<-m.p.n/2)d+=m.p.n;if(d>m.p.n/2)d-=m.p.n;way+=d*m.p.ds}const r={way,hits:m.hits,rescue:m.rescue,t:m.t};return{r,s:G.f(r)}}
const aiGet=n=>n.W.flatMap(w=>[...w]),aiPut=(n,f)=>{let k=0;n.W.forEach(w=>{for(let i=0;i<w.length;i++)w[i]=f[k++]});return n};
function aiRL(n,set,goal,{K=10,sig=.05,lr=.05,seed=5,T=12}={}){const f=aiGet(n),N=f.length,r=rng(seed),m=new Array(N).fill(0),v=new Array(N).fill(0),q=aiNew(n.L.slice(1,-1),1);let g=0;
  return function*(){g++;const E=[];for(let k=0;k<K;k++){const e=f.map(()=>gauss(r));for(const d of[1,-1]){E.push([aiReward(aiPut(q,f.map((a,i)=>a+d*sig*e[i])),set,100+g,goal,T).s,e,d]);yield g}}E.sort((a,b)=>a[0]-b[0]);
    for(let i=0;i<N;i++){const c=E.reduce((a,z,k)=>a+(k/(E.length-1)-.5)*z[2]*z[1][i],0)/E.length;m[i]=.9*m[i]+.1*c;v[i]=.99*v[i]+.01*c*c;f[i]+=lr*(m[i]/(1-.9**g))/(Math.sqrt(v[i]/(1-.99**g))+1e-8)}aiPut(n,f);return{g,best:E.at(-1)[0],mid:E[K][0]}}}
