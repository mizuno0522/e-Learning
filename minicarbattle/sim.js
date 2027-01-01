// 走行ラボの計算: JetRacer (TT-02) の小さな版。実物の JetRacer sim (ROS 2 + Unity) とは別に、この教材のために簡単にしたもの
const JR={L:.257,smax:27*deg,rate:5,grip:5.6,acc:2.5,brk:4}; // 前後輪の間隔・舵の上限・舵の速さ・横の力・加速・減速
const BLACK=[[7.5,3.3,9.45,3.3],[9.45,3.3,10.3,2.485],[10.3,2.485,10.3,1.42],[10.3,1.42,9.45,.5],[9.45,.5,7.5,.5],[7.5,1.9,8,1.9]];
const inA=(x,y,a)=>x>a[0]&&x<a[2]&&y>a[1]&&y<a[3];
const surface=(x,y)=>inA(x,y,[8.45,4.2,9.45,5.2])?.45:inA(x,y,[.9,2.65,1.64,4.25])?.8:1;
const defaults={line:'near',vmax:2,turn:4,look:.6,gain:1,delay:80,noise:5};
const planOf=s=>speeds(s.line==='near'?PN:PO,{mode:'line',look:4,vmax:s.vmax}).P&&(()=>{const b=s.line==='near'?PN:PO,q=speeds(b,{mode:'line',look:4,vmax:s.vmax}),n=b.n,v=q.v.map((_,i)=>Math.min(s.vmax,Math.sqrt(s.turn/Math.max(1e-3,Math.abs(b.P[i].k)))));
  for(let k=0;k<2;k++)for(let i=n-1;i>=0;i--)v[i]=Math.min(v[i],Math.sqrt(v[(i+1)%n]**2+2*2.6*b.ds));return{...b,v}})();
function runNew(set,seed=1,prog=null){const p=planOf(set),a=p.P[0],r=rng(seed*7919);return{set,p,prog,r,grip:JR.grip*(set.gripK||1)*(1+.07*clamp(gauss(r),-2,2)),x:a.x,y:a.y,th:a.th,v:0,st:0,t:0,i:0,q:[],laps:[],lt:0,prev:0,hits:0,spots:[],cool:0,stuck:0,rescue:0,trail:[],ex:0,ey:0,eth:0,done:false,err:null}}
// 車の一番近い線の点を、今の点のまわりだけで探す
function near(p,i,x,y,back=6,fwd=14){let b=i,d=9;for(let k=-back;k<=fwd;k++){const j=(i+k+p.n)%p.n,e=Math.hypot(p.P[j].x-x,p.P[j].y-y);if(e<d){d=e;b=j}}return[b,d]}
// 先の目標点を見て舵を決める。JetRacer の「注視点と速さ」と同じ考え方
function follow(m,x,y,th){const{p,set}=m,[i]=near(p,m.i,x,y),L=set.look+.12*m.v;let j=i,d=0;while(d<L){j=(j+1)%p.n;d+=p.ds}const q=p.P[j],a=Math.atan2(q.y-y,q.x-x)-th,D=Math.max(.15,Math.hypot(q.x-x,q.y-y)),aa=Math.atan2(Math.sin(a),Math.cos(a));
  const k=Math.max(1,Math.round(m.v*.22/p.ds));return{angle:aa,dist:D,steer:Math.atan(2*JR.L*Math.sin(aa)/D)*(set.gain??1),speed:p.v[(i+k)%p.n],tx:q.x,ty:q.y}}
