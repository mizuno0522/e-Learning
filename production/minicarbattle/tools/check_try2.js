// AI の 7 単元と、実機編の 2 単元の「試す」を答えどおりに動かす（check.html が使う）
(async()=>{window.PL={};const W=t=>new Promise(r=>setTimeout(r,t)),Q=s=>document.querySelector('#p2 '+s),B=t=>[...document.querySelectorAll('#p2 button')].find(b=>b.textContent.includes(t)),cl=()=>!Q('.clear').hidden,set=(id,v)=>{const e=document.getElementById(id);e.value=v;e.oninput();e.onchange&&e.onchange()},O=()=>Q('.out').textContent,un=async(f,n=160)=>{for(let i=0;i<n&&!f();i++)await W(250)};
const R={'16-1':async()=>{B('3 周のタイム').click();B('コーチに聞く').click();B('助言のとおり').click();await W(300);await un(()=>/助言のあと/.test(O()));PL.bad=cl()+O().slice(-70);B('触れた場所').click();B('いまの設定').click();B('コーチに聞く').click();B('助言のとおり').click();await W(300);await un(()=>/助言のあと/.test(O()))},
'16-2':async()=>{B('自動で回す').click();await un(()=>/もう 1 つ/.test(O()));B('触れないこと').click();B('自動で回す').click();await un(cl);PL.loop=O().slice(0,170)},
'16-3':async()=>{set('u7t',3);B('学習させて').click();await un(()=>/3 秒分/.test(O()));PL.s3=O().slice(0,60);set('u7t',8);B('学習させて').click();await un(()=>/8 秒分/.test(O()))},
'16-4':async()=>{await un(()=>/はじめ/.test(O()));B('同じ区間').click();await un(()=>/同じ区間を追加/.test(O()));for(let i=0;i<3&&!cl();i++){B('迷った所').click();await W(400);await un(()=>!/テストしています/.test(O()))}PL.da=O()},
'16-5':async()=>{const t=performance.now();for(let i=1;i<7&&!cl();i++){B('10 回').click();await W(300);await un(()=>new RegExp(i*10+' 回[0-9]').test(O()))}PL.rl=O()+Math.round((performance.now()-t)/1000)+'s'},
'16-6':async()=>{B('すぐ壁').click();B('育てる').click();await W(300);await un(()=>/道のり/.test(O()));B('進んだ分').click();B('育てる').click();await W(300);await un(cl);PL.rw=O()},
'16-7':async()=>{for(const c of['いつもと同じ','床がすべる','0.12']){const n=Q('.out').querySelectorAll('tbody tr').length;B(c).click();B('3 台').click();await W(300);await un(()=>Q('.out').querySelectorAll('tbody tr').length>n)}PL.cd=O()},
'10-5':async()=>{set('u8h',19);set('u8a',30);await W(500);PL.cam=O()},
'10-6':async()=>{B('室内').click();await W(2900);PL.b1=O();set('u8u',.58);set('u8w',.37);B('室内').click();await W(2900);B('日なた').click();await W(2900)}};
for(const k of(window.PK||Object.keys(R))){location.hash='u'+k+'/3';await W(700);PL[k]='…';try{await R[k]();await W(200);PL[k]=cl()}catch(e){PL[k]='NG '+e.message}}PL.end=1})();
