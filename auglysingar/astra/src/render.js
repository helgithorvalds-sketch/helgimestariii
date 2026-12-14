const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const scale=+process.argv[2]||1;
const p=await b.newPage({viewport:{width:1000,height:1000},deviceScaleFactor:scale});
await p.goto('file://'+__dirname+'/astra-svif.html');await p.waitForTimeout(500);
const over=await p.evaluate(()=>[...document.querySelectorAll('*')].filter(e=>e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1).map(e=>e.className||e.tagName));
console.log('overflow:',over);
await p.screenshot({path:process.argv[3]||'preview.png'});
if(process.argv[4]) await p.pdf({path:process.argv[4],width:'1000px',height:'1000px',printBackground:true,pageRanges:'1'});
await b.close()})();
