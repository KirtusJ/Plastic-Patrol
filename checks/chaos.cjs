const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const out={built:fs.statSync('outputs/Plastic Patrol.html').mtime.toISOString(),checks:[],errors:[],seed:17301,counts:{},observations:[]};
let page,br;
const log=()=>fs.writeFileSync('checks/chaos.json',JSON.stringify(out,null,2));
function check(s,b,detail){out.checks.push({test:s,ok:!!b,...(detail?{detail}:{})});console.log(s,b,JSON.stringify(detail??''));log()}
async function run(){
br=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
page=await br.newPage({viewport:{width:1040,height:720}});page.setDefaultTimeout(12000);
page.on('pageerror',e=>{console.error(e);out.errors.push(e.message)});page.on('console',m=>{if(m.type()==='error')out.errors.push(m.text())});
const ev=(fn,a)=>page.evaluate(fn,a),key=k=>page.keyboard.press(k),click=k=>page.click('[data-do='+k+']:visible',{timeout:4000}),shot=n=>page.screenshot({path:'work/chaos-'+n+'.jpg',quality:83}),ready=()=>page.waitForFunction(()=>window.ready),idle=()=>page.waitForFunction(()=>!busy),sleep=n=>page.waitForTimeout(n),saved=()=>ev(()=>JSON.stringify(state));
await page.goto(pathToFileURL(path.resolve('outputs/Plastic Patrol.html')).href);await ready();
await key('h');await key('Shift+Tab');
let tab=await ev(()=>[dialog,document.activeElement.dataset?.do,!!document.activeElement.closest('[role=dialog]')]);check('Title manual holds backward keyboard focus',tab[2],tab);
await key('Escape');await click('collection');
for(let i=0;i<7;i++){await ev(()=>{for(let c of ['plastic1','drill','spin','plastic0','spin','nextfigure'])document.querySelector('[data-do='+c+']').click()});}
await page.mouse.move(680,355);await page.mouse.down();await page.mouse.move(1032,710,{steps:3});await page.mouse.up();await page.mouse.wheel(0,-10000);await sleep(160);
let cab=await ev(()=>({pitch,angle,magnify,cabinetIndex,spin,gl:gpu.gl.getError()}));check('All models, controls, extreme drag and wheel',cab.cabinetIndex===0&&cab.magnify===1.92&&cab.pitch===1.39&&!cab.gl,cab);await shot('model');
await key('Escape');await click('start');await idle();await key('p');await key('Shift+Tab');
tab=await ev(()=>[dialog,document.activeElement.dataset?.do,!!document.activeElement.closest('[role=dialog]')]);check('Pause holds backward keyboard focus',tab[2],tab);
await key('Escape');await key('Space');await key('Escape');check('Cancel targeting without opening pause',await ev(()=>!armed&&!dialog));
let first=await ev(()=>{const k=[...livePath.keys()].at(-1),[i,j]=fromKey(k),[x,y]=gpu.project(...atCell(i,j));return {x,y,i,j,expected:JSON.stringify(resolveOrder(state,{type:'move',id:selected,i,j}).s)}});
console.log(first.x,first.y);await page.mouse.click(first.x,first.y,{clickCount:4});
const burst=async keys=>ev(seq=>{for(const key of seq) document.body.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}))}, keys);
await burst(['q','e','q','+','+','c','1','2','3','4',' ','Enter','Enter','p']);
let pause=await ev(()=>[busy,dialog,now,JSON.stringify(future)===null]);await sleep(350);check('Pause freezes movement amid repeated inputs',await ev(t=>dialog==='pause'&&busy&&now===t,pause[2]),pause);if(await ev(()=>!!dialog))await key('Escape');await idle();check('Only one movement committed',first.expected===await saved());
let expected=await ev(()=>JSON.stringify(resolveOrder(state,{type:'end'}).s));
await burst(Array(25).fill('Enter').concat(['q','q','e','c','p']));
await sleep(170);check('End turn spam schedules one turn and pauses',await ev(s=>busy&&dialog==='pause'&&JSON.stringify(future)===s,expected));
await key('Escape');await ev(()=>document.querySelector('[data-do=speed]')?.click());await idle();check('Exact turn outcome',await saved()===expected);
await key('Enter');await key('Escape');await click('title');await click('continue');await idle();check('Menu interruption retains last completed turn',await saved()===expected);
await page.reload();await ready();await click('continue');await idle();check('Reload matches earned save',await saved()===expected);
await key('Escape');await click('new');await click('difficulty');await key('Escape');check('New campaign cancellation preserves state',await saved()===expected);
await key('h');await click('tab2');await key('Escape');check('Manual controls tab closes',await ev(()=>!dialog));
await random(page,ev,sleep,key,shot);
}
run().catch(e=>{out.errors.push(String(e));console.error(e);process.exitCode=1}).finally(async()=>{log();await br?.close()});

