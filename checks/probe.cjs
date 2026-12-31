// Native-resolution timing harness. No synthetic frame clock or FPS cap.
const {chromium}=require('playwright-core'),fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path'),{pathToFileURL}=require('node:url'),{Worker}=require('node:worker_threads');
const [tag='native',secs='20',scene='erratic',file='outputs/Plastic Patrol.html',mode='gpu']=process.argv.slice(2);
const out='checks/native/'+tag, trace=mode==='trace',timers=mode!=='plain';
const quant=(a,p)=>a.slice().sort((a,b)=>a-b)[Math.floor(p*a.length)];
function report(d){
 const f=d.frames,summary={};
 const dt=f.slice(1).map((r,i)=>r[0]-f[i][0]);
 const stats=x=>[.5,.95,.99].map(q=>+quant(x,q)?.toFixed(2)).concat(+Math.max(...x).toFixed(2));
 const vals=i=>f.map(r=>r[i]).filter(Number.isFinite);
 const active=f.filter(x=>x[11]);
 summary.fps=+(1000*dt.length/(f.at(-1)[0]-f[0][0])).toFixed(2);
 summary.draws=active.length;summary.drawRate=active.length<2?0:+(1000*(active.length-1)/(active.at(-1)[0]-active[0][0])).toFixed(2);
 for(const [k,x] of Object.entries({dt,cpu:vals(3),wait:vals(2),gpu:vals(6),loop:vals(5)}))if(x.length)summary[k]=stats(x);
 summary.gaps=[25,50,100].map(limit=>dt.filter(x=>x>limit).length);
 summary.native=f.every(x=>x[9]===1&&x[10]===1920);summary.zoom=[Math.min(...vals(7)),Math.max(...vals(7))].map(x=>+x.toFixed(2));
 d.summary=summary; console.log(tag,JSON.stringify(summary),d.long.length,'long tasks',d.errors)
}
(async()=>{
 fs.mkdirSync('checks/native',{recursive:true});
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--disable-background-timer-throttling']});
 const errors=[],host=[],events=[];
 try{
 const p=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1,offline:true});
 p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,170))});p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 p.on('request',r=>{if(/^http/.test(r.url()))errors.push(r.url())});
 await p.goto(pathToFileURL(path.resolve(file)).href);await p.waitForFunction(()=>window.ready);
 const cdp=await p.context().newCDPSession(p);
 if(trace){
  await cdp.send('Tracing.start',{categories:'gpu,viz,blink.user_timing,devtools.timeline,v8',transferMode:'ReturnAsStream',streamCompression:'gzip',options:'record-continuously'});
 }
 const startUTC=new Date().toISOString();
 // On a saturated host the Windows CPU counter call can block for many
 // milliseconds. Keep both clocks independent of it and browser IPC.
 let beat=Date.now();
 const polls=[];
 const sampler=new Worker(`
 const {parentPort}=require('node:worker_threads'),os=require('node:os');
 function poll(){
  const wall=Date.now(),x=os.cpus();let busy=0,idle=0;
  for(let a of x){const t=a.times;busy+=t.user+t.sys+t.nice+t.irq;idle+=t.idle}
  const free=os.freemem();parentPort.postMessage([[wall,busy,idle,free],[wall,Date.now()-wall]]);
  setTimeout(poll,500)
 }
 poll()`,{eval:true});
 sampler.on('message',([sample,cost])=>{host.push(sample);polls.push(cost)});
 const monitor=setInterval(()=>{
  const wall=Date.now(),diff=wall-beat;beat=wall;
  if(diff>33)events.push([wall,diff]);
 },10);
 let data;
 try{data=await p.evaluate(async({secs,scene,timers,late,trace})=>{
  const g=gpu.gl,ext=timers?g.getExtension('EXT_disjoint_timer_query_webgl2'):null,render=g.getExtension('WEBGL_debug_renderer_info');
  fieldSound.enabled=false;fieldSound.music=false;newGame(scene.includes('late')?late:startState(false,+scene.startsWith('mail')));
  if(scene==='viewer'){showCabinet();cabinetAction('nextfigure')}
  if(scene==='viewer'||scene==='diorama')gpu.macroMotion=false;
  // Force the earlier release into its actual full-resolution path for comparison.
  if(gpu.motion&&scene!=='adaptive'){gpu.reduced=false;gpu.pace=()=>false;gpu.motion=gpu.screen}
  if(scene==='blank'){drawBoard=()=>{}}
  const marker=performance.mark('probe-zero').startTime;
  const base=JSON.stringify(state),frames=[],long=[],q=[],loaf=[],warm=2200;
  const longFrame=new PerformanceObserver(set=>{for(const a of set.getEntries()){
   const scripts=a.scripts.map(v=>[v.invoker,v.sourceFunctionName,v.startTime,v.duration,v.forcedStyleAndLayoutDuration,v.pauseDuration]);
   loaf.push({start:a.startTime,duration:a.duration,render:a.renderStart,layout:a.styleAndLayoutStart,block:a.blockingDuration,scripts})
  }});
  if(PerformanceObserver.supportedEntryTypes.includes('long-animation-frame'))longFrame.observe({type:'long-animation-frame'});
  let dt=0,draw=0,prev=0,stamp=0,elapsed=0,complete=0,disjoint=0,lastBeat=performance.now(),lastGap=0;
  let cur=null,spanHeight=0,spanWidth=0,prevTime=null;
  console.log('start',g.getError());const interval=setInterval(()=>{const t=performance.now();lastGap=Math.max(lastGap,t-lastBeat);lastBeat=t},6);
  const watch=new PerformanceObserver(set=>{for(let e of set.getEntries())long.push([e.startTime,e.duration])});watch.observe({type:'longtask'});
  function collect(){
   if(ext&&g.getParameter(ext.GPU_DISJOINT_EXT)){
    disjoint++;for(let item of q)g.deleteQuery(item.query);q.length=0;return
   }
   while(q.length&&g.getQueryParameter(q[0].query,g.QUERY_RESULT_AVAILABLE)){
    const a=q.shift();a.row[6]=g.getQueryParameter(a.query,g.QUERY_RESULT)/1e6;
    a.row[13]=draw-a.draw;g.deleteQuery(a.query)
   }
  }
  const begin=gpu.begin,end=gpu.end,pass=gpu.pass;
  gpu.pass=function(target,light){if(!light){spanWidth=target.w;spanHeight=target.h}return pass.call(this,target,light)};
  gpu.begin=function(...args){
   stamp=performance.now();cur={};
   if(ext&&q.length<60){cur.query=g.createQuery();g.beginQuery(ext.TIME_ELAPSED_EXT,cur.query)}
   return begin.apply(this,args)
  };
  gpu.end=function(...args){
   end.apply(this,args);if(cur.query)g.endQuery(ext.TIME_ELAPSED_EXT);
   complete=performance.now();elapsed=complete-stamp;draw++
  };
  let start=performance.now(),pulses=0,input=0,seed=0x52aec13a;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  let sign=-1,remain=12,power=32;
  function send(ms){
   if(scene==='blank'||scene==='fixed'){rerender();return}
   if(scene==='march'){
    let v=visuals.get(0);v.x=-8+Math.sin(ms*.005)*.88;v.lift=Math.abs(Math.sin(ms*.011))*.34;v.roll=.07*Math.sin(ms*.011);rerender(true);return
   }
   if(scene==='orbit'){dest.a=ms*.00086;dest.b=.854+.255*Math.cos(ms*.0023);rerender();return}
   let reg=scene==='sweep'||scene==='adaptive',max=Math.floor(ms*(reg?.12:.24));
   while(pulses<max){
    const k=pulses++%144;
    if(--remain<=0){sign=-sign;remain=2+Math.floor(rand()*30);power=8+rand()*98}
    let delta=reg?(k<72?-19:19):sign*power*(.36+rand())*(rand()<.1?-2.7:1);
    let x=reg?.49+.125*Math.sin(pulses*.021):.08+.84*rand(),y=reg?.505:.1+.8*rand();
    canvas.dispatchEvent(new WheelEvent('wheel',{clientX:1920*x,clientY:1080*y,deltaY:delta,cancelable:true,bubbles:true}))
   }
  }
  await new Promise(done=>{
   function sample(t){
    const time=performance.now(),ms=time-start,fresh=draw!==prev;
    const row=[t,time,time-t,fresh?elapsed:null,input,Math.max(lastGap,time-lastBeat),null,scene==='viewer'?magnify:camera.zoom,gpu.stats.triangles,gpu.lastScale,spanWidth,+fresh,fresh?stamp:null,null,gpu.stats.draws,gpu.stats.culled];
    row.push(spanHeight);
    if(fresh&&cur?.query)q.push({row,query:cur.query,draw});
    if(ext)collect();
    if(ms>warm){
     frames.push(row);
     if(trace&&prevTime!==null&&t-prevTime>50.4)performance.mark('frame-gap-'+Math.round(t-prevTime))
    }
    lastGap=0;prev=draw;prevTime=t;
    if(ms>=secs*1000+warm){done();return}
    const a=performance.now();send(ms);input=performance.now()-a;
    requestAnimationFrame(sample)
   }
   requestAnimationFrame(sample)
  });
  gpu.begin=begin;gpu.end=end;gpu.pass=pass;clearInterval(interval);watch.disconnect();
  for(let i=0;i<12&&q.length;i++){await new Promise(requestAnimationFrame);collect()}
  longFrame.disconnect();
  return {frames,long,loaf,marker,origin:performance.timeOrigin,started:start,disjoint,queryBacklog:q.length,pulses,unchanged:base===JSON.stringify(state),glError:g.getError(),hardware:render?g.getParameter(render.UNMASKED_RENDERER_WEBGL):null,dims:[canvas.width,canvas.height],timer:!!ext}
 },{secs:+secs,scene,timers,trace,late:scene.startsWith('mail')?JSON.parse(fs.readFileSync('checks/mail-orders.json')).saved:JSON.parse(fs.readFileSync('checks/red.json')).ready})}finally{clearInterval(monitor);await sampler.terminate()}
 Object.assign(data,{tag,mode,scene,secs:+secs,startUTC,version:browser.version(),host,events,errors,hash:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),columns:['raf','now','latency','submit','input','timerGap','gpu','zoom','triangles','scale','width','drawn','begin','queryLag','calls','culled']});
 data.columns.push('height');data.polls=polls;data.independentPoller=true;
 report(data);fs.writeFileSync(out+'.json',JSON.stringify(data));
 if(trace){
  const ready=new Promise(ok=>cdp.once('Tracing.tracingComplete',ok));await cdp.send('Tracing.end');const {stream}=await ready;
  fs.mkdirSync('work/native',{recursive:true});let f=fs.openSync('work/native/'+tag+'.json.gz','w');
  for(;;){const r=await cdp.send('IO.read',{handle:stream,size:1048576});fs.writeSync(f,Buffer.from(r.data,r.base64Encoded?'base64':'utf8'));if(r.eof)break}
  fs.closeSync(f);await cdp.send('IO.close',{handle:stream})
 }
 if(data.glError||!data.unchanged||errors.length||data.dims.join()!=='1920,1080'||scene!=='adaptive'&&scene!=='blank'&&(!data.summary.native||data.frames.some(r=>r[16]!==1080)))throw Error('Native or state invariant failed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})


