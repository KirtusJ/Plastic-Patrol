// Normal file URL and DOM input. Accelerate the cue clock only in this QA run.
// Frame timings use checks/probe.cjs with real browser requestAnimationFrame.
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict'),{chromium}=require('playwright-core');
const rows=JSON.parse(fs.readFileSync('checks/mail-orders.json'));
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist']});
 const report={errors:[],network:[],sizes:[],replayed:0},route=rows.route;
 const p=await browser.newPage({viewport:{width:1366,height:768},offline:true});
 p.on('pageerror',e=>{report.errors.push(e.message);console.log(e.message.slice(0,160))});
 p.on('request',r=>{if(/^https?:/.test(r.url()))report.network.push(r.url())});
 fs.mkdirSync('work/level2',{recursive:true});
 const url=pathToFileURL(path.resolve('outputs/Plastic Patrol.html')).href;
 const snap=async n=>p.screenshot({path:'work/level2/check-'+n+'.png'});
 const enter=async()=>{await p.goto(url);await p.waitForFunction(()=>window.ready);await p.evaluate(()=>{fieldSound.enabled=false;fieldSound.music=false})};
 try{
  await enter();await p.click('[data-do=start]');
  const creek=await p.evaluate(()=>{control('title');return creekSave});
  await p.click('[data-do=mail]');await p.click('[data-do=depart]');await p.waitForTimeout(330);await snap('desk');
  for(const [width,height] of [[390,844],[320,568],[844,390],[1024,768],[1366,768],[1920,1080]]){
   await p.setViewportSize({width,height});
   const item=await p.evaluate(()=>{
    defaultCam(true);drawBoard();
    const bounds=[...document.querySelectorAll('button,.goal,.round,.hint')].map(b=>b.getBoundingClientRect()).filter(q=>q.width);
    const off=[],covered=[],missed=[];
    for(let i=0;i<cols;i++)for(let j=0;j<7;j++)if(terrain(i,j)){
     const [x,y]=gpu.project(...atCell(i,j)),h=pick(x,y);
     if(x<0||y<0||x>=innerWidth||y>=innerHeight)off.push([i,j]);
     if(bounds.some(b=>x>b.left&&x<b.right&&y>b.top&&y<b.bottom))covered.push([i,j]);
     if(!h||!same(h,i,j))missed.push([i,j])
    }
    return {size:[innerWidth,innerHeight],off,covered,missed,span:gpu.camera.span,angle:camera.a,scale:gpu.lastScale}
   });
   report.sizes.push(item);console.log('framing',JSON.stringify(item));
   if(width===390)await snap('phone')
  }
  await p.setViewportSize({width:1366,height:768});
  // Exercise every recorded order with the UI handler and verify it against
  // the independent command replay. Force several samples per motion cue.
  await p.evaluate(()=>{
   window.stepOrder=cmd=>{
    const before=JSON.stringify(state),expected=resolveOrder(state,cmd);
    if(!expected)throw Error('invalid order '+JSON.stringify(cmd));
    dockTrain(state);
    if(cmd.type==='end')control('end');
    else{
     control('pick'+cmd.id);
     if(cmd.type==='aid'||cmd.special)control('special');
     if(cmd.type!=='aid'){
      let hit=cmd.type==='fire'?getUnit(state,cmd.target):cmd;
      let [x,y]=gpu.project(...atCell(hit.i,hit.j));
      let selectedTile=pick(x,y);
      if(!selectedTile||!same(selectedTile,hit.i,hit.j))throw Error('pick '+JSON.stringify({cmd,selectedTile}));
      handleClick(selectedTile)
     }
    }
    if(!busy)throw Error('command ignored '+JSON.stringify(cmd));
    let n=0;
    while(busy&&n++<80){
     let q=cue;
     for(let t of [.27,.55,.82,1.001]){
      now=cueStart+t*q.length;animateCue();
      if(q.type==='train'||q.type==='delivery'||q.siege)drawBoard()
     }
    }
    if(JSON.stringify(state)!==JSON.stringify(expected.s))throw Error('parity '+JSON.stringify(cmd));
    defaultCam(true);drawBoard();
    if(gpu.gl.getError())throw Error('graphics error');
    return {stage:state.stage,save:JSON.stringify(save)===JSON.stringify(state),lock:!!siegeUnit(state)?.lock}
   }
   defaultCam(true);drawBoard()
  });
  let previous=-1,seen=false;
  for(let i=0;i<route.length;i++){
   const result=await p.evaluate(c=>stepOrder(c),route[i]);
   report.replayed++;
   if(result.stage!==previous){previous=result.stage;console.log('stage',previous,'after',i+1);if(previous>=3)await snap('stage'+previous)}
   if(result.lock&&!seen){
    seen=true;await snap('warning');await p.keyboard.press('b');await p.waitForTimeout(740);await snap('warningB');
    const snapshot=await p.evaluate(()=>{let x=JSON.stringify(state);control('title');control('mail');drawBoard();return [x===JSON.stringify(state),!!siegeUnit(state)?.lock]});
    assert.deepEqual(snapshot,[true,true]);report.lockResume=snapshot
   }
  }
  report.end=await p.evaluate(()=>({dialog,turn:state.turn,medals:medals(state),mail:storage.read('mailSave'),creek:storage.read('save'),scale:gpu.lastScale}));
  assert.equal(report.end.dialog,'victory');assert.equal(report.end.mail,null);assert.deepEqual(report.end.creek,creek);
  await p.click('[data-do=title]');await p.click('[data-do=collection]');await p.evaluate(()=>{for(let i=0;i<4;i++)cabinetAction('nextfigure');cabinetAction('spin');cabinetAction('drill')});
  await p.waitForTimeout(350);await snap('engine');
  await p.reload();await p.waitForFunction(()=>window.ready);await p.click('[data-do=continue]');
  assert.deepEqual(await p.evaluate(()=>state),creek);
  report.reload=true;assert.deepEqual(report.errors,[]);assert.deepEqual(report.network,[]);
  console.log('PASS',report.replayed,report.end.turn,report.reload);
 }finally{
  fs.writeFileSync('checks/mail-browser.json',JSON.stringify(report,null,1));
  await browser.close()
 }
})().catch(e=>{console.log(e.message.slice(0,500));process.exitCode=1})
