// 図を描く部品と、車の簡単な計算。長さは m、角度は rad、画面は 960×540 の座標で描く
const PAL={floor:'#464c50',dim:'#33383b',red:'#e0243a',white:'#f7f5f0',ink:'#16191b',green:'#3fae5a',blue:'#3f86e8',yellow:'#ffd23f',grey:'#aab1b5'};
const CAR={L:.21,len:.40,wid:.19};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,p)=>a+(b-a)*p,ease=p=>p<0?0:p>1?1:p*p*(3-2*p);
const TAU=Math.PI*2,deg=Math.PI/180;
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const gauss=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(TAU*r());

function canvas(box,w=960,h=540,label=''){
  const c=document.createElement('canvas');c.style.aspectRatio=w+'/'+h;c.setAttribute('role','img');c.setAttribute('aria-label',label);box.append(c);
  const g=c.getContext('2d');
  c.fit=()=>{const k=Math.min(2,devicePixelRatio||1)*(c.clientWidth||w)/w;const W=Math.round(w*k),H=Math.round(h*k);if(c.width!==W||c.height!==H){c.width=W;c.height=H}g.setTransform(k,0,0,k,0,0);return g};
  c.pos=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*w/r.width,(e.clientY-r.top)*h/r.height]};
  return c}
const bg=(g,col=PAL.floor)=>{g.fillStyle=col;g.fillRect(0,0,960,540)};
function line(g,pts,col,w=4,dash){g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.strokeStyle=col;g.lineWidth=w;g.lineJoin=g.lineCap='round';g.setLineDash(dash||[]);g.stroke();g.setLineDash([])}
function dot(g,x,y,r,col){g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=col;g.fill()}
function text(g,s,x,y,o={}){const z=o.size||34;g.font=`700 ${z}px "M PLUS 1","Hiragino Sans",sans-serif`;g.textAlign=o.align||'center';g.textBaseline='middle';
  if(o.box){const w=g.measureText(s).width+z*.8,x0=g.textAlign==='left'?x-z*.4:g.textAlign==='right'?x-w+z*.4:x-w/2;g.fillStyle=o.box;g.beginPath();g.roundRect(x0,y-z*.75,w,z*1.5,z*.3);g.fill()}
  g.fillStyle=o.col||PAL.white;g.fillText(s,x,y+1)}
function arrow(g,x0,y0,x1,y1,col=PAL.yellow,w=7){const a=Math.atan2(y1-y0,x1-x0),h=w*3;line(g,[[x0,y0],[x1-Math.cos(a)*h*.7,y1-Math.sin(a)*h*.7]],col,w);g.beginPath();g.moveTo(x1,y1);for(const s of[-1,1])g.lineTo(x1-Math.cos(a+s*.5)*h,y1-Math.sin(a+s*.5)*h);g.closePath();g.fillStyle=col;g.fill()}
// 上から見た車。px は 1 m の長さ、th は画面での向き
function car(g,x,y,th,px,o={}){const l=CAR.len*px,w=CAR.wid*px;g.save();g.globalAlpha=o.alpha??1;g.translate(x,y);g.rotate(th);
  g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.roundRect(-l*.5+l*.05,-w*.5+w*.14,l,w,w*.25);g.fill();
  g.fillStyle='#111';for(const sx of[-.27,.27])for(const sy of[-1,1]){g.save();g.translate(sx*l,sy*w*.48);if(sx>0)g.rotate(-(o.steer||0));g.fillRect(-l*.1,-w*.11,l*.2,w*.22);g.restore()}
  g.fillStyle=o.col||PAL.yellow;g.beginPath();g.roundRect(-l*.5,-w*.43,l,w*.86,w*.26);g.fill();
  g.fillStyle='rgba(255,255,255,.35)';g.fillRect(-l*.44,-w*.3,l*.88,w*.1);
  g.fillStyle='#1c2226';g.beginPath();g.roundRect(-l*.2,-w*.33,l*.38,w*.66,w*.14);g.fill();
  g.fillStyle='#fff8d0';for(const s of[-1,1])g.fillRect(l*.43,s*w*.3-w*.07,l*.06,w*.14);
  g.restore()}
