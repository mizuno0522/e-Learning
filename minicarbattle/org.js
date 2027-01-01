// 全体の構成。単元の id（声、リンク、「できた」の印に使う）は変えずに、並びと表示の番号だけをここで決める
const ORG=[['','1','1-1 1-2 1-3'],['','2','2-1 2-2 2-3 2-4 2-5'],['','3','3-1 3-2 3-3 3-4 3-5'],
['hw','8','8-1 8-2 8-3 8-4 8-5'],['hw','9','9-1 9-2 9-3 9-4 9-5 9-6 9-7'],['hw','10','10-1 10-2 10-3 10-4 10-5 10-6'],['hw','11','11-1 11-4'],
['ros','5','5-1 5-2 5-3 5-4 5-5 5-6 5-7'],['ros','6','6-1 6-2 6-3 6-4'],['ros','7','7-1 7-2 7-4'],
['pr','12','4-4 12-1 12-2 12-3 4-2'],['pr','13','13-1 13-2 13-3 13-4 13-5'],['pr','15','15-1 15-2 15-3'],['pr','16','16-1 16-2 16-3 16-4 16-5 16-6 16-7'],['pr','14','7-3 11-2 11-3 14-1 14-2 14-3']];
const MOVED={'4-1':'12-2','4-3':'13-5'}; // まとめた単元。前のリンクから来た人を送る先
{const B=Object.fromEntries(BLOCKS.map(b=>[b.id,b])),U=Object.fromEntries(UNITS.map(u=>[u.id,u]));BLOCKS.length=UNITS.length=0;
ORG.forEach(([ed,id,l],i)=>{const b=B[id];b.ed=ed;b.no=i+1;BLOCKS.push(b);l.split(' ').forEach((k,j)=>{const u=U[k];if(!u)throw Error('単元がない '+k);u.b=id;u.no=`${i+1}-${j+1}`;UNITS.push(u)})})}
const no=id=>UNITS.find(u=>u.id===id).no;
// 文の中の {13-4} を、表示の番号に置きかえる
{const f=x=>typeof x==='string'?x.replace(/\{(\d+-\d+)\}/g,(_,i)=>no(i)):Array.isArray(x)?x.map(f):x;UNITS.forEach(u=>['sc','look','num','more','quiz','desc','cmp','lead'].forEach(k=>{if(u[k])u[k]=f(u[k])}))}
