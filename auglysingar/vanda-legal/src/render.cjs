// node render.cjs <skrá>.html <kvarði> <út.png> [út.pdf]   (þarf playwright og netið fyrir Cormorant Garamond og Hanken Grotesk)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const [file,scale,png,pdf]=process.argv.slice(2);
const p=await b.newPage({viewport:{width:1000,height:1000},deviceScaleFactor:+scale||1});
await p.goto('file://'+__dirname+'/'+file,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
const fonts=await p.evaluate(()=>[...document.fonts].filter(f=>f.status=='loaded').length);
const over=await p.evaluate(()=>[...document.querySelectorAll('.page *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>1000.5||r.bottom>1000.5||r.left<-.5)}).map(e=>e.className||e.tagName).slice(0,5));
console.log(file,'fonts loaded:',fonts,'outside page:',over.join(',')||'none');
await p.screenshot({path:png});
if(pdf) await p.pdf({path:pdf,width:'1000px',height:'1000px',printBackground:true,pageRanges:'1'});
await b.close()})();
