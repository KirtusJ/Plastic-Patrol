// Rebuild the self-contained viewer and raw table from authenticated, offline recordings.
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),sha=b=>require('node:crypto').createHash('sha256').update(b).digest('hex');
const read=n=>fs.readFileSync(n,'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n'),json=n=>JSON.parse(read(n));
const game=fs.readFileSync('outputs/Plastic Patrol.html'),now=sha(game),prev=sha(fs.readFileSync('checks/reference/Big Red.html'));
const archive=sha(fs.readFileSync('checks/reference/Native.html'));
const series={},csv=['run,elapsed_ms,interval_ms,cpu_submit_ms,draws,triangles,zoom,scale,gpu_ms,callback_age_ms,heartbeat_gap_ms,scene_width,scene_height,drawn'];
const baseline=json('checks/performance/sustained.json');
assert.equal(baseline.build,prev);
function add(key,f){
  series[key]=f.map(r=>r.slice(0,9).map(x=>x==null?null:+x.toFixed(4)));
  for(let i=1;i<f.length;i++)csv.push([key,(f[i][0]-f[0][0]).toFixed(3),(f[i][0]-f[i-1][0]).toFixed(3),...Array.from({length:11},(_,k)=>f[i][1+k])].join(','))
}
add('historical',baseline.runs[0].frames);
for(const key of ['nativeErratic','nativeSweep','trainZoom','creekZoom','trainThreat','trainPlain','trainSweep']){
 const d=json('checks/native/'+key+'.json');
 assert.equal(d.hash,key.startsWith('native')?archive:now,key);
 assert.ok(d.unchanged&&!d.errors.length&&!d.glError&&d.summary.native,key);
 assert.deepEqual(d.dims,[1920,1080]);
 if(!key.startsWith('before'))assert(d.frames.every(r=>r[16]===1080));
 add(key,d.frames.map(r=>[r[0],r[3],r[14],r[8],r[7],r[9],r[6],r[2],r[5],r[10],r[16],r[11]]))
}
const page=read('src/lab.html').replace('@@GAME@@',()=>game.toString('base64')).replace('@@SERIES@@',()=>JSON.stringify(series))
 .replace('@@SHA@@',now).replace('@@METER@@',()=>JSON.stringify(read('src/stress.js')));
fs.writeFileSync('outputs/Performance.html',page);
fs.writeFileSync('outputs/Native traces.csv',csv.join('\r\n')+'\r\n');
console.log('Wrote report and',csv.length-1,'intervals for',now);
