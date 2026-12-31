// Matched offline Chrome workload, one browser at a time.
// The browser retains its normal requestAnimationFrame scheduler.
// Input is injected on the canvas from wall time, so stalls don't slow the test.
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),crypto=require('crypto');
const [build='outputs/Plastic Patrol.html',tag='trial',size='1366x768',sec='8',tests='zoom,orbit,march',repeat='1']=process.argv.slice(2);
const [width,height]=size.split('x').map(Number);
const wait=ms=>new Promise(ok=>setTimeout(ok,ms));
const q=(v,k)=>v.slice().sort((a,b)=>a-b)[Math.min(v.length-1,Math.floor(v.length*k))];
const mean=a=>a.reduce((a,b)=>a+b,0)/a.length;
const rd=n=>Math.round(100*n)/100;
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--disable-background-timer-throttling']});
 let record={tag,width,height,seconds:+sec,browser:browser.version(),build:crypto.createHash('sha256').update(fs.readFileSync(build)).digest('hex'),at:new Date().toISOString(),runs:[],errors:[]};
 try{
 const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
 p.on('pageerror',e=>{record.errors.push(e.message);console.log(e.stack)});
 p.on('console',e=>{if(e.type()==='error')console.log(e.text())});
 await p.goto(pathToFileURL(path.resolve(build)).href);
 await p.waitForFunction(()=>window.ready);
 record.host=await p.evaluate(()=>{
   const gl=gpu.gl,ext=gl.getExtension('WEBGL_debug_renderer_info');
   fieldSound.enabled=false;newGame(startState());
   return {renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):null,timer:!!gl.getExtension('EXT_disjoint_timer_query_webgl2'),threads:navigator.hardwareConcurrency,devicePixelRatio}
 });
 console.log(record.host);
 await wait(630);
 for(let trial=0;trial<+repeat;trial++)for(const test of tests.split(',')){
 const res=await p.evaluate(async({test,length})=>{
  if(screen!=='play')newGame(startState());
  if(test==='cabinet'){showCabinet();cabinetAction('nextfigure')}
  defaultCam(true);let since=performance.now(),done=false;
  let gl=gpu.gl;
  const renders=[],jank=[],raw=[],z=[],base=JSON.stringify(state);
  let old=gpu.end,drawCount=0,orig=gpu.begin,start=0,cpu=0;
  gpu.begin=function(...args){start=performance.now();return orig.apply(this,args)};
  gpu.end=function(...args){old.apply(this,args);cpu=performance.now()-start;drawCount++};
  let long;
  if(typeof PerformanceObserver!=='undefined'){long=new PerformanceObserver(set=>{for(let e of set.getEntries())jank.push([Math.round(e.startTime-since),Math.round(e.duration)])});long.observe({type:'longtask'})}
  let lastCount=0;
  const warm=1600;
  let tick=0;
  const send=(dt)=>{
   // Mirror a 120 Hz trackpad in 600 ms in/out sweeps. Keep every pulse.
   if(test==='zoom'||test==='wide'||test==='cabinet'){
    let max=Math.floor(dt*.12);
    while(tick<max){
     let k=tick++%144;
     canvas.dispatchEvent(new WheelEvent('wheel',{clientX:width*(.49+.125*Math.sin(tick*.021)),clientY:height*.505,deltaY:(k<72?-1:1)*(test==='wide'?8:test==='cabinet'?11:19),cancelable:true,bubbles:true}))
    }
   }else if(test==='orbit'){
    dest.a=dt*.00086;dest.b=.854+.255*Math.cos(dt*.0023);rerender()
   }else if(test==='march'){
    // One live model moves continuously to exercise shadow updates. No rule changes.
    const v=visuals.get(0);v.x=-8+Math.sin(dt*.005)*.88;v.lift=Math.abs(Math.sin(dt*.011))*.34;v.roll=.07*Math.sin(dt*.011);rerender(true)
   }else if(test==='fixed'){rerender()}
   else if(test==='idle'){}
  };
  let width=innerWidth,height=innerHeight;
  await new Promise(resolve=>{
   function sample(t){
    const dt=performance.now()-since;
    if(dt>warm){
     raw.push(t);
     if(drawCount!==lastCount){
      let s=gpu.stats;
      renders.push([+t.toFixed(2),+cpu.toFixed(3),s.draws,s.triangles,+(test==='cabinet'?magnify:camera.zoom).toFixed(3),+(gpu.lastScale||1).toFixed(2)])
     }
    }
    lastCount=drawCount;
    if(dt>=length+warm){resolve();return}
    send(dt);requestAnimationFrame(sample)
   }
   requestAnimationFrame(sample)
  });
  gpu.end=old;gpu.begin=orig;long?.disconnect();
  if(test==='march')syncFigures();
  return {renders,raw,unchanged:base===JSON.stringify(state),jank,glError:gl.getError(),inputs:tick};
 },{test,length:Number(sec)*1000});
 const dif=a=>a.slice(1).map((x,i)=>x-a[i]);
 let d=dif(res.renders.map(a=>a[0])),raf=dif(res.raw),t=res.renders,at=n=>t.map(a=>a[n]);
 const stats={test,trial,fps:rd(1000/mean(d)),raf:rd(1000/mean(raf)),p50:rd(q(d,.5)),p95:rd(q(d,.95)),p99:rd(q(d,.99)),worst:rd(Math.max(...d)),over25:d.filter(a=>a>25).length,over50:d.filter(a=>a>50.5).length,over100:d.filter(a=>a>100.5).length,frames:t.length,cpu50:rd(q(at(1),.5)),cpu95:rd(q(at(1),.95)),draws:rd(mean(at(2))),triangles:Math.round(mean(at(3))),minZoom:Math.min(...at(4)),maxZoom:Math.max(...at(4)),minScale:Math.min(...at(5)),longTasks:res.jank.length,inputs:res.inputs,unchanged:res.unchanged,error:res.glError};
 console.log(JSON.stringify(stats));
 record.runs.push({stats,frameColumns:['rAF_ms','cpu_submit_ms','drawCalls','triangles','zoom','renderScale'],frames:t,longTasks:res.jank});
 fs.writeFileSync('checks/performance/'+tag+'.json',JSON.stringify(record));
 await wait(440)
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

