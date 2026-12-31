const {chromium}=require('playwright-core'),fs=require('fs'),assert=require('node:assert/strict'),{pathToFileURL}=require('url'),path=require('path');
(async()=>{
 const br=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist']});
 try{
 const p=await br.newPage({viewport:{width:1366,height:820},acceptDownloads:true}),errors=[],net=[];
 p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 p.on('request',r=>{if(/^https?:/.test(r.url()))net.push(r.url())});
 await p.goto(pathToFileURL(path.resolve('outputs/Performance.html')).href);
 await p.waitForSelector('#values tr',{timeout:6000});
 await p.screenshot({path:'work/lab.png'});
 const combos=[];
 for(const [mode,expected] of Object.entries({zoom:2,creek:2,sweep:2,late:1,plain:1,case:1})){
  await p.click('[data-mode='+mode+']');
  const n=await p.locator('#values tr').count();assert.equal(n,expected);combos.push([mode,n])
 }
 assert.ok((await p.textContent('#values')).includes('283.2'));
 await p.screenshot({path:'work/lab-hitch.png'});
 assert.ok((await p.textContent('#note')).includes('30.4'));
 await p.selectOption('#length','45');
 await p.click('#run');await p.waitForTimeout(1150);await p.click('#stop');await p.waitForTimeout(300);
 assert.ok((await p.textContent('#message')).includes('canceled'));
 await p.selectOption('#length','10');await p.click('#run');await p.waitForTimeout(3600);await p.screenshot({path:'work/lab-live.png'});
 await p.waitForFunction(()=>document.querySelector('#stage').hidden,null,{timeout:43000});
 const note=await p.textContent('#message');console.log(note);assert.ok(note.includes('averaged'));
 const [download]=await Promise.all([p.waitForEvent('download'),p.click('#csv')]);
 const rows=fs.readFileSync(await download.path(),'utf8').split(/\r?\n/);
 assert.ok(rows.some(r=>r.startsWith('Local ')));
 await p.setViewportSize({width:390,height:844});await p.waitForTimeout(300);await p.screenshot({path:'work/lab-mobile.png'});
 assert.deepEqual(net,[]);assert.deepEqual(errors,[]);
 fs.writeFileSync('checks/performance/lab.json',JSON.stringify({combos,note,rows:rows.length,cancel:true,errors,net},null,1))
 }finally{await br.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