// 横から見た車 (x は前端、y は地面)
function carSide(g,x,y,k=1,o={}){g.save();g.translate(x,y);g.scale(k,k);g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(-130,2,140,8,0,0,TAU);g.fill();
  g.fillStyle=o.col||PAL.yellow;g.beginPath();g.moveTo(-258,-32);g.lineTo(-252,-70);g.quadraticCurveTo(-200,-80,-184,-108);g.lineTo(-112,-108);g.quadraticCurveTo(-84,-78,-22,-64);g.quadraticCurveTo(0,-58,0,-30);g.closePath();g.fill();
  g.fillStyle='#1c2226';g.beginPath();g.moveTo(-174,-80);g.lineTo(-166,-100);g.lineTo(-118,-100);g.lineTo(-98,-80);g.fill();
  if(o.lidar!==false){g.fillStyle='#23282b';g.beginPath();g.roundRect(-164,-134,40,26,5);g.fill();g.fillStyle=PAL.blue;g.fillRect(-164,-124,40,5)}
  for(const wx of[-206,-54]){g.save();g.translate(wx,-27);dot(g,0,0,27,'#111');g.rotate(o.roll||0);dot(g,0,0,14,'#c9ced1');g.fillStyle='#555';for(let i=0;i<5;i++){g.rotate(TAU/5);g.fillRect(-2,2,4,11)}g.restore()}g.restore()}

/* ---- コース ---- */
const view=(s=83,ox=52,oy=17)=>({s,X:x=>ox+x*s,Y:y=>oy+(6.1-y)*s,x:X=>(X-ox)/s,y:Y=>6.1-(Y-oy)/s});
const VC=view();
function drawWalls(g,v,walls=WALLS,w=7){for(const[a,b,c,d,r]of walls)line(g,[[v.X(a),v.Y(b)+3],[v.X(c),v.Y(d)+3]],'rgba(0,0,0,.35)',w);for(const[a,b,c,d,r]of walls)line(g,[[v.X(a),v.Y(b)],[v.X(c),v.Y(d)]],r?PAL.red:PAL.white,w)}
function area(g,v,a,col){g.fillStyle=col;g.fillRect(v.X(a[0]),v.Y(a[3]),(a[2]-a[0])*v.s,(a[3]-a[1])*v.s)}
function course(g,v=VC,o={}){bg(g,o.bg||PAL.floor);
  if(!o.plain){area(g,v,[8.45,3.5,10.2,5.5],'#357a45');area(g,v,[8.45,4.2,9.45,5.2],'#dfe6e8');area(g,v,[.9,2.65,1.64,4.25],'#3569b3');area(g,v,[6.41,3,7.46,3.6],'#1d2022');area(g,v,[7.5,.56,10.2,3.25],'rgba(8,9,10,.62)');
    [['#3fae5a',1.9],[PAL.red,3.14],[PAL.blue,4.38]].forEach(([c,x])=>{g.strokeStyle=c;g.lineWidth=4;g.strokeRect(v.X(x),v.Y(.46),1.16*v.s,.42*v.s)});
    for(const x of[2.5,4.3,6.1])line(g,[[v.X(x),v.Y(.56)],[v.X(x),v.Y(1.84)]],'rgba(255,255,255,.75)',4)}
  drawWalls(g,v,WALLS,o.w||7)}
