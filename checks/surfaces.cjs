// Frame inspection and export of the exact Heliograph instance transforms.
const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),path=require('path'),fs=require('fs');
(async()=>{
const br=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist']});
const pg=await br.newPage({viewport:{width:1600,height:900}});
const errs=[],sizes=[],shot=async n=>{await pg.waitForTimeout(480);await pg.screenshot({path:'work/qa-'+n+'.png',timeout:30000})};
pg.on('pageerror',e=>{console.log('ERROR',e.stack);errs.push(e.message)});
try{
await pg.goto(pathToFileURL(path.resolve('outputs/Plastic Patrol.html')).href);
await pg.waitForFunction(()=>window.ready);
let opening=await pg.evaluate(()=>gpu.list);
await shot('title');
await pg.click('[data-do=collection]');await pg.click('[data-do=spin]');await shot('hero');
await pg.click('[data-do=prev]');await shot('gunner');
let gunner=await pg.evaluate(()=>gpu.list);
await pg.click('[data-do=prev]');await shot('armor');
await pg.click('[data-do=plastic0]');await pg.click('[data-do=drill]');await pg.waitForTimeout(480);await pg.click('[data-do=title]');
await pg.click('[data-do=start]');await shot('board');
let board=await pg.evaluate(()=>gpu.list.filter(o=>!o.noShadow&&!['stud','star','bracket','arrow'].includes(o.name)));
if(process.argv.includes('--capture'))fs.writeFileSync('art/Scene.json',JSON.stringify({opening,board,gunner},(k,v)=>k==='matrix'?Object.values(v):v,1));
for(let [width,height] of [[1366,768],[1024,768],[820,630],[390,844],[1280,800]]){
 await pg.setViewportSize({width,height});await pg.keyboard.press('r');await pg.waitForTimeout(820);await shot(width);
 const item=await pg.evaluate(()=>{
  let bounds=Array.from(document.querySelectorAll('button,.goal,.round')).map(b=>b.getBoundingClientRect()).filter(r=>r.width>0);
  let outside=bounds.filter(b=>b.left<-.5||b.top<-.5||b.right>innerWidth+.5||b.bottom>innerHeight+.5).length;
  let off=[],unpickable=[],underHud=[];
  for(let i=0;i<11;i++)for(let j=0;j<7;j++)if(terrain(i,j)){
   const [X,Y,Z]=atCell(i,j),[x,y]=gpu.project(X,Y,Z+.015);
   if(x<0||x>=innerWidth||y<0||y>=innerHeight)off.push([i,j]);
   if(bounds.some(v=>x>v.left&&x<v.right&&y>v.top&&y<v.bottom))underHud.push([i,j]);
   const r=pick(x,y);if(!r||r.i!==i||r.j!==j)unpickable.push([i,j]);
  }
  return {w:innerWidth,h:innerHeight,outside,off,underHud,unpickable,error:gpu.gl.getError()}
 });sizes.push(item);console.log(item)
}
await pg.keyboard.press('c');await pg.waitForTimeout(930);await shot('inspect');
await pg.keyboard.press('r');await pg.waitForTimeout(730);
await pg.keyboard.press('q');await pg.waitForTimeout(730);await shot('orbit');
await pg.keyboard.press('r');await pg.waitForTimeout(730);
let reject=await pg.evaluate(()=>{
 const a=gpu.bytes.slice(0,228),v=new DataView(a.buffer);
 v.setUint32(0,0,true);let empty=helio_validate(v,0,a.length);
 let [color,offset,n,t]=modelPack.models.stud[0],b=gpu.bytes.slice(offset,offset+12+n*9+6*t),s=new DataView(b.buffer);
 let orig=helio_validate(s,0,b.length);
 s.setUint16(12+9*n,n,true);let bad=helio_validate(s,0,b.length);
 return {orig,empty,bad,meshes:gpu.buffers.size,models:Object.keys(gpu.models).length}
});
console.log(reject);
fs.writeFileSync('checks/views.json',JSON.stringify({errs,sizes,reject},null,1));
}finally{await br.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
