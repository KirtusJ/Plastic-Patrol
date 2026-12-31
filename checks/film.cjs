// Record rendered game frames, advancing the same game clock for each cut.
const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),path=require('path'),fs=require('fs');
(async()=>{
 fs.mkdirSync('work/film',{recursive:true});
 const br=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:1280,height:720}});
 pg.on('pageerror',e=>console.log('error',e.stack));
 try{
 await pg.addInitScript(()=>{window.requestAnimationFrame=()=>0});
 await pg.goto(pathToFileURL(path.resolve("outputs/Plastic Patrol.html")).href);
 const cmds=JSON.parse(fs.readFileSync('checks/orders-5.json','utf8'));
 let n=0;
 async function frame(code,amount){
  for(let i=0;i<amount;i++){
   await pg.evaluate(({code,i,amount})=>{const t=i/amount;eval(code);}, {code,i,amount});
   await pg.screenshot({type:'jpeg',quality:92,path:'work/film/'+String(n++).padStart(4,'0')+'.jpg',timeout:10000});
   if(n%30===0)console.log(n)
  }
 }
 await frame('titleScene(gpu,4*t);',38);
 await pg.evaluate(()=>{fieldSound.enabled=false;newGame(startState());now=0;drawBoard()});
 await frame('if(i===0){hover=square(2,2);hint()} drawBoard()',15);
 const play=async (j,frames,mode=0)=>{
   await pg.evaluate(({cmd,mode})=>{
    if(cmd.id!=null)selectId(cmd.id);
    if(mode===1)camera={x:-7.242,y:1.904,z:.896,zoom:2.26,a:-.42,b:.565};
    if(mode===2)camera={x:-3.64,y:4.95,z:.913,zoom:2.04,a:.476,b:.659};
    if(mode===3)camera={x:3.45,y:-3.01,z:.875,zoom:1.581,a:-.174,b:.677};
    issue(cmd);fast=false
   },{cmd:cmds[j],mode});
   await frame('now+=1/17;if(busy)animateCue();drawBoard()',frames);
   await pg.evaluate(()=>{let step=0;while(busy&&step++<600){now+=.1;animateCue()}particles=[];for(let f of fly)f.el.remove();fly=[];say('')})
 };
 await play(0,19);await play(1,0);await play(2,22,1);await play(3,32,2);
 await pg.evaluate(()=>{defaultCam(true);say('')});
 for(let j=4;j<9;j++)await play(j,0);
 await play(9,40,3);
 await play(10,17);
 await pg.evaluate(()=>{defaultCam(true);say('');drawBoard()});
 await frame('camera.a+=.002;drawBoard()',20);
 await pg.evaluate(()=>{title();showCabinet();cabinetIndex=3;cabinetUI();angle=-1.44;pitch=.35});
 await frame('angle+=.033;displayModel(gpu,now)',38);
 await pg.evaluate(()=>{title()});
 await frame('titleScene(gpu,5+t)',25);
 console.log('recorded',n);
 }finally{await br.close()}
})().catch(e=>{console.log(e);process.exitCode=1})