function ray(x,y,th,walls=WALLS,max=12){const dx=Math.cos(th),dy=Math.sin(th);let best=max;for(const[a,b,c,d]of walls){const ex=c-a,ey=d-b,q=dx*ey-dy*ex;if(Math.abs(q)<1e-9)continue;const t=((a-x)*ey-(b-y)*ex)/q,u=((a-x)*dy-(b-y)*dx)/q;if(t>0&&t<best&&u>=0&&u<=1)best=t}return best}
function segDist(x,y,[a,b,c,d]){const ex=c-a,ey=d-b,t=clamp(((x-a)*ex+(y-b)*ey)/(ex*ex+ey*ey||1),0,1);return Math.hypot(x-a-ex*t,y-b-ey*t)}
const wallDist=(x,y,walls=WALLS)=>walls.reduce((m,w)=>Math.min(m,segDist(x,y,w)),9);
// 車体 (前・中・後ろの 3 つの円) が壁に触れているか
const hit=(x,y,th,walls=WALLS)=>[-.1,0,.1].some(o=>wallDist(x+Math.cos(th)*o,y+Math.sin(th)*o,walls)<.105);

/* ---- 走る線と速さ ---- */
function mkPath(pts,closed=true){const n=pts.length,s=[0];for(let i=1;i<=n;i++){const a=pts[i-1],b=pts[i%n];s.push(s[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]))}
  const P=[],q=i=>pts[(i+n)%n];for(let i=0;i<n;i++){const a=q(i-3),b=q(i),c=q(i+3),A=Math.hypot(b[0]-a[0],b[1]-a[1]),B=Math.hypot(c[0]-b[0],c[1]-b[1]),D=Math.hypot(c[0]-a[0],c[1]-a[1]),cr=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    const u=q(i-1),w=q(i+1);P.push({x:b[0],y:b[1],th:Math.atan2(w[1]-u[1],w[0]-u[0]),k:2*cr/(A*B*D||1),s:s[i]})}
  return{P,n,len:s[n],ds:s[n]/n}}
// 速さの決め方: 曲がり (横の力 5.5 m/s²) と、見通しの中で止まれる速さの小さいほう。加速 2.5・減速 4 m/s² でつなぐ
function speeds(path,{mode='line',look=2.5,vmax=3}={}){const{P,n,ds}=path,stop=1.86,v=P.map((p,i)=>{let c=Math.min(vmax,Math.sqrt(5.5/Math.max(1e-3,Math.abs(p.k)))),d;
    if(mode==='front')d=Math.min(look,Math.max(.25,ray(p.x,p.y,p.th)-.13));
    else{d=0;for(let j=1;d<look;j++){const q=P[(i+j)%n],a=Math.atan2(q.y-p.y,q.x-p.x),r=Math.hypot(q.y-p.y,q.x-p.x);if(ray(p.x,p.y,a)<r)break;d+=ds}}
    return Math.min(c,Math.sqrt(2*stop*Math.max(.25,d)))});
  for(let k=0;k<2;k++){for(let i=0;i<n;i++){const j=(i+1)%n;v[j]=Math.min(v[j],Math.sqrt(v[i]**2+5*ds))}for(let i=n-1;i>=0;i--)v[i]=Math.min(v[i],Math.sqrt(v[(i+1)%n]**2+8*ds))}
  const t=[0];for(let i=0;i<n;i++)t.push(t[i]+2*ds/(v[i]+v[(i+1)%n]));
  return{...path,v,t,lap:t[n],at(T){T=((T%this.lap)+this.lap)%this.lap;let a=0,b=n;while(b-a>1){const m=a+b>>1;t[m]<=T?a=m:b=m}const f=(T-t[a])/(t[a+1]-t[a]),p=P[a],q=P[(a+1)%n];let d=q.th-p.th;d=Math.atan2(Math.sin(d),Math.cos(d));return{i:a,x:mix(p.x,q.x,f),y:mix(p.y,q.y,f),th:p.th+d*f,v:mix(v[a],v[(a+1)%n],f),k:p.k}}}}
const PN=mkPath(NEAR),PO=mkPath(OUTER),RN=speeds(PN,{look:3.5}),RO=speeds(PO,{look:3.5});
const drawLine=(g,v,path,col,w=4,dash)=>line(g,[...path.P,path.P[0]].map(p=>[v.X(p.x),v.Y(p.y)]),col,w,dash);
const drawCar=(g,v,q,o)=>car(g,v.X(q.x),v.Y(q.y),-q.th,v.s*(o?.big||1),o);

