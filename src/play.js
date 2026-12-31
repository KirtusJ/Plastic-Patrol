const $=id=>document.getElementById(id);
const ui=$('ui'),canvas=$('world');
const paths={
 mail:'M2 5h20v14H2zM2 5l10 8L22 5M2 19l7-7m13 7-7-7',
 train:'M5 16V6q0-3 7-3t7 3v10q0 2-2 2H7q-2 0-2-2zM5 11h14M12 3v8M8 18l-3 4m11-4 3 4M8 14h1m6 0h1',
 play:'M6 4l14 8-14 8z',arrow:'M3.5 12h16m-6.5-7 7 7-7 7',back:'M20 12H4m7 7-7-7 7-7',
 manual:'M3 4h5q4 0 4 3v14q0-3-4-3H3V4zm18 0h-5q-4 0-4 3v14q0-3 4-3h5z',
 sound:'M3 9h4l5-5v16l-5-5H3zm13-1q4 4 0 8m3-11q7 7 0 14',silent:'M3 9h4l5-5v16l-5-5H3zm13 0 6 6m0-6-6 6',
 full:'M9 4H4v5m11-5h5v5m0 6v5h-5m-6 0H4v-5',pause:'M7 5v14m2-14v14m6-14v14m2-14v14',
 close:'M5 5l14 14M5 19 19 5',plus:'M4 12h16M12 4v16',minus:'M4 12h16',
 target:'M12 4a8 8 0 1 1-.01 0M12 1v6m0 10v6M1 12h6m10 0h6m-11-.1v.2',
 flag:'M5 21V4m0 1c5-6 10 4 16-1v10c-6 5-10-5-16 0',
 rotate:'M4 10a8 8 0 1 1 2 8M4 4v6h6',home:'M3 10l9-7 9 7m-16 0v10h5v-6h4v6h5V10',
 move:'M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4M18 8l4 4-4 4',
 camera:'M3 7h5l2-3h4l2 3h5v13H3zM12 9a4 4 0 1 0 .01 0',
 shield:'M12 2l8 3v6c0 5-4 9-8 11-4-2-8-6-8-11V5z',check:'M4 12l5 5L20 6',
 medal:'M12 9a6 6 0 1 0 .01 0M4 2h5l3 6m8-6h-5l-3 6m-3 7 2 2 4-4',
 star:'M12 2l3 6.5 7 .8-5.3 4.9 1.5 7L12 17.5l-6.2 3.7 1.5-7L2 9.3l7-.8z',
 aid:'M9 3v6H3v6h6v6h6v-6h6V9h-6V3z',
 rocket:'M4 16L15 5l6-2-2 6L8 20zM6 14l-4 1m7 3-1 4M13 7l4 4m-7-1 4 4',
 grenade:'M9 8q-6 4-4 10c2 5 12 5 14-1q1-5-4-9zM9 8V4h6v4m-6-4 6-2 5 8M5 13h13M5 17h13m-8-9v13m4-13v13',
 rank:'M4 7l8-4 8 4M4 12l8-4 8 4M4 17l8-4 8 4',aim:'M4 12h5m6 0h5m-8-8v5m0 6v5M12 2a10 10 0 1 1-.01 0',
 fast:'M3 5l8 7-8 7m9-14 8 7-8 7',info:'M12 2a10 10 0 1 1-.01 0M12 11v6m0-10v.1',
 music:'M9 18V5l11-2v13m-11 2a3 2.5 0 1 0 0 .1m11-2a3 2.5 0 1 0 0 .1',
};
const icon=n=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[n]}" ${['play','star'].includes(n)?'fill="currentColor"':''}/></svg>`;
const wings='<svg class="wings" viewBox="0 0 104 34" aria-hidden="true"><path d="M52 0l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1zM0 6h35l-4 5H5zm7 8h25l5 5H12zm8 8h22l-1 5H20zM104 6H69l4 5h26zm-7 8H72l-5 5h25zm-8 8H67l1 5h16z"/></svg>';
const button=(act,text,cls='yellow',title='',disabled=false)=>`<button data-do="${act}" class="${cls}" ${title?'aria-label="'+title+'" title="'+title+'"':''}${disabled?' disabled':''}>${text}</button>`;
const tool=(n,act,label,cls='')=>button(act,icon(n),'icon '+cls,label);
const snd=()=>tool(fieldSound.enabled?'sound':'silent','sound',fieldSound.enabled?'Mute sound (M)':'Enable sound (M)');
const full=()=>tool('full','full','Toggle fullscreen (F)','hidephone');
const storage={read(k){try{return JSON.parse(localStorage.getItem('patrol3.'+k))}catch{return null}},write(k,v){try{localStorage.setItem('patrol3.'+k,JSON.stringify(v));return true}catch{return false}}};
fieldSound.enabled=storage.read('sound')!==false;
fieldSound.music=storage.read('music')!==false;
let gpu;
try{gpu=new HeliographGL(canvas)}catch(e){ui.innerHTML='<div class="full modal"><article class="card"><h2>Graphics setup</h2><p>'+e.message+'</p><p>Open the game in a current Chrome or Edge window with graphics acceleration enabled.</p></article></div>';throw e}
let state=null,selected=0,screen='title',dialog='',tab=0,busy=false,armed=false,hover=null,version=0;
let queue=[],cue=null,cueStart=0,future=null,playingAI=false,fast=false,pendingPause=false;
let livePath=new Map(),toastTime=0,lastT=0,now=0,dirty=true,shadowDirty=true,camDrag=null;
let visuals=new Map(),particles=[],fly=[],stageOnScreen=0,helpFrom='';
let save=storage.read('save'),checkpoint=storage.read('checkpoint');
if(save?.version!==3||save.end)save=null;
let hard=storage.read('hard')===true;
let camera={a:.071,b:.91,x:0,y:0,z:.46,zoom:1},dest={...camera};
const selectedUnit=()=>getUnit(state,selected);
const rerender=(shadows=false)=>{dirty=true;if(shadows)shadowDirty=true};
let mailSave=storage.read('mailSave'),creekSave=save;
if(mailSave?.version!==3||mailSave.end||!mailSave.map)mailSave=null;
function title(){
 activateBoard(0);save=creekSave;checkpoint=storage.read('checkpoint');
 ui.classList.remove('night','incoming');screen='title';dialog='';state=null;camDrag=null;reel=null;queue=[];busy=false;future=null;cue=null;shadowDirty=true;gpu.titleShadow=false;armed=false;playingAI=false;
 fieldSound.active=false;fieldSound.sync();canvas.style.cursor='default';
 ui.innerHTML=`<div class="full landing"><div class="titleblock">
 <div class="eyebrow">${wings} 1st Plastic Division</div>
 <h1><span>PLASTIC</span><span>PATROL</span></h1>
 <p class="subline">Two missions. Four soldiers. No retreat.</p>
 <div class="stack">
 ${button(save?'continue':'start',icon('play')+(save?'Resume Tape Creek':'Tape Creek')+'<small>01</small>')}
 ${button('mail',icon('train')+(mailSave?'Resume Night Mail':'Night Mail')+'<small>02</small>','outline expressBtn','Night Mail · Mission 02')}
 ${button('manual',icon('manual')+'Field manual','outline')}
 </div></div>
 ${button('collection',icon('camera')+'Model collection','outline openbox')}<div class="caption">FIELD SERIES &nbsp; / &nbsp; 1:35 SCALE</div></div>
 <div class="utility">${snd()}${full()}</div><div id="over"></div>`;
 rerender(true)
}
function storeState(saveCheckpoint=false){
 save=state.end?null:clone(state);
 if(state.map)mailSave=save;else creekSave=save;
 if(!storage.write(state.map?'mailSave':'save',save)&&screen==='play')say('This browser blocked saving. Keep this window open.');
 if(saveCheckpoint&&save){checkpoint=clone(state);storage.write(state.map?'mailPoint':'checkpoint',checkpoint)}
}
function newGame(s){
 activateBoard(s.map);dockTrain(s);
 if((checkpoint?.map||0)!==(s.map||0))checkpoint=null;
 screen='play';dialog='';busy=false;armed=false;hover=null;fast=false;pendingPause=false;playingAI=false;
 state=clone(s);stageOnScreen=s.stage;queue=[];cue=null;future=null;particles=[];fly=[];
 visuals.clear();syncFigures(true);selected=(readyUnit(state)||alive(state,0)[0]).id;
 defaultCam(true);fieldSound.init();fieldSound.active=true;fieldSound.sync();fieldSound.fx('radio');
 ui.innerHTML='<div id="marks"></div><div id="floaters"></div><div id="hud"></div><div id="toast"></div><div id="over"></div>';
 refresh();storeState(!checkpoint||s.turn===1&&s.stage===0&&!s.marches&&!s.shots);
 rerender(true)
}
function pips(u){
 return '<div class="pips">'+Array.from({length:u.max},(_,i)=>'<i class="'+(i<u.hp?'on '+(u.hp<=2&&!u.side?'hurt':''):'')+'"></i>').join('')+'</div>'
}
function dots(u){
 return '<div class="actionpoints">'+[1,2].map(n=>'<b class="'+(u.ap>=n&&u.hp>0?'on':'')+'"></b>').join('')+'</div>'
}
function orderText(s,p){
 if(pendingRail(s)&&s.stage===p){
  const v=occupant(s,crossing(p),3);
  const name=['A','B','','C'][p];
  return v?.side?'Topple the Tan on crossing '+name+'.':'Move '+(v?troops[v.kind].name:'the squad')+' off crossing '+name+'.'
 }
 return brief(p)[1]
}
function objectives(s,p){return pendingRail(s)&&s.stage===p?[[crossing(p),3]]:objective(p)}
function squadRisk(u,lock){
 const n=!busy&&u.hp&&danger(lock,u.i,u.j);
 return n?'<em class="risk '+(u.hp<=n?'critical':'')+'">'+(u.hp<=n?'LETHAL ':'')+'−'+n+'</em>':''
}
function refresh(){
 if(screen!=='play')return;
 const s=state,u=selectedUnit(),p=stageOnScreen,t=troops[u.kind],cd=u.ready-s.turn;
 livePath=!busy&&u.hp&&u.ap?routeMap(s,u):new Map();
 const abilityIcon={captain:'grenade',rifle:'target',rocket:'rocket',radio:'aid'}[u.kind];
 let blocked=busy||!available(u,s)||(u.kind==='radio'&&!alive(s,0).some(t=>t.hp<t.max));
 let message=u.fired?'Attack used':cd>0?'Ready in '+cd+' turn'+(cd===1?'':'s'):!u.ap?'No actions':u.kind==='radio'&&blocked?'Squad healthy':armed?'Cancel targeting':'Special · 1 AP';
 const c=brief(p),siege=siegeUnit(s),lock=!s.end&&siege?.lock;
 const threatened=lock?alive(s,0).filter(v=>danger(lock,v.i,v.j)):[],threatCount=threatened.length;
 ui.classList.toggle('night',night);
 ui.classList.toggle('incoming',!!lock&&!busy);
 const alert=!busy&&lock?button('siege',icon('target')+'<span><b>'+(threatCount?'Big Red · Move clear':'Big Red · All clear')+'</b><small>Impact when you end turn</small></span><strong>'+lock.power+'<small>direct</small></strong><strong>'+(lock.power-3)+'<small>'+(lock.glance?'side':'nearby')+'</small></strong>'+(lock.glance?'<strong>'+(lock.power-5)+'<small>corner</small></strong>':''),'salvo','Locate Big Red and the blast zone (B)'):'';
 $('hud').innerHTML=`<div class="goal plate"><div class="insignia">${icon('star')}</div>
 <div><div class="micro">Order 0${Math.min(5,p+1)} / 05 &nbsp; ${(s.map?'Night Mail':'Tape Creek')+(s.hard?' · Vet':'')}</div><h3>${c[0]}${!s.map&&p===4?' · '+s.hold+'/2':''}</h3><p>${orderText(s,p)}</p></div></div>
 <div class="utility ingame"><div class="plate round ${playingAI?'tan':''}"><i class="disc"></i>${playingAI?'Tan':'Green'} · Turn ${s.turn}</div>
 ${tool('medal','medals','Service medals (V)','hidephone')}${tool('manual','manual','Field manual (H)','hidephone')}${snd()}${tool('pause','pause','Pause (Esc)')}</div>
 <div class="camera">
 ${tool('plus','in','Zoom in (+)')}${tool('minus','out','Zoom out (−)')}${tool('rotate','orbit','Rotate (Q / E)','turncam')}${tool('aim','view','Reset camera (R)')}${tool('camera','inspect','Inspect selected figure (C)')}
 </div>
 <div class="dock"><div class="squad">${s.units.filter(a=>!a.side).map((a,k)=>button('pick'+a.id,
 squadRisk(a,lock)+'<div class="row"><span class="name">'+troops[a.kind].name+'</span>'+dots(a)+'</div><div class="row"><span class="role">'+(a.hp?troops[a.kind].job:'Down')+'</span><kbd>'+(k+1)+'</kbd></div>'+pips(a),
 'unit '+(a.id===selected?'active ':'')+(a.hp?'':'toppled'),troops[a.kind].name+' · '+a.hp+'/'+a.max+' HP · '+a.ap+' actions',!a.hp||busy)).join('')}</div>
 <div class="actions">${busy?button('speed',icon('fast')+(fast?'Normal speed':'Fast forward'),'action plate'):button('special',icon(abilityIcon)+'<div>'+t.ability+'<label>'+message+'</label></div><kbd>Space</kbd>','action plate '+(armed?'armed':''),t.note,blocked)}
 ${button('end','End turn '+icon('arrow')+'<kbd>Enter</kbd>','yellow end '+(!readyUnit(s)&&!busy?'hurry':''),'Pass to Tan',busy)}</div></div>
 ${alert}<div class="hint" id="hint"></div>`;
 buildMarkers();hint();rerender()
}
function standardHint(){
 if(busy)return '';
 const siege=siegeUnit(state);
 if(siege?.lock&&!armed){
  const n=alive(state,0).filter(v=>danger(siege.lock,v.i,v.j)).length;
  if(n)return n+(n===1?' Green at risk':' Greens at risk')+' · Move clear or stop Big Red before ending turn.';
  return 'Squad clear · The rocket will hit the marked square.'
 }
 if(pendingRail(state)){
  const v=occupant(state,crossing(state.stage),3);
  return !v?.side&&!v?.ap?'No actions left on the track. End turn to move again.':'The signal stays green. The driver is waiting.'
 }
 if(!readyUnit(state))return 'All orders issued. End your turn.';
 const u=selectedUnit();
 if(armed)return troops[u.kind].note+' Choose a marked Tan.';
 if(!u.ap)return 'Select another Green or end your turn.';
 if(u.fired)return 'Attack used. Click a marked square to move.';
 if(state.turn===1&&!state.shots&&!state.marches)return 'Click a marked square to move or a Tan to fire.';
 return troops[u.kind].name+' · '+u.hp+'/'+u.max+' HP · '+u.ap+' AP'+(cover(u)?' · In cover':'')+'  /  '+troops[u.kind].gun
}
function hint(){
 if(!$('hint'))return;
 let msg=standardHint(),cur='default';
 if(!busy&&hover){
  const {i,j}=hover,u=selectedUnit(),v=occupant(state,i,j);
  if(v){
   cur='pointer';
   if(v.side){
    let why=reason(u,v,armed);
    msg=troops[v.kind].name+' · '+v.hp+' HP'+(cover(v)?' · Cover':'')+'  /  '+(why||(armed?troops[u.kind].ability:'Fire')+' · '+damage(u,v,armed)+' damage');
    if(!why)cur='crosshair'
   }else msg=troops[v.kind].name+' · '+troops[v.kind].job+' · '+v.hp+'/'+v.max+' HP · '+v.ap+' AP'+(cover(v)?' · Cover':'')
  }else if(!armed&&livePath.has(keyAt(i,j))){
   cur='pointer';msg='Move · 1 AP'+(cover({i,j})?' · Cover':height(i,j)>.38?' · High ground':'')+(state.kits.some(([x,y])=>x===i&&y===j)?(u.hp===u.max?' · Kit saved':' · Full heal'):'')+(objectives(state,state.stage).some(([x,y])=>x===i&&y===j)?' · Capture':'')
  }else if(blocker(i,j))msg=blocker(i,j)==='dice'?'Die · Blocks shots and movement':'Cover · Stand beside it to reduce incoming damage.';
  else if(night&&j===3&&!terrain(i,j))msg=trainAt(i,j)?'Night Express · Blocks direct shots. Grenades can clear it.':'Railway · Cross on the striped boards.';
  else if(!night&&i===5&&!terrain(i,j))msg='Tape Creek · Cross on a ruler.';
 }
 if(!busy&&hover){
  const risk=danger(siegeUnit(state)?.lock,hover.i,hover.j);
  if(risk){
   const who=occupant(state,hover.i,hover.j);
   if(who?.side)msg+=' · Tans immune';
   else if(terrain(hover.i,hover.j))msg='Blast · −'+risk+' HP'+((who||selectedUnit()).hp<=risk?' · Lethal':'')+' at end of turn'+(msg?'  /  '+msg:'')
  }
 }
 canvas.style.cursor=cur;
 $('hint').innerHTML=msg?icon(armed?'target':'info')+msg:''
}
function say(msg,ms=2700){
 if(!$('toast'))return;
 $('toast').innerHTML=msg?'<div class="toast">'+msg+'</div>':'';
 toastTime=performance.now()+ms
}
function showDialog(name){
 if(busy&&name!=='pause'){return}
 dialog=name;camDrag=null;
 for(const item of ui.children)if(item.id!=='over')item.inert=true;
 fieldSound.active=false;fieldSound.sync();
 let content='',cls='',closable=true;
 const opt=()=>button('difficulty','Difficulty · '+(hard?'Veteran':'Regular'),'outline');
 if(name==='mail'){
  cls='waybill';
  content=`<div class="eyeline">${icon('train')} 02 &nbsp; / &nbsp; Railway orders</div>
  <h2>Night Mail</h2><p>One envelope left on the sorting desk. Get the little brass engine through before lights out.</p>
  <div class="timetable"><div><b>A</b>North</div><div><b>B</b>South</div><div><b>C</b>Depot</div><div><b>${icon('mail')}</b>Post</div></div>
  <p>Move a Green onto each marked ticket in turn. Use striped planks to cross. The train blocks direct shots and waits for a clear crossing.</p>
  <p class="small">Each departure heals the squad by 2 HP. Expect a bazooka ambush after B. This mission has its own save.</p>
  <div class="buttons">${opt()}${button('depart','All aboard '+icon('arrow'))}</div>`
 }else if(name==='medals'){
  let m=medals(state);
  content=`<div class="eyeline">${wings} Optional objectives</div><h2>Service medals</h2>
  <p>Finish the mission with these conditions met to earn each medal.</p>
  <div class="separator"></div>
  ${m.map(([name,what,b],i)=>'<div class="medalrow">'+icon(b?'medal':'star')+'<div><b>'+name+'</b><p class="small">'+what+'</p><div class="micro glow" style="margin-top:5px">'+[alive(state,0).length+' / 4 standing',state.map?(state.misses?'Dodged':state.stage>=3&&!state.salvos?'Disarmed':state.salvos?'Evade a salvo':'Pending'):((state.flags>>6&1)+(state.flags>>7&1))+' / 2 captured','Turn '+state.turn+' / '+(state.map?8:10)][i]+'</div></div></div>').join('')}
  <div class="buttons">${button('close','Back to patrol '+icon('arrow'))}</div>`
 }else if(name==='manual'){
  cls='manual';
  const pages=[
   [['move','Move the patrol','Click a Green or its card. Click a bracketed square to march. Each soldier has two actions per turn. Small gold bars show what remains.'],['target','Fire once','Click a Tan with a red ring to fire for one action. Hover to preview damage. Move twice, or move and shoot in either order.'],['shield','Use cover','Stand by a sandbag, crate or die to take one less damage from a distance. Dice block shots. Firing down from a book adds one damage against infantry.'],['flag','Complete each order','Finish a move on the marked square. Each new crossing restores 2 HP to all Greens. An injured Green can pick up a first aid box for full health. A gold star marks the optional second crossing. End your turn to let Tan respond.']],
   [['rank','Sarge · Captain','Three squares per action. His grenade ignores cover and deals four damage to the target and every adjacent Tan, including diagonals.'],['target','Flint · Rifleman','The longest reach in the squad. Deadeye deals six damage to a single target, even behind cover.'],['aid','Pip · Signaller','Moves four squares. First aid restores four HP to every standing Green. Best used after the Tans fire.'],['rocket','Fuse · Bazooka','Joins at the radio with one action. Deals six to the tank with a normal attack and nine with Tank buster. Each special replaces a shot and has a three-turn cooldown.']],
   [['camera','Camera','Scroll to zoom. Drag to pan. Right-drag to orbit and tilt. Use Q and E to rotate, WASD to pan, C to inspect the selected model and R to reset.'],['aim','Controls','1–4 select a soldier. Tab cycles ready units. Space uses their special. Right-click cancels targeting. Enter ends the turn. Esc pauses. F toggles fullscreen and M toggles sound.'],['medal','Service medals','Keep every Green standing, capture both far ends of the rulers, or finish within ten turns. Medals depend on the mission. V shows progress.'],['rocket','Bazooka alert','Each action autosaves. Use Pause to return to your last completed order. Press B or tap the alert. The shot stays put. Leave all marked squares or topple Red. See Blast for damage.']]]
  if(state?.map){
   pages[0][3]=['train','Night Mail','March onto the gold ticket. Clear its striped crossing to send the train and heal 2 HP. The engine blocks direct shots. Grenades fly over it. Rails between planks are closed.'];
   pages[1][3][2]='Starts with the patrol. His launcher hits one target. Tank buster deals five to infantry. Specials replace one attack and take three turns to recharge.'
  }
  pages.push([['rocket','Big Red · Fixed aim','The gunner locks a square for one full Green turn. The shot lands when you end that turn. Use B or tap the warning to frame the attack.'],['aim','A three-by-three blast','Regular hits for 8 in the center, 5 on the four sides and 3 on the four amber corners. Veteran deals 9, 6 and 4. A square two steps straight away is safe.'],['shield','Beat the shot','Cover cannot absorb a rocket. Tans are immune. Move clear or topple the gunner to cancel his shot. The red numbers on your cards show incoming damage.'],['rank','Veteran','Tans have one more HP. Greens have two fewer. Big Red hits one point harder. A previous saved lock keeps its original nearby damage.']]);
  content=`<div class="eyeline">${wings} 1st Plastic Division</div><h2>Field manual</h2>
   <nav>${['Orders','Squad','Controls','Blast'].map((n,k)=>button('tab'+k,n,k===tab?'chosen':'')).join('')}</nav>
   <section>${pages[tab].map(([i,h,p])=>'<div><h3>'+icon(i)+h+'</h3><p>'+p+'</p></div>').join('')}</section>
   <div class="separator"></div><div class="row" style="justify-content:space-between">${screen==='title'?opt():button('view',icon('aim')+'Reset camera','quiet')}${button('close','Got it '+icon('check'))}</div>`
 }else if(name==='pause'){
  content=`<div class="eyeline">${wings} Turn ${state.turn} · ${state.hard?'Veteran':'Regular'}</div><h2>At ease</h2>
   <p>${orderText(state,state.stage)}</p><div class="separator"></div>
   <div class="row" style="flex-wrap:wrap">${button('manual',icon('manual')+'Field manual','quiet','',busy)}${button('music',icon('music')+'Music '+(fieldSound.music?'on':'off'),'quiet')}${snd()}${full()}</div>
   <div class="row">${button('retry','Restart order','quiet','',busy||!checkpoint)}${button('new','Restart mission','quiet','',busy)}</div>
   <div class="buttons">${button('title','Main menu','outline')}${button('close','Resume '+icon('play'))}</div>`
 }else if(name==='new'){
  content=`<div class="eyeline">${wings} New orders</div><h2>Deploy again?</h2><p>This replaces this mission’s save and checkpoint. Your other mission stays intact.</p><div class="buttons">${opt()}${button('close','Cancel','quiet')}${button(state?.map?'depart':'start','Deploy')}</div>`
 }else if(name==='victory'||name==='defeat'){
  closable=false;const win=name==='victory';
  content=`<div class="eyeline">${wings} ${win?'Operation complete':'Squad down'}</div><h2>${win?(state.map?'Mail delivered':'Desk secured'):'Regroup'}</h2>
  <p>${win?(state.map?'“Dear Sarge, leave the light on. I’ll be home for breakfast.” — A note from the bottom of the toy box.':'The atlas is ours. A little brass engine whistles on the next desk.'):'All Greens are down. Return to your last checkpoint and try a new approach.'}</p>
  <div class="stats"><div><strong>${state.turn}</strong>Turns</div><div><strong>${state.kills}</strong>Tans toppled</div><div><strong>${state.marches}</strong>Squares marched</div></div>
  ${win?medals(state).map(([n,t,b])=>'<div class="medalrow '+(b?'':'dim')+'">'+icon(b?'medal':'star')+'<div><b>'+n+'</b><p class="small">'+t+'</p></div></div>').join(''):''}
  <div class="buttons">${button('title','Main menu','outline')}${win?button(state.map?'depart':'start','Replay','quiet')+(!state.map?button('mail',mailSave?'Resume Night Mail':'Next · Night Mail'):''):button('retry','Retry order')}</div>`
 }
 $('over').innerHTML=`<div class="full modal"><article role="dialog" aria-modal="true" class="card ${cls}">${closable?tool('close','close','Close','close'):''}${content}</article></div>`;
 $('over').querySelector('button')?.focus({preventScroll:true})
}
function closeDialog(){
 if(state?.end){if(dialog==='mail')showDialog(state.end);return}
 if(dialog==='manual'&&helpFrom==='pause'){helpFrom='';showDialog('pause');return}
 dialog='';for(const item of ui.children)item.inert=false;$('over').innerHTML='';fieldSound.active=screen==='play';fieldSound.sync();lastT=performance.now();rerender()
}

