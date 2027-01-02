// osascript -l JavaScript src/extract_all.js <html> <章の定数名>  … 章データを JSON で出す
ObjC.import('Foundation');
function run(a){
  const t=ObjC.unwrap($.NSString.stringWithContentsOfFileEncodingError(a[0],4,null));
  const s=t.indexOf('function esc(s)'), e=t.indexOf('const FS_RECAP_B');
  const sub=t.slice(s,e).replace(/document\./g,'(void 0).');
  return JSON.stringify(eval('(function(){'+sub+';return '+a[1]+'})()'));
}
