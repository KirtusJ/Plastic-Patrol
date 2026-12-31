// Run from the project root. Compute intervals from raw stamps, never rounded FPS.
const fs=require('node:fs'),assert=require('node:assert/strict'),root='checks/native/';
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const round=x=>x==null?null:+x.toFixed(3);
const history=read('checks/performance/sustained.json').runs[0];
function inspect(d,archive=false){
 const f=d.frames,first=f[0][0],delays=[],frameSpans=[],postGaps=[];
 const quant=(a,p)=>a.length?round(a.slice().sort((a,b)=>a-b)[Math.min(a.length-1,Math.floor(p*a.length))]):null;
 const draw=r=>archive?{submit:r[1],calls:r[2],triangles:r[3],zoom:r[4],scale:r[5]}:
  {submit:round(r[3]),calls:r[14],triangles:r[8],zoom:round(r[7]),scale:r[9],gpu:round(r[6]),age:round(r[2]),timerGap:round(r[5]),begin:round(r[12]),input:round(r[4])};
 for(let i=1;i<f.length;i++){
  const a=f[i-1],b=f[i],gap=b[0]-a[0];
  frameSpans.push(gap);
  if(!archive)postGaps.push(b[1]-a[1]);
  if(gap<=50&&(!archive?b[1]-a[1]<=75:true))continue;
  let r={frame:i,at:round((b[0]-first)/1000),ms:round(gap),before:draw(a),after:draw(b)};
  if(!archive){
   const start=a[0],end=Math.max(b[0],b[1]),over=(from,to)=>from<=end&&to>=start;
   r.callbackInterval=round(b[1]-a[1]);
   r.tasks=d.long.filter(([t,ms])=>over(t,t+ms)).map(x=>x.map(round));
   r.browserFrames=d.loaf?.filter(x=>over(x.start,x.start+x.duration));
   r.external=d.events.map(([t,ms])=>[round(t-ms-d.origin),round(t-d.origin),ms])
    .filter(([t,end])=>over(t,end)).map(([t,e,ms])=>({start:t,end:e,ms,counterOnSameTick:!d.independentPoller&&d.host.some(x=>Math.abs(x[0]-d.origin-t)<.6)}));
   let prev=d.host.filter(x=>x[0]-d.origin<start).at(-1),next=d.host.find(x=>x[0]-d.origin>end);
   if(prev&&next)r.counters={from:round(prev[0]-d.origin),to:round(next[0]-d.origin),idleDelta:next[2]-prev[2],busyDelta:next[1]-prev[1]};
  }
  delays.push(r)
 }
 const stats=x=>[.5,.95,.99,1].map(p=>quant(x,p));
 const summary={duration:round((f.at(-1)[0]-first)*.001),samples:f.length,fps:round(1000*(f.length-1)/(f.at(-1)[0]-first)),intervals:stats(frameSpans),
  over25:frameSpans.filter(x=>x>25).length,over50:frameSpans.filter(x=>x>50).length,atLeast100:frameSpans.filter(x=>x>=100).length};
 if(!archive){
  summary.measuredDraws=f.filter(r=>r[11]).length;
  summary.submits=stats(f.map(r=>r[3]).filter(Number.isFinite));
  summary.gpu=stats(f.map(r=>r[6]).filter(Number.isFinite));
  summary.callbackIntervals=stats(postGaps);
  summary.callbackAtLeast100=postGaps.filter(x=>x>=100).length;
  summary.disjoint=d.disjoint;summary.unresolved=d.queryBacklog;
  summary.longTasks=d.long.filter(([t])=>t>=first&&t<f.at(-1)[0]).length;
  summary.verifiedNative=f.every(r=>r[10]===1920&&r[9]===1&&r[16]===1080);
  assert.ok(d.unchanged&&!d.glError&&!d.errors.length)
 }
 return {summary,delays}
}
const out={units:'Per-frame milliseconds. Elapsed seconds at the end of each interval. Quartets are median, p95, p99, maximum. External clocks aligned by browser timeOrigin.',historical:inspect(history,true)};
const hist=out.historical.delays.filter(r=>r.ms>=100);
assert.deepEqual(hist.map(x=>x.ms),[116.8,133.2,283.2,133.1]);
out.historical.clusterMs=round(history.frames[hist.at(-1).frame][0]-history.frames[hist[0].frame-1][0]);
for(let name of fs.readdirSync(root).filter(s=>s.endsWith('.json')).sort()){
 const d=read(root+name);
 if(d.frames&&d.columns)out[name.slice(0,-5)]=inspect(d);
}
for(const [key,d] of Object.entries(out))if(d.summary){
 const s=d.summary;console.log(key,s.samples,s.fps,s.intervals.join('/'),s.over25,s.over50,s.atLeast100,'callback',s.callbackAtLeast100??'-','native',s.verifiedNative??'-')
}
fs.writeFileSync(root+'stalls.json',JSON.stringify(out,null,1));
