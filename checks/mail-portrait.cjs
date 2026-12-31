// Reframe the live Night Mail castings for the boxed-game photo.
const {chromium}=require('playwright-core'),path=require('path'),{pathToFileURL}=require('url'),fs=require('fs');
(async()=>{
 const br=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist']});
 try{
 fs.mkdirSync('work/level2',{recursive:true});const p=await br.newPage({viewport:{width:1920,height:1080},offline:true});
 p.on('pageerror',e=>console.log(e.message.slice(0,160)));
 await p.goto(pathToFileURL(path.resolve('outputs/Plastic Patrol.html')).href);await p.waitForFunction(()=>window.ready);
 const shots=[[-14.98,0,.98,-.335,.497,2.59],[-14.25,.15,.84,.39,.59,2.31],[-13.575,.488,.48,-.56,.824,1.76]];
 for(let i=0;i<shots.length;i++){
  const png=await p.evaluate(([x,y,z,a,b,zoom])=>{
   fieldSound.enabled=false;newGame(startState(false,1));
   ui.hidden=true;busy=true;future=state;selected=-1;
   const s=visuals.get(0);s.a=4.48;visuals.get(2).a=.64;
   camera=dest={x,y,z,a,b,zoom};shadowDirty=true;drawBoard();
   if(gpu.gl.getError())throw Error('GL error');
   return canvas.toDataURL().split(',')[1]
  },shots[i]);
  fs.writeFileSync('work/level2/mail-photo-'+i+'.png',Buffer.from(png,'base64'))
 }
 }finally{await br.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