function runStep(m,dt=.02,man=null){if(m.done)return m;const n=m.set.noise/100;m.ex+=(-m.ex*1.2*dt)+gauss(m.r)*n*Math.sqrt(2.4*dt);m.ey+=(-m.ey*1.2*dt)+gauss(m.r)*n*Math.sqrt(2.4*dt);
  let c;if(man)c=man;else{m.eth+=-m.eth*1.2*dt+gauss(m.r)*n*.6*Math.sqrt(2.4*dt);c=follow(m,m.x+m.ex,m.y+m.ey,m.th+m.eth);m.target=c;if(m.prog){try{const o=m.prog.ai?m.prog(null,m):m.prog({angle:c.angle/deg,dist:c.dist,speed:m.v,plan:c.speed,front:ray(m.x,m.y,m.th),left:ray(m.x,m.y,m.th+45*deg),right:ray(m.x,m.y,m.th-45*deg)},m);
      if(!o||!isFinite(o.steer)||!isFinite(o.speed))throw Error('steer と speed を数で返してください');c={steer:o.steer*deg,speed:o.speed}}catch(e){m.err=e.message;m.done=true;return m}}}
  m.q.push(c);const lag=Math.round((man?0:m.set.delay)/1000/dt);const u=m.q.length>lag?m.q.splice(0,m.q.length-lag)[0]:{steer:0,speed:0};m.u=u;
  const s=clamp(u.steer,-JR.smax,JR.smax);m.st+=clamp(s-m.st,-JR.rate*dt,JR.rate*dt);const f=surface(m.x,m.y),vt=clamp(u.speed,-1,4);m.v+=clamp(vt-m.v,-JR.brk*f*dt,JR.acc*f*dt);
  let k=Math.tan(m.st)/JR.L;const km=m.grip*f/Math.max(.2,m.v*m.v);m.slip=Math.abs(k)>km;k=clamp(k,-km,km);
  m.th+=m.v*k*dt;m.x+=m.v*Math.cos(m.th)*dt;m.y+=m.v*Math.sin(m.th)*dt;m.t+=dt;m.lt+=dt;m.cool-=dt;
  // 壁: 触れたら押し戻し、ぶつかる向きの速さを失う
  for(const o of[.12,-.12]){const cx=m.x+Math.cos(m.th)*o,cy=m.y+Math.sin(m.th)*o;for(const w of WALLS){const d=segDist(cx,cy,w);if(d<.1){const ex=w[2]-w[0],ey=w[3]-w[1],q=clamp(((cx-w[0])*ex+(cy-w[1])*ey)/(ex*ex+ey*ey),0,1);let nx=cx-w[0]-ex*q,ny=cy-w[1]-ey*q;const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;m.x+=nx*(.102-d);m.y+=ny*(.102-d);
      const vn=-(Math.cos(m.th)*nx+Math.sin(m.th)*ny)*Math.sign(m.v||1);if(vn>0){m.v*=1-Math.min(.9,vn*1.1);const tx=-ny,ty=nx,sg=Math.sign(Math.cos(m.th)*tx+Math.sin(m.th)*ty)||1,al=Math.atan2(ty*sg,tx*sg)-m.th;m.th+=Math.atan2(Math.sin(al),Math.cos(al))*.12}
      if(m.cool<=0){m.hits++;m.spots.push([m.x,m.y])}m.cool=.5}}}
  const[i,d]=near(m.p,m.i,m.x,m.y,man?12:6,man?16:14);m.far=d;if(m.i>m.p.n*.8&&i<m.p.n*.2){m.laps.push(m.lt);m.lt=0}m.i=i;if((m.tick=(m.tick||0)+1)%4===0)m.trail.push([m.x,m.y,m.v]);
  m.stuck=(Math.abs(m.v)<.12&&m.t>1)||d>.9?m.stuck+dt:0;
  if(m.stuck>3&&!man){m.rescue++;m.stuck=0;m.lt+=5;m.t+=5;const q=m.p.P[(m.i+4)%m.p.n];m.x=q.x;m.y=q.y;m.th=q.th;m.v=0;m.q=[]} // 予選の手動復帰 +5 秒
  if(m.laps.length>=3||m.t>150)m.done=true;return m}
function runAll(set,seed,prog){const m=runNew(set,seed,prog);while(!m.done)runStep(m);return{laps:m.laps,hits:m.hits,rescue:m.rescue,ok:m.laps.length>=3,total:m.laps.length>=3?m.laps.reduce((a,b)=>a+b,0):null,spots:m.spots,trail:m.trail,err:m.err}}

