// original.html の CH と Q を取り出す:  osascript -l JavaScript websrc/extract.js websrc/original.html > websrc/ch.json
ObjC.import('Foundation');
function run(a){
  const t=$.NSString.stringWithContentsOfFileEncodingError(a[0],4,null).js;
  const s=t.match(/<script>([\s\S]*?)<\/script>/)[1];
  return JSON.stringify(new Function(s.slice(0,s.indexOf('/* ---------- 状態 ---------- */'))+';return {CH,Q}')());
}
