// Stream a CDP gzip capture. Keep the time, thread and event name only.
// No clock alignment is guessed when the epoch marker is missing.
const fs=require('node:fs'),readline=require('node:readline'),z=require('node:zlib');
const tag=process.argv[2]||'nativeTrace',data=JSON.parse(fs.readFileSync('checks/native/'+tag+'.json'));
const lines=readline.createInterface({input:fs.createReadStream('work/native/'+tag+'.json.gz').pipe(z.createGunzip()),crlfDelay:Infinity});
const names=new Map(),spans=[],round=v=>+v.toFixed(3);
let marker=0,count=0;
(async()=>{
 for await (let s of lines){
  if(!s.startsWith('{"args"'))continue;
  if(s.endsWith(','))s=s.slice(0,-1);
  let a;try{a=JSON.parse(s)}catch{continue}
  count++;
  if(a.name==='thread_name')names.set(a.tid,a.args.name);
  if(a.name==='probe-zero')marker=a.ts/1000-data.marker;
  if(a.ph!=='X'||!a.dur)continue;
  if(!/^(?:CrRendererMain|CrGpuMain|VizCompositorThread|Compositor|CrBrowserMain)$/.test(names.get(a.tid)))continue;
  if(a.dur<500&&!/FireAnimationFrame|SwapBuffers|GC|DrawAndSwap|DrawFrame|PipelineReporter|GLES2Decoder/.test(a.name))continue;
  spans.push([a.ts/1000,a.dur/1000,names.get(a.tid),a.name,Number.isFinite(a.tdur)?a.tdur/1000:null])
 }
 const f=data.frames,groups=new Map(),slow=[];
 const gaps=f.slice(1).map((b,i)=>({from:f[i][0],to:b[0],duration:round(b[0]-f[i][0]),index:i+1,top:[]})).sort((a,b)=>b.duration-a.duration).slice(0,8);
 const collections=[],threads=[];
 for(let [ts,ms,thread,name,threadMs] of spans){
  ts-=marker;
  if(marker&&(ts<f[0][0]||ts>f.at(-1)[1]))continue;
  let key=thread+' / '+name;
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(ms);
  if(ms>=8)slow.push([round(ts),round(ms),key]);
  if(marker&&/^(MajorGC|MinorGC)$/.test(name)){
   const idx=f.findIndex(x=>x[1]>=ts);
   collections.push({name,at:round(ts),duration:round(ms),nearCallback:idx,
    overlap:gaps.filter(g=>g.duration>25&&ts<g.to&&ts+ms>g.from).map(g=>g.index)})
  }
  if(marker&&ms>=1)for(let g of gaps)if(ts<g.to&&ts+ms>g.from){
   g.top.push([round(ts),round(ms),key]);
   if(g.duration>25&&ms>=12)threads.push({gap:g.index,event:key,wall:round(ms),threadCPU:threadMs==null?null:round(threadMs)})
  }
 }
 const largest=a=>a.sort((x,y)=>y[1]-x[1]).slice(0,8);
 for(let g of gaps)g.top=largest(g.top);
 const table=[];
 for(let [name,vals] of groups){
  vals.sort((a,b)=>a-b);
  if(vals.at(-1)<2&&!/GC|AnimationFrame|Swap|DrawFrame/.test(name))continue;
  table.push({name,events:vals.length,p95:round(vals[Math.floor(vals.length*.95)]),max:round(vals.at(-1)),over16:vals.filter(x=>x>1000/60).length})
 }
 table.sort((a,b)=>b.max-a.max);
 const summary={tag,events:count,aligned:!!marker,scope:marker?'Measured portion only':'Entire recording including warm-up',
  note:'Complete spans from tracked Chrome threads. Only selected names include events faster than 0.5 ms. Nested spans overlap. A duration includes descheduling.',table,largest:largest(slow),gaps:marker?gaps:null,collections,threads};
 fs.writeFileSync('checks/native/'+tag+'-events.json',JSON.stringify(summary,null,1));
 console.log(tag,count,summary.scope,table.slice(0,6));
 if(!(count&&table.length)||data.marker&&!marker)throw Error('Incomplete trace or missing marker')
})().catch(e=>{console.error(e);process.exitCode=1});
