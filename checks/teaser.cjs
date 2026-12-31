// Directed capture of the shipping program. Simulated time advances in 1/22 s
// steps. Intervening legal orders are cut. Soundtrack is the bundled march.
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
(async()=>{
 const dir='work/reel2/';fs.mkdirSync(dir,{recursive:true});
 const br=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist']});
 try{
 const p=await br.newPage({viewport:{width:1280,height:720}}),cdp=await p.context().newCDPSession(p),errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 await p.addInitScript(()=>{window.requestAnimationFrame=()=>0});
 await p.goto(pathToFileURL(path.resolve("outputs/Plastic Patrol.html")).href);
 const orders=JSON.parse(fs.readFileSync('checks/orders-5.json'));
 const cuts=await p.evaluate(orders=>{
  fieldSound.enabled=false;let s=startState(),cuts={};
  for(let c of orders){
   const next=resolveOrder(s,c).s;
   if(s.stage===2&&next.stage===3)cuts.tank={s,c};
   if(!siegeUnit(s)&&siegeUnit(next))cuts.red={s,c,after:next};
   if(siegeUnit(s)?.lock&&c.type==='move'&&!cuts.escape)cuts.escape={s,c,after:next};
   s=next
  }
  return cuts
 },orders);
 let n=0,log=[];
 const record=async(label,frames,code)=>{
  console.log(label,n);log.push({label,first:n,frames});
  for(let i=0;i<frames;i++){
   await p.evaluate(({i,frames,code})=>{const t=i/(frames-1);eval(code)}, {i,frames,code});
   const shot=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:94,fromSurface:true,optimizeForSpeed:true});
   fs.writeFileSync(dir+String(n++).padStart(4,'0')+'.jpg',Buffer.from(shot.data,'base64'))
  }
 };
 const play="now+=1/22;if(busy)animateCue();drawBoard()";
 await record('Patrol',30,'titleScene(gpu,3*t)');
 await p.evaluate(()=>{newGame(startState());now=0;drawBoard()});
 await record('Table',24,"camera.zoom=1+t*.084;camera.a=.06-.064*t;drawBoard()");
 await p.evaluate(move=>{selectId(move.id);issue(move);fast=false},orders[0]);
 await record('Grenade',21,play);
 await p.evaluate(orders=>{let s=startState();for(let c of orders.slice(0,2))s=resolveOrder(s,c).s;newGame(s);now=0;selectId(orders[2].id);camera={x:-7.4,y:1.9,z:.84,zoom:2.08,a:-.39,b:.604};issue(orders[2]);fast=false},orders);
 await record('March',24,play);
 await p.evaluate(({s,c})=>{
  newGame(s);now=0;selectId(c.id);
  const u=getUnit(s,c.id),v=getUnit(s,c.target);
  const [x,y]=world((u.i+v.i)/2,(u.j+v.j)/2);
  camera={x,y,z:.9,zoom:1.75,a:-.34,b:.64};
  issue(c);fast=false
 },cuts.tank);
 await record('Armor',26,play);
 await p.evaluate(({s,c})=>{
  newGame(s);now=0;issue(c);fast=false;
  const u=siegeUnit(future),[x,y]=world(u.i,u.j);
  camera={x,y,z:1.65,zoom:2.525,a:u.angle-.711,b:.532};
  now=.59;animateCue()
 },cuts.red);
 await record('Drop',36,"now+=1/23;if(busy)animateCue();if(!busy)say('');camera.a+=.006;drawBoard()");
 await p.evaluate(({s,c})=>{
  newGame(s);now=0;control('siege');camera={...dest};hover={i:c.i,j:c.j};hint()
 },cuts.escape);
 await record('Warning',31,'drawBoard()');
 await p.evaluate(c=>{issue(c);fast=false},cuts.escape.c);
 await record('Evade',23,play);
 await p.evaluate(s=>{
  newGame(s);now=0;control('siege');camera={...dest};
  issue({type:'end'});fast=false;now=.59;animateCue();say('')
 },cuts.escape.after);
 await record('Incoming',47,"now+=1/33;if(busy)animateCue();drawBoard()");
 await p.evaluate(()=>{title();showCabinet();cabinetAction('prev');spin=false;cabinetUI();angle=-1.32;pitch=.32});
 await record('Big Red',50,"angle=-1.32+.989*t;displayModel(gpu,now)");
 await p.evaluate(()=>title());
 await record('Tape Creek',28,"titleScene(gpu,2.2*t)");
 if(errors.length)throw Error(errors.join());
 fs.writeFileSync('checks/reel.json',JSON.stringify({frames:n,hz:22,log,errors},null,1));
 console.log('recorded',n)
 }finally{await br.close()}
})().catch(e=>{console.log(e);process.exitCode=1})


