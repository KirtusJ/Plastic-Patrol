// Matched rule logic with two implementations of the same interfaces.
// The JS control is for profiling only. The shipped runtime uses both WASM modules.
const fs=require('node:fs'),assert=require('node:assert/strict'),read=f=>fs.readFileSync(f,'utf8');
const js=String.raw`
const Core={
 separation(x,y,p,q){x=Math.abs(x-p);y=Math.abs(y-q);return x*x+y*y+256*(x+y)},
 front(s,c,m){
  const w=1n+(1n<<11n)+(1n<<22n)+(1n<<33n);
  return (c|((s&~w)>>1n)|((s&~(w<<10n))<<1n)|(s>>11n)|(s<<11n))&m
 },
 refusals:x=>x&4?1:x&1?2:x&2?3:x&8?4:(x&48)===16?5:0,
 impact:(p,f,s)=>s?s:f&1?(f&2?6:Math.max(1,p-2)):Math.max(1,p+((f>>2)&1)-((f>>3)&1)),
 wounds:(hp,d)=>Math.max(0,hp-d),
 aid:(hp,cap,x)=>Math.min(hp+x,cap),
 shell:(d,p)=>d>2?0:d===0?p:p-3,
 threat:(hp,p,b)=>!p?0:p*8+(hp<=p?32:0)+(b?11:0),
 spend:(ap,u,a)=>Math.max(0,ap-1)|((u|a)<<2)
};
function dispatch(k,a,b,c,d,e,f,g){
 if(k===0)return +!a|(b<<1)|(!c<<2)|(!d<<3)|(!e<<4)|(f<<5);
 if(k===1)return a+2*b+4*(c>d+38)+8*!!(e&&f>1)+256*([0,4,6,a?9:5][g]);
 if(k===2)return a*1000+44*b-9000*c-650*d;
 if(k===3)return !g?6:a===0&&b?1:a===1&&c?2:a===2&&!d?3:a===3&&e?4:a===4&&f>=2?5:a;
 if(k===4)return +(a>0&&a<=2&&g&&(f===0||(!b&&(f===1||(c&&((f===2&&!d)||(f===3&&d&&e)))))));
 if(k===5)return !a?0:b?3:c&&d?2:1;
 return -1
}
const runBytes=new Uint8Array(65536);
const Bridge={gate:(k,v)=>+(v<gates[k][2]),fold:(t,offset,n,s)=>{for(let i=0;i<n;i++)if(runBytes[offset+i])return 1n<<32n;return 0n}};
const gateIndex=new Proxy({},{get:(t,k)=>k});
`;
const control=read('src/gates.js')+'\n'+read('src/tactics.js')+'\n'+read('src/desk.js');
function instance(header){
 return new Function(header+'\n'+control+'\nreturn {resolveOrder,startState,routeMap,clearShot,terrain,permits,damage,reason,dispatch,Core}')()
}
const W=instance(read('src/backend.js')),J=instance(js);
const report={node:process.version,scenarios:[],tests:{}};
const routes=fs.readdirSync('checks').filter(n=>/^orders-[15]\.json$/.test(n)).map(n=>JSON.parse(read('checks/'+n)));
for(let seq of routes){
 let state=W.startState(),n=0;
 for(const c of seq){
  const result=W.resolveOrder(state,c);
  assert.deepEqual(result,J.resolveOrder(state,c));
  state=result.s;n++
 }
 assert.equal(state.end,'victory');report.scenarios.push({n,turn:state.turn,kills:state.kills})
}
let paths=0,sights=0;
for(let k=0;k<77;k++){
 const u={i:k%11,j:k/11|0,kind:'radio',side:0,hp:8};
 if(!W.terrain(u.i,u.j))continue;
 for(let m=0;m<77;m++){
  const v={i:m%11,j:m/11|0};
  assert.equal(W.clearShot(u,v),J.clearShot(u,v));sights++
 }
 for(let t=0;t<8;t++){
  const units=[u];for(let l=t;l<77;l+=8)if(l!==k)units.push({hp:1,i:l%11,j:l/11|0});
  // Compare against scalar breadth-first enumeration, no masks or Wasm.
  const scalar=new Map([[k,[]]]);
  for(let [q,path] of scalar){
   if(path.length===4)continue;
   let [i,j]=[q%11,q/11|0];
   for(let [x,y] of [[i+1,j],[i,j-1],[i,j+1],[i-1,j]]){
    const key=11*y+x;
    if(!W.terrain(x,y)||units.some(a=>a.i===x&&a.j===y)||scalar.has(key))continue;
    scalar.set(key,path.concat(key))
   }
  }
  scalar.delete(k);
  assert.deepEqual([...W.routeMap({units},u)],[...scalar]);paths++
 }
}
report.tests={sights,paths};
function measure(A,rounds){
 const begin=performance.now();let hash=0;
 for(let n=0;n<rounds;n++){
  let s=A.startState(),seq=routes[n%routes.length];
  for(let op of seq){s=A.resolveOrder(s,op).s;hash+=s.turn+s.kills+s.stage}
 }
 return {ms:(performance.now()-begin)/rounds,hash}
}
for(let p of [W,J,W,J])measure(p,12);
const trials=report.trials=[];
for(let i=0;i<9;i++){
 let pair={};for(let key of (i%2?['js','wasm']:['wasm','js']))pair[key]=measure(key==='js'?J:W,40);
 assert.equal(pair.js.hash,pair.wasm.hash);trials.push(pair)
}
report.medianMsPerCampaign={};
for(let key of ['js','wasm'])report.medianMsPerCampaign[key]=trials.map(p=>p[key].ms).sort((a,b)=>a-b)[4];
console.log(report.tests,report.scenarios,report.medianMsPerCampaign);
fs.writeFileSync('checks/backend/control.json',JSON.stringify(report,null,1));
