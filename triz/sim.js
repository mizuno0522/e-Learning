// クルマの足まわりのモデル。1本の車軸を正面から見た形: 車体(上下と傾き)と左右の車輪。数値は学習用の架空のもの
const CAR={m:600,I:330,h:.55,tr:1.5,mu:38,ks:22000,kt:200000,ka:9000,cmin:500,cmax:5000,dt:.0005};
// 場面: 段差(左右いっしょに乗り越える)と車線変更(横の加速度)。v=速さ[m/s]
const bump=(t0,v=8.3,len=.5,H=.03)=>t=>{const u=(t-t0)*v/len;return u>0&&u<1?H*Math.sin(Math.PI*u)**2:0},lane=(t0,T=1.1,A=4)=>t=>t>t0&&t<t0+T?A*Math.sin(2*Math.PI*(t-t0)/T):0,ZERO=()=>0;
const SCENE={bump:{road:bump(.5),ay:ZERO,T:3},lane:{road:ZERO,ay:lane(.5),T:3.5,end:1.6},both:{road:bump(1.9),ay:lane(.5),T:3.5,end:1.6}};
// law(t,x)→[左,右]のダンパーの減衰係数。x: 車体と車輪の速さ、横の加速度、道の情報
function simulate(sc,law,C=CAR){const s=SCENE[sc],n=Math.round(s.T/C.dt),y=new Float64Array(8),o={t:[],z:[],phi:[],a:[],road:[],c:[],ay:[]};let jerk=0,acc=0,res=0,pk=0;
 for(let i=0;i<n;i++){const t=i*C.dt,[z,p,l,r,vz,vp,vl,vr]=y,w=C.tr/2,R=s.road(t),ay=s.ay(t),sl=vz+vp*w,sr=vz-vp*w,[cl,cr]=law(t,{sl,sr,vl,vr,ay,road:s.road,lat:s.ay,z,l,r});
  const Fl=C.ks*(l-z-p*w)+cl*(vl-sl),Fr=C.ks*(r-z+p*w)+cr*(vr-sr),az=(Fl+Fr)/C.m,ap=((Fl-Fr)*w-C.ka*p+C.m*C.h*ay)/C.I,al=(C.kt*(R-l)-Fl)/C.mu,ar=(C.kt*(R-r)-Fr)/C.mu;
  y[4]+=az*C.dt;y[5]+=ap*C.dt;y[6]+=al*C.dt;y[7]+=ar*C.dt;for(let k=0;k<4;k++)y[k]+=y[k+4]*C.dt;
  acc=Math.max(acc,Math.abs(az));pk=Math.max(pk,Math.abs(y[1]));if(s.end&&t>=s.end)res=Math.max(res,Math.abs(y[1]));
  if(i%4===0){o.t.push(t);o.z.push(y[0]);o.phi.push(y[1]*57.2958);o.a.push(az);o.road.push(R);o.c.push((cl+cr)/2);o.ay.push(ay)}}
 return{...o,acc,res:res*57.2958,pk:pk*57.2958}}
const LAW={fix:c=>()=>[c,c],
 // 横の動きを見つけたら硬くし、収まってから hold 秒でもどす。delay は気づいてから効くまでの遅れ
 steer:(soft,hard,delay=.03,hold=.6)=>{let on=-9;return(t,x)=>{if(Math.abs(x.lat(t-delay))>.4)on=t;const c=t-on<hold?hard:soft;return[c,c]}},
 // 連続可変（フィードバック）: 車体の速さに合わせて、揺れを止めるのに要る分だけ、硬さをなめらかに変える
 sky:(soft,hard,g=3000)=>{const one=(s,v)=>{const d=s-v;return s*d>0?Math.max(soft,Math.min(hard,g*s/d)):soft};return(t,x)=>[one(x.sl,x.vl),one(x.sr,x.vr)]},
 // ふだんは硬くしておき、車輪が突き上げられたと気づいたら、やわらかくする
 react:(soft,hard,delay=.01)=>{let on=-9;return(t,x)=>{if(Math.max(x.vl,x.vr)>.35&&t-on>.25)on=t;const c=t-on>delay&&t-on<.25?soft:hard;return[c,c]}},
 // 前輪が先に受けた段差を後輪へ知らせ、来る前にやわらかくする（look 秒先まで分かる）。base は段差がないときの決め方
 ahead:(base,soft,look=.3)=>{let off=-9;return(t,x)=>{for(let d=0;d<=look;d+=.02)if(x.road(t+d)>.001){off=t;break}return t-off<.12?[soft,soft]:base(t,x)}}};
// 骨組み: 中央を押される、幅60mm・長さ1mの四角い筒。h=高さ t=板の厚さ[mm]
// top=押される上の板だけ0.6mm厚くする
function beam({h,t,ends,foam,mix,top}){const b=60,T=t+(top?.6:0),A=b*h-(b-2*t)*(h-2*t)+(T-t)*b,I=(b*h**3-(b-2*t)*(h-2*t)**3)/12,dent=foam?1:Math.min(1,45/(b/T));return{kg:A*.00785*(ends?.75:1)+(foam?.15:0),kN:300*(mix?1.5:1)*I/(h/2)*dent*(top?1.06:1)*4/1e6}}
// 充電: 残り1割から。kw=充電の強さ、near=8割で止める。熱の出方と逃げ方だけの簡単な式。early=はじめだけ強く、rev=冷却水の向きを入れかえる（しないと端の電池が3度熱い）
function charge({kw,near,pre,gel,pcm,early,rev}){let T=pre?22:30,e=.1,t=0,melt=0,pk=0;const hot=rev?0:3,c=[[0,T+hot]];while(e<(near?.8:1)&&t<7200){const P=e>.8?kw*Math.max(.12,1-(e-.8)*5.5):early?kw*(e<.45?1.2:.9):kw;let q=P*P/3000-(gel?.32:.12)*(T-20);if(pcm&&T>=36&&melt<2500&&q>0){melt+=q;q=0}T+=q/400;e+=P/216000;t++;pk=Math.max(pk,T+hot);if(t%15===0)c.push([t/60,T+hot])}return{min:t/60,pk,c}}
const SPEC={acc:6.5,pk:3};
if(typeof module!=='undefined')module.exports={CAR,SCENE,LAW,SPEC,simulate,beam,charge};
