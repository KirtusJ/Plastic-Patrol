const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),assert=require('node:assert/strict');
const [after='outputs/Plastic Patrol.html',name='shipping',before='checks/reference/Big Red.html']=process.argv.slice(2);
fs.mkdirSync('work/native',{recursive:true});
const ids=['opening','board','nearest','paper','atlas','side','angle','late','cabinet'];
(async()=>{
 const br=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist']});
 const errors=[],logs=[],reference=[];
 try{
 for(let stage=0;stage<2;stage++){
  const p=await br.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1,offline:true});
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{window.requestAnimationFrame=()=>0});
  await p.goto(pathToFileURL(path.resolve(stage?after:before)).href);
  await p.waitForFunction(()=>window.ready,null,{polling:80});
  await p.evaluate(saved=>{fieldSound.enabled=false;window.lateSnapshot=saved;window.buf=document.createElement('canvas');buf.width=960;buf.height=540},JSON.parse(fs.readFileSync('checks/red.json')).ready);
  for(const id of ids){
   const data=await p.evaluate(id=>{
    if(id==='opening')titleScene(gpu,0);
    else if(id==='cabinet'){showCabinet();cabinetAction('prev');spin=false;gpu.macroMotion=false;displayModel(gpu,0)}
    else{
     if(id==='board')newGame(startState());
     if(id==='late')newGame(lateSnapshot);
     defaultCam(true);let o={nearest:{zoom:4,x:-8,y:-2,z:.86,b:.5},paper:{zoom:3.15,x:-6,y:-5},atlas:{zoom:2.8,x:7.4,y:4},side:{a:2.2,b:.37,zoom:1.3},angle:{a:1.5,b:.98},late:{zoom:1.2,x:5,y:-1}}[id];
     Object.assign(camera,o||{});shadowDirty=true;drawBoard()
    }
    const ctx=buf.getContext('2d',{willReadFrequently:true});ctx.drawImage(canvas,0,0,960,540);
    return {png:buf.toDataURL('image/png').split(',')[1],error:gpu.gl.getError(),stats:{...gpu.stats},scale:gpu.lastScale}
   },id);
   assert.equal(data.error,0);assert.equal(data.scale,1);
   if(!stage){reference.push(data);continue}
   let original=reference.shift();
   fs.writeFileSync('work/native/'+name+'-'+id+'.png',Buffer.from(data.png,'base64'));
   fs.writeFileSync('work/native/ref-'+id+'.png',Buffer.from(original.png,'base64'));
   let diff=await p.evaluate(async png=>{
    const ctx=buf.getContext('2d'),w=960,h=540,current=ctx.getImageData(0,0,w,h).data;
    const im=new Image();im.src='data:image/png;base64,'+png;await im.decode();ctx.drawImage(im,0,0);
    const old=ctx.getImageData(0,0,w,h).data;
    let abs=0,large=0,max=0;
    for(let i=0;i<old.length;i+=4){
     let peak=0;
     for(let j=0;j<3;j++){const d=Math.abs(old[i+j]-current[i+j]);abs+=d;peak=Math.max(d,peak)}
     if(peak>32)large++;max=Math.max(max,peak)
    }
    return {meanAbsoluteRGB:abs/(w*h*3),fractionOver32:large/(w*h),max}
   },original.png);
   logs.push({id,...diff,before:original.stats,after:data.stats});
   console.log(id,diff.meanAbsoluteRGB.toFixed(3),(100*diff.fractionOver32).toFixed(3)+'%',diff.max)
  }
  await p.close()
 }
 assert.deepEqual(errors,[]);fs.writeFileSync('checks/native/'+name+'-visual.json',JSON.stringify({logs,errors},null,1))
 }finally{await br.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