// 車のカメラの絵。床は 1 点ずつ、壁 (床から 3〜12 cm) は遠い順に塗る
const CAM={h:.148,pitch:20*deg,hf:110*deg,W:240,H:135};
CAM.f=CAM.W/2/Math.tan(CAM.hf/2);
const camC=document.createElement('canvas');camC.width=CAM.W;camC.height=CAM.H;
function camToFloor(u,v){const a=CAM.pitch+Math.atan((v-CAM.H/2)/CAM.f);if(a<=.01)return null;const z=CAM.h/Math.tan(a),r=CAM.h/Math.sin(a)*Math.cos(a-CAM.pitch);return[z,-(u-CAM.W/2)/CAM.f*r]}
function floorToCam(z,l){const r=z*Math.cos(CAM.pitch)+CAM.h*Math.sin(CAM.pitch),d=CAM.h*Math.cos(CAM.pitch)-z*Math.sin(CAM.pitch);return[CAM.W/2-l/r*CAM.f,CAM.H/2+d/r*CAM.f]}
function camera(x,y,th){const g=camC.getContext('2d'),{W,H,f}=CAM,im=g.createImageData(W,H),D=im.data,co=Math.cos(th),si=Math.sin(th),hz=H/2-Math.tan(CAM.pitch)*f;
  const put=(i,r,gg,b)=>{D[i]=r;D[i+1]=gg;D[i+2]=b;D[i+3]=255};
  for(let v=0;v<H;v++){const fl=v>hz+1?camToFloor(0,v):null,z=fl&&fl[0],lk=fl?fl[1]/(W/2):0;for(let u=0;u<W;u++){const i=(v*W+u)*4;if(!fl){const s=clamp((hz-v)/hz,0,1);put(i,112-30*s,118-26*s,116-20*s);continue}
      const l=lk*(W/2-u)/1,X=x+co*z-si*l,Y=y+si*z+co*l,nz=((X*53|0)*7+(Y*53|0)*13)%5;let c=[92,97,101];
      if(inA(X,Y,[8.45,4.2,9.45,5.2]))c=[222,228,230];else if(inA(X,Y,[8.45,3.5,10.2,5.5]))c=[52+nz*5,128+nz*9,62];else if(inA(X,Y,[.9,2.65,1.64,4.25]))c=[50,104,186];else if(inA(X,Y,[6.41,3,7.46,3.6]))c=[32,34,36];else if(Y>.5&&Y<1.9&&[2.5,4.3,6.1].some(q=>Math.abs(X-q)<.03))c=[235,235,232];
      const q=inA(X,Y,[7.5,.5,10.3,3.3])?.45:1;put(i,(c[0]-nz*2)*q,(c[1]-nz*2)*q,(c[2]-nz*2)*q)}}
  for(let u=0;u<W;u++){const a=(u-W/2)/f,cp=Math.cos(CAM.pitch),sp=Math.sin(CAM.pitch),hs=[];for(const[set,tall]of[[WALLS,0],[BLACK,1]])for(const w of set){ // 視線を床へ写した向き (横のずれは奥行きに比例)
      const dx=co+si*a/cp*1,dy=si-co*a/cp*1,ex=w[2]-w[0],ey=w[3]-w[1],q=dx*ey-dy*ex;if(Math.abs(q)<1e-9)continue;const t=((w[0]-x)*ey-(w[1]-y)*ex)/q,s=((w[0]-x)*dy-(w[1]-y)*dx)/q;if(t>.02&&s>=0&&s<=1)hs.push([t,tall,w[4],Math.abs(ey)>Math.abs(ex)])}
    hs.sort((a,b)=>b[0]-a[0]||b[1]-a[1]);for(const[z,tall,red,side]of hs){const V=h=>{const r=z*cp+(CAM.h-h)*sp,d=(CAM.h-h)*cp-z*sp;return H/2+d/r*f};const y0=Math.max(0,Math.round(V(tall?1.33:.119))),y1=Math.min(H,Math.round(V(tall?0:.03)));const k=(side?.82:1)*clamp(1.12-z*.05,.6,1.05);for(let v=y0;v<y1;v++){const i=(v*W+u)*4;tall?put(i,15,16,18):red?put(i,206*k,36*k,54*k):put(i,240*k,238*k,232*k)}}}
  g.putImageData(im,0,0);return camC}
