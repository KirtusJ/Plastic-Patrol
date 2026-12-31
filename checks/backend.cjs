// Independent runtime parity. This is finite test evidence, not a proof of a compiler.
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),os=require('os');
const sp=require('node:child_process').spawnSync;
const mod=n=>new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync('src/backend/'+n+'.wasm'))).exports;
const B=mod('bridge'),C=mod('field'),dir='src/backend/';
const canary=process.env.CANARY||'canary';
const hum=process.env.HUMBOLDT||'humboldt';
function run(bin,args){
 const p=sp(bin,args,{windowsHide:true,encoding:'utf8'});
 assert.equal(p.status,0,p.stderr+' '+args.join(' '));
 return p.stdout.trim()
}
let seed=0x4a643e,random=n=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)>>>3)%n,yn=()=>random(2);
const report={engine:process.version,native:{},hb03:{},checks:{}};
const samples={
 separation:()=>[random(11),random(7),random(11),random(7)],
 front:()=>[BigInt(random(1e8))<<BigInt(random(12)),BigInt(random(2048))<<33n,(1n<<44n)-1n],
 refusals:i=>[i],impact:()=>[1+random(8),random(16),[0,4,6,9,5][random(5)]],
 wounds:()=>[random(20),random(10)],aid:()=>[random(10),10+random(4),random(5)],
 shell:i=>[i%6,8+yn()],threat:()=>[random(13),random(10),yn()],spend:()=>[random(3),yn(),yn()]};
for(let [key,f] of Object.entries(samples)){
 const out=report.native[key]=[];
 const count=key==='refusals'?64:16;
 for(let i=0;i<count;i++){
  const a=f(i),r=C[key](...a);
  const native=run(canary,['call',dir+'field.canary',key,...a.map(String),'--contracts',dir+'field.ec01']);
  let actual=native.match(/result = (\d+)/)?.[1];
  assert.equal(String(r),actual,key+' '+a+' '+native);
  out.push([a.map(String),actual])
 }
 console.log(key,count)
}
const packets=[()=>[random(3),yn(),yn(),yn(),yn(),yn(),0],()=>[yn(),yn(),random(76),random(76),yn(),random(17),random(4)],()=>[random(17),random(4),yn(),yn(),0,0,0],()=>[random(6),yn(),yn(),yn(),yn(),random(3),random(5)],()=>[random(3),yn(),yn(),yn(),yn(),random(5),yn()],()=>[yn(),yn(),yn(),yn(),yn(),yn(),0]];
const packet='work/qa-packet.bin';
for(let op=0;op<6;op++){
 const out=report.hb03[op]=[];
 for(let i=0;i<48;i++){
  const a=[op,...packets[op]()];fs.writeFileSync(packet,Buffer.from(a));
  const r=B.dispatch(...a),official=run(hum,['run',dir+'dispatch.hb',packet]);
  assert.equal(String(r),official,String(a));
  out.push([a,r])
 }
 console.log('HB',op,out.length)
}
let n=0;
for(let i=0;i<77;i++)for(let j=0;j<77;j++){
 const x=i%11,y=i/11|0,p=j%11,q=j/11|0,dx=Math.abs(x-p),dy=Math.abs(y-q);
 const r=C.separation(x,y,p,q);
 assert.equal(r&255,dx*dx+dy*dy);assert.equal(r>>8,dx+dy);n++
}
report.checks.allDistances=n;
n=0;
for(let d=0;d<137;d++)for(let p of [8,9]){
 let m=C.shell(d,p);assert.equal(m,d===0?p:d<=2?p-3:0);n++;
}
report.checks.shell=n;
n=0;
for(let a=0;a<=3;a++)for(let f=0;f<2;f++)for(let ok=0;ok<2;ok++)for(let med=0;med<2;med++)for(let hurt=0;hurt<2;hurt++)for(let action=0;action<5;action++)for(let live=0;live<2;live++){
 const yes=live&&a>0&&a<=2&&(action===0||(!f&&(action===1||ok&&((action===2&&!med)||(action===3&&med&&hurt)))));
 assert.equal(B.dispatch(4,a,f,ok,med,hurt,action,live),+Boolean(yes));n++
}
report.checks.activation=n;
n=0;
for(let a=0;a<=2;a++)for(let f=0;f<2;f++)for(let t=0;t<2;t++)for(let r=0;r<2;r++)for(let v=0;v<2;v++)for(let l=0;l<2;l++){
 assert.equal(C.refusals(B.dispatch(0,a,f,t,r,v,l,0)),!t?1:!a?2:f?3:!r?4:!v&&!l?5:0);n++
}
report.checks.refusals=n;
for(let i=0;i<3;i++)assert.deepEqual(Buffer.from(new Uint8Array(B.memory.buffer,i*2048,2048)),fs.readFileSync(dir+['sight','pace','view'][i]+'.p64'));
console.log(report.checks);
fs.writeFileSync('checks/backend/parity.json',JSON.stringify(report,null,1));