function defaultCam(snap=false){
 let small=innerWidth<innerHeight;
 dest={a:small?PI/2:.062,b:small?1.118:.907,x:0,y:0,z:.425,zoom:1};
 if(snap)camera={...dest};rerender()
}
function zoomBy(f,point,screenPoint=false){
 const old=dest.zoom,before=getView(dest).span;
 dest.zoom=clamp(old*f,.76,4.3);
 if(old===dest.zoom)return;
 if(point){
  const delta=before-getView(dest).span;
  if(screenPoint){
   // Invert the orthographic basis on the focus plane. No tile snapping,
   // per-unit hit tests, layout scans or event-time GL calls.
   const x=(point[0]-innerWidth*.5)/innerHeight*delta;
   const y=(innerHeight*.5-point[1])/innerHeight*delta/sin(dest.b);
   dest.x+=x*cos(dest.a)-y*sin(dest.a);dest.y+=x*sin(dest.a)+y*cos(dest.a)
  }else{
   dest.x=mix(dest.x,point[0],delta/before);dest.y=mix(dest.y,point[1],delta/before)
  }
 }
 const k=clamp((dest.zoom-1)*2.35,0,1);
 const radius=night?18.5:10.4;dest.x=clamp(dest.x,-radius*k,radius*k);dest.y=clamp(dest.y,-6.5*k,6.5*k);
 if(dest.zoom<=1)dest.z=.425;
 rerender()
}
function focusUnit(close=false){
 let u=selectedUnit();if(!u||!u.hp)return;
 const [x,y,z]=atCell(u.i,u.j);
 dest.x=x;dest.y=y;dest.z=z+1;
 if(close){dest.zoom=3.55;dest.b=.474;dest.a=u.angle-.66}
 rerender()
}
function getView(c=camera){
 const wide=cols*2;
 let w=Math.abs(cos(c.a))*wide+Math.abs(sin(c.a))*14;
 let d=Math.abs(sin(c.a))*wide+Math.abs(cos(c.a))*14;
 let h=d*sin(c.b)+2.46*cos(c.b);
 let margin=night?(innerWidth<innerHeight?Math.min(312,innerHeight*.43):innerHeight<660?153:232):innerHeight<660?142:215;
 let span=Math.max((w+(night&&innerWidth>innerHeight?(innerWidth<960?6.6:5.6):1.9))*innerHeight/innerWidth,(h+.44)/Math.max(night?.545:.59,1-margin/innerHeight));
 const detail=clamp((c.zoom-1)/2,0,1);
 span=mix(span,15.9,detail)/c.zoom;

 return {...c,span,mail:night,macro:detail*.27}
}
function moveCamera(dt){
 if(hover&&Object.keys(dest).some(k=>Math.abs(dest[k]-camera[k])>.0004)){hover=null;hint()}
 for(let k of ['a','b','x','y','z','zoom']){
  let diff=dest[k]-camera[k];
  if(Math.abs(diff)>1e-6){camera[k]+=Math.abs(diff)<.00035?diff:diff*(1-Math.exp(-13*dt));rerender()}
 }
}
function pick(x,y){
 if(screen!=='play'||!gpu.focus)return null;
 let best=null,score=1e4;
 const ppm=innerHeight/gpu.camera.span;
 // A molded helmet can project into the cell behind it. Keep a small
 // unambiguous landing target even in tightly packed ranks.
 if(!busy){
  let center=null,err=1e6;
  for(let k=0;k<cols*7;k++){
   if(!terrain(...fromKey(k)))continue;
   const [i,j]=fromKey(k),[px,py]=gpu.project(...atCell(i,j));
   const d=hypot(px-x,py-y);
   if(d<Math.max(4,ppm*.29)&&d<err){err=d;center=square(i,j)}
  }
  if(center)return center
 }
 for(let u of state.units){
  if(!u.hp)continue;
  let [a,b,c]=atCell(u.i,u.j);
  for(let n=0;n<5;n++){
   let [px,py,d]=gpu.project(a,b,c+.13+n*(u.kind==='tank'?.3:.48));
   let dist=hypot(x-px,y-py);
   let cost=dist-d*.25;
   if(dist<Math.max(10,ppm*(u.kind==='tank'?.84:.552))&&cost<score){best=square(u.i,u.j);score=cost}
  }
 }
 if(best)return best;
 for(let [i,j] of objectives(state,state.stage)){
  let [a,b,c]=atCell(i,j),[xp,yp]=gpu.project(a,b,night?c:c+2.6);
  if(Math.abs(x-xp)<(night?Math.min(30,ppm*.84):41)&&Math.abs(y-yp)<(night?Math.min(10,ppm*.7):24))return square(i,j)
 }
 const c=gpu.camera;
 for(let j=0;j<7;j++)for(let i=0;i<cols;i++){
  const [px,py,d]=gpu.project(...atCell(i,j)),tx=(x-px)/ppm,ty=(py-y)/ppm/sin(c.b);
  const a=tx*cos(c.a)-ty*sin(c.a),b=tx*sin(c.a)+ty*cos(c.a);
  let cost=hypot(a,b)-d*.015;
  if(Math.max(abs(a),abs(b))<=1.041&&cost<score){score=cost;best=square(i,j)}
 }
 return best
}
function syncFigures(reset=false){
 for(let u of state.units){
  let [x,y,z]=atCell(u.i,u.j),v=visuals.get(u.id);
  if(!v||reset){v={id:u.id,look:u.angle};visuals.set(u.id,v)}
  Object.assign(v,{x,y,z:z+.009,a:u.angle,look:u.turret??u.angle,role:modelOf(u),side:u.side,hp:u.hp,roll:0,tilt:0,flash:0,lift:0,dead:!u.hp,shown:!!u.hp,scale:1})
 }
}
function issue(cmd){
 if(busy||dialog||screen!=='play')return;
 let result=resolveOrder(state,cmd);if(!result)return;
 future=result.s;queue=result.fx;playingAI=cmd.type==='end';busy=true;armed=false;hover=null;fast=false;
 if(playingAI&&camera.zoom>1.12)defaultCam();
 say('');refresh();nextCue()
}
function nextCue(){
 const q=cue=queue.shift();cueStart=now;
 if(!q){
  let lev=state.stage;
  state=future;stageOnScreen=state.stage;future=null;busy=false;
  const wasAI=playingAI;playingAI=false;fast=false;
  syncFigures();
  if(wasAI||!selectedUnit().hp||!selectedUnit().ap){
   let fresh=readyUnit(state);if(fresh)selected=fresh.id;
   if(!selectedUnit().hp&&alive(state,0).length)selected=alive(state,0)[0].id
  }
  if(pendingRail(state)){
   const blocker=occupant(state,crossing(state.stage),3);
   if(blocker&&!blocker.side&&blocker.ap)selected=blocker.id
  }
  refresh();storeState(state.stage!==lev&&state.stage<5);
  if(!state.end&&state.stage!==lev&&!pendingRail(state)&&!siegeUnit(state)?.lock)say('<strong>'+brief(state.stage)[0]+'</strong> '+brief(state.stage)[2],2900);
  
  if(state.end)showDialog(state.end);
  rerender(true);return
 }
 const v=visuals.get(q.id);
 q.length=.4;
 if(q.type==='delivery'){
  q.length=1.63;fieldSound.fx('radio');defaultCam();
  say('<strong>'+troops[getUnit(future,q.id).kind].name+'</strong> Signed, sealed and delivered.',1450)
 }else if(q.type==='train'){
  q.length=2.07;q.click=-1;
  if(camera.zoom>1.15)defaultCam();
  fieldSound.fx('whistle');say('<strong>Night Mail</strong> '+['First stop, Paper Junction.','All aboard for the depot.','','Final stop. Mind the stamps.'][q.signal],1610)
 }else if(q.type==='march'){
  q.length=(q.cells.length-1)*(playingAI?.227:.299);q.startA=v.a;q.last=-1
 }else if(q.type==='fire'){
  q.length=q.siege?1.48:q.heavy?.83:.595;q.startA=v.role==='tank'?v.look:v.a;
  q.a=atan2(q.target[0]-q.from[0],q.target[1]-q.from[1]);q.hit=false
 }else if(q.type==='lock'){
  q.startA=v.a;q.length=.91;fieldSound.fx('lock');
  say('<strong>Big Red</strong> Heavy bazooka. Clear the sights!',830)
 }else if(q.type==='orders'){
  stageOnScreen=q.n;fieldSound.fx('radio');q.length=.25;refresh()
 }else if(q.type==='phase'){
  $('toast').innerHTML='<div class="ribbon">Tan maneuvers</div>';toastTime=performance.now()+640;
  fieldSound.fx('radio');q.length=.57
 }else if(q.type==='ready'){q.length=.12}
 else if(q.type==='drop'){
  const u=getUnit(future,q.id),[x,y,z]=atCell(u.i,u.j);
  visuals.set(q.id,{id:q.id,x,y,z:z+.01,a:u.angle,look:u.angle,role:modelOf(u),side:u.side,hp:u.hp,roll:0,tilt:0,flash:0,lift:3,shown:true,scale:1});q.length=.49
 }else if(q.type==='aid'){
  fieldSound.fx('heal');say(q.msg,1500);q.length=.46;
  for(const id of q.ids){let f=visuals.get(id);floatAt(f.x,f.y,f.z+1.8,'+ HP','#dcff9c')}
 }
}
function floatAt(x,y,z,msg,col){
 let el=document.createElement('div');el.className='flying';el.textContent=msg;el.style.color=col||'#ffe7bd';$('floaters').append(el);
 fly.push({x,y,z,el,born:now});rerender()
}
function burst(x,y,z,n,aid=false){
 for(let k=0;k<n;k++){
  let a=k*2.4,v=.77+Math.random()*2.03;
  particles.push({x,y,z,dx:cos(a)*v,dy:sin(a)*v,dz:.73+Math.random()*3.77,born:now,life:.27+Math.random()*.27,color:aid?MINT:k%3?GOLD:TANGERINE})
 }
}
function nearer(a,b){return a+atan2(sin(b-a),cos(b-a))}
function animateCue(){
 let q=cue;if(!q)return;
 let p=clamp((now-cueStart)/q.length,0,1),v=visuals.get(q.id);
 if(q.type==='train'){
  const tick=Math.floor(p*12);
  if(tick!==q.click){q.click=tick;fieldSound.fx('rail')}
  if(p>=1)stageOnScreen=q.signal+1
 }else if(q.type==='lock'){
  v.a=mix(q.startA,nearer(q.startA,q.angle),1-(1-p)**3)
 }else if(q.type==='march'){
  const n=q.cells.length-1;
  const k=Math.min(Math.floor(p*n),n-1),f=p*n-k;
  const [i,j]=q.cells[k],[b,c]=q.cells[k+1];
  let src=atCell(i,j),dst=atCell(b,c),tank=v.role==='tank',ease=tank?f:f*f*(3-2*f);
  if(q.last!==k){fieldSound.fx('step',src[2]);q.startA=v.a;q.last=k}
  v.a=mix(q.startA,nearer(q.startA,atan2(b-i,c-j)),Math.min(1,f*3.15));v.look=v.a;
  v.x=mix(src[0],dst[0],ease);v.y=mix(src[1],dst[1],ease);
  const hop=sin(f*PI);
  v.z=mix(src[2],dst[2],ease)+.01;
  v.lift=hop*(tank?.088:.282)+Math.pow(hop,.73)*abs(src[2]-dst[2])*1.05;
  v.roll=tank?0:hop*.167*(k%2?-1:1);
  v.tilt=tank?0:-sin(f*TAU)*.137;
  if(p===1)fieldSound.fx('step',dst[2])
 }else if(q.type==='fire'){
  const victim=visuals.get(q.to);
  const f=clamp(p/.253,0,1);let heading=mix(q.startA,nearer(q.startA,q.a),f);
  if(v.role==='tank')v.look=heading;else v.a=heading;
  if(p>=.216&&!q.shot){q.shot=true;fieldSound.fx(q.siege?'launch':q.heavy?'heavy':'fire')}
  if(p>=.216&&p<.56){
   const f=clamp((p-.216)/.344,0,1),l=v.role==='tank'?1.4:v.role==='radio'?.36:.793;
   const side=q.siege?-.311:v.role==='tank'?0:v.role==='radio'?.239:-.178;
   const forward=q.siege?1.145:q.arc?1.068:v.role==='tank'?1.629:v.role==='rifle'?1.254:v.role==='rocket'?1.008:v.role==='captain'?1.253:l;
   const a=[v.x+sin(q.a)*forward+side*cos(q.a),v.y-cos(q.a)*forward+side*sin(q.a),v.z+(q.siege?1.795:v.role==='tank'?.91:v.role==='captain'?1.831:v.role==='radio'?1.155:1.683)];
   const b=q.siege?atCell(...q.target):[victim.x,victim.y,victim.z+.953];if(q.siege)b[2]+=.166;
   const get=t=>a.map((x,k)=>mix(x,b[k],t)+(q.arc&&k===2?sin(t*PI)*2.2:0));
   q.line=[get(Math.max(0,f-.198)),get(f)];
   if(q.siege){
    const p=get(f),[dx,dy,dz]=get(f+.01).map((x,i)=>x-p[i]);
    q.round=[...p,atan2(dx,-dy),atan2(hypot(dx,dy),dz)]
   }
   v.tilt=sin(f*PI)*.084;v.lift=sin(f*PI)*.049;
   if(q.heavy&&!q.muzzle){burst(...a,6);q.muzzle=true}
  }else{q.line=null;v.tilt=0;v.lift=0}
  if(p>=.537&&!q.hit){
   q.hit=true;
   if(q.siege){
    const [x,y,z]=atCell(...q.target);
    q.blastAt=now;
    fieldSound.fx('heavy');burst(x,y,z+.275,27);
    if(!q.hits.length)floatAt(x,y,z+1.23,'CLEAR!','#fff5c0')
   }
   for(let hit of q.hits){
    const t=visuals.get(hit.id);t.hp=hit.hp;
    floatAt(t.x,t.y,t.z+1.87,'−'+hit.hit);
    burst(t.x,t.y,t.z+.86,q.heavy?17:8);
    if(!hit.hp)fieldSound.fx('fall')
   }
   buildMarkers()
  }
  for(let hit of q.hits){
   const t=visuals.get(hit.id);
   const f=clamp((p-.537)/.463,0,1);
   t.flash=Math.max(0,1-f*2.3)*(p>=.537?.85:0);
   if(hit.hp){t.roll=sin(PI*f)*.22;t.lift=.146*sin(f*PI)}
   else{
    t.a=nearer(t.a,q.a+PI);t.tilt=-f*f*1.56;t.lift=sin(f*PI)*.395+.415*f*f;t.scale=1-Math.pow(f,8);
    if(f===1)t.shown=false
   }
  }
 }else if(q.type==='drop'){
  v.lift=3.65*(1-p)**3+.16*Math.abs(sin(PI*p*2))*(1-p);
  if(p>.673&&!q.landed){fieldSound.fx('fall');q.landed=true;burst(v.x,v.y,v.z+.01,9)}
 }else if(q.type==='aid'){for(const id of q.ids)visuals.get(id).flash=.32*sin(PI*p)}
 rerender(true);
 if(p>=1)nextCue()
}
function buildMarkers(){
 const root=$('marks');if(!root)return;
 root.innerHTML='';
 for(let u of state.units){
  const v=visuals.get(u.id);
  if(!u.hp||!v?.hp)continue;
  let el=document.createElement('div');el.className='mark '+(u.side?'enemy':'');el.id='mark'+u.id;
  el.innerHTML=(cover(u)?'<span class="shield">'+icon('shield')+'</span>':'')+(!u.side?dots(u):'')+pips({...u,hp:v.hp});
  if(u.kind==='rook'){
   el.classList.add('gunner');el.insertAdjacentHTML('afterbegin','<b>BIG RED</b>')
  }
  root.append(el)
 }
 if(!busy)for(let [i,j] of objectives(state,stageOnScreen)){
  const el=document.createElement('div');el.className='maptag';el.id='tag'+keyAt(i,j);
  el.textContent=night?(pendingRail(state)?'Blocked':['Signal A','Signal B','','Signal C','Mail'][stageOnScreen]):stageOnScreen===0?'Radio':stageOnScreen===1?'Cross':'HQ';
  root.append(el)
 }
}
function markAt(el,pos,rise=0){
 if(!el)return;
 let [x,y]=gpu.project(...pos);
 el.style.transform='translate('+x.toFixed(1)+'px,'+(y-rise).toFixed(1)+'px) translate(-50%,-100%)'
}
function drawBoard(){
 const r=gpu,c=getView(),draw=r.submit.bind(r);
 r.begin(c);desk(r);
 const sel=selectedUnit(),s=state,flags=busy&&future?future.flags:s.flags;
 const helper=(name,x,y,z,scale,color,a=0)=>draw(name,x,y,z,a,scale,name==='bracket'||name==='circle'?{white:color.all,black:'283629'}:color,0,0,0,true);
 const high=stageOnScreen,activeGoals=objectives(s,high);
 const threat=cue?.type==='lock'?cue.lock:!busy||cue?.type==='phase'||cue?.siege&&!cue.hit?siegeUnit(s)?.lock:null;
 for(let [i,j] of s.kits)if((!busy||future.kits.some(([x,y])=>x===i&&y===j))&&!occupant(s,i,j)&&!(busy&&occupant(future,i,j)))draw('medkit',...atCell(i,j),.144,1.03);
 if(!night){
 if(high>=1)draw('flag',-2.613,7.331,.018,.29,.869,armyPaint);
 for(let [j,bit] of [[1,6],[5,7]]){
  let [x,y,z]=atCell(6,j);
  if(high>=2&&!(flags&(1<<bit)))helper('star',x,y,z+.06,.764,GOLD);
  if(high>=1)draw('flag',x-1.34,y+1.311,.023,.219,.842,flags&(1<<bit)?armyPaint:tanPaint)
 }
 draw('flag',10.635,6.617,.749,.235,1.052,high>=4?armyPaint:tanPaint);
 }else if(high===4&&cue?.type==='delivery'){
  const p=clamp((now-cueStart)/cue.length,0,1),t=p*p*(3-2*p);
  const x=mix(13.415,16,t),y=-2*t,z=1.197+1.31*t+sin(p*PI)*1.85;
  draw('letter',x,y,z,-.073+t*.25,.956+.39*t,null,t*.79,0,0,true);
  if(p>.79&&!cue.signed){cue.signed=true;fieldSound.fx('heal');burst(16,-2,2.7,18,true)}
 }
 for(let j=0;j<7;j++)for(let i=0;i<cols;i++){
  if(!terrain(i,j))continue;
  const [x,y,z]=atCell(i,j),k=keyAt(i,j),u=occupant(s,i,j),over=hover&&same(hover,i,j);
  let obj=activeGoals.some(([a,b])=>a===i&&b===j);
  const hazard=danger(threat,i,j);
  if(hazard){
   if(same(threat,i,j))helper('reticle',x,y,z+.088,1.028,{white:'ff3016',gold:'fff3a1'});
   else{
    const fringe=threat.glance&&threat.i!==i&&threat.j!==j;
    helper(fringe?'glance':'bracket',x,y,z+.074,.895,{all:fringe?'ffb11c':'ff5733'});
    if(!u)helper('stud',x,y,z+.05,1.065,{all:fringe?'ffb11c':'ff411b'})
   }
  }
  if(!busy&&obj){
   helper('circle',x,y,z+.032,1.086,GOLD);
   let h=high===0?2.43:high===3?2.83:2.33;
   markAt($('tag'+k),[x,y,z+(night&&!u?0.01:h)],night&&!u? -9:3)
  }
  if(!busy&&livePath.has(k)&&!armed){
   if(!hazard||over)helper('bracket',x,y,z+.027,.948,over?GOLD:obj?GOLD:MINT);
   if(!obj&&!hazard)helper('stud',x,y,z+.028,over?1.64:.674,over?GOLD:MINT)
  }else if(!u&&!obj&&!hazard)draw('stud',x,y,z+.008,0,.508,{all:night?'linen':i>=8&&j<3||i<4&&j<2?'paper':'brown'});
  if(u&&!busy){
   if(u.id===selected)helper('circle',x,y,z+.036,.938,GOLD);
   else if(u.side&&(!reason(sel,u,armed)||u.kind==='tank'&&high===2))helper('circle',x,y,z+.028,u.kind==='tank'?1.21:.849,TANGERINE);
   if(over)helper('bracket',x,y,z+.054,.986,u.side?TANGERINE:SIGN)
  }
 }
 if(!busy&&hover){
  const path=livePath.get(keyAt(hover.i,hover.j));
  const v=occupant(s,hover.i,hover.j);
  if(path&&!armed){
   let a=atCell(sel.i,sel.j);
   for(let k of path){
    const b=atCell(...fromKey(k));
    for(let n=1;n<5;n++)helper('stud',mix(a[0],b[0],n/5),mix(a[1],b[1],n/5),Math.max(a[2],b[2])+.076,.852,GOLD);
    a=b
   }
  }else if(v?.side&&!reason(sel,v,armed)){
   const a=atCell(sel.i,sel.j),b=atCell(v.i,v.j);
   a[2]+=1.525;b[2]+=1.16;
   const at=t=>a.map((x,k)=>mix(x,b[k],t)+(armed&&sel.kind==='captain'&&k===2?sin(PI*t)*2.2:0));
   for(let i=2;i<16;i++)lineModel(r,at(i/17),at((i+.54)/17),'bolt',GOLD)
  }
 }
 for(let v of visuals.values()){
  if(!v.shown||v.scale<.003)continue;
  let z=v.z+v.lift;
  if(v.role==='tank'){
   if(v.scale===1)tank(r,v.x,v.y,z,v.a,v.look,v.flash);
   else{draw('hull',v.x,v.y,z,v.a,v.scale,tanPaint,v.tilt,0,v.flash);draw('turret',v.x,v.y,z+.737*v.scale,v.look,v.scale,tanPaint,v.tilt,0,v.flash)}
  }else draw(v.role,v.x,v.y,z,v.a,1.085*v.scale,v.side?tanPaint:armyPaint,v.tilt,v.roll,v.flash);
  if(v.role==='captain'&&cue?.type==='fire'&&cue.id===v.id&&!cue.arc)draw('sidearm',v.x,v.y,z,v.a,1.085,armyPaint,v.tilt,v.roll);
  const e=$('mark'+v.id);
  if(e){
   markAt(e,[v.x,v.y,z+(v.role==='tank'?1.44:v.role==='radio'?2.47:2.113)],5)
  }
  if(v.id===selected&&!busy&&v.hp)helper('arrow',v.x,v.y,z+(v.role==='radio'?2.889:2.566),.768,GOLD,c.a)
 }
 if(cue?.line){
  lineModel(r,...cue.line,'bolt',SIGN);
  if(cue.siege&&cue.round){
   const [x,y,z,a,t]=cue.round;draw('round',x,y,z,a,1.34,null,t,0,0,true)
  }
  helper('spark',...cue.line[1],cue.heavy?3.4:1.778,GOLD)
 }
 if(cue?.blastAt!==undefined){
  const t=clamp((now-cue.blastAt)/.44,0,1);
  if(t<1){
   const [i,j]=cue.target,[x,y,z]=atCell(i,j);
   helper('circle',x,y,z+.139+.13*t,.28+3.1*Math.sqrt(t),t<.4?SIGN:TANGERINE)
  }
 }
 particles=particles.filter(p=>now-p.born<p.life);
 for(let p of particles){
  const t=now-p.born;
  helper('spark',p.x+t*p.dx,p.y+t*p.dy,p.z+p.dz*t-5.1*t*t,.968*(1-t/p.life)+.104,p.color)
 }
 fly=fly.filter(f=>{
  const p=(now-f.born)/.937;
  if(p>=1){f.el.remove();return false}
  f.el.style.opacity=Math.min(1,(1-p)*2.9);markAt(f.el,[f.x,f.y,f.z],p*64+18);return true
 });
 r.end(c.macro,0,shadowDirty);shadowDirty=false
}
function selectId(id){
 let u=getUnit(state,id);
 if(!u||u.side||!u.hp||busy)return;
 selected=id;armed=false;hover=null;
 if(dest.zoom>1.015)focusUnit(dest.zoom>3.12);
 refresh()
}
function handleClick(h){
 if(busy||dialog||!h||screen!=='play')return;
 let u=selectedUnit(),v=occupant(state,h.i,h.j);
 if(v&&!v.side){fieldSound.fx('click');selectId(v.id);return}
 if(v){
  let why=reason(u,v,armed);
  if(why){say(why,1250);return}
  issue({type:'fire',id:selected,target:v.id,special:armed});return
 }
 if(armed){armed=false;refresh();return}
 if(!u.ap){say('Select a ready soldier or end the turn.',1700);return}
 if(!livePath.has(keyAt(h.i,h.j))){say(terrain(h.i,h.j)?'Outside this move. Choose a green bracket.':'Blocked. Try an open square.',1450);return}
 issue({type:'move',id:selected,...h})
}
function control(cmd){
 if(cmd==='sound'){
  fieldSound.enabled=!fieldSound.enabled;storage.write('sound',fieldSound.enabled);
  fieldSound.init();fieldSound.sync();
  document.querySelectorAll('button[data-do="sound"]').forEach(b=>b.outerHTML=snd());
  if(fieldSound.enabled)fieldSound.fx('click');return
 }
 if(cmd==='full'){
  if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});else document.documentElement.requestFullscreen?.().catch(()=>{});
  return
 }
 if(cmd==='title'){title();return}
 if(cmd==='collection'){showCabinet();return}
 if(screen==='cabinet'){cabinetAction(cmd);return}
 if(cmd==='close'){closeDialog();return}
 if(cmd==='music'){fieldSound.music=!fieldSound.music;storage.write('music',fieldSound.music);showDialog('pause');return}
 if(cmd==='difficulty'){hard=!hard;storage.write('hard',hard);showDialog(dialog);return}
 if(cmd==='medals'){if(!busy&&state)showDialog('medals');return}
 if(cmd==='manual'){if(busy)return;helpFrom=dialog;tab=0;showDialog('manual');return}
 if(cmd.startsWith('tab')){tab=+cmd.slice(3);showDialog('manual');return}
 if(cmd==='new'){showDialog('new');return}
 if(cmd==='mail'){
  if(mailSave){checkpoint=storage.read('mailPoint');newGame(mailSave)}
  else showDialog('mail');return
 }
 if(cmd==='depart'){checkpoint=null;newGame(startState(hard,1));return}
 if(cmd==='start'){checkpoint=null;newGame(startState(hard));return}
 if(cmd==='continue'){if(save)newGame(save);return}
 if(cmd==='retry'){newGame(checkpoint||startState(hard));return}
 if(screen!=='play'||state.end)return;
 if(cmd==='pause'){showDialog('pause');return}
 if(cmd==='view'){defaultCam();if(dialog)closeDialog();return}
 if(cmd==='orbit'||cmd==='left'){dest.a+=cmd==='orbit'?PI/4:-PI/4;rerender();return}
 if(cmd==='in'||cmd==='out'){zoomBy(cmd==='in'?1.32:1/1.32,world(selectedUnit().i,selectedUnit().j));return}
 if(cmd==='siege'){
  const v=siegeUnit(state);if(!v?.lock)return;
  defaultCam();
  // Fit the models and the entire danger zone between HUD bands.
  if(camera.zoom<1.095){
   const [x,y]=world(v.i,v.j),[tx,ty]=world(v.lock.i,v.lock.j);
   const portrait=innerWidth<innerHeight;
   dest.x=(x+tx)/2;dest.y=(y+ty)/2;dest.z=1;
   const dx=Math.abs(x-tx)+5.85,dy=Math.abs(y-ty)+5.85;
   const roomH=Math.max(.41,1-(innerHeight<500?194:portrait?325:innerWidth<1170?302:256)/innerHeight);
   const needed=Math.max((portrait?dy:dx)*innerHeight/innerWidth*1.085,((portrait?dx:dy)*sin(dest.b)+2.53*cos(dest.b))/roomH);
   let lo=1,hi=2.44;
   for(let k=0;k<10;k++){
    const test=(lo+hi)/2;
    if(getView({...dest,zoom:test}).span>needed)lo=test;else hi=test
   }
   dest.zoom=Math.max(1.1,lo)
  }
  return
 }
 if(cmd==='inspect'){if(dest.zoom>3.1)defaultCam();else focusUnit(true);return}
 if(cmd==='speed'){fast=!fast;refresh();return}
 if(busy||dialog)return;
 if(cmd.startsWith('pick'))selectId(+cmd.slice(4));
 if(cmd==='next'){
  let greens=alive(state,0),k=greens.indexOf(selectedUnit());
  let list=greens.slice(k+1).concat(greens.slice(0,k+1));selectId((list.find(u=>u.ap)||list[0]).id)
 }
 if(cmd==='special'){
  let u=selectedUnit();if(!available(u,state))return;
  if(u.kind==='radio'){issue({type:'aid',id:selected});return}
  if(!armed&&!alive(state,1).some(v=>!reason(u,v,true))){say('No Tans in range. Move closer first.',1600);return}
  armed=!armed;refresh()
 }
 if(cmd==='end')issue({type:'end'})
}
ui.addEventListener('click',e=>{
 let b=e.target.closest('button');if(!b||b.disabled)return;
 b.blur();fieldSound.init();if(b.dataset.do!=='sound')fieldSound.fx('click');control(b.dataset.do)
});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{
 if(screen==='cabinet'){reel={x:e.clientX,y:e.clientY,a:angle,b:pitch};spin=false;cabinetUI();canvas.setPointerCapture(e.pointerId);return}
 if(dialog||screen!=='play')return;
 camDrag={px:e.clientX,py:e.clientY,x:dest.x,y:dest.y,a:dest.a,b:dest.b,orbit:e.button===2||e.shiftKey,moved:false};
 canvas.setPointerCapture(e.pointerId)
});
canvas.addEventListener('pointermove',e=>{
 if(screen==='cabinet'&&reel){lensUntil=performance.now()+132;angle=reel.a+(e.clientX-reel.x)*.009;pitch=clamp(reel.b+(e.clientY-reel.y)*.005,.16,1.39);rerender(true);return}
 if(dialog||screen!=='play')return;
 if(camDrag){
  let d=camDrag,dx=e.clientX-d.px,dy=e.clientY-d.py;
  if(hypot(dx,dy)>5)d.moved=true;
  if(d.moved){
   if(d.orbit){dest.a=d.a-dx*.007;dest.b=clamp(d.b+dy*.005,.37,1.38)}
   else{
    const r=gpu.camera.span/innerHeight;
    dest.x=clamp(d.x-r*(dx*cos(d.a)+dy*sin(d.a)/sin(d.b)),night?-19:-11,night?19:11);
    dest.y=clamp(d.y-r*(dx*sin(d.a)-dy*cos(d.a)/sin(d.b)),-7,7)
   }
   hover=null;rerender();return
  }
 }
 if(!busy){
  const h=pick(e.clientX,e.clientY);
  if(h?.i!==hover?.i||h?.j!==hover?.j){hover=h;hint();rerender()}
 }
});
canvas.addEventListener('pointerup',e=>{
 reel=null;let d=camDrag;camDrag=null;
 if(!d||d.moved)return;
 if(d.orbit){armed=false;refresh();return}
 handleClick(pick(e.clientX,e.clientY))
});
canvas.addEventListener('pointerleave',()=>{hover=null;hint();rerender()});
canvas.addEventListener('pointercancel',()=>camDrag=null);
canvas.addEventListener('wheel',e=>{
 if(screen==='cabinet'){e.preventDefault();lensUntil=performance.now()+132;magnify=clamp(magnify*Math.exp(-e.deltaY*.0015),.78,1.92);rerender();return}
 if(dialog||screen!=='play')return;
 e.preventDefault();const unit=e.deltaMode===1?16:e.deltaMode===2?innerHeight:1;zoomBy(Math.exp(clamp(-e.deltaY*unit*.00145,-.35,.35)),[e.clientX,e.clientY],true)
},{passive:false});
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 const k=e.key.toLowerCase();
 if(screen==='cabinet'){let cmd={escape:'title',arrowright:'nextfigure',arrowleft:'prev',' ':'spin',f:'full',m:'sound'}[k];if(cmd){e.preventDefault();control(cmd)}return}
 if(k==='escape'){
  e.preventDefault();
  if(dialog)closeDialog();else if(armed){armed=false;refresh()}else if(screen==='play')control('pause');
  return
 }
 if(dialog){
  if(k==='tab'){
   const buttons=Array.from($('over').querySelectorAll('button:not(:disabled)')).filter(b=>b.offsetWidth>0);
   if(buttons.length){
    e.preventDefault();
    const idx=buttons.indexOf(document.activeElement);
    buttons[(idx+(e.shiftKey?-1:1)+buttons.length)%buttons.length].focus()
   }
  }
  if(k==='enter'&&e.target===document.body&&!state?.end)closeDialog();return
 }
 const actions={b:'siege',m:'sound',f:'full',h:'manual',v:'medals',p:'pause',c:'inspect',r:'view',q:'left',e:'orbit','+':'in','=':'in','-':'out',tab:'next',' ':'special',enter:screen==='play'?'end':save?'continue':'start'};
 if(screen==='play'&&'wasd'.includes(k)){
  let x=k==='a'?-1:k==='d'?1:0,y=k==='s'?-1:k==='w'?1:0;
  dest.x=clamp(dest.x+cos(dest.a)*x-sin(dest.a)*y,night?-19:-11,night?19:11);dest.y=clamp(dest.y+sin(dest.a)*x+cos(dest.a)*y,-7,7);rerender();return
 }
 if(screen==='play'&&/^[1-4]$/.test(k)){let v=state.units.filter(x=>!x.side)[+k-1];if(v)control('pick'+v.id);return}
 if(actions[k]){e.preventDefault();if(!e.repeat)control(actions[k])}
});
addEventListener('resize',()=>{let before=gpu.ratio;gpu.resize();if(screen==='play'&&(before>=1)!==(gpu.ratio>=1))defaultCam(true);rerender(true)});
document.addEventListener('visibilitychange',()=>{lastT=performance.now();fieldSound.sync()});
let lastDraw=-1,lensUntil=-1;
function frame(t){
 let dt=Math.min(.075,Math.max(0,(t-lastT)/1000));lastT=t;
 if(!dialog&&!document.hidden)now+=dt*(fast?3.1:1);
 if($('toast')&&t>=toastTime&&$('toast').firstChild)$('toast').innerHTML='';
 if(screen==='title'){
  if(dirty||!dialog&&t-lastDraw>31){
   gpu.macroMotion=false;titleScene(gpu,now);dirty=false;lastDraw=t
  }
 }else if(screen==='cabinet'){
  if(spin)angle+=dt*.456;
  const moving=spin||drill||t<lensUntil;
  if(dirty||moving||gpu.macroMotion){
   gpu.macroMotion=moving;displayModel(gpu,now);lastDraw=t;dirty=false
  }
 }else{
  gpu.macroMotion=false;
  if(!dialog){moveCamera(dt);if(busy)animateCue()}
  const repaint=dirty||(!dialog&&(particles.length||fly.length));
  if(repaint){
   dirty=false;drawBoard()
  }
 }
 requestAnimationFrame(frame)
}
title();frame(performance.now());window.ready=true;
