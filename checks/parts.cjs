const fs=require('fs'),{chromium}=require('playwright-core'),{pathToFileURL}=require('url'),path=require('path');
(async()=>{
 const br=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist']});
 try{
 const p=await br.newPage({viewport:{width:1920,height:1080}});
 p.on('pageerror',e=>console.log(e.message));
 await p.goto(pathToFileURL(path.resolve(process.argv[2])).href);await p.waitForFunction(()=>window.ready);
 const result=await p.evaluate(async()=>{
  fieldSound.enabled=false;newGame(startState());gpu.reduced=false;gpu.pace=()=>false;
  const g=gpu.gl,e=g.getExtension('EXT_disjoint_timer_query_webgl2'),T=e.TIME_ELAPSED_EXT;
  const q=[],log={},sample=()=>new Promise(requestAnimationFrame);
  let began=false,label='',kind=null;
  function stop(){if(began){g.endQuery(T);began=false}}
  function next(name){stop();kind=name;if(label){const query=g.createQuery();g.beginQuery(T,query);q.push([query,label+'.'+name]);began=true}}
  const pass=gpu.pass,end=gpu.end,bind=g.bindVertexArray;
  const map=new Map();
  for(const dict of [gpu.models,gpu.low])for(let [key,l] of Object.entries(dict))for(let o of l)map.set(o.vao,key==='oak'?'oak':key==='creek'?'creek':key==='ruler'?'ruler':['fieldbook','atlas','cards'].includes(key)?'printed':['captain','radio','rifle','rocket','rook'].includes(key)?'soldiers':['stud','bracket','arrow','circle','spark','star'].includes(key)?'helper':'other');
  let watch=false;
  g.bindVertexArray=function(vao){if(watch&&vao&&map.get(vao)!==kind)next(map.get(vao));return bind.call(this,vao)};
  gpu.pass=function(t,l){watch=!l;pass.call(this,t,l);watch=false;if(!l)next('post')};
  gpu.end=function(...args){end.apply(this,args);stop();kind=null};
  function poll(){
   if(g.getParameter(e.GPU_DISJOINT_EXT)){for(let [id]of q)g.deleteQuery(id);q.length=0;return}
   while(q.length&&g.getQueryParameter(q[0][0],g.QUERY_RESULT_AVAILABLE)){const [id,key]=q.shift();(log[key]??=[]).push(g.getQueryParameter(id,g.QUERY_RESULT)/1e6);g.deleteQuery(id)}
  }
  for(const [scene,z,x,y] of [['wide',1,0,0],['near',3.4,0,0],['squad',3.5,-8,-2],['wood',3.35,5,-4]]){
   for(let i=0;i<60;i++){label=i<16?'':scene;camera.zoom=dest.zoom=z;camera.x=dest.x=x;camera.y=dest.y=y;camera.a=dest.a=.07+.05*Math.sin(i/32);rerender();await sample();poll()}
  }
  label='';for(let i=0;i<20&&q.length;i++){await sample();poll()}
  const res={};
  for(const [k,v] of Object.entries(log)){v.sort((a,b)=>a-b);res[k]=[v.length,+v[v.length>>1].toFixed(3),+(v.slice(0,Math.floor(v.length*.95)).reduce((a,b)=>a+b,0)/Math.floor(v.length*.95)).toFixed(3)]}
  return {res,err:g.getError()}
 });
 console.log(result);fs.writeFileSync('checks/native/'+process.argv[3]+'-parts.json',JSON.stringify(result,null,1));
 }finally{await br.close()}
})().catch(e=>console.error(e))