/* ---- 単元で使う計算 ---- */
// 直角の曲がり角: 幅 1.4 m。a=入口で外の壁から、c=頂点で内の角から、b=出口で外の壁からの距離 → 円の半径
function corner(a,c,b,W=1.4){let lo=.02,hi=30;const f=R=>(R+b-W)**2+(R+a-W)**2-(R-c)**2,ok=R=>R+b-W>0&&R+a-W>0;let best=null;
  for(let R=.05;R<12;R+=.01){if(!ok(R)||R<c)continue;if(f(R)>=0){best=R;break}}
  if(best===null)best=.05;return best}
// たくさん試して選ぶ (MPPI) の小さな版
const MP={walls:[[0,0,7,0,0],[0,2.2,7,2.2,1]],obs:[[1.8,.95,.28],[3.15,1.55,.28],[4.5,.72,.28]],T:16,dt:.1,v:1.9};
function mppiNew(seed=1){return{x:.35,y:1.1,th:0,u:Array(MP.T).fill(0),r:rng(seed),hit:0,done:0,samples:[]}}
function mppiStep(m,K=64,spread=.35){const cost=(x,y)=>{let c=0;const w=Math.min(y,2.2-y);if(w<.12)c+=60;else if(w<.3)c+=(.3-w)*20;for(const[a,b,r]of MP.obs){const d=Math.hypot(x-a,y-b)-r;if(d<.12)c+=60;else if(d<.32)c+=(.32-d)*25}return c+(y-1.1)**2*.6},S=[];
  for(let k=0;k<K;k++){let x=m.x,y=m.y,th=m.th,c=0,n=0;const u=[],pts=[[x,y]];for(let i=0;i<MP.T;i++){n=.75*n+.66*gauss(m.r)*spread*(k?1:0);const s=clamp(m.u[i]+n,-.32,.32);u.push(s);th+=MP.v*Math.tan(s)/CAR.L*MP.dt*.75;x+=MP.v*Math.cos(th)*MP.dt;y+=MP.v*Math.sin(th)*MP.dt;c+=cost(x,y)+s*s*.5+(1-Math.cos(th))*1.5;pts.push([x,y])}S.push({u,pts,c})}
  const mn=Math.min(...S.map(s=>s.c));let W=0;const U=Array(MP.T).fill(0);for(const s of S){s.w=Math.exp(-(s.c-mn)/1.2);W+=s.w;s.u.forEach((a,i)=>U[i]+=a*s.w)}m.u=U.map(a=>a/W);m.samples=S;m.best=S.find(s=>s.c===mn);
  const s=m.u[0];m.th+=MP.v*Math.tan(s)/CAR.L*MP.dt*.75;m.x+=MP.v*Math.cos(m.th)*MP.dt;m.y+=MP.v*Math.sin(m.th)*MP.dt;m.s=s;m.u.push(0);m.u.shift();
  if(m.y<.1||m.y>2.1||MP.obs.some(([a,b,r])=>Math.hypot(m.x-a,m.y-b)<r+.1))m.hit=1;if(m.x>6.3)m.done=1;return m}
const VM={s:134,X:x=>12+x*134,Y:y=>418-y*134};
function mppiDraw(g,m,o={}){bg(g);drawWalls(g,VM,MP.walls,10);for(const[a,b]of MP.obs)car(g,VM.X(a),VM.Y(b),-.25,150,{col:PAL.blue});
  if(o.rays!==false)for(const s of m.samples)line(g,s.pts.map(p=>[VM.X(p[0]),VM.Y(p[1])]),s.c>60?'rgba(224,36,58,.38)':'rgba(255,255,255,.3)',2);
  if(m.best&&o.best!==false)line(g,m.best.pts.map(p=>[VM.X(p[0]),VM.Y(p[1])]),PAL.yellow,6);
  car(g,VM.X(m.x),VM.Y(m.y),-m.th,134,{col:m.hit?PAL.red:PAL.yellow,steer:m.s})}
