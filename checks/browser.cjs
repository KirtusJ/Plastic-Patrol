// Real file:// browser playthrough. Clicks and keys use the normal input path.
const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),path=require('path'),fs=require('fs');
(async()=>{
const br=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
const pg=await br.newPage({viewport:{width:1280,height:800}});
const err=[],trace=[];
const shot=async n=>{await pg.screenshot({path:'work/qa-'+n+'.png',timeout:15000})};
pg.on('pageerror',e=>{console.log('PAGE ERROR',e.stack);err.push(e.message)});
pg.on('console',m=>{if(m.type()==='error'){err.push(m.text());console.log('error',m.text())}});
try{
await pg.goto(pathToFileURL(path.resolve('outputs/Plastic Patrol.html')).href);
await pg.waitForFunction(()=>window.ready);
const press=k=>pg.keyboard.press(k);
await pg.click('[data-do=manual]');await pg.click('[data-do=tab1]');await shot('manual');await pg.click('[data-do=close]');
await pg.click('[data-do=start]');await pg.waitForFunction(()=>screen==='play'&&!busy);
await pg.waitForTimeout(250);await shot('start');
let cmds=JSON.parse(fs.readFileSync('checks/orders-'+(process.argv[2]||5)+'.json','utf8'));
let idx=0;
for(let cmd of cmds){
 let prior=await pg.evaluate(()=>JSON.stringify(state));
 let stage=JSON.parse(prior).stage;
 let expected=await pg.evaluate(c=>JSON.stringify(resolveOrder(state,c)?.s),cmd);
 if(!expected)throw Error('Illegal input from trace at '+idx);
 let target=null;
 if(cmd.type==='end')await press('Enter');
 else{
  const pos=await pg.evaluate(id=>state.units.filter(u=>!u.side).findIndex(u=>u.id===id)+1,cmd.id);
  await press(String(pos));
  if(cmd.special||cmd.type==='aid')await press('Space');
  if(cmd.type!=='aid'){
   target=await pg.evaluate(c=>{
    const u=c.type==='fire'?getUnit(state,c.target):c;
    const [a,b,h]=atCell(u.i,u.j);
    const [x,y]=gpu.project(a,b,h+(c.type==='fire'?.93:.02));
    return {x,y,hit:pick(x,y),wanted:[u.i,u.j],armed}
   },cmd);
   if(target.hit?.i!==target.wanted[0]||target.hit?.j!==target.wanted[1])throw Error('Pick mismatch '+JSON.stringify(target));
   await pg.mouse.click(target.x,target.y)
  }
 }
 if(idx===0||idx===2||cmd.type==='end'){
  await pg.waitForTimeout(155);if(idx<11)await shot('motion'+idx)
 }
 await pg.evaluate(()=>{if(busy)control('speed')});
 await pg.waitForFunction(()=>!busy,{},{timeout:30000});
 let after=await pg.evaluate(()=>JSON.stringify(state));
 if(expected!==after){
  console.log('Mismatch',idx,cmd,target,await pg.evaluate(()=>[dialog,busy,selected,screen,document.querySelector('#hint')?.textContent]));
  await shot('failure');throw Error('State mismatch at step '+idx)
 }
 const s=JSON.parse(after);
 trace.push({command:cmd,stage:s.stage,turn:s.turn,hp:s.units.filter(u=>!u.side).map(u=>u.hp)});
 console.log(idx,cmd.type,s.stage,s.turn);
 if(stage!==s.stage){await pg.waitForTimeout(210);await shot('stage'+s.stage)}
 if(idx===3){
   await press('Escape');await shot('pause');await press('Escape');
   await pg.reload();await pg.waitForFunction(()=>window.ready);
   await pg.click('[data-do=continue]');await pg.waitForTimeout(320);
   if(after!==await pg.evaluate(()=>JSON.stringify(state)))throw Error('Save did not roundtrip')
 }
 idx++;
}
const receipt=await pg.evaluate(()=>({stage:state.stage,turn:state.turn,end:state.end,dialog,gl:gpu.gl.getError(),music:fieldSound.score?.currentTime,depth:gpu.S,renderer:gpu.gl.getParameter(gpu.gl.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL)}));
console.log(receipt);
if(receipt.end!=='victory'||receipt.dialog!=='victory'||err.length||receipt.gl)throw Error('Final check');
await pg.click('[data-do=start]');await pg.waitForTimeout(500);
if(!await pg.evaluate(()=>state.turn===1&&state.stage===0))throw Error('Replay failure');
fs.writeFileSync(process.argv[2]==='1'?'checks/north.json':'checks/browser-results.json',JSON.stringify({receipt,err,trace},null,1));
}finally{await br.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
