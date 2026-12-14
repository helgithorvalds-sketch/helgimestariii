const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const [file,scale,png,pdf]=process.argv.slice(2);
const p=await b.newPage({viewport:{width:1000,height:1000},deviceScaleFactor:+scale||1});
await p.goto('file://'+__dirname+'/'+file,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
console.log(file,'fonts:',await p.evaluate(()=>[...document.fonts].filter(f=>f.status=='loaded').map(f=>f.family+f.weight).join(',')));
await p.screenshot({path:png});
if(pdf) await p.pdf({path:pdf,width:'1000px',height:'1000px',printBackground:true,pageRanges:'1'});
await b.close()})();
