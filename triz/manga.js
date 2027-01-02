// マンガの絵と台本。絵の部品は ../mbse/manga.js と同じ。人: n=ナギ t=トワ i=イワオ c=プロト(モデルの車)
// 場面: [背景, [[人, x, 表情, 傾き]...], [[人, 'セリフ']...], {sfx:[文字,x,y,角度,大きさ], art:'絵'}]
// c: 選択肢 [ボタンの文, その後の場面, 良い進め方なら1]。pt: 章の要点(ナレーション)
const K='#14171a',W='#fff',RD='#e0243a',YL='#ffd23f',BL='#0a5bc4',SK='#ffe3cf';
const ln=(w=4,c=K)=>`stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`,L0=`fill="none" ${ln()}`;
const eyes=(e,dx=16,y=8)=>({ok:[-1,1].map(s=>`<ellipse cx="${s*dx}" cy="${y}" rx="5" ry="8" fill="${K}"/><circle cx="${s*dx+2}" cy="${y-3}" r="2" fill="${W}"/>`),joy:[-1,1].map(s=>`<path d="M${s*dx-8} ${y+3}q8 -12 16 0" ${L0}/>`),shock:[-1,1].map(s=>`<circle cx="${s*dx}" cy="${y}" r="11" fill="${W}" ${ln()}/><circle cx="${s*dx}" cy="${y}" r="2.5" fill="${K}"/>`),sad:[-1,1].map(s=>`<ellipse cx="${s*dx}" cy="${y+2}" rx="5" ry="6" fill="${K}"/><path d="M${s*(dx+10)} ${y-8}l${-s*16} -6" ${L0}/>`),fire:[-1,1].map(s=>`<ellipse cx="${s*dx}" cy="${y+1}" rx="5" ry="7" fill="${K}"/><path d="M${s*(dx+11)} ${y-15}l${-s*18} 8" fill="none" ${ln(5)}/>`),think:[-1,1].map(s=>`<path d="M${s*dx-7} ${y}h14" ${L0}/>`)}[e]).join('');
const mouth=(e,y=27)=>({ok:`<path d="M-7 ${y}q7 6 14 0" ${L0}/>`,joy:`<path d="M-12 ${y-3}h24q-3 17 -12 17t-12 -17z" fill="${RD}" ${ln()}/>`,shock:`<ellipse cy="${y+5}" rx="8" ry="10" fill="${K}"/>`,sad:`<path d="M-9 ${y+5}q9 -9 18 0" ${L0}/>`,fire:`<path d="M-12 ${y-2}h24l-3 11h-18z" fill="${W}" ${ln()}/>`,think:`<path d="M-5 ${y+2}h11" ${L0}/>`}[e]);
const sweat=e=>e==='shock'||e==='sad'?`<path d="M46 -30q9 13 0 18q-9 -5 0 -18z" fill="#bfe0ff" ${ln(2)}/>`:'';
const face=(e)=>eyes(e)+mouth(e)+sweat(e)+(e==='joy'?`<path d="M-34 17l-4 6m11 -6l-4 6M31 17l-4 6m11 -6l-4 6" fill="none" ${ln(2,RD)}/>`:'');
const body=(c)=>`<path d="M-46 126q-4 -68 46 -72q50 4 46 72z" fill="${c}" ${ln()}/>`,head=`<circle cy="6" r="42" fill="${SK}" ${ln()}/>`;
const HAIR={short:'M-44 8q-4 -60 44 -60q48 0 44 60q-8 -14 -12 -30q-16 14 -40 12q-22 -2 -24 -8q-4 14 -12 26z',side:'M-44 10q-8 -64 46 -64q50 2 42 60q-6 -26 -26 -38q-22 30 -52 24q-6 6 -10 18z',curl:'M-45 4q-12 -26 6 -36q-2 -24 22 -20q14 -18 32 -4q24 -4 24 20q18 12 6 40q-8 -6 -10 -20q-14 2 -22 -6q-10 10 -26 6q-14 8 -24 4q-2 10 -8 16z',crop:'M-43 -4q-2 -48 43 -48t43 48q-6 -14 -14 -20q-30 -8 -58 0q-8 6 -14 20z'};
const GEAR={glass:`<g fill="none" ${ln(3)}><rect x="-29" y="-4" width="25" height="23" rx="6"/><rect x="4" y="-4" width="25" height="23" rx="6"/><path d="M-4 7h8"/></g>`,cap:`<path d="M-46 -14q2 -44 46 -44t46 44z" fill="${YL}" ${ln()}/><path d="M-54 -14h108" fill="none" ${ln(8)}/>`,tie:`<path d="M-18 56l18 18l18 -18" fill="${W}" ${ln(3)}/><path d="M-7 74h14l5 42l-12 12l-12 -12z" fill="${RD}" ${ln(3)}/>`,phones:`<path d="M-44 4q-4 -62 44 -62t44 62" fill="none" ${ln(7)}/><path d="M-52 0h12v24h-12zM40 0h12v24h-12z" fill="${RD}" ${ln(3)}/>`,badge:`<path d="M-18 56l18 44l18 -44" fill="none" ${ln(3,YL)}/><rect x="-10" y="98" width="20" height="24" rx="3" fill="${W}" ${ln(3)}/>`,collar:`<path d="M-20 56l20 24l20 -24" fill="${W}" ${ln(3)}/>`};
const person=(h,c,b,...g)=>e=>{const low=g.filter(x=>/tie|badge|collar/.test(x)),up=g.filter(x=>!/tie|badge|collar/.test(x));return `${body(b)}${low.map(x=>GEAR[x]).join('')}${head}<path d="${HAIR[h]}" fill="${c}" ${ln()}/>${face(e)}${up.map(x=>GEAR[x]).join('')}`};
const CAST={n:person('crop','#7a4a2b','#1f9a8a','badge'),t:person('side','#3b2a5e','#6b4bb0','glass','collar'),i:person('short','#8d949b','#c2442d','phones'),
c:e=>{const w=x=>`<circle cx="${x}" cy="86" r="23" fill="${K}"/><circle cx="${x}" cy="86" r="11" fill="#cfd5d9"/>`;return `<path d="M-106 84v-30q2 -22 26 -26l22 -30q8 -14 26 -14h44q22 0 36 16l24 28q32 4 34 26v30z" fill="#bfeee4" ${ln()}/><path d="M-50 26l16 -24q4 -6 12 -6h40q12 0 20 9l18 21z" fill="${W}" ${ln()}/><path d="M-106 64h212M-70 30v54M78 30v54" fill="none" ${ln(2,'#1f9a8a')} stroke-dasharray="7 6"/><path d="M92 46h14v12h-14z" fill="${YL}" ${ln(3)}/><g transform="translate(4 6)">${eyes(e,17,4)}</g><g transform="translate(60 46) scale(.8)">${mouth(e,4)}</g>${w(-58)}${w(58)}${e==='shock'||e==='sad'?`<g transform="translate(14 -10)">${sweat(e)}</g>`:''}`}};
const TAU=Math.PI*2,rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const BG={plain:()=>'',tone:()=>`<rect width="480" height="330" fill="url(#dots)"/>`,
rush:()=>rep(46,i=>{const a=i/46*TAU+(i%3)*.03,r=170+(i*37%50),p=(b,q)=>`${240+Math.cos(b)*q} ${165+Math.sin(b)*q}`;return `<path d="M${240+Math.cos(a)*r} ${165+Math.sin(a)*r*.72}L${p(a-.018,520)}L${p(a+.018,520)}z" fill="${K}"/>`}),
speed:()=>rep(20,i=>`<path d="M${i*53%170} ${8+i*16.5}h${190+i*61%220}" ${ln(1+i%4)}/>`),
gloom:()=>`<rect width="480" height="330" fill="#dfe3e8"/>`+rep(30,i=>`<path d="M${i*16.5} 0v${50+i*47%70}" ${ln(3,'#7d868d')}/>`),
course:()=>`<rect width="480" height="330" fill="#dff0fb"/><path d="M0 200q120 -46 240 -14t240 -10v154H0z" fill="#a9cf9a"/><path d="M0 268h480v62H0z" fill="#5b646c"/><path d="M0 268h480" ${ln(3)}/><path d="M0 300h480" ${ln(5,W)} stroke-dasharray="36 28"/>`,
office:()=>`<path d="M0 262h480v68H0z" fill="#e6e1d6"/><path d="M0 262h480" ${ln(3)}/><path d="M30 34h180v110H30zM270 34h180v110H270z" fill="#cfe4fb" ${ln(3)}/>`};
// 絵の部品: 段差、9つの窓、分かれ道、カード
const STEP=(x,y=268)=>`<path d="M${x-46} ${y}q12 -26 46 -26t46 26z" fill="${YL}" ${ln()}/><path d="M${x-22} ${y}l8 -24M${x+6} ${y}l8 -24" fill="none" ${ln(6)}/>`;
const NINE=(x,y)=>`<g transform="translate(${x} ${y})" ${ln(3)}>${rep(9,i=>`<rect x="${i%3*48}" y="${Math.floor(i/3)*40}" width="42" height="34" rx="4" fill="${i===4?YL:W}"/>`)}</g>`;
const CARDS=(x,y)=>['#ffd23f','#bfe0ff','#f9c9cf','#cdeccb'].map((c,i)=>`<g transform="translate(${x-28+i*46} ${y}) rotate(${-9+i*6})"><rect x="-22" y="-38" width="44" height="76" rx="6" fill="${c}" ${ln(3)}/><text y="12" text-anchor="middle" font-size="30" fill="${K}">${[10,13,15,23][i]}</text></g>`).join('');
const FORK=`<g transform="translate(360 130)"><path d="M0 132V66L-54 6M0 66L54 6" fill="none" ${ln(34)}/><path d="M0 132V66L-54 6M0 66L54 6" fill="none" ${ln(26,'#5b646c')}/></g>`;
const WIDE=s=>[...s].reduce((a,c)=>a+(/[\x20-\x7e]/.test(c)?.58:1),0);
function bubble(lines,x,y,tx,fs){const w=Math.max(...lines.map(WIDE))*fs+34,h=lines.length*fs*1.32+24,tip=Math.max(x-w/2+26,Math.min(x+w/2-26,tx));
 return `<path d="M${tip-13} ${y+h/2-4}L${tx} ${y+h/2+22}L${tip+13} ${y+h/2-4}" fill="${W}" ${ln()}/><rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="24" fill="${W}" ${ln()}/><path d="M${tip-10} ${y+h/2-4}h20v4h-20z" fill="${W}"/>${lines.map((l,i)=>`<text x="${x}" y="${y+(i-(lines.length-1)/2)*fs*1.32+fs*.36}" text-anchor="middle" font-size="${fs}" fill="${K}">${l}</text>`).join('')}`}
