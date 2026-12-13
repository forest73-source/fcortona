const { chromium } = require('playwright'); const path=require('path'); const fs=require('fs');
(async()=>{ const [out,list]=process.argv.slice(2); fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
 await p.goto('file://'+path.resolve(process.env.PAGE||'reel.html')); await p.evaluate(()=>window.ready);
 const ts=list?list.split(',').map(Number):[...Array(+(process.env.NF||600)).keys()].map(i=>i/30);
 let i=0; for(const t of ts){ await p.evaluate(t=>window.seek(t),t); await p.screenshot({path:path.join(out,String(i).padStart(4,'0')+'.jpg'),type:'jpeg',quality:93}); i++; }
 await b.close(); console.log(i); })();
