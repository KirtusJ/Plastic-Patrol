// This script is appended only inside the opaque-origin benchmark frame.
// The normal game build does not carry the recorder.
(()=>{
 const send=payload=>parent.postMessage({patrolLab:1,...payload},'*');
 try{
  if(!gpu||!window.ready){send({error:'WebGL 2 could not start here.'});return}
  fieldSound.enabled=false;fieldSound.music=false;
  newGame(startState(false,+!!window.testMap));say('');
  const before=JSON.stringify(state),frames=[],width=innerWidth,height=innerHeight;
  const begin=gpu.begin,end=gpu.end,pass=gpu.pass;
  let full=true;
  gpu.pass=function(t,light){if(!light) full&&=t.w===canvas.width&&t.h===canvas.height;return pass.call(this,t,light)};
  let start=0,cpu=0,draw=0,previous=0;
  gpu.begin=function(...a){start=performance.now();return begin.apply(this,a)};
  gpu.end=function(...a){end.apply(this,a);cpu=performance.now()-start;draw++};
  const warm=2200,duration=window.testDuration===45?45000:10000,since=performance.now();
  let pulses=0,last=-1,seed=0x52aec13a,sign=-1,remain=12,power=32;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function sample(t){
   const ms=performance.now()-since,step=Math.floor(ms/1000);
   if(innerWidth!==width||innerHeight!==height){send({error:'Window size changed. Run again with the window held steady.'});return}
   if(step!==last){send({progress:Math.ceil((duration+warm-ms)/1000)});last=step}
   if(ms>warm&&draw!==previous){
    let s=gpu.stats;
    frames.push([+t.toFixed(2),+cpu.toFixed(3),s.draws,s.triangles,+camera.zoom.toFixed(3),+gpu.lastScale.toFixed(3)])
   }
   previous=draw;
   if(ms>=duration+warm){
    if(!full||gpu.lastScale!==1||gpu.gl.getError()||gpu.gl.isContextLost()||frames.length<3||before!==JSON.stringify(state))send({error:'The graphics context or sample was interrupted. Please retry.'});
    else send({frames,width:canvas.width,height:canvas.height,pulses});
    return
   }
   while(pulses<Math.floor(ms*.24)){
    pulses++;
    if(--remain<=0){sign=-sign;remain=2+Math.floor(rand()*30);power=8+rand()*98}
    const deltaY=sign*power*(.36+rand())*(rand()<.1?-2.7:1);
    const x=.08+.84*rand(),y=.1+.8*rand();
    canvas.dispatchEvent(new WheelEvent('wheel',{clientX:width*x,clientY:height*y,deltaY,cancelable:true,bubbles:true}))
   }
   requestAnimationFrame(sample)
  }
  requestAnimationFrame(sample)
 }catch(e){send({error:e.message})}
})();
