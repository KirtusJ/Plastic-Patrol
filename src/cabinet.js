// Interactive studio. Same meshes, materials and illumination as the board.
const cabinet=[
 ['captain','Sarge','Captain','Points first. Checks the map later.','Grenade','Service pistol'],
 ['rifle','Flint','Rifleman','Can knock the cap off a pen at six paces.','Deadeye','Long rifle'],
 ['radio','Pip','Signaller','Has a direct line to the kitchen.','First aid','Field radio'],
 ['rocket','Fuse','Bazooka','One last resort for every occasion.','Tank buster','Launcher'],
 ['express','No. 07','Night Mail · Wind-up express','Always on time. Except on carpet.','Wind-up key','Brass whistle'],
 ['tank','Ironclad','Wind-up tank','Winds clockwise. Surrenders counterclockwise.','Heavy armor','Cannon'],
 ['rook','Big Red','Tan siege gunner','One shot clears a whole desk. Two void the warranty.','Delayed blast','Heavy bazooka']
];
let cabinetIndex=0,plastic=0,spin=true,angle=-.48,pitch=.287,reel=null,magnify=1,drill=false;
function showCabinet(){
 screen='cabinet';dialog='';lensUntil=-1;cabinetIndex=0;plastic=0;spin=true;angle=-.48;pitch=.287;magnify=1;drill=false;reel=null;
 cabinetUI();rerender(true)
}
function cabinetUI(){
 let [role,name,unit,desc,ability,gun]=cabinet[cabinetIndex];
 ui.innerHTML=`<div class="full cabinet">
 <div class="utility">${snd()}${full()}</div>
 <div class="museum"><div class="eyebrow">${wings} Model collection</div>
 <div class="micro">Figure 0${cabinetIndex+1} &nbsp; / &nbsp; 0${cabinet.length}</div>
 <h2>${name}</h2><p class="branch">${unit}</p>
 <p class="bio">${desc}</p>
 <div class="row details">${icon('target')}${gun}</div><div class="row details">${icon('rank')}${ability}</div>
 <div class="row paints">${(role==='express'?['Teal','Red']:['Green','Tan']).map((n,k)=>button('plastic'+k,'<i></i>'+n,plastic===k?'swatch selected':'swatch')).join('')}</div>
 </div>
 <div class="exhibitnav">${tool('back','prev','Previous figure (←)')}${button('spin',icon(spin?'pause':'play')+(spin?'Stop spin':'Spin'),'outline')}${button('drill',icon('move')+(drill?'Stand still':role==='tank'?'Traverse':role==='express'?'Wind up':'March'),'outline')}${tool('arrow','nextfigure','Next figure (→)')}</div>
 ${button('title',icon('back')+'Main menu','quiet return')}
 <div class="spininfo">Drag to rotate &nbsp; · &nbsp; Scroll to zoom</div></div><div id="over"></div>`
}
function cabinetAction(c){
 if(c==='prev'||c==='nextfigure'){
  cabinetIndex=(cabinetIndex+(c==='prev'?cabinet.length-1:1))%cabinet.length;
  plastic=+(cabinetIndex>=5);angle=cabinetIndex===6?-.689:cabinetIndex===4?-.41:-.48;pitch=cabinetIndex===4?.436:.287;magnify=1;drill=false
 }else if(c.startsWith('plastic'))plastic=+c.slice(7);
 else if(c==='spin')spin=!spin;
 else if(c==='drill')drill=!drill;
 else return;
 cabinetUI();rerender(true)
}
function displayModel(r,t){
 const narrow=innerWidth<innerHeight,ratio=innerWidth/innerHeight,role=cabinet[cabinetIndex][0],isTank=role==='tank';
 let span=Math.max(isTank?3.67:3.43,4.82/ratio)/magnify;
 r.begin({x:narrow?0:-.149*span*ratio,y:0,z:narrow?1.698:isTank?.946:1.135,a:0,b:pitch,span,persp:.111});
 const draw=r.submit.bind(r),colors=plastic?tanPaint:armyPaint;
 draw('oak',0,0,0);draw('tin',0,0,.01,angle);
 draw('fieldbook',.228,5.35,.014,.145);
 draw('dice',3.72,2.9,.02,.368,1.68);
 draw('wireless',-.286,5.61,.538,-.264,1.678);
 draw('clip',1.845,-1.36,.017,-.67,.741);
 draw('crate',-2.316,3.659,.529,.349,1.674);
 draw('pencil',.864,-2.356,.025,.146);
 draw('pencil',2.993,2.12,.024,1.78);
 draw('sandbags',-2.801,1.115,.017,.734,1.25);
 const s=drill?sin(t*10):0;
 if(role==='express'){
  const scale=.89;
  draw('express',0,0,.337-.201*scale,angle,scale,plastic?{enamel:'b22619',ruby:'165562'}:null);
  draw('windKey',-.915*scale*cos(angle),-.915*scale*sin(angle),.337+1.831*scale,angle+(drill?t*5:0),scale)
 }else if(!isTank)draw(role,0,0,.337+abs(s)*.175,angle,1.069,colors,-s*.108,s*.137);
 else{draw('hull',0,0,.337,angle,1,colors);draw('turret',0,0,1.075,angle+(drill?.974*sin(t*2.657):-.205),1,colors)}
 r.end(.978,0,true)
}
