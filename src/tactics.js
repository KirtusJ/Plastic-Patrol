// Tape Creek rules. Nothing in this module reads a clock, screen or DOM.
// One accepted command returns its post-state plus a list of motion cues.
const troops={
 captain:{name:'Sarge',job:'Captain',gun:'Service pistol',hp:10,damage:3,range:'rifle',ability:'Grenade',note:'Blast the target and adjacent Tans for 4 damage. Ignores cover.',cool:3},
 rifle:{name:'Flint',job:'Rifleman',gun:'Long rifle',hp:8,damage:3,range:'marksman',ability:'Deadeye',note:'Hit one Tan for 6 damage, even in cover.',cool:3},
 radio:{name:'Pip',job:'Signaller',gun:'Pistol',hp:8,damage:2,range:'radio',ability:'First aid',note:'Restore 4 HP to every standing Green, anywhere on the desk.',cool:3},
 rocket:{name:'Fuse',job:'Bazooka',gun:'Launcher',hp:8,damage:4,range:'bazooka',ability:'Tank buster',note:'Deal 9 to armor or 5 to infantry. Ignores cover.',cool:3},
 tank:{name:'Ironclad',job:'Tank',gun:'Cannon',hp:17,damage:4,range:'tank'},
 tan:{name:'Tan guard',job:'Infantry',gun:'Rifle',hp:5,damage:2,range:'enemy'},
 sentry:{name:'Tan scout',job:'Scout',gun:'Rifle',hp:4,damage:2,range:'enemy'},
 heavy:{name:'Tan veteran',job:'Gunner',gun:'Rifle',hp:7,damage:3,range:'rifle'},
 rook:{name:'Big Red',job:'Siege gunner',gun:'Heavy bazooka',hp:13,damage:8,range:'siege'}
};
const chapters=[
 ['Take the radio','Move onto the radio on Field Notes.','That book is classified. Mostly spelling tests.'],
 ['Cross Tape Creek','Secure either gold flag across the rulers.','Fuse reporting. Who needs a hole in something?'],
 ['Bust the tank','Destroy the tan tank. Fuse hits armor hardest.','That tank has a lifetime guarantee. Prove them wrong.'],
 ['Raise the colors','Move a Green to the flag on World Atlas.','Tan bazooka inbound. Watch the red sights.'],
 ['Hold the atlas','Keep a Green on the red book for two enemy turns.','Hold the book. Reinforcements at the margins.'],
 ['Desk secured','The green flag flies over Tape Creek.','All clear. Nobody tell the vacuum.']
];
const nightOrders=[
 ['Open Signal A','Take the blue ticket. Clear track A.','The post runs on time. Usually.'],
 ['Open Signal B','Take the green ticket. Clear track B.','Special delivery. Mind the gap.'],
 ['Stop Big Red','Knock out the siege gunner.','Red has the timetable. Scatter!'],
 ['Open Signal C','Take the red ticket. Clear track C.','All aboard for Parcel Post.'],
 ['Collect the mail','Meet the engine at the gold envelope.','Last stop. Someone sent us a letter.'],
 ['Mail delivered','The night express is home.','Dear Sarge, please come home for breakfast.']
];
const brief=stage=>night?nightOrders[stage]:chapters[stage];
const mailGoals=[[4,1],[9,5],null,[15,1],[17,4]];
const railStops=[2,7,12,12,17,17];
const crossing=p=>[4,9,-1,14,-1][p];
const pendingRail=s=>night&&s.signal===s.stage&&crossing(s.stage)>=0;
const objective=p=>night?(mailGoals[p]?[mailGoals[p]]:[]):p===0?[[3,0]]:p===1?[[6,1],[6,5]]:p===3?[[10,0]]:[];
const within=(i,j)=>Number.isInteger(i)&&Number.isInteger(j)&&i>=0&&i<cols&&j>=0&&j<7;
const dist2=(a,b)=>night&&Math.abs(a.i-b.i)>=15?(a.i-b.i)**2+(a.j-b.j)**2:Core.separation(a.i,a.j,b.i,b.j)&255;
const taxicab=(a,b)=>night?Math.abs(a.i-b.i)+Math.abs(a.j-b.j):Core.separation(a.i,a.j,b.i,b.j)>>>8;
const keyAt=(i,j)=>j*cols+i;
const fromKey=n=>[n%cols,Math.floor(n/cols)];
const square=(i,j)=>({i,j});
const same=(p,i,j)=>p.i===i&&p.j===j;
const blocker=(i,j)=>coverTiles.find(t=>t[0]===i&&t[1]===j)?.[2];
const terrain=(i,j)=>within(i,j)&&(night?j!==3||[4,9,14].includes(i):!(i===5&&j!==1&&j!==5))&&!blocker(i,j);
const onAtlas=u=>night?u.i>=14&&u.j<=1:u.i>=8&&u.j<=2;
const occupant=(s,i,j)=>s.units.find(u=>u.hp>0&&same(u,i,j));
const alive=(s,side)=>s.units.filter(u=>u.hp>0&&u.side===side);
const readyUnit=(s)=>alive(s,0).find(u=>u.ap>0);
const getUnit=(s,id)=>s.units.find(u=>u.id===id);
const cover=u=>coverTiles.some(([x,y])=>Math.abs(u.i-x)+Math.abs(u.j-y)===1);
const modelOf=u=>u.kind==='tan'||u.kind==='sentry'||u.kind==='heavy'?'rifle':u.kind;
const moveGate=u=>u.kind==='radio'?'scout':'march';
const available=(u,s)=>!u.fired&&u.ap>0&&u.ready<=s.turn&&u.hp>0;
const clone=o=>JSON.parse(JSON.stringify(o));
const flag=(s,k)=>s.flags|=1<<k;
function addUnit(s,kind,i,j,side=0,awake=true){
 let base=troops[kind].hp+(side&&s.hard?1:0)+(!side&&!s.hard?2:0);
 let u={id:s.next++,kind,i,j,side,hp:base,max:base,ap:2,fired:false,ready:0,awake,angle:kind==='tank'?-Math.PI/2:side?-.94:2.18};
 s.units.push(u);return u
}
function startState(hard=false,map=0){
 activateBoard(map);
 if(night){
  const s={version:3,map:1,turn:1,stage:0,signal:-1,next:0,units:[],kits:[[6,0],[6,6],[12,1],[13,6]],flags:0,hold:0,end:null,kills:0,shots:0,marches:0,hard,misses:0};
  dockTrain(s);addUnit(s,'captain',1,1);addUnit(s,'rifle',0,2);addUnit(s,'radio',1,5);addUnit(s,'rocket',0,4);
  for(const [kind,i,j,active] of [['sentry',4,0,true],['tan',5,5,true],['tan',7,1,false],['heavy',9,4,false],['sentry',11,6,false],['tan',13,1,false],['heavy',17,5,false]])addUnit(s,kind,i,j,1,active);
  return s
 }
 let s={version:3,turn:1,stage:0,next:0,units:[],kits:[[0,1],[7,6],[8,2]],flags:0,hold:0,end:null,kills:0,shots:0,marches:0,hard};
 addUnit(s,'captain',1,4);addUnit(s,'rifle',1,6);addUnit(s,'radio',0,3);
 addUnit(s,'sentry',2,2,1);addUnit(s,'tan',4,1,1);addUnit(s,'tan',4,4,1);
 addUnit(s,'tan',7,2,1,false);addUnit(s,'heavy',9,3,1,false);addUnit(s,'sentry',10,1,1,false);
 return s
}
// Each frontier occupies two u64 windows. The order of predecessor checks
// is stable, preserving the east / north / south / west path tie-break.
let topology,engineStop=2;
function dockTrain(s){
 if(!night)return;
 const next=railStops[s.stage];
 if(next!==engineStop){
  engineStop=next;
  if(topology)topology.sight=[]
 }
}
function trainAt(i,j){return night&&j===3&&(i===engineStop||i===engineStop-1)}

