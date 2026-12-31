// Real late-game snapshot from a legal campaign, followed by browser input.
const {chromium}=require('playwright-core'),path=require('path'),{pathToFileURL}=require('url'),fs=require('fs'),assert=require('node:assert/strict');
(async()=>{
 const br=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--disable-background-timer-throttling','--ignore-gpu-blocklist']});
 try{
 const p=await br.newPage({viewport:{width:1440,height:900}});
 const errors=[],sizes=[];
 const shot=async n=>{await p.waitForTimeout(380);await p.screenshot({path:'work/red-'+n+'.png'})};
 p.on('pageerror',e=>{console.log('ERROR',e.stack);errors.push(e.message)});
 await p.goto(pathToFileURL(path.resolve("outputs/Plastic Patrol.html")).href);
 await p.waitForFunction(()=>window.ready);
 await p.evaluate(()=>{fieldSound.enabled=false;showCabinet();cabinetAction('prev');cabinetAction('spin')});
 await shot('cabinet');
 const log=JSON.parse(fs.readFileSync('checks/orders-5.json'));
 const before=await p.evaluate(log=>{
  let s=startState();
  for(let c of log){
   const next=resolveOrder(s,c).s;
   if(siegeUnit(next)?.lock){newGame(s);return s}
   s=next
  }
  throw Error('No lock')
 },log);
 await p.keyboard.press('Enter');
 await p.waitForFunction(()=>!busy&&!!siegeUnit(state)?.lock);
 const ready=await p.evaluate(()=>state);
 const data=await p.evaluate(()=>({siege:siegeUnit(state),squad:alive(state,0).map(t=>[t.kind,t.i,t.j,t.hp,danger(siegeUnit(state).lock,t.i,t.j)])}));
 console.log(data);
 await p.waitForTimeout(1600);
 await shot('wide');
 await p.reload();await p.waitForFunction(()=>window.ready);
 await p.click('[data-do=continue]');
 assert.deepEqual(await p.evaluate(()=>state),ready);
 for(let [width,height] of [[1366,768],[1024,768],[820,630],[390,844],[1440,900]]){
  await p.setViewportSize({width,height});await p.keyboard.press('r');await p.waitForTimeout(740);await shot(width);
  let s=await p.evaluate(()=>{
   let a=document.querySelector('.salvo').getBoundingClientRect();
   let inside=r=>r.width&&r.left<a.right&&r.right>a.left&&r.top<a.bottom&&r.bottom>a.top;
   let conflicts=[...document.querySelectorAll('.goal,.utility,button:not(.salvo),.round')].filter(e=>inside(e.getBoundingClientRect())).map(b=>b.className);
   let obstructed=[];
   for(let i=0;i<11;i++)for(let j=0;j<7;j++)if(terrain(i,j)){
    let [x,y]=gpu.project(...atCell(i,j));
    if(x>a.left&&x<a.right&&y>a.top&&y<a.bottom)obstructed.push([i,j])
   }
   return {width:innerWidth,conflicts,obstructed}
  });sizes.push(s);console.log(s)
 }
 await p.keyboard.press('b');await p.waitForTimeout(880);await shot('target');
 await p.keyboard.press('Enter');await p.waitForFunction(()=>!busy);
 const hit=await p.evaluate(()=>state);
 assert.deepEqual(hit,await p.evaluate(s=>resolveOrder(s,{type:'end'}).s,ready));
 assert.equal(await p.evaluate(()=>gpu.gl.getError()),0);assert.equal(errors.length,0);
 const figures=await p.evaluate(()=>Object.keys(gpu.models).length);
 fs.writeFileSync('checks/red.json',JSON.stringify({before,ready,hit,sizes,data,errors,figures},null,1));
 }finally{await br.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

