// 一覧と共有用の画像 mbse/og.png(1200x630)を、教材の人物の絵(mbse/manga.js の CAST)から作る。
// 使い方: リポジトリの一番上で python3 -m http.server 8123 を動かしたまま、別のウィンドウで
//   npm install playwright-core   (はじめだけ。CHROME に Google Chrome の場所を入れる)
//   CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node production/mbse/make_og.js
const{chromium}=require('playwright-core'),OUT=require('path').resolve(__dirname,'../../mbse/og.png');(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome'});const p=await b.newPage({viewport:{width:1200,height:630}});
await p.goto('http://localhost:8123/mbse/');await p.waitForTimeout(800);
await p.evaluate(()=>{
const F=`font-family="RocknRoll One" paint-order="stroke" stroke-linejoin="round"`,at=(c,x,y,s,e)=>`<g transform="translate(${x} ${y}) scale(${s})">${CAST[c](e)}</g>`;
// 車の座標: 中心(840,372) 倍率2.55
const cx=846,cy=350,S=2.45,X=x=>cx+x*S,Y=y=>cy+y*S;
// 車の中の5つの要素: [x,y,印]
const N={lid:[X(-88),Y(40)],bat:[X(-16),Y(80)],ecu:[X(4),Y(46)],cam:[X(48),Y(6)],brk:[X(58),Y(86)]};
const P=[['g',618,N.lid],['m',742,N.bat],['a',872,N.ecu],['s',1000,N.cam],['p2',1118,N.brk]];
const wire=(d,c,w)=>`<path d="${d}" fill="none" stroke="#14171a" stroke-width="${w+8}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ic={lid:'<path d="M5 -17L-10 4H0L-5 17L11 -5H1z" fill="#14171a"/>',bat:'<path d="M-15 -9h27v18h-27zM12 -4h5v8h-5z" fill="none" stroke="#14171a" stroke-width="4"/><path d="M-8 -3v6M0 -3v6" stroke="#14171a" stroke-width="4"/>',ecu:'<path d="M-10 -10h20v20h-20zM-16 -5h6M-16 5h6M10 -5h6M10 5h6M-5 -16v6M5 -16v6M-5 10v6M5 10v6" fill="none" stroke="#14171a" stroke-width="4"/>',cam:'<path d="M-15 -8h8l3 -5h10l3 5h6v19h-30z" fill="none" stroke="#14171a" stroke-width="4" stroke-linejoin="round"/><circle cy="1" r="5" fill="#14171a"/>',brk:'<circle r="14" fill="none" stroke="#14171a" stroke-width="4"/><path d="M0 -7v8" stroke="#14171a" stroke-width="5" stroke-linecap="round"/><circle cy="7" r="2.6" fill="#14171a"/>'};
const node=(k,c='#ffd23f')=>`<g transform="translate(${N[k]})"><circle r="29" fill="${c}" stroke="#14171a" stroke-width="5"/>${ic[k]}</g>`;
const rays=Array.from({length:54},(_,i)=>{const a=i/54*Math.PI*2,r=300+(i*37%70),q=(t,d)=>`${850+Math.cos(t)*d} ${330+Math.sin(t)*d}`;return `<path d="M${850+Math.cos(a)*r*1.12} ${330+Math.sin(a)*r*.9}L${q(a-.016,1100)}L${q(a+.016,1100)}z" fill="#9cc3f2"/>`}).join('');
// 乱れ: 充電口から制御を通り、ブレーキまで
const bx=N.lid,ex=N.ecu,kx=N.brk,zig=(a,b,n,h)=>{let d=`M${a}`;for(let i=1;i<n;i++){const t=i/n,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,l=Math.hypot(b[0]-a[0],b[1]-a[1]),s=i%2?h:-h;d+=`L${x-(b[1]-a[1])/l*s} ${y+(b[0]-a[0])/l*s}`}return d+`L${b}`};
document.body.innerHTML=`<svg id="t" width="1200" height="630" viewBox="0 0 1200 630" style="display:block">
<rect width="1200" height="630" fill="#eaf3ff"/>${rays}
<path d="M0 560H1200V630H0z" fill="#3a424c"/><path d="M0 560H1200" stroke="#14171a" stroke-width="5"/><path d="M520 600H1200" stroke="#fff" stroke-width="6" stroke-dasharray="46 32"/>
<ellipse cx="${cx}" cy="${Y(109)}" rx="300" ry="16" fill="#14171a" opacity=".45"/>
<g transform="translate(${cx} ${cy}) scale(${S})">${CAST.k('shock').replace(/<g transform="translate\(14 -10\)">.*<\/g>$/,'')}</g>
${[`M618 244C618 330 ${N.lid[0]} 330 ${N.lid}`,`M742 244V400C742 ${N.bat[1]-40} 760 ${N.bat[1]} ${N.bat}`,`M872 254C872 300 ${N.ecu[0]} 290 ${N.ecu[0]} 340V${N.ecu[1]}`,`M1000 244C1000 300 ${N.cam[0]} 300 ${N.cam}`,`M1118 244V400C1118 ${N.brk[1]-50} 1060 ${N.brk[1]-10} ${N.brk}`].map(d=>wire(d,'#1677e0',7)).join('')}
${P.map(([c,x,n],i)=>at(c,x,c==='a'?112:128,c==='a'?1.12:.92,{g:'ok',m:'ok',a:'ok',s:'shock',p2:'shock'}[c])).join('')}
${wire(`M${N.ecu}L${N.bat}`,'#1677e0',7)}${wire(`M${N.ecu}L${N.cam}`,'#1677e0',7)}
${wire(zig(bx,ex,7,13),'#ff3b4e',9)}${wire(zig(ex,kx,7,13),'#ff3b4e',9)}
${['bat','cam'].map(k=>node(k)).join('')}${node('ecu','#fff')}${node('lid','#ff8a94')}${node('brk','#ff8a94')}
<path d="M0 0H560L486 630H0z" fill="#0a4da3"/><path d="M560 -4L486 634" stroke="#14171a" stroke-width="7"/>
<path d="M0 34H322L306 92H0z" fill="#e0243a"/><text x="30" y="75" font-size="34" fill="#fff" ${F}>マンガで学ぶ</text>
<g ${F} fill="#fff" stroke="#14171a" stroke-width="13"><text x="28" y="188" font-size="74">クルマ開発の</text><g fill="#ffd23f"><text x="28" y="284" font-size="74">システムズ・</text><text x="28" y="370" font-size="58" textLength="472" lengthAdjust="spacingAndGlyphs">エンジニアリング</text></g></g>
<text x="30" y="452" font-size="35" fill="#fff" ${F}>部品は合格。つないだら？</text>
<g font-family="M PLUS 1" font-weight="800" font-size="25" text-anchor="middle">${['基礎編','応用編','実践編'].map((t,i)=>`<rect x="${30+i*136}" y="500" width="122" height="52" rx="6" fill="#fff" stroke="#14171a" stroke-width="4"/><text x="${91+i*136}" y="535" fill="#14171a">${t}</text>`).join('')}</g>
</svg>`;document.body.style.cssText='margin:0;overflow:hidden'});
await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(600);await p.screenshot({path:OUT});await b.close()})();
