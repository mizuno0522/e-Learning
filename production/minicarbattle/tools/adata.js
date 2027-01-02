// AI の章の図の数字を作る (jsc tools/pdata_pre.js course.js lib.js sim.js <stat などを取り出した lab.js> ai.js tools/adata.js > adata.js)
const SET={...LAB0,line:'near',vmax:2.6,turn:4},CND=[['いつもと同じ',{}],['床がすべる',{gripK:.82}],['答えが 0.06 秒遅れる',{env:{delay:60}}],['答えが 0.12 秒遅れる',{env:{delay:120}}],['位置の読みがずれる',{env:{noise:6}}]];
const pk=n=>({L:n.L,W:n.W.map(w=>[...w].map(v=>+v.toFixed(4)))}),un=q=>{const n=aiNew(q.L.slice(1,-1));n.W=q.W.map(w=>new Float32Array(w));return n};
const V=(n,S=SET,N=12)=>{const q=stat(Array.from({length:N},(_,k)=>runAll(full(S),11+k,n?aiProg(n):null)));return[q.avg&&+q.avg.toFixed(1),q.hitRuns,q.hits]};
const A={set:SET,cnd:CND,w:{}},keep=(k,n)=>{A.w[k]=pk(n);return V(un(A.w[k]))};
{const D=aiLog(SET,null,51,150);let n=aiTrain([16],D,1);A.show=D.P.filter((_,i)=>i%5===0).map(p=>p.map(v=>+v.toFixed(2)));A.re=[keep('b3',n)];
 const E={X:D.X.slice(),Y:D.Y.slice()};for(const s of[61,71,81,91]){const d=aiLog(SET,null,s,150);E.X.push(...d.X);E.Y.push(...d.Y)}A.five=V(aiTrain([16],E,1));
 for(let i=0;i<2;i++){const d=aiLog(SET,aiProg(n),81+3*i,300);if(!i)A.lost=d.P.filter((_,i)=>i%6===0).map(p=>p.map(v=>+v.toFixed(2)));D.X.push(...d.X);D.Y.push(...d.Y);n=aiTrain([16],D,1);A.re.push(keep('r'+(i+1),n))}
 A.sec=[2,3,4,6,8,12].map(s=>[s,...V(aiTrain([16],aiLog(SET,null,51,s*50),1))])}
A.base=V(null);
{const mk=()=>aiTrain([8],aiLog(SET,null,51,600),1);let n=mk();A.cur=[[0,...keep('m',n)]];const st=aiRL(n,SET,'go');for(let g=1;g<=40;g++){drain(st());if(g%5===0)A.cur.push([g,...(g===10||g===40?keep('g'+g,n):V(n))])}
 const G=un(A.w.g40),M=un(A.w.m);A.mat=CND.map(([,c])=>[null,M,G].map(x=>V(x,{...SET,...c})));
 for(const goal of['low','safe']){n=mk();const s=aiRL(n,SET,goal);for(let g=0;g<12;g++)drain(s());keep(goal,n);A[goal]=[1,2,3].map(k=>{const r=aiReward(un(A.w[goal]),SET,300+k,goal,14).r;return[+r.t.toFixed(1),+r.way.toFixed(1),r.hits]})}A.go0=[1,2,3].map(k=>{const r=aiReward(M,SET,300+k,'go',14).r;return[r.t,+r.way.toFixed(1),r.hits]});A.go40=[1,2,3].map(k=>{const r=aiReward(G,SET,300+k,'go',14).r;return[r.t,+r.way.toFixed(1),r.hits]})}
print('// tools/adata.js が走行ラボと同じ計算から作る。手で直さない\nconst AD='+JSON.stringify(A)+';');