async function random(page,ev,sleep,key,shot){
let seed=out.seed,rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
let stats=out.counts={drag:0,wheel:0,key:0,click:0,resize:0,invariants:0,picks:0,pickMismatch:0,glErrors:0};
let expected=await ev(()=>JSON.stringify(state)),bad=[];
for(const [width,height] of [[1400,875],[390,844],[844,390],[640,640],[320,500],[900,700]]){
 await page.setViewportSize({width,height});stats.resize++;await sleep(200);await key('r');await sleep(520);
 let p=await ev(()=>{const cells=[...livePath.keys()].map(k=>{const [i,j]=fromKey(k),[x,y]=gpu.project(...atCell(i,j)),h=pick(x,y);return {i,j,x,y,hit:h?.i===i&&h?.j===j,tappable:document.elementFromPoint(x,y)===canvas}});return {cells:cells.length,pickMismatch:cells.filter(c=>!c.hit).length,hidden:cells.filter(c=>!c.tappable).map(c=>[c.i,c.j,Math.round(c.x),Math.round(c.y)]),ratio:gpu.ratio,gl:gpu.gl.getError()}});
 out.observations.push({width,height,...p});console.log(width,p);stats.picks+=p.cells;stats.pickMismatch+=p.pickMismatch;if(p.gl)stats.glErrors++;
 if(width===390||width===844||width===320)await shot('reset-'+width);
 const m=page.mouse;
 for(let d=0;d<2;d++){
  let b=d?'right':'left';await m.move(width*.55,height*.45);await m.down({button:b});await m.move(width*(rand()>.5?.98:.02),height*(rand()>.5?.99:.01),{steps:2});await m.up({button:b});stats.drag++;
 }
 const batch=await ev(s=>{
  let n=0,k=0,clicks=0,rolls=0,errs=[];const rng=()=>((s=(s*1664525+1013904223)>>>0)/4294967296),keys='wasdqecr1234=+-';
  for(let i=0;i<180;i++){
   if(rng()<.35){canvas.dispatchEvent(new WheelEvent('wheel',{deltaY:(rng()-.5)*40000,clientX:rng()*innerWidth,clientY:rng()*innerHeight,bubbles:true,cancelable:true}));rolls++}
   else if(rng()<.5){const key=keys[Math.floor(rng()*keys.length)];document.body.dispatchEvent(new KeyboardEvent('keydown',{key,cancelable:true,bubbles:true}));k++}
   else{let c=['in','out','inspect','view','orbit'];document.querySelector('[data-do='+c[Math.floor(rng()*c.length)]+']').click();clicks++}
   n++;if(!(Object.values(dest).every(Number.isFinite)&&dest.b>=.37&&dest.b<=1.38&&dest.zoom>=.76&&dest.zoom<=4.3&&Math.abs(dest.x)<=11&&Math.abs(dest.y)<=7&&getView().span>0))errs.push({...dest});
  }
  return {n,k,clicks,rolls,errs};
 },Math.floor(rand()*4294967295));
 stats.invariants+=batch.n;stats.key+=batch.k;stats.click+=batch.clicks;stats.wheel+=batch.rolls;bad.push(...batch.errs);log();await sleep(180)
}
check('Camera bounds, picks and GL status across viewports',!bad.length&&!stats.pickMismatch&&!stats.glErrors,{...stats,bad:bad.slice(0,2)});
check('No sampled reachable targets under UI after camera reset',out.observations.every(v=>!v.hidden.length));check('Camera inputs and selections never alter campaign state',expected===await ev(()=>JSON.stringify(state)));
await key('r');await sleep(550);
let steps=[];
for(let i=0;i<24;i++){
 const x=rand()*860+20,y=rand()*505+93;
 const prior=await ev(([x,y])=>{const h=pick(x,y);return {h,canvas:document.elementFromPoint(x,y)===canvas,busy,selected,dialog,turn:state.turn}},[x,y]);
 if(!prior.canvas)continue;
 await page.mouse.click(x,y,{clickCount:1+Math.floor(rand()*3)});steps.push(prior);
 if(i%4===2)await key('Tab');
 if(i%6===3)await key('Space');
}
if(await ev(()=>busy))await page.waitForFunction(()=>!busy);
const receipt=await ev(()=>{const live=state.units.filter(u=>u.hp);return {unique:new Set(live.map(u=>keyAt(u.i,u.j))).size===live.length,healthy:live.every(u=>u.hp<=u.max&&u.ap>=0&&u.ap<=2&&terrain(u.i,u.j)),turn:state.turn,stage:state.stage,gl:gpu.gl.getError(),saved:JSON.stringify(state)===JSON.stringify(save),context:!gpu.gl.isContextLost(),marches:state.marches,shots:state.shots}});
check('Stochastic board clicks preserve unit constraints and autosave',receipt.unique&&receipt.healthy&&receipt.saved&&!receipt.gl&&receipt.context,{clusters:steps.length,...receipt});
await shot('after');check('No browser exceptions',!out.errors.length,out.errors)
}