// 1人だけのコマは大きく描く
function panel([bg,who,say,o={}]){const big=who.length===1&&!o.art&&!/course/.test(bg),fs=23,B=say.map(([c,t])=>{const l=t.split('\n');return{l,w:Math.max(...l.map(WIDE))*fs+34,h:l.length*fs*1.32+24,x:(who.find(q=>q[0]===c)||[0,240])[1]}});
 if(B.length===2){const[a,b]=[...B].sort((p,q)=>p.x-q.x);a.cx=a.w/2+10;b.cx=470-b.w/2;}else if(B[0])B[0].cx=Math.max(B[0].w/2+10,Math.min(470-B[0].w/2,(B[0].x+240)/2));
 return `<svg viewBox="0 0 480 330" role="img" aria-label="${say.map(([c,t])=>NAME[c]+'「'+t.replace(/\n/g,'')+'」').join('、')}"><defs><pattern id="dots" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="3" cy="3" r="1.7" fill="#9fb4d6"/></pattern></defs><rect width="480" height="330" fill="${W}"/>${BG[bg]()}${o.art||''}${who.map(([c,x,e,r=0])=>`<g transform="translate(${x} ${c==='c'?(big?206:218):big?238:226}) scale(${c==='c'?(big?1.12:.86):big?1.3:.92}) rotate(${r})">${CAST[c](e)}</g>`).join('')}${o.sfx?`<text class="sfx" transform="translate(${o.sfx[1]} ${o.sfx[2]}) rotate(${o.sfx[3]})" font-size="${o.sfx[4]}">${o.sfx[0]}</text>`:''}${B.map(b=>bubble(b.l,b.cx,b.h/2+10,b.x,fs)).join('')}</svg>`}
