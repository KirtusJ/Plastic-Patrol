// Independent geometric oracle. Test every packed vertex against its own
// enclosing sphere. Test culling against direct projection at seeded cameras.
const fs=require('fs'),assert=require('node:assert/strict'),read=f=>fs.readFileSync(f,'utf8');
const {pack:meta,bytes}=require('../src/pack.cjs')();
const shader=read('src/heliograph.js');
const code=read('src/backend.js')+'\n'+shader.slice(shader.indexOf('const TAU'),shader.indexOf('function color3'))+'\n'+read('src/desk.js');
new Function('fs','meta','bytes','assert',code+'\n('+run.toString()+')()')(fs,meta,bytes,assert);
function run(){
 let seed=203741,random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const stats={seed,meshes:0,vertices:0,triangles:0,cameras:0,classified:0,discarded:0,projected:0,inside:0,maxRadialExcess:0,packedBytes:bytes.length};
 let bounds={},sample={},seen=new Set();
 for(let table of [meta.models,meta.levels])for(let [name,parts] of Object.entries(table)){
  for(let [color,m,n,t] of parts){
   if(seen.has(m))continue;seen.add(m);
   assert.equal(n,bytes.readUInt32LE(m));assert.equal(t,bytes.readUInt32LE(m+4));
   const r=bytes.readUInt32LE(m+8);bounds[name]=Math.max(bounds[name]||0,r/1024+.002);
   const points=sample[name]??=[];
   stats.meshes++;stats.vertices+=n;stats.triangles+=t;
   for(let i=0;i<n;i++){
    const p=m+12+9*i,x=bytes.readInt16LE(p),y=bytes.readInt16LE(p+2),z=bytes.readInt16LE(p+4);
    assert.ok(x*x+y*y+z*z<=r*r);
    stats.maxRadialExcess=Math.max(stats.maxRadialExcess,Math.sqrt(x*x+y*y+z*z)-r);
    if(i%Math.max(1,Math.floor(n/13))===0)points.push([x/1024,y/1024,z/1024])
   }
   for(let i=0;i<3*t;i++)assert.ok(bytes.readUInt16LE(m+12+9*n+2*i)<n)
  }
 }
 const list=[];
 desk({submit(name,x,y,z,a=0,s=1){list.push({name,x,y,z,a,s})}});
 for(let name in meta.models)list.push({name,x:22*random()-11,y:14*random()-7,z:.75*random(),a:random()*6.28,s:.6+.7*random()});
 const a=new Float32Array(runBytes.buffer,8192),u=new Uint32Array(runBytes.buffer,8192);
 const hws=[[1920,1080],[1366,768],[390,844],[844,390],[1024,768]];
 for(let t=0;t<1000;t++){
  const [w,h]=hws[t%hws.length],span=3.65+random()*24;
  const yaw=random()*2*PI,el=.37+1.01*random(),fx=random()*22-11,fy=random()*14-7,fz=.425+random()*1.5;
  const m=axes(yaw,el),right=span*w/(2*h),top=span/2;
  list.forEach((o,i)=>{
   a.set([o.x,o.y,o.z,bounds[o.name]*o.s,o.s],8*i);u[8*i+6]=t%2
  });
  const count=Bridge.classify(list.length,m[0],m[3],m[1],m[4],m[7],fx,fy,fz,right,top,h/span);
  let visible=0;
  for(let i=0;i<list.length;i++){
   const o=list[i],word=u[i*8+7],show=!!(word&8);
   if(show)visible++;else stats.discarded++;
   stats.classified++;
   const ss=transform(o.a,o.s,.17*sin(t),.19*cos(t));
   for(let p of sample[o.name]){
    const x=o.x+p[0]*ss[0]+p[1]*ss[3]+p[2]*ss[6]-fx,y=o.y+p[0]*ss[1]+p[1]*ss[4]+p[2]*ss[7]-fy,z=o.z+p[0]*ss[2]+p[1]*ss[5]+p[2]*ss[8]-fz;
    const X=x*cos(yaw)+y*sin(yaw),Y=(y*cos(yaw)-x*sin(yaw))*sin(el)+z*cos(el);
    stats.projected++;
    if(abs(X)<right&&abs(Y)<top){assert.ok(show,'Incorrectly dropped '+o.name);stats.inside++}
   }
  }
  assert.equal(count,visible);stats.cameras++
 }
 const cpu=[(s,b)=>[+(s||b===1),0],(s,b)=>{const n=b===0?0:Math.max(0,Math.min(7,s+(b>=23?3:-1)));return [n,+(n>=3)]},(s,b)=>b===255?[s,0]:[+(b<(s?95:78)),1]];
 stats.cells=0;stats.foldTransitions=0;
 for(let t=0;t<3;t++){
  const count=[2,8,2][t];
  for(let s=0;s<count;s++){
   let q=s,hits=0;
   for(let b=0;b<256;b++){
    const [next,event]=cpu[t](s,b);
    assert.equal(Bridge.field(2048*t,s,b),next+event*8);stats.cells++
   }
   for(let i=0;i<32768;i++){
    const b=runBytes[8192+i]=Math.floor(256*random()),[n,v]=cpu[t](q,b);
    q=n;hits+=v;stats.foldTransitions++
   }
   assert.equal(Bridge.fold(2048*t,8192,32768,s),(BigInt(q)<<32n)|BigInt(hits))
  }
 }
 fs.writeFileSync('checks/visibility.json',JSON.stringify(stats,null,1));console.log(stats)
}