function grid(){
 if(topology)return topology;
 const links=[],masks=[[0n,0n],[0n,0n]],bit=[],sight=[],covered=[];
 for(let k=0;k<cols*7;k++){
  let [i,j]=fromKey(k);
  bit[k]=1n<<BigInt(k%44);
  covered[k]=cover({i,j});
  if(terrain(i,j)){
   masks[0][+(k>=44)]|=bit[k];
   if(i>=7&&height(i,j)<.1)masks[1][+(k>=44)]|=bit[k]
  }
  links[k]=[i<cols-1?k+1:-1,k-cols,k+cols,i>0?k-1:-1].filter(q=>q>=0&&q<cols*7)
 }
 return topology={links,masks,bit,sight,covered}
}
function routeMap(s,u,limit=true){
 const {links,masks,bit}=grid(),src=keyAt(u.i,u.j),paths=new Map([[src,[]]]);
 // The wider board needs 133 bits. Its bounded scalar predecessor walk keeps the original route tie break on both maps.
 if(night){
  const occupied=new Set(s.units.filter(v=>v.hp).map(v=>keyAt(v.i,v.j)));
  let queue=[src];
  for(let head=0;head<queue.length;head++){
   let k=queue[head],path=paths.get(k);
   if(limit&&(u.side?path.length>=2:!permits(moveGate(u),path.length+1)))continue;
   for(const target of links[k]){
    if(occupied.has(target)||paths.has(target)||!terrain(...fromKey(target)))continue;
    paths.set(target,[...path,target]);queue.push(target)
   }
  }
  paths.delete(src);return paths
 }
 let [openA,openB]=masks[+(u.kind==='tank')];
 for(let v of s.units)if(v.hp){
  let k=keyAt(v.i,v.j);if(k<44)openA&=~bit[k];else openB&=~bit[k]
 }
 let a=src<44?bit[src]:0n,b=src>=44?bit[src]:0n,layer=[src];
 for(let depth=1;layer.length;depth++){
  if(limit&&(u.side?depth>(u.kind==='tank'?1:2):!permits(moveGate(u),depth)))break;
  const lo=Core.front(a,(b&2047n)<<33n,openA),hi=Core.front(b,(a>>33n)&2047n,openB);
  if(!(lo||hi))break;
  const next=[];
  for(let k of layer)for(let t of links[k]){
   if(!((t<44?lo:hi)&bit[t])||paths.has(t))continue;
   paths.set(t,[...paths.get(k),t]);next.push(t)
  }
  layer=next;a=lo;b=hi;openA&=~a;openB&=~b
 }
 paths.delete(src);return paths
}
function clearShot(a,b){
 const table=grid().sight,key=keyAt(a.i,a.j)*cols*7+keyAt(b.i,b.j);
 if(table[key]!==undefined)return table[key];
 const n=9*Math.max(Math.abs(a.i-b.i),Math.abs(a.j-b.j));
 let length=0;
 for(let k=1;k<n;k++){
  const i=Math.round(a.i+(b.i-a.i)*k/n),j=Math.round(a.j+(b.j-a.j)*k/n);
  runBytes[6400+length++]=+(blocker(i,j)==='dice'||trainAt(i,j))
 }
 return table[key]=Bridge.fold(0,6400,length,0)===0n
}
const refusals=['','Choose an opponent','No actions left','Already fired this turn','Out of range','Die blocks the shot'];
function reason(u,v,special=false){
 if(!u||!v||u.hp<=0||v.hp<=0||v.side===u.side)return refusals[1];
 const flags=dispatch(0,u.ap,+u.fired,1,+permits(troops[u.kind].range,dist2(u,v)),+clearShot(u,v),+(special&&u.kind==='captain'),0);
 const code=Core.refusals(flags);return code===5&&night?'Die or train blocks the shot':refusals[code]
}
function damage(u,v,special=false){
 const sp=!special?0:u.kind==='rocket'?3:u.kind==='rifle'?2:1;
 const flags=dispatch(1,+(v.kind==='tank'),+(u.kind==='rocket'),Math.round(height(u.i,u.j)*100),Math.round(height(v.i,v.j)*100),+grid().covered[keyAt(v.i,v.j)],taxicab(u,v),sp);
 return Core.impact(troops[u.kind].damage,flags&255,flags>>>8)
}
function spend(u,attack){
 const packed=Core.spend(u.ap,+u.fired,+attack);u.ap=packed&3;u.fired=!!(packed&4)
}
function fire(s,u,v,fx,special=false){
 let bearing=Math.atan2(v.i-u.i,v.j-u.j);
 if(u.kind==='tank')u.turret=bearing;else u.angle=bearing;spend(u,true);
 if(!u.side)s.shots++;
 if(special)u.ready=s.turn+troops[u.kind].cool;
 const splash=special&&u.kind==='captain';
 let list=splash?alive(s,1).filter(t=>permits('blast',dist2(t,v))):[v];
 let hits=[];
 for(const t of list){
  let hit=damage(u,t,special);t.hp=Core.wounds(t.hp,hit);t.awake=true;if(!t.hp&&t.lock)delete t.lock;
  if(!t.hp&&t.side)s.kills++;
  hits.push({id:t.id,hit,hp:t.hp,i:t.i,j:t.j})
 }
 fx.push({type:'fire',id:u.id,to:v.id,from:[u.i,u.j],target:[v.i,v.j],hits,special,arc:splash,heavy:splash||['rocket','tank'].includes(u.kind)});
}
function march(s,u,path,fx){
 const cells=[[u.i,u.j],...path.map(fromKey)];
 let [x,y]=cells.at(-1),[a,b]=cells.at(-2);
 u.i=x;u.j=y;u.angle=Math.atan2(x-a,y-b);if(u.kind==='tank')u.turret=u.angle;spend(u,false);
 fx.push({type:'march',id:u.id,cells});
 if(!u.side){
  s.marches+=path.length;
  for(let k=0;k<s.kits.length;k++){
   let [i,j]=s.kits[k];
   if(x===i&&y===j&&u.hp<u.max){
    u.hp=u.max;s.kits.splice(k,1);
    fx.push({type:'aid',ids:[u.id],msg:'Supply kit · Full health'});break
   }
  }
 }
}
function spawn(s,kind,i,j,side,fx){
 const spots=[];
 for(let y=0;y<7;y++)for(let x=0;x<cols;x++)if(terrain(x,y)&&!occupant(s,x,y)&&(kind!=='tank'||x>=7&&height(x,y)<.1))spots.push({i:x,j:y});
 spots.sort((a,b)=>dist2(a,{i,j})-dist2(b,{i,j}));
 const pos=spots[0],unit=addUnit(s,kind,pos.i,pos.j,side);
 fx.push({type:'drop',id:unit.id});return unit
}
function level(s,n,fx){
 s.stage=n;flag(s,n-1);fx.push({type:'orders',n});
 if(n===1)spawn(s,'rocket',3,1,0,fx).ap=1;
 if(n===2){
  spawn(s,'tank',9,5,1,fx).deployed=s.turn;
  for(const u of alive(s,1))u.awake=true
 }
 if(n===4){
  spawn(s,'tan',7,1,1,fx);spawn(s,'heavy',10,3,1,fx);
  for(const u of alive(s,0))u.hp=Core.aid(u.hp,u.max,2)
 }
 if(n===5)s.end='victory'
}
function objectiveStep(s,green){
 return dispatch(3,s.stage,+green.some(u=>same(u,3,0)),+!!(s.flags&192),
  +s.units.some(v=>v.kind==='tank'&&v.hp),+green.some(u=>same(u,10,0)),s.hold,green.length)
}
function railMission(s,fx){
 if(!alive(s,0).length){s.end='defeat';return}
 // Signals latch. If a piece is on the crossing the driver waits until
 // it moves or falls. The train can never run through a standing figure.
 for(let pass=0;pass<5&&s.stage<5;pass++){
  const p=s.stage,goal=mailGoals[p],i=crossing(p);
  if(p===2){if(siegeUnit(s))return}
  else{
   if(alive(s,0).some(u=>same(u,...goal)))s.signal=p;
   if(s.signal!==p)return;
   if(i>=0&&occupant(s,i,3))return
  }
  s.stage++;flag(s,p);s.signal=-1;dockTrain(s);
  if(i>=0){
   fx.push({type:'train',from:railStops[p],to:railStops[s.stage],signal:p});
   const squad=alive(s,0);
   for(let u of squad)u.hp=Core.aid(u.hp,u.max,2);
   fx.push({type:'aid',ids:squad.map(u=>u.id),msg:'Express through · +2 HP for every Green'})
  }
  if(s.stage===5)fx.push({type:'delivery',id:occupant(s,17,4).id});
  fx.push({type:'orders',n:s.stage});
  if(s.stage===1){
   for(const u of alive(s,1))if(u.i<=11)u.awake=true;
   spawn(s,'tan',8,1,1,fx)
  }
  if(s.stage===2){
   spawn(s,'rook',15,0,1,fx);spawn(s,'tan',13,5,1,fx);
   for(const u of alive(s,1))u.awake=true
  }
  if(s.stage===3){spawn(s,'tan',18,4,1,fx);if(s.hard)spawn(s,'sentry',17,2,1,fx)}
  if(s.stage===5){s.end='victory';return}
 }
}
function checkMission(s,fx){
 if(night)return railMission(s,fx);
 let green=alive(s,0);
 let stage=objectiveStep(s,green);
 if(stage===6){s.end='defeat';return}
 if(s.stage===0&&stage===1)level(s,1,fx);
 if(s.stage>=1){
  const old=s.flags;
  if(green.some(u=>same(u,6,1)))flag(s,6);
  if(green.some(u=>same(u,6,5)))flag(s,7);
  if(s.flags!==old){for(let u of green)u.hp=Core.aid(u.hp,u.max,2);fx.push({type:'aid',ids:green.map(u=>u.id),msg:'Bridge secured · +2 HP for every Green'})}
 }
 while((stage=objectiveStep(s,green))!==s.stage)level(s,stage,fx)
}
function targetFor(s,u){
 return alive(s,0).filter(v=>!reason(u,v)).sort((a,b)=>(a.hp<=damage(u,a)?-8:0)-(b.hp<=damage(u,b)?-8:0)+dist2(u,a)-dist2(u,b))[0]
}
// Big Red drops in on the first Tan phase after the tank falls. He chooses
// the less crowded approach, then pins a location, never a moving soldier.
const siegeUnit=s=>s.units.find(u=>u.kind==='rook'&&u.hp);
function danger(lock,i,j){
 if(!lock)return 0;
 const d=dist2(lock,{i,j});
 // The existing shell kernel sets the hard boundary. A corner catches a
 // glancing hit. Pending saves from the older build keep their stated damage.
 return Core.shell(d,lock.power-(d===2&&lock.glance?2:0))
}
function siege(s,fx){
 if(night?s.stage!==2:s.stage<3)return;
 if(!s.units.some(u=>u.kind==='rook')){
  const greens=alive(s,0);
  const options=[[10,4],[7,1],[7,5],[10,2],[8,3],[7,3],[9,6]].filter(([i,j])=>!occupant(s,i,j));
  const rank=([i,j])=>{
   const near=Math.min(...greens.map(v=>dist2({i,j},v)));
   return (near<9?100:0)+Math.abs(near-19)
  };
  options.sort((a,b)=>rank(a)-rank(b));
  spawn(s,'rook',...(options[0]||[10,4]),1,fx)
 }
 const u=siegeUnit(s);if(!u)return;
 const greens=alive(s,0);if(!greens.length)return;
 const power=troops.rook.damage+(s.hard?1:0);
 const choices=greens.filter(a=>permits('siege',dist2(a,u))).map(a=>{
  const lock={i:a.i,j:a.j,power,glance:true};
  let score=greens.reduce((sum,v)=>sum+Core.threat(v.hp,danger(lock,v.i,v.j),+onAtlas(v)),0);
  return {score,lock}
 }).sort((a,b)=>b.score-a.score);
 switch(dispatch(5,1,+!!u.lock,1,+!!choices.length,0,0,0)){
 case 1:{
  let cells=[...routeMap(s,u)];
  const score=k=>Math.min(...greens.map(g=>taxicab(g,square(...fromKey(k)))));
  cells.sort(([a],[b])=>score(a)-score(b));
  if(cells.length){u.ap=2;march(s,u,cells[0][1],fx)}
  break
 }
 case 2:{
  const {lock}=choices[0];u.lock=lock;
  u.angle=Math.atan2(lock.i-u.i,lock.j-u.j);
  fx.push({type:'lock',id:u.id,angle:u.angle,lock});break
 }
 case 3:{
  const lock=u.lock,hits=[];
  for(let t of greens){
   const hit=danger(lock,t.i,t.j);if(!hit)continue;
   t.hp=Core.wounds(t.hp,hit);hits.push({id:t.id,hit,hp:t.hp,i:t.i,j:t.j})
  }
  fx.push({type:'fire',id:u.id,from:[u.i,u.j],target:[lock.i,lock.j],hits,heavy:true,siege:true,arc:true});
  s.salvos=(s.salvos||0)+1;if(!hits.length)s.misses=(s.misses||0)+1;
  delete u.lock;break
 }
 }
}
function opponent(s,fx){
 fx.push({type:'phase'});siege(s,fx);
 for(let u of alive(s,1)){
  if(u.kind==='rook')continue;
  let greens=alive(s,0);if(!greens.length)break;
  greens.sort((a,b)=>dist2(a,u)-dist2(b,u));
  if(u.deployed===s.turn)continue;
  if(!u.awake&&dist2(u,greens[0])>13)continue;
  u.awake=true;u.ap=2;u.fired=false;
  let v=targetFor(s,u);
  if(!v){
   let choices=[];
   for(let [k,path] of routeMap(s,u)){
    let [x,y]=fromKey(k);
    let candidate={...u,i:x,j:y},t=targetFor(s,candidate);
    let score=dispatch(2,Math.min(...greens.map(a=>taxicab(a,candidate))),path.length,+!!t,+cover(candidate),0,0,0);
    choices.push({score,path})
   }
   choices.sort((a,b)=>a.score-b.score);
   if(choices.length)march(s,u,choices[0].path,fx);
   v=targetFor(s,u)
  }
  if(v)fire(s,u,v,fx)
 }
 if(!alive(s,0).length){s.end='defeat';return}
 if(night){railMission(s,fx);if(s.end)return}
 else if(s.stage===4){
  if(alive(s,0).some(onAtlas))s.hold++;else s.hold=0;
  if(objectiveStep(s,alive(s,0))===5){
   // Do not announce a future attack after the last defense has succeeded.
   for(let n=fx.length-1;n>=0;n--)if(fx[n].type==='lock')fx.splice(n,1);
   const red=siegeUnit(s);if(red)delete red.lock;
   level(s,5,fx);return
  }
  if(s.hold===1&&!(s.flags&256)){
   flag(s,8);spawn(s,'tan',7,2,1,fx);spawn(s,'sentry',10,4,1,fx);
   if(s.hard)spawn(s,'heavy',7,4,1,fx)
  }
 }
 s.turn++;
 for(let u of alive(s,0)){u.ap=2;u.fired=false}
 fx.push({type:'ready'})
}
function resolveOrder(prev,cmd){
 activateBoard(prev.map);dockTrain(prev);
 if(prev.end)return null;
 const s=clone(prev),u=getUnit(s,cmd.id),fx=[];
 if(cmd.type==='end'){opponent(s,fx);return {s,fx}}
 if(!u||u.side||!permits('ap',u.ap))return null;
 const order=cmd.type==='move'?0:cmd.type==='fire'?(cmd.special?2:1):cmd.type==='aid'?3:255;
 if(!dispatch(4,u.ap,+u.fired,+(u.ready<=s.turn),+(u.kind==='radio'),+(order===3&&alive(s,0).some(t=>t.hp<t.max)),order,+(u.hp>0)))return null;
 if(cmd.type==='move'){
  if(!within(cmd.i,cmd.j))return null;
  let path=routeMap(s,u).get(keyAt(cmd.i,cmd.j));
  if(!path)return null;
  march(s,u,path,fx)
 }else if(cmd.type==='fire'){
  let v=getUnit(s,cmd.target);
  if(reason(u,v,cmd.special))return null;
  fire(s,u,v,fx,cmd.special)
 }else if(cmd.type==='aid'){
  spend(u,true);u.ready=s.turn+troops.radio.cool;
  const ids=[];for(let t of alive(s,0)){if(t.hp<t.max)ids.push(t.id);t.hp=Core.aid(t.hp,t.max,4)}
  fx.push({type:'aid',ids,msg:'First aid · +4 HP'})
 }else return null;
 checkMission(s,fx);return {s,fx}
}
function medals(s){if(s.map)return [
 ['Full complement','Keep all four Greens standing.',alive(s,0).length===4],
 ['Return to sender','Dodge a whole salvo or stop Red before he can fire.',s.misses>0||(!s.salvos&&s.stage>=3)],
 ['On the dot','Deliver the mail within eight turns.',s.turn<=8]
];return [
 ['No man left behind','Keep all four Greens standing.',alive(s,0).length===4],
 ['Double crossing','Secure both ruler flags.',(s.flags&192)===192],
 ['Beat the bell','Win in 10 turns or fewer.',s.turn<=10]
]}