const NAME={n:'ナギ',t:'トワ先輩',i:'イワオさん',c:'プロト'};
const MANGA={
t1:{p:[['office',[['n',240,'joy']],[['n','新型車の足まわりを、\n試作車ができる前に\nモデルで決める仕事です！']]],
['course',[['c',150,'shock']],[['c','硬いと、段差で\n突き上げられるよ！']],{art:STEP(330),sfx:['ガツン！',250,232,-8,50]}],
['speed',[['c',240,'sad',-9]],[['c','やわらかくすると、\n車線を変えるときに、\nこんなに傾いちゃう']]],
['plain',[['i',120,'fire'],['n',360,'sad']],[['i','これじゃ\n売れないな'],['n','両方は\n無理です…']]]],
q:'ナギは、硬さをどう決める？',c:[['間を取って、中くらいにする',['gloom',[['i',240,'think']],[['i','突き上げるし、傾くぞ。\nどっちも中途半端だな']]]],['「両方ほしい」を、そのまま問題にする',['tone',[['t',240,'joy']],[['t','それが「矛盾」だよ。\n矛盾を見つけたら、\n発明の入口に立ったの']]],1]],
pt:'片方を良くすると、もう片方が悪くなる。TRIZでは、これを矛盾と呼びます。間を取って妥協する前に、矛盾そのものを解けないかを考えます。'},
t2:{p:[['rush',[['n',240,'fire']],[['n','新しいモーターと、\n新しいセンサーを\n足しましょう！']]],
['plain',[['i',240,'think']],[['i','重くなるし、高くなる。\n壊れる所も増えるぞ']]],
['tone',[['t',240,'ok']],[['t','先に理想を考えてみて。\n何も足さずに、ひとりでに\n解決していたら？']]],
['plain',[['c',240,'think']],[['c','ぼく、もう持ってるものが\nいろいろあるよ？']]]],
q:'理想に近づくために、何から探す？',c:[['一番性能の良い新部品を、カタログで探す',['gloom',[['n',240,'sad']],[['n','良い部品ほど高くて重い…\n理想から離れていきます']]]],['車にもうあるもので、使えるものを探す',['tone',[['c',240,'joy']],[['c','ハンドルの角度も、\n前の車輪の揺れも、\nぼくは知ってるよ！']]],1]],
pt:'理想解は、費用も害もなく、働きだけが手に入る姿です。届かなくても、進む向きを教えてくれます。まず、すでにある部品、信号、時間、場所を、資源として探します。'},
t3:{p:[['gloom',[['n',240,'sad']],[['n','ダンパーの図面を、\n朝からずっと見ているのに、\n何も浮かびません…']]],
['tone',[['t',150,'ok']],[['t','窓を9つに増やそう。\n今の部品は、\nまん中の1つだけ']],{art:NINE(310,150)}],
['plain',[['n',120,'think'],['t',360,'ok']],[['n','上は車、\n下は部品…'],['t','左は前、\n右は後ね']]],
['rush',[['n',240,'shock']],[['n','段差の「前」の窓が、\n空っぽです！']]]],
q:'空っぽの窓を、どう使う？',c:[['分からないので、空けたまま進む',['plain',[['i',240,'think']],[['i','段差は、急に\n湧いて出るわけじゃ\nないんだがな']]]],['段差に乗る前に、何ができるかを考える',['tone',[['c',240,'joy']],[['c','後ろの車輪が乗る前に、\n前の車輪はもう\n乗ってるよ！']]],1]],
pt:'9画面法は、部品、製品、まわりの環境と、過去、現在、未来を組み合わせた、9つの窓で見る方法です。空いている窓に、見落としていた手がかりがあります。'},
t4:{p:[['office',[['n',240,'think']],[['n','突き上げと傾き…。\n同じことで困った人、\nほかにもいるのかな']]],
['tone',[['t',240,'joy']],[['t','いるよ。たくさんの発明を\n調べて、解き方の傾向を\n表にした人たちがね']]],
['plain',[['i',240,'think']],[['i','その表に「乗り心地」は\n載ってるのか？']]],
['plain',[['n',240,'shock']],[['n','39個の言葉しか\nありません。\n乗り心地がない！']]]],
q:'表にない言葉は、どうする？',c:[['似た言葉がないので、表を使わない',['gloom',[['n',240,'sad']],[['n','また、自分の頭の中だけに\n戻ってしまいました…']]]],['何が起きているのかまで、言葉をほどく',['tone',[['t',240,'joy']],[['t','突き上げは、外から受ける\n「害」。傾きは「安定性」。\nほら、表にあるでしょ']]],1]],
pt:'良くしたい特性と、悪くなる特性を、39の言葉に置きかえます。矛盾マトリクスで交わるマスには、似た矛盾でよく使われた発明原理の番号が並びます。答えではなく、考える入口です。'},
t5:{p:[['plain',[['n',150,'joy']],[['n','発明原理のカード！\n全部で40枚も\nあるんですね']],{art:CARDS(320,230)}],
['rush',[['i',240,'joy']],[['i','13番、逆にする。なら、\nふだんは硬くして、段差の\nときだけやわらかく！']]],
['course',[['c',150,'shock']],[['c','気づいたときには、\nもう乗っちゃってる！']],{art:STEP(330),sfx:['ガツン！',250,232,-8,50]}],
['plain',[['n',240,'think']],[['n','気づいてからだと、\n間に合わないのか…']]]],
q:'次は、どのカードを組み合わせる？',c:[['もっと速く切り替わる部品を探す',['plain',[['i',240,'think']],[['i','速い部品ほど高いぞ。\nほかの手を考えてからだ']]]],['10番、先にやっておく',['tone',[['c',240,'joy']],[['c','前の車輪が乗ったら、\n後ろに教えればいいんだ。\nそれなら間に合う！']]],1]],
pt:'発明原理は、案を出すためのヒントです。カードを自分の製品の言葉に直し、小さな案にして、モデルで試します。うまくいかない案も、次の案の材料になります。'},
t6:{p:[['rush',[['i',240,'fire']],[['i','やわらかくしてくれ。\nそして、硬くしてくれ！']]],
['plain',[['n',240,'shock']],[['n','同じダンパーに、\n反対のことを\n求められています…']]],
['tone',[['t',240,'ok']],[['t','いいところまで来たね。\nでは質問。その2つ、\n同じときに必要？']]],
['plain',[['c',120,'think'],['n',360,'think']],[['c','段差は、\nまっすぐ…'],['n','傾くのは、\n曲がるとき']]]],
q:'反対の要求を、どう分ける？',c:[['強く言った人の要求を、優先する',['gloom',[['i',240,'sad']],[['i','俺の声が大きいだけで\n決められても困るな…']]]],['いつ、どんなときに必要かで分ける',['tone',[['n',240,'joy']],[['n','ふだんはやわらかく、\n曲がるときだけ硬く。\n両方、かなえられます！']]],1]],
pt:'1つのものに反対の性質を求めるのが、物理的矛盾です。時間、場所、条件、全体と部分のどれかで分けられないかを考えます。'},
t7:{p:[['course',[['c',150,'sad']],[['c','車線を変えた\nすぐ後に、段差が！']],{art:STEP(330),sfx:['ガツン！',250,232,-8,50]}],
['plain',[['n',240,'sad']],[['n','まだ硬いままでした。\n2つの場面が続くと、\n間に合いません']]],
['tone',[['t',240,'ok']],[['t','技術の育ち方には、\nよくある道すじがあるの。\n次に来る形を考えよう']]],
['plain',[['i',240,'think']],[['i','昔は、硬さは1つだけ。\nそれから、切り替え式が\n出てきたな']]]],
q:'切り替え式の次は、どんな形？',c:[['切り替えを、もっと強くする',['gloom',[['c',240,'sad']],[['c','硬い力が強いほど、\n段差で痛いよ…']]]],['もっと細かく、自分で変わるようにする',['tone',[['n',240,'joy']],[['n','なめらかに変える。\nまわりから先に教わる。\n道すじが見えてきました！']]],1]],
pt:'進化の法則は、技術の育ち方によくある道すじです。固いものは動けるようになり、段階はなめらかになり、単独のものは、まわりとつながります。予言ではなく、次の案を探す地図です。'},
t8:{p:[['office',[['n',240,'joy']],[['n','案が3つそろいました。\n一番かっこいいのに\nしましょう！']]],
['plain',[['i',240,'think']],[['i','家族と荷物を\nいっぱいに積んだら、\nどうなるんだ？']]],
['rush',[['c',240,'shock']],[['c','重いと、さっきの硬さでは\n支えきれない！']]],
['tone',[['t',240,'ok']],[['t','いい案ほど、意地悪な\n条件で試してあげて。\nモデルなら壊れないから']]]],
q:'どの案を、どう選ぶ？',c:[['ふだんの条件で、一番良かった案に決める',['gloom',[['c',240,'sad']],[['c','前の車輪からの知らせが\n途切れたら、ぼく、\nどうすればいいの？']]]],['条件を変えて試し、選んだ理由を残す',['tone',[['i',240,'joy']],[['i','弱い所まで\n分かっているなら、\n安心して乗れるな']]],1]],
pt:'案が出たら、条件を変えて試し、新しく生まれた困りごとも探します。矛盾が1つ解けると、次の矛盾が見えてきます。選んだ理由と、弱い所も残します。'},
t9:{p:[['course',[['i',110,'joy'],['c',320,'joy']],[['i','これなら\n売れる！'],['c','やったあ！']]],
['office',[['n',240,'think']],[['n','次は車体の担当から相談です。\n「軽くしたい、でも\n強くしたい」']]],
['tone',[['t',240,'joy']],[['t','今度は、ナギさんが\n教える番だね']]],
['plain',[['n',240,'fire']],[['n','はい。まず、\nその矛盾を\n書いてみましょう！']]]],
pt:'困りごとを矛盾として書き、理想と資源を考え、原理で案を広げ、反対の要求を分け、条件を変えて確かめる。次は、あなたの仕事の矛盾で試してください。'}};
// 声の台本: キー → [人, 文]。t1-1-1=1コマ目の1つ目、t1-a-1/t1-b-1=選んだ後、t1-pt=ここがポイント
function daihon(){const o={},put=(k,p)=>p[2].forEach(([w,s],j)=>o[`${k}-${j+1}`]=[w,s.replace(/\n/g,'')]);
 for(const[id,M]of Object.entries(MANGA)){M.p.forEach((p,i)=>put(`${id}-${i+1}`,p));(M.c||[]).forEach((c,i)=>put(`${id}-${'ab'[i]}`,c[1]));o[id+'-pt']=['na',M.pt]}return o}
