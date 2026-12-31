const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
(async()=>{
const br=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist']});
try{
const p=await br.newPage({viewport:{width:1280,height:720}}),errors=[];
p.on('pageerror',e=>errors.push(e.message));
await p.goto(pathToFileURL(path.resolve('outputs/Plastic Patrol.html')).href);
await p.waitForFunction(()=>window.ready);
const click=s=>p.click('[data-do='+s+']:visible',{timeout:5000});
await click('start');await click('medals');await p.waitForSelector('[role=dialog]');
let medals=await p.locator('.medalrow').count();await click('close');
let saving=await p.evaluate(()=>{
 const a=startState(),b=resolveOrder(a,{type:'move',id:2,i:0,j:1});
 const hit=startState();hit.units[2].hp=1;
 const c=resolveOrder(hit,{type:'move',id:2,i:0,j:1});
 return {original:a.kits.length,full:b.s.kits.length,hurt:c.s.kits.length,restored:c.s.units[2].hp===c.s.units[2].max}
});
let n=0;while(await p.evaluate(()=>!state.end)&&n++<18){
 await p.keyboard.press('Enter');
 await p.evaluate(()=>{fast=true});
 await p.waitForFunction(()=>!busy,{},{timeout:20000})
}
const loss=await p.evaluate(()=>[state.end,dialog,state.turn]);await click('retry');await p.waitForTimeout(300);
const restore=await p.evaluate(()=>[state.stage,state.turn,alive(state,0).length,dialog,gpu.gl.getError()]);
if(medals!==3||saving.full!==3||saving.hurt!==2||!saving.restored||loss[0]!=='defeat'||restore[1]!==1||restore[2]!==3||errors.length||restore[4]!==0)throw Error(JSON.stringify({medals,saving,loss,restore,errors}));
fs.writeFileSync('checks/recovery.json',JSON.stringify({medals,saving,loss,restore,errors},null,1));console.log('PASS',medals,saving,loss,restore)
}finally{await br.close()}
})().catch(e=>{console.log(e);process.exitCode=1})
