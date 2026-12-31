// Native reference, bytecode compiler and two-target build. No network access.
'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process'),hash=b=>require('node:crypto').createHash('sha256').update(b).digest('hex');
const root=path.resolve(__dirname,'../..'),E=process.env;
const at=(...p)=>path.join(root,...p),tool=(env,p)=>E[env]||p;
const log=[],read=n=>fs.readFileSync(path.join(__dirname,n)),write=(n,b)=>fs.writeFileSync(path.join(__dirname,n),b);
const report=(name,obj)=>fs.writeFileSync(at('checks',name+'.json'),JSON.stringify(obj,null,1));
const splDir=at('work/Splendida/target/release');
const tools={
 zig:tool('ZIG',at('work/zig/ziglang/zig.exe')),
 hum:tool('HUMBOLDT','humboldt'),
 canary:tool('CANARY','canary'),
 ec:tool('EC01',at('work/EC01')),
 spl:tool('SPLENDIDA_EXE',path.join(splDir,'splendida.exe')),
 emperor:tool('EMPEROR',at('work/emperor.exe')),
 packed:tool('EMPEROR_PACKED',at('work/emperor-fold/release/emperor-packed.exe')),
 derive:tool('SPLENDIDA_PACKED',path.join(splDir,'splendida-packed.exe')),
 fold:tool('P64',at('work/p64-windows.bin')),
 wat:tool('WAT2WASM',at('work/node_modules/wabt/bin/wat2wasm'))
};
function run(bin,args,input,expect=0,record=false){
 const r=spawnSync(bin,args,{input,cwd:__dirname,windowsHide:true});
 if(r.error)throw r.error;
 if(record)log.push({command:[path.basename(bin),...args.map(x=>path.isAbsolute(x)?path.basename(x):x)],status:r.status,output:r.stdout.toString()+r.stderr});
 assert.equal(r.status,expect,path.basename(bin)+' '+args.join(' ')+' '+r.stderr.toString().slice(0,700));
 return r.stdout
}
function adopt(){
 const {zig,hum,canary,ec}=tools;
 const cc=['cc','-ffreestanding','-fno-stack-protector','-O2','-fno-asynchronous-unwind-tables','-fno-unwind-tables','-nostdlib'];
 const functions=Array.from(read('field.c').toString().matchAll(/^(u32|u64) (\w+)\(([^)]*)\)/gm),([,out,name,args])=>({name,in:args.split(',').map(x=>x.trim().split(/\s+/).reverse()),out}));
 assert.equal(functions.length,9);
 write('field.json',JSON.stringify({functions},null,2));
 const lines=functions.map(f=>'fn '+f.name+'('+f.in.map(([n,t])=>n+': '+t).join(', ')+') -> '+f.out+'\n  witness'+' 0'.repeat(f.in.length)+'\n');
 write('field.ec',lines.join(''));
 const exec=(cmd,...args)=>run(cmd,args,undefined,0,true);
 exec(zig,...cc,'-target','x86_64-linux-gnu','-mcpu=x86_64','-c','field.c','-o','field.o');
 exec(hum,'run',path.join(ec,'humboldt_ec01/ec01c.hb'),'field.ec','--output','field.ec01');
 exec(path.join(ec,'emperor_ec01/ec01-check.exe'),'field.ec01');
 exec(canary,'contract','check','field.ec01');
 exec(canary,'adopt','field.o','field.ec01','-o','field.canary');
 exec(canary,'check','--bare','field.canary');
 exec(zig,...cc,'-target','wasm32-freestanding','-Wl,--no-entry','-Wl,--strip-all',...functions.map(f=>'-Wl,--export='+f.name),'field.c','-o','field.wasm');
 for(const f of functions)exec(canary,'call','field.canary',f.name,...f.in.map(()=> '1'),'--contracts','field.ec01');
 const files=Object.fromEntries(fs.readdirSync(__dirname).filter(n=>n.startsWith('field.')).map(n=>[n,hash(read(n))]));
 report('backend/adoption',{steps:log,files});console.log('Adopted',functions.length,'functions')
}
function predicates(){
 const ranges={march:3,scout:4,rifle:20,marksman:32,bazooka:26,radio:16,enemy:13,tank:25,blast:2,close:1,ap:2,siege:65};
 const gates={},evidence=[];
 for(const [name,n] of Object.entries(ranges)){
  const b=Buffer.from([0x83,255,n+1,0x19,0xc0,0xf7,0xd8,0xc3]);
  gates[name]=Array.from(b);
  for(let k of [n,n+1]){
   const req=Buffer.concat([Buffer.from('SP01'),Buffer.from([k,0,0,0]),b]),wrong=k-n;
   run(tools.emperor,[String(k)],b,wrong);
   const reply=run(tools.spl,[],req,wrong);
   assert.deepEqual(reply,wrong?Buffer.from([k,0,0,0,0,1]):req);
   evidence.push({name,threshold:k,request:req.toString('hex'),emperor:wrong,splendida:wrong,reply:reply.toString('hex')})
  }
 }
 report('Orders',evidence);
 write('../gates.js','const gates='+JSON.stringify(gates)+';\n'+
  'function permits(name,v){\n return Number.isInteger(v)&&v>=0&&v<=4294967295&&gateIndex[name]!==undefined&&Boolean(Bridge.gate(gateIndex[name],v));\n}\n');
 return gates
}
const spec=[
 ['sight',2,(s,b)=>[+(s||b===1),0],0,1],
 ['pace',8,(s,b)=>{const k=b?Math.max(0,Math.min(7,s+(b>=23?3:-1))):0;return [k,+(k>=3)]},12,48],
 ['view',2,(s,b)=>b===255?[s,0]:[+(b<(s?95:78)),1],0,255]
];
function packedTables(){
 const rows=[],mutations=[],pages=[];
 for(const [key,n,fn,a,b] of spec){
  const ft=[70,84,48,49,n-1];
  for(let s=0;s<n;s++)for(let v=0;v<256;v++){
   const [q,z]=fn(s,v),[p,w]=fn(s,v+1);
   if(v===255||p!==q||w!==z)ft.push(v,q,z)
  }
  const src=key+'.ft01';write(src,Buffer.from(ft));
  const data=run(tools.derive,['derive','p64'],read(src));
  assert.equal(data.length,2048);
  for(let s=0;s<n;s++)for(let i=0;i<256;i++){
   const [q,z]=fn(s,i);assert.equal(data[8*i+s],(q+8*z)*8)
  }
  for(const bad of [0,1]){
   const p=Buffer.from(data);
   if(bad)[p[a*8],p[b*8]]=[p[b*8],p[a*8]];
   run(tools.packed,['p64','windows',tools.fold],p);
   const reply=run(tools.derive,['check','p64','windows',src,tools.fold],p,bad);
   mutations.push({table:key,case:bad?'swapped':'original',columns:[a,b],shape:0,correspondence:bad,reply:reply.toString('hex')})
  }
  write(key+'.p64',data);pages.push(data);
  rows.push({table:key,states:n,cellsChecked:n*256,sha256:hash(data),emperor:0,splendida:0})
 }
 report('backend/mutations',mutations);report('backend/packed',rows);return pages
}
function link(){
 const gates=predicates(),pages=packedTables();
 pages.push(Buffer.from(Object.values(gates).map(v=>v[2])));
 const tables=pages.map((p,i)=>'(data (i32.const '+2048*i+') "'+Array.from(p,b=>'\\'+b.toString(16).padStart(2,'0')).join('')+'")').join('\n');
 run(tools.hum,['make','dispatch.hn','--output','dispatch.hb']);
 const lower=require('./lower.cjs');
 const ops=lower(read('dispatch.hb'))+'\n(func (export "gate") (param $id i32)(param $v i32)(result i32)\n (i32.lt_u (local.get $v) (i32.load8_u offset=6144 (local.get $id))))';
 const wat=read('../camera.wat').toString().replace(/^\uFEFF/,'').replace(';; TABLES',()=>tables).replace(';; GATES',()=>ops);
 write('bridge.wat',wat);run(process.execPath,[tools.wat,'bridge.wat','-o','bridge.wasm']);
 const embed=n=>'loadWasm("'+read(n+'.wasm').toString('base64')+'")';
 const ids=Object.fromEntries(Object.keys(gates).map((k,i)=>[k,i]));
 write('../backend.js','// Linked by backend/toolchain.cjs. No imports or network access.\n'+
  'const loadWasm=b=>new WebAssembly.Instance(new WebAssembly.Module(Uint8Array.from(atob(b),x=>x.charCodeAt(0)))).exports;\n'+
  'const Core='+embed('field')+', Bridge='+embed('bridge')+';\nconst dispatch=Bridge.dispatch;\n'+
  'const runBytes=new Uint8Array(Bridge.memory.buffer);\nconst gateIndex='+JSON.stringify(ids)+';\n');
 console.log('Linked two modules,',Object.keys(ids).length,'predicates,',spec.length,'tables')
}
const cmd=process.argv[2]||'all';
assert.ok(['adopt','link','all'].includes(cmd));if(cmd!=='link')adopt();if(cmd!=='adopt')link();
