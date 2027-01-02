// 実践編の図の数字を、走行ラボの計算から作る (jsc tools/pdata_pre.js course.js lib.js sim.js <store を外した lab.js> tools/pdata.js > pdata.js)
const SD=[11,12,13,14,15,16,17,18,19,20,21,22],r1=x=>x==null?null:+x.toFixed(1);
const many=(o,x={},n=12)=>{const f=full({...LAB0,...o});if(x.grip)f.gripK=x.grip;f.noise+=x.noise||0;f.delay+=x.delay||0;return SD.slice(0,n).map(k=>runAll(f,k))};
const sum=R=>{const s=stat(R);return[r1(s.avg),r1(s.best),r1(s.worst),s.hitRuns]};
const zs=(o)=>{const c=ZN.map(()=>0);many(o,{},6).forEach(q=>q.trail.forEach(([x,y])=>c[ZN.indexOf(placeName([x,y]))]+=.08/18));return c.map(v=>+v.toFixed(2))};
const ZN=['スタートの直線','トンネル','真ん中の道','ライトの折り返し','近道を出た右','滑る板と人工芝','奥の長い直線','狭い道','でこぼこ道'],M={vmax:2.6,turn:4},N3={line:'near',vmax:3};
const PD={vmax:[1.2,1.5,1.8,2.2,2.6,3,3.5,4].map(v=>[v,...sum(many({vmax:v}))]),turn:[3,4,5,6,7,8].map(v=>[v,...sum(many({vmax:2.6,turn:v}))]),look:[.3,.5,.8,1,1.2,1.35,1.5].map(v=>[v,...sum(many({...M,look:v}))]),img:[1,2,3,4,5].map(v=>[v,...sum(many({...M,img:v}))]),
line:[['near',...sum(many({...M,line:'near'}))],['outer',...sum(many(M))]],safe:many({...N3,turn:4}).map(q=>[r1(q.total),q.hits]),bold:many({...N3,turn:6}).map(q=>[r1(q.total),q.hits]),
z:{a:zs({}),v:zs({vmax:2.6}),t:zs({vmax:2.6,turn:5})},days:[4,5].map(t=>DAYS.map(d=>sum(many({...N3,turn:t},d[1]))))};
print('// tools/pdata.js が走行ラボの計算から作る。手で直さない\nconst ZN='+JSON.stringify(ZN)+',PD='+JSON.stringify(PD)+';');
