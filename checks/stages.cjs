// Asynchronous timer queries. Results are dropped if the driver reports disjoint.
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const [file='outputs/Plastic Patrol.html',tag='gpu',size='1920x1080']=process.argv.slice(2);
const [width,height]=size.split('x').map(Number);
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist']});
 try{
 const p=await browser.newPage({viewport:{width,height}});
 p.on('pageerror',e=>console.log(e.message));await p.goto(pathToFileURL(path.resolve(file)).href);
 await p.waitForFunction(()=>window.ready);
 let results=await p.evaluate(async()=>{
  fieldSound.enabled=false;newGame(startState());
  const g=gpu.gl,e=g.getExtension('EXT_disjoint_timer_query_webgl2');if(!e)return {unsupported:true};
  const T=e.TIME_ELAPSED_EXT,log={},q=[],asyncFrame=()=>new Promise(ok=>requestAnimationFrame(ok));
  let label=null;
  const pass=gpu.pass,end=gpu.end;
  gpu.pass=function(target,light){
    if(!label)return pass.call(this,target,light);
    let a=g.createQuery();
    g.beginQuery(T,a);pass.call(this,target,light);g.endQuery(T);
    q.push([a,label+(light?'.shadow':'.world')]);
    if(!light){a=g.createQuery();g.beginQuery(T,a);q.push([a,label+'.post'])}
  };
  gpu.end=function(...a){end.apply(this,a);if(label)g.endQuery(T)};
  let disjoint=0;
  function collect(){
   if(g.getParameter(e.GPU_DISJOINT_EXT)){disjoint++;for(let [id] of q)g.deleteQuery(id);q.length=0;return}
   while(q.length&&g.getQueryParameter(q[0][0],g.QUERY_RESULT_AVAILABLE)){
    let [id,key]=q.shift();
    (log[key]??=[]).push(g.getQueryParameter(id,g.QUERY_RESULT)/1e6);g.deleteQuery(id)
   }
  }
  for(let [name,zoom] of [['wide',1],['near',3.4],['march',1]]){
   camera.zoom=dest.zoom=zoom;
   for(let i=0;i<68;i++){
    label=i<16?null:name;
    if(name==='march'){let v=visuals.get(0);v.lift=.2*Math.abs(Math.sin(i/10))}
    camera.a=dest.a=.07+Math.sin(i/31)*.066;
    rerender(name==='march');await asyncFrame();collect()
   }
  }
  label=null;for(let i=0;i<32&&q.length;i++){await asyncFrame();collect()}
  return {log,disjoint,waiting:q.length,err:g.getError()}
 });
 let summary={};
 for(let [k,v] of Object.entries(results.log||{})){
  let s=v.slice().sort((a,b)=>a-b);summary[k]={n:v.length,median:s[s.length>>1],p95:s[Math.floor(.95*s.length)]}
 }
 console.log(summary,results.disjoint,results.err);fs.writeFileSync('checks/performance/'+tag+'.json',JSON.stringify({width,height,summary,results},null,1))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
