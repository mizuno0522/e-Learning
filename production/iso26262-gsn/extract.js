// osascript -l JavaScript extract.js <html>  … 基礎編の章データを JSON で出す
ObjC.import('Foundation');
function run(a){
  const t=ObjC.unwrap($.NSString.stringWithContentsOfFileEncodingError(a[0],4,null));
  const s=t.indexOf('function flow(items)'), e=t.indexOf('const FSB_QUIZ=');
  return JSON.stringify(eval('(function(){'+t.slice(s,e)+';return FSB_CHAPTERS})()'));
}
