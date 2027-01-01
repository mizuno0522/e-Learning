// 単元の中身。sc: 解説の字幕 [文, 秒]、draw(g, 場面, 場面の中の進み 0〜1, 通しの秒)、look: ここを見よう、task/make: 触って試す、quiz: [問い, 選択肢, 正解, 説明]、more: もっと知りたい人へ
const BLOCKS=[
 {id:'1',t:'競技を知ろう',d:'どんな競技で、コースに何があり、車は何をくり返しているのか。',col:'red'},
 {id:'2',t:'車の目と足',d:'光の距離センサー、カメラ、車輪の回転、ハンドル、コンピュータを 1 つずつ。',col:'blue'},
 {id:'3',t:'自分で走らせる',d:'場所を知り、線を引き、速さを決め、ぶつかったら抜け出すまで。',col:'green'},
 {id:'4',t:'速く、確かに',d:'くり返し確かめ、記録から原因を探し、改善を回す。',col:'yellow'}];
const q0=(t,r=RN)=>r.at(t),L=(g,s,x,y,o)=>text(g,s,x,y,{box:'rgba(20,24,26,.88)',...o});
const GIM=[['① トンネル',[7.5,.5,10.25,3.25],'黒い幕で囲まれた暗い場所。上は開いている'],['② 坂道の近道',[6.41,3,7.46,3.6],'段差 1 cm の坂。通れば 1 周が約 9 m 短い'],['③ ライトかく乱',[1.7,1.95,3.6,4.65],'ミラーボールの光が動く折り返し'],['④ 滑る板と人工芝',[8.44,3.5,10.25,6],'つるつるの板と、毛の長い芝が並ぶ'],['⑤ 狭い道',[3.1,4.75,4.85,6.05],'真ん中に仕切り。道の幅は約 70 cm'],['⑥ 矢印信号',[4.9,4.75,5.6,6.05],'左右どちらへ進むかを光の矢印で示す門'],['⑦ でこぼこ道',[.85,2.6,1.66,4.3],'青い滑り止めマットが 4 枚'],['⑧ 駐車',[1.86,0,5.58,.5],'決勝のあと、自分の番号の枠に止める']];
const hl=(g,a,col=PAL.yellow)=>{g.strokeStyle=col;g.lineWidth=8;g.strokeRect(VC.X(a[0]),VC.Y(a[3]),(a[2]-a[0])*VC.s,(a[3]-a[1])*VC.s)};
function cornerPts(a,c,b){const W=1.4,R=corner(a,c,b),s=150,X0=180,Y0=500,X1=5.2,cx=X1-b-R,cy=a+R,P=[[0,a]];for(let i=0;i<=24;i++){const t=-Math.PI/2+i/24*Math.PI/2;P.push([cx+R*Math.cos(t),cy+R*Math.sin(t)])}P.push([X1-b,3.3]);return{R,P:P.filter(p=>p[1]<=3.3&&p[0]>=-1),s,X0,Y0,X:x=>X0+x*s*.9,Y:y=>Y0-y*s*.98,W,X1}}
function cornerDraw(g,a,c,b,col=PAL.yellow,base=true){const k=cornerPts(a,c,b),{X,Y,W,X1}=k;if(base){bg(g,PAL.dim);g.fillStyle=PAL.floor;g.fillRect(0,Y(W),X(X1),Y(0)-Y(W));g.fillRect(X(X1-W),0,X(X1)-X(X1-W),Y(0));line(g,[[0,Y(0)],[X(X1),Y(0)],[X(X1),0]],PAL.white,10);line(g,[[0,Y(W)],[X(X1-W),Y(W)],[X(X1-W),0]],PAL.red,10)}line(g,[[0,Y(a)],...k.P.map(p=>[X(p[0]),Y(p[1])])],col,7);return k}
function along(P,p){const s=[0];for(let i=1;i<P.length;i++)s.push(s[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const d=p*s.at(-1);let i=1;while(i<P.length-1&&s[i]<d)i++;const f=(d-s[i-1])/(s[i]-s[i-1]||1),a=P[i-1],b=P[i];return[mix(a[0],b[0],f),mix(a[1],b[1],f),Math.atan2(b[1]-a[1],b[0]-a[0])]}
let MF=null;const mppiFilm=()=>{if(!MF){MF=[];const m=mppiNew(3);for(let i=0;i<60&&!m.done;i++){mppiStep(m,64,.35);MF.push({...m,samples:m.samples.map(s=>({c:s.c,pts:s.pts}))})}}return MF};
const box=(g,x,y,w,h,s,col,o={})=>{g.fillStyle=col;g.beginPath();g.roundRect(x,y,w,h,14);g.fill();s.split('\n').forEach((t,i,a)=>text(g,t,x+w/2,y+h/2+(i-(a.length-1)/2)*40,{size:o.size||32,col:o.col||PAL.white}))};
function beams(g,v,x,y,th,n,len=1,col='rgba(255,210,63,.55)'){for(let i=0;i<n;i++){const a=th+i/n*TAU,r=ray(x,y,a)*len;line(g,[[v.X(x),v.Y(y)],[v.X(x+Math.cos(a)*r),v.Y(y+Math.sin(a)*r)]],col,2);if(len>=1)dot(g,v.X(x+Math.cos(a)*r),v.Y(y+Math.sin(a)*r),4,PAL.yellow)}}
const turnWalls=[[0,0,4.6,0,0],[4.6,0,4.6,2.8,1],[0,2.8,4.6,2.8,0],[0,1.4,2.9,1.4,1]],VT={s:172,X:x=>85+x*172,Y:y=>512-y*172};
function uturn(y0,xs,dl){const R=CAR.L/Math.tan(dl*deg),P=[];for(let x=.3;x<xs;x+=.04)P.push([x,y0,0]);for(let a=0;a<Math.PI;a+=.03)P.push([xs+R*Math.sin(a),y0+R*(1-Math.cos(a)),a]);for(let x=xs;x>.3;x-=.04)P.push([x,y0+2*R,Math.PI]);const h=P.findIndex(p=>hit(p[0],p[1],p[2],turnWalls));return{R,P,h}}
function uDraw(g,u,p,o={}){bg(g);drawWalls(g,VT,turnWalls,10);const e=u.h<0?u.P.length-1:u.h,i=Math.min(e,Math.floor(p*(u.P.length-1)));line(g,u.P.slice(0,i+1).map(q=>[VT.X(q[0]),VT.Y(q[1])]),'rgba(255,210,63,.7)',5);const q=u.P[i];car(g,VT.X(q[0]),VT.Y(q[1]),-q[2],172,{col:i===u.h?PAL.red:PAL.yellow,steer:q[2]>0&&q[2]<3.1?.3:0});if(i===u.h)L(g,'ぶつかった',480,60,{col:'#ff9aa6'})}

const UNITS=[
{id:'1-1',y:'3 周の合計、5 秒の加算、決勝の 3 分間、駐車の +2 周は 2026 年の決まりです。2027 年は変わるかもしれません。',t:'自動運転ミニカーバトルって何？',lead:'無人の小さな車が、赤と白の壁のコースを自分だけで走る競技です。',
 sc:[['小さな車が、人の操縦なしでコースを走る競技です。操縦していいのは、スタートの合図だけ。',7],['予選は 1 台ずつ。3 周の合計タイムを競います。10 分の中なら、何度でもやり直せます。',8],['途中で動けなくなり、手で戻すと 5 秒足されます。自分で抜け出せる車が有利です。',7],['決勝は 3 台一緒に 3 分間。何周できたかを競います。',6],['最後に、自分の番号の枠へ止まれたら、2 周ぶんのおまけがつきます。',6]],
 draw(g,i,p,t){course(g);if(i===0)drawCar(g,VC,q0(t),{big:1.5});if(i===1){const T=p*RN.lap*3;drawCar(g,VC,q0(T),{big:1.5});L(g,`${Math.min(3,1+Math.floor(T/RN.lap))} 周目  ${T.toFixed(1)} 秒`,480,300,{size:52})}
  if(i===2){const q=q0(6.1);drawCar(g,VC,q,{big:1.5,col:p<.6?PAL.red:PAL.yellow});if(p>.3)L(g,'＋5 秒',480,300,{size:64,col:PAL.yellow})}
  if(i===3)[[PAL.yellow,0],[PAL.blue,1],[PAL.red,2.1]].forEach(([c,d])=>drawCar(g,VC,q0(t+d),{big:1.5,col:c}));
  if(i===4){const e=ease(p*1.3);car(g,VC.X(mix(1.5,3.72,e)),VC.Y(mix(1.2,.25,ease(p*2-.7))),0,83*1.5,{});if(p>.8)L(g,'＋2 周',480,300,{size:64,col:PAL.yellow})}},
 look:['操縦していいのは、スタートの合図だけ。','予選は 3 周の合計タイム。手で戻すと、そのたびに 5 秒足される。','決勝は 3 台同時の 3 分間。周回数で決まる。'],
 task:'速く攻めるか、確実に走るか。記録を比べよう',desc:'1 周のタイムと、手で戻した回数を動かして、2 つの作戦の記録を比べます。',
 make(b,ok){const r=row(b),o=out(b);const A=slider(r,'a1','攻める：1 周の秒数',10,16,.1,10.8,'秒',go),H=slider(r,'a2','攻める：手で戻した回数',0,4,1,1,'回',go),B=slider(r,'a3','確実：1 周の秒数',10,16,.1,13,'秒',go);function go(){if(!B)return;const x=A()*3+H()*5,y=B()*3;o(bars([['攻める',x,`${x.toFixed(1)} 秒`],['確実',y,`${y.toFixed(1)} 秒`]])+`<p><b>${x<y?'攻めるほうが':'確実なほうが'} ${Math.abs(x-y).toFixed(1)} 秒速い。</b> 1 周 ${(Math.abs(A()-B())).toFixed(1)} 秒の差は 3 周で ${(Math.abs(A()-B())*3).toFixed(1)} 秒。手で戻す 1 回は 5 秒です。</p>`);if(go.n++>3)ok()}go.n=0;go()},
 quiz:[['走っている途中に人がしてよいことは？',['ハンドルだけ手伝う','何もしない（自分で走らせる）','ラジコンで全部操縦する'],1,'スタートの合図のほかに遠くから操作すると失格です。'],['予選で手で 1 回戻すと？',['5 秒足される','1 周減る','失格になる'],0,'予選は 1 回につき 5 秒。決勝では 0.5 周引かれます。'],['決勝の順位は、まず何で決まる？',['いちばん速い 1 周','3 分間の周回数（おまけと減点を足し引き）','駐車のうまさだけ'],1,'駐車の +2 周や矢印の +0.5 周も、周回数に足されます。']],
 more:'車の大きさは、長さ 47 cm、幅 22 cm、高さ 30 cm まで。車の位置が分かるような通信の機械は付けられません。3 秒以上動けないと、人が戻す扱いになります。'},
{id:'1-2',y:'コースの形と 8 つの仕掛けは 2026 年のものです。2027 年に同じ仕掛けがあるとは限りません。',t:'コースと 8 つの仕掛け',lead:'大きさは約 10 m × 6 m。暗い所、滑る所、狭い所が並びます。',
 sc:[['まず全体。壁は赤と白の板で、床から少し浮いています。',5],['スタートして、暗いトンネルへ。黒い幕で囲まれています。',5],['すぐ先に、坂道の近道。通らずに遠回りもできます。',6],['遠回りの先には、光がちらつく折り返しがあります。',5],['滑る板と人工芝。タイヤのきき方が急に変わります。',5],['矢印の門と、幅 70 cm ほどの狭い道。',5],['でこぼこのマットを抜けて、1 周です。',5]],
 draw(g,i,p,t){course(g);const k=[[],[0],[1],[2],[3],[5,4],[6]][i];for(const j of k)hl(g,GIM[j][1]);if(i===2){drawLine(g,VC,PN,PAL.yellow,5);drawLine(g,VC,PO,PAL.blue,5,[14,12]);L(g,'近道 約 28 m',300,300,{col:PAL.yellow});L(g,'外周 約 37 m',300,370,{col:'#9cc4ff'})}else drawCar(g,VC,q0(t,RO),{big:1.5});k.forEach((j,n)=>i!==2&&L(g,GIM[j][0],480,300+n*64))},
 look:['近道は約 28 m、外周は約 37 m。この差が作戦を分ける。','仕掛けは「見えにくくする」「滑らせる」「狭くする」の 3 種類に分けられる。'],
 task:'名前の仕掛けを、地図で探そう',desc:'上に出た名前の場所を、地図の上でタップします。8 つ全部で達成です。',
 make(b,ok){const say=out(b),c=canvas(b,960,540,'コースの地図'),order=[1,6,0,4,3,7,2,5];let n=0,done=[];const d=()=>{const g=c.fit();course(g);done.forEach(j=>{hl(g,GIM[j][1],PAL.green)})};const ask=m=>say(`${m||''}<p class="big">${n<8?'「'+GIM[order[n]][0].slice(2)+'」はどこ？':'8 つ全部みつけました'}</p>`);
  c.onclick=e=>{if(n>7)return;const[X,Y]=c.pos(e),x=VC.x(X),y=VC.y(Y),j=order[n];if(inA(x,y,GIM[j][1])){done.push(j);n++;ask(`<p><b>正解。</b>${GIM[j][2]}。</p>`);if(n>7)ok()}else ask('<p>そこではありません。</p>');d()};ask();d();return d},
 quiz:[['近道を通ると、1 周は約何 m 短くなる？',['約 1 m','約 9 m','約 20 m'],1,'外周 約 37 m、近道 約 28 m です。'],['滑る板の上で急にハンドルを切ると？',['いつもより鋭く曲がる','思ったほど曲がらず外へ膨らむ','変わらない'],1,'タイヤが踏ん張れないので、外へ流れます。'],['壁の特徴で正しいのは？',['高さが 1 m ある','床から少し浮いた低い板','透明なガラス'],1,'床から 3 cm 浮いていて、上の端は 12 cm です。']],
 more:'寸法は、2026 年のレギュレーション（△3 版）を読み取って作った図面から描いています。2026 年の中でも 3 回直されました。だから「今の版はどれか」を確かめる習慣が役に立ちます。'},
{id:'1-3',t:'見る・考える・動くのくり返し',lead:'自動運転は、1 秒に何十回も「見て、考えて、動く」をくり返しています。',
 sc:[['見る。センサーで、壁までの距離を測ります。',5],['考える。このままだとぶつかる、と計算します。',5],['動く。ブレーキをかけ、ハンドルを切ります。',5],['考えている間も、車は進み続けます。秒速 3 m なら、0.1 秒で 30 cm。',8],['だから、速い車ほど「早く気づく」ことが大事です。',6]],
 draw(g,i,p,t){bg(g);g.fillStyle=PAL.dim;g.fillRect(0,430,960,110);g.fillStyle=PAL.red;g.fillRect(890,300,24,108);const x=i<3?[420,420,mix(420,620,ease(p))][i]:i===3?mix(300,660,p):mix(300,560,ease(p));
  carSide(g,x,430,1.1,{roll:x/30});const on=i<3?i:Math.floor(t*3)%3;['見る','考える','動く'].forEach((s,k)=>box(g,90+k*270,50,230,90,s,k===on?[PAL.blue,'#c9820a',PAL.green][k]:'#5a6368',{size:42}));
  if(i===0||i===4)line(g,[[x-160,300],[885,300+40*0]],PAL.yellow,5,[16,12]);if(i===1)L(g,'あと 1.6 m…',500,230);if(i===3){arrow(g,300,480,660,480);L(g,'0.1 秒で 30 cm',480,500,{size:36})}},
 look:['見る → 考える → 動く。この順番を休まずくり返す。','考えるのが遅れたぶん、車は余計に進む。'],
 task:'壁の手前で止めよう',desc:'車は 2.5 m 先の壁に気づきます。速さと、気づいてから動くまでの時間を変えて、壁の手前 50 cm 以内で止めましょう。',
 make(b,ok){const r=row(b),o=out(b);let T=null;const V=slider(r,'c1','速さ',1,4,.1,3.6,'m/s'),D=slider(r,'c2','気づいてから動くまで',.02,.5,.02,.3,'秒');btn(r,'走らせる',()=>{T=performance.now()});const c=canvas(b,960,400,'壁へ向かう車');let told=null;
  return anim(c,g=>{const v=V(),d=D(),a=3,t=T?(performance.now()-T)/1000:0,t1=Math.min(t,d),t2=clamp(t-d,0,v/a),x=v*t1+v*t2-a*t2*t2/2,all=v*d+v*v/2/a,X=m=>130+m*270;bg(g);g.fillStyle=PAL.dim;g.fillRect(0,300,960,100);g.fillStyle='rgba(63,174,90,.5)';g.fillRect(X(2),290,X(2.5)-X(2),14);g.fillStyle=PAL.red;g.fillRect(X(2.5),190,20,96);const xx=Math.min(x,2.5);if(T)line(g,[[X(0),330],[X(Math.min(xx,v*d)),330]],PAL.yellow,10);carSide(g,X(xx),300,.45,{roll:xx*20});L(g,'黄色：気づくまでに進んだ距離',480,370,{size:30});
   if(T&&(x>=2.5||t>d+v/a)&&told!==T){told=T;const s=2.5-all;o(s<0?`<p><b>壁に当たりました。</b>止まるには ${all.toFixed(2)} m 必要です（気づくまで ${(v*d).toFixed(2)} m、ブレーキで ${(v*v/2/a).toFixed(2)} m）。</p>`:`<p><b>壁まで ${(s*100).toFixed(0)} cm で停止。</b>${s<.5?'ねらいどおりです。':'まだ余裕があります。もっと速くできます。'}</p>`);if(s>=0&&s<.5)ok()}})},
 quiz:[['秒速 3 m の車が 0.1 秒で進むのは？',['3 cm','30 cm','3 m'],1,'3 × 0.1 = 0.3 m です。'],['速さを 2 倍にすると、ブレーキで止まる距離は？',['2 倍','約 4 倍','変わらない'],1,'速さの 2 乗に比例します。'],['「考える」時間が長くなると？',['止まるまでの距離が伸びる','ブレーキの効きが強くなる','何も変わらない'],0,'動き出すまで、元の速さのまま進みます。']],
 more:'ブレーキの強さはここでは 1 秒に秒速 3 m ずつ落ちる、と決めて計算しています。実際は床とタイヤで変わります。'},

{id:'2-1',y:'壁の高さ（床から 3〜12 cm）は 2026 年のコースの値です。',t:'光で距離を測る LiDAR',lead:'LiDAR（ライダー）は、ぐるりと 1 周、光で距離を測るセンサーです。',
 sc:[['光を当てて、はね返りから壁までの距離を知ります。',6],['くるくる回りながら測るので、周り全部の形が点で分かります。',7],['壁は床から 3〜12 cm の低い板。光の高さが合わないと、壁を見のがします。',8],['1 周測る間にも車は動きます。速いほど、点の形がゆがみます。',7],['そこで、車が動いたぶんだけ点をずらして直します。',6]],
 draw(g,i,p,t){if(i<2){course(g,VC,{plain:1});const x=4.6,y=2.6;i?beams(g,VC,x,y,t*.2,90,1):(()=>{const a=t*1.2,r=ray(x,y,a);line(g,[[VC.X(x),VC.Y(y)],[VC.X(x+Math.cos(a)*r),VC.Y(y+Math.sin(a)*r)]],PAL.yellow,6);dot(g,VC.X(x+Math.cos(a)*r),VC.Y(y+Math.sin(a)*r),12,PAL.yellow);L(g,r.toFixed(2)+' m',480,60,{size:48})})();car(g,VC.X(x),VC.Y(y),0,125);return}
  if(i===2){bg(g);g.fillStyle=PAL.dim;g.fillRect(0,440,960,100);g.fillStyle=PAL.red;g.fillRect(800,440-36*3.4,26,27*3.4);carSide(g,360,440,1,{});const h=p<.5?190:mix(190,75,ease(p*3-1.5)),ok=h<118&&h>32;line(g,[[236,440-h],[ok?800:960,440-h]],ok?PAL.green:PAL.red,6);L(g,ok?'壁が見える':'壁の上を素通り',480,90,{size:44});text(g,'12 cm',880,322,{size:30});text(g,'3 cm',880,418,{size:30});return}
  bg(g);const fix=i===4?ease(p*1.5):0;for(let k=0;k<70;k++){const f=k/70,sk=(1-fix)*f*150;dot(g,180+f*600,130+sk,6,PAL.yellow)}line(g,[[180,116],[780,116]],PAL.red,8);car(g,480,420,-Math.PI/2,260);L(g,i===3?'点が斜めにゆがむ':'動いたぶんを直す',480,265)},
 look:['点の 1 つ 1 つが「その向きの壁までの距離」。','測る高さが、壁の 3〜12 cm に入っていることが大前提。','動きながら測った点は、ゆがみを直してから使う。'],
 task:'車を動かして、見え方の変化を見よう',desc:'地図の中の車を指やマウスで動かします。「点だけ見る」にすると、車に見えている世界になります。幅 70 cm の狭い道へ入れてみましょう。',
 make(b,ok){const r=row(b),o=out(b),N=slider(r,'l1','1 周で測る回数',8,360,4,120,'回',()=>d()),c=canvas(b,960,540,'LiDAR の見え方');let x=4.4,y=1.2,only=false;btn(r,'点だけ見る',e=>{only=!only;e.target.textContent=only?'壁も見る':'点だけ見る';d()});c.style.touchAction='none';
  const d=()=>{const g=c.fit();only?bg(g):course(g,VC,{plain:1});beams(g,VC,x,y,0,N(),1,only?'rgba(255,210,63,.1)':'rgba(255,210,63,.3)');car(g,VC.X(x),VC.Y(y),0,120);const w=ray(x,y,90*deg)+ray(x,y,-90*deg);o(`<p>左右の壁のあいだ <b>${(w*100).toFixed(0)} cm</b>、いちばん近い壁まで <b>${(wallDist(x,y)*100).toFixed(0)} cm</b>。</p>`);if(x>3.1&&x<4.96&&y>4.7)ok()};
  const mv=e=>{if(e.buttons||e.type==='pointerdown'){const[X,Y]=c.pos(e),nx=clamp(VC.x(X),.2,10.1),ny=clamp(VC.y(Y),.62,5.95);if(wallDist(nx,ny)>.1){x=nx;y=ny;d()}}};c.onpointerdown=c.onpointermove=mv;d();return d},
 quiz:[['LiDAR が測っているのは？',['壁の色','各方向の距離','床の温度'],1,'色は分かりません。色を見るのはカメラの役目です。'],['光の高さが床から 20 cm だと？',['壁（上の端 12 cm）を見のがす','よりよく見える','関係ない'],0,'光が壁の上を通り過ぎます。'],['走りながら測ると点がゆがむのはなぜ？',['1 周測る間に車が動くから','光が曲がるから','壁が動くから'],0,'測った時刻ごとに、車のいた場所が違うためです。']],
 more:'黒い幕の中では、はね返る光が弱くなります。それでも 2026 年の予選の記録を調べると、幕の中でも距離は返ってきていました。思い込みで「使えない」と決めず、記録で確かめるのが大切です。'},
{id:'2-2',t:'カメラで走る車 JetRacer',lead:'カメラの絵の中の「ここへ向かう」という 1 点を当てて走る方法です。',
 sc:[['JetRacer は、前のカメラ 1 つで走る車です。',5],['絵の中に、次に向かう点を 1 つ打ちます。',6],['点が右にあれば右へ、左にあれば左へハンドルを切ります。',7],['人が点を打った絵をたくさん集めて、お手本にします。',6],['コンピュータがお手本をまねて、初めて見る絵にも点を打てるようになります。',8]],
 draw(g,i,p,t){const q=q0([1.2,1.2,3,t*.9,t*.9][i]),im=camera(q.x,q.y,q.th);g.imageSmoothingEnabled=true;if(i===3){bg(g,PAL.dim);for(let k=0;k<6;k++){const a=q0(k*1.7+.5);const c=camera(a.x,a.y,a.th),X=30+k%3*305,Y=30+(k/3|0)*250;if(p*7>k){g.drawImage(c,X,Y,290,163);const[u,v]=aim(a);dot(g,X+u/240*290,Y+v/135*163,9,PAL.yellow)}}return}
  g.drawImage(im,0,0,960,540);if(i){const[u,v]=aim(q),X=u*4,Y=v*4;if(i===2)arrow(g,480,530,X,Y+14,PAL.yellow,9);dot(g,X,Y,20,PAL.ink);dot(g,X,Y,15,PAL.yellow)}},
 look:['答えは「絵の中の 1 点」と「速さ」だけ。だから学びやすい。','お手本にない場面では、うまく点を打てないことがある。'],
 task:'お手本の点を打ってみよう',desc:'車の目になって、次に向かう所をタップします。6 枚のうち、4 枚以上が近ければ達成です。白い点が、実際の走る線です。',
 make(b,ok){const o=out(b),c=canvas(b,960,540,'車のカメラの絵');const T=[.9,2.5,4.1,5.6,7.1,8.8];let k=0,good=0,m=null;const d=()=>{const q=q0(T[Math.min(k,5)]),g=c.fit();g.drawImage(camera(q.x,q.y,q.th),0,0,960,540);if(m){const[u,v]=aim(q);dot(g,u*4,v*4,16,PAL.white);dot(g,m[0],m[1],14,PAL.yellow)}};o('<p class="big">1 枚目：次に向かう所は？</p>');
  const r=row(b),nx=btn(r,'次の絵',()=>{if(!m)return;if(k<5){k++;m=null;o(`<p class="big">${k+1} 枚目：次に向かう所は？</p>`)}else{k=0;good=0;m=null;o('<p class="big">1 枚目：次に向かう所は？</p>')}d()});
  c.onclick=e=>{if(m)return;m=c.pos(e);const[u]=aim(q0(T[k])),dx=(m[0]-u*4)/960*110;if(Math.abs(dx)<9)good++;o(`<p><b>${Math.abs(dx)<9?'近い。':'少しずれています。'}</b>左右のずれは約 ${Math.abs(dx).toFixed(0)} 度。${k===5?`6 枚中 ${good} 枚が近い点でした。`:''}</p>`);if(k===5&&good>=4)ok();d()};d();return d},
 quiz:[['JetRacer の方式で、コンピュータが答えるのは？',['壁までの正確な距離','絵の中の向かう点と速さ','コースの地図'],1,'点の向きからハンドルの角度を計算します。'],['お手本の写真を集めるとき大事なのは？',['いい場面だけ集める','端に寄った場面やずれた場面も集める','1 枚だけにする'],1,'ずれた所から戻る見本がないと、ずれたときに困ります。'],['明るさが変わると点がずれることがある。まずできる対策は？',['明るさの違う写真もお手本に入れる','画像を小さくする','速さを上げる'],0,'会場の明るさは毎回違います。']],
 more:'絵は、コースの図面からこの場で計算して描いています。本物の JetRacer sim では、写真から作った立体の会場の中を走らせられます。</p><p>お手本を集めて AI を学習させる所は、<a href="https://colab.research.google.com/github/mizuno0522/e-Learning/blob/main/minicarbattle/colab/minicar_ai.ipynb" target="_blank" rel="noopener">Google Colab のノート</a>で実際に試せます。'},
{id:'2-3',t:'車輪の回転で距離を測る',lead:'タイヤが回った数を数えると、走った距離と速さが分かります。',
 sc:[['タイヤに白い帯を 6 本。1 周まわると、6 回数えます。',6],['1 本ぶんは約 3 cm。数えた本数 × 3 cm が、走った距離です。',7],['同じ時間に何本数えたかで、速さも分かります。',5],['3 cm は目安。タイヤの減り方で変わるので、実際に押してはかり直します。',8],['これを「較正（こうせい）」といいます。',5]],
 draw(g,i,p,t){bg(g);const a=t*1.6,cx=300,cy=250,R=180;g.fillStyle=PAL.dim;g.fillRect(0,430,960,110);dot(g,cx,cy,R,'#15181a');for(let k=0;k<6;k++){const b=a+k*TAU/6;g.beginPath();g.arc(cx,cy,R-12,b-.1,b+.1);g.strokeStyle=PAL.white;g.lineWidth=24;g.stroke()}dot(g,cx,cy,105,'#c9ced1');dot(g,cx,cy,30,'#555');const n=Math.floor(t*1.6/TAU*6);g.fillStyle=PAL.blue;g.beginPath();g.roundRect(cx+R+6,cy-24,90,48,8);g.fill();const near=((a%(TAU/6))+TAU/6)%(TAU/6);if(near<.2)line(g,[[cx+R+4,cy],[cx+R-20,cy]],PAL.yellow,10);
  if(i<2)L(g,`${n} 本`,720,160,{size:72});if(i===1)L(g,`約 ${(n*.03).toFixed(2)} m`,720,290,{size:56,col:PAL.yellow});if(i===2){for(let k=0;k<12;k++)line(g,[[560+k*30,300],[560+k*30,k/12<p?220:290]],PAL.yellow,8);L(g,'本数 ÷ 時間 ＝ 速さ',720,380)}if(i>2){L(g,'5 m 押す',720,160,{size:52});L(g,'5000 mm ÷ 本数',720,270,{size:46,col:PAL.yellow})}},
 look:['距離 ＝ 本数 × 1 本ぶんの長さ。','1 本ぶんの長さは、計算ではなく実際に押して決める。'],
 task:'5 m 押して、1 本ぶんの長さを決めよう',desc:'「5 m 押す」を押すと本数が出ます。その本数から、1 本ぶんの長さを合わせましょう。合っているかは 20 m 走らせて確かめます。',
 make(b,ok){const r=row(b),o=out(b),real=(29+Math.random()*3),S=slider(r,'w1','1 本ぶんの長さ',27,34,.1,30,'mm');let n=0;btn(r,'5 m 押す',()=>{n=Math.floor(5000/real+Math.random());o(`<p class="big">${n} 本</p><p>いまの設定だと ${(n*S()/1000).toFixed(2)} m と計算されます。本当は 5.00 m です。</p>`)});btn(r,'20 m 走らせて確かめる',()=>{const k=Math.round(20000/real),d=k*S()/1000,e=Math.abs(d-20);o(`<p class="big">計算では ${d.toFixed(2)} m</p><p>${e<.25?'<b>ずれは '+(e*100).toFixed(0)+' cm。合格です。</b>':'<b>ずれは '+(e*100).toFixed(0)+' cm。</b>20 m でこれだけずれると、曲がり始めの場所を間違えます。'+(n?`5000 ÷ ${n} を計算してみましょう。`:'先に 5 m 押してみましょう。')}</p>`);if(n&&e<.25)ok()})},
 quiz:[['帯が 6 本、1 本ぶん 3 cm。3 周まわると？',['9 cm','18 cm','54 cm'],2,'6 × 3 周 × 3 cm = 54 cm です。'],['較正でやることは？',['長さの分かっている距離を動かして本数を数える','帯を増やす','速く走らせる'],0,'5 m なら 5000 mm ÷ 本数で、1 本ぶんが出ます。'],['タイヤが空回りすると？',['距離を長く見積もる','距離を短く見積もる','変わらない'],0,'進んでいないのに本数だけ増えます。だから駆動しない車輪で測ります。']],
 more:'M-05 は前輪で走る車なので、駆動しない後輪で測る設計にしています。前輪は加速のたびに少し空回りするためです。'},
{id:'2-4',y:'道幅 1.4 m は 2026 年のコースの値です。',t:'ハンドルと、曲がれる半径',lead:'車には「これ以上は小さく曲がれない」という半径があります。',
 sc:[['ハンドルをいっぱいに切ると、車は円を描きます。',6],['前と後ろの車輪の間が短いほど、切れ角が大きいほど、小さく回れます。',8],['折り返しで円が大きすぎると、壁に当たります。',6],['ハンドルを変えられないなら、走る場所を変えます。外から入って、早めに切り始めます。',9]],
 draw(g,i,p,t){if(i<2){bg(g);const R=i?[210,140][Math.floor(t)%4<2?0:1]:180,a=t*1.3;g.beginPath();g.arc(480,270,R,0,TAU);g.strokeStyle='rgba(255,210,63,.6)';g.lineWidth=5;g.setLineDash([14,12]);g.stroke();g.setLineDash([]);car(g,480+R*Math.cos(a),270+R*Math.sin(a),a+Math.PI/2,300,{steer:-(R<200?.4:.24)});line(g,[[480,270],[480+R*Math.cos(a),270+R*Math.sin(a)]],PAL.white,3);L(g,'半径',480,270,{size:36});return}
  const u=i===2?uturn(.9,3.1,14):uturn(.24,3.2,14);uDraw(g,u,ease(p*1.15))},
 look:['曲がれる半径は、車輪の間の長さとハンドルの切れ角で決まる。','同じ車でも、入る場所を変えれば曲がれることがある。'],
 task:'折り返しを 1 回で回ろう',desc:'車は M-05 の大きさです。入る位置、切り始め、ハンドルの角度を変えて、壁に触れずに反対の道へ抜けます。',
 make(b,ok){const r=row(b),o=out(b),Y=slider(r,'u1','右の壁からの距離',.2,1.1,.05,.7,'m'),X=slider(r,'u2','切り始めの位置',2.2,3.9,.05,2.7,'m'),D=slider(r,'u3','ハンドルの角度',8,16,.5,12,'度');let T=null,u=null,told=0;btn(r,'走らせる',()=>{u=uturn(Y(),X(),D());T=performance.now();told=0});const c=canvas(b,960,540,'折り返しを回る車');
  return anim(c,g=>{const p=T?(performance.now()-T)/3500:0,w=u||uturn(Y(),X(),D());uDraw(g,w,T?p:0);if(T&&!told&&(p>=1||(w.h>=0&&p*(w.P.length-1)>=w.h))){told=1;o(`<p><b>${w.h<0?'1 回で回れました。':'壁に当たりました。'}</b>曲がる半径は ${w.R.toFixed(2)} m、折り返しに使う幅は ${(2*w.R).toFixed(2)} m です。道 2 本ぶんの幅は 2.8 m。</p>`);if(w.h<0)ok()}})},
 quiz:[['小さく曲がれるのは？',['車輪の前後の間が短い車','車輪の前後の間が長い車','重い車'],0,'同じ切れ角なら、間が短いほど小さく回れます。'],['ハンドルの角度を大きくすると半径は？',['大きくなる','小さくなる','変わらない'],1,'切るほど小さな円になります。'],['車の改造をせずに、きつい折り返しを回るには？',['外側から入って早めに切る','内側ぎりぎりから入る','折り返しの途中で加速する'],0,'使える幅いっぱいに円を描けます。']],
 more:'半径 ＝ 前後の車輪の間 ÷ tan（切れ角）。速く走るほどタイヤが横に滑り、実際の円はこれより大きくなります。'},
{id:'2-5',t:'頭脳のつなぎ方',lead:'大きな計算をする頭と、決まった間隔で手足を動かす頭。役割を分けます。',
 sc:[['センサーの値は、まず大きな計算機（Jetson）へ入ります。',6],['Jetson が場所を求め、走り方を決めます。',6],['ハンドルとモーターへの命令は、小さな計算機（Arduino）が受け持ちます。',7],['プログラムは小さな部品に分け、ROS 2 という仕組みで値を受け渡します。',8],['命令が途切れたら、Arduino がモーターを止めます。安全のための決まりです。',8]],
 draw(g,i,p,t){bg(g,PAL.dim);const B=[[40,60,230,110,'LiDAR',PAL.blue],[40,370,230,110,'車輪の回転',PAL.blue],[350,90,270,360,i===3?'場所を知る\n↓\n走り方を決める\n↓\n命令を出す':'Jetson',PAL.red],[700,60,220,110,'Arduino',PAL.green],[700,370,220,110,'ハンドル\nモーター','#8a5b00']],hi=[[0,2],[2],[3,4],[2],[3,4]][i];B.forEach((b,k)=>{g.globalAlpha=hi.includes(k)||i===0&&k===1?1:.4;box(g,...b)});g.globalAlpha=1;
  const E=[[270,115,350,160],[270,425,350,380],[620,160,700,115],[810,170,810,370]];E.forEach(([a,b,c,d],k)=>{const cut=i===4&&k===2;arrow(g,a,b,c,d,cut?PAL.red:PAL.white,6);if(!cut){const f=(t*1.2+k*.2)%1;dot(g,mix(a,c,f),mix(b,d,f),10,PAL.yellow)}});if(i===4){L(g,'×',660,140,{size:60,col:'#ff9aa6'});L(g,'命令が来ない → 停止',640,510,{size:34})}},
 look:['重い計算は Jetson、決まった間隔の命令は Arduino。','部品に分けておくと、1 つずつ試したり取り替えたりできる。'],
 task:'信号の流れを順番に並べよう',desc:'壁を見てから車が曲がるまで。最初に起きることから順にタップします。',
 make(b,ok){const A=['LiDAR が距離を測る','点のゆがみを直す','地図と合わせて場所を知る','ハンドルと速さを決める','Arduino が命令を受け取る','ハンドルとモーターが動く'],w=document.createElement('div');w.className='chips';b.append(w);const o=out(b);let n=0;o('<p class="big">1 番目は？</p>');[3,0,5,2,4,1].forEach(k=>{const e=btn(w,A[k],()=>{if(k===n){n++;e.textContent=n+'. '+A[k];e.disabled=true;o(n<6?`<p class="big">${n+1} 番目は？</p>`:'<p class="big">全部つながりました</p>');if(n===6)ok()}else o(`<p><b>まだ早いです。</b>それには前の結果が要ります。</p>`)})})},
 quiz:[['Jetson の主な役目は？',['場所や走り方の計算','タイヤを直接回すこと','電池の充電'],0,'モーターへの細かい信号は Arduino が出します。'],['命令が途切れたとき、車はどうするべき？',['最後の命令を続ける','止まる','速くする'],1,'何が起きたか分からないときは止まるのが安全です。'],['プログラムを部品に分ける良い点は？',['1 つずつ試せる','計算が必ず速くなる','部品どうしの約束が要らなくなる'],0,'センサーを本物からシミュレーターへ替えることもできます。']],
 more:'JetRacer sim は、この「センサーの値が入って、命令が出る」境目を本物とそろえています。だから同じプログラムを、画面の中でも実車でも動かせます。'}];
// 目標の点: 走る線の 0.75 m 先をカメラの絵の座標で
function aim(q,d=.75){let j=q.i,s=0;while(s<d){j=(j+1)%RN.n;s+=RN.ds}const p=RN.P[j],dx=p.x-q.x,dy=p.y-q.y;return floorToCam(Math.max(.2,dx*Math.cos(q.th)+dy*Math.sin(q.th)),-dx*Math.sin(q.th)+dy*Math.cos(q.th))}
