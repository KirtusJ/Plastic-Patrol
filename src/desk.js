// All placements are instances of the Blender workshop collection.
const armyPaint={army:'239039',shadow:'1b702a',forest:'103920'};
const tanPaint={army:'d19952',shadow:'ad7436',forest:'683b24'};
const SIGN={all:'fff1bd'},GOLD={all:'ffc532'},MINT={all:'a5ffa8'},TANGERINE={all:'ff5632'};
let cols=11,night=false;
const world=(i,j)=>[(i-(cols-1)/2)*2,(3-j)*2];
const height=(i,j)=>night?mailHeight(i,j):j<2&&i<4?.51:i>=8&&j<3?.736:i>=1&&i<=3&&j>=5?.136:(j===1||j===5)&&i>=4&&i<=6?.249:i===5?.022:.009;
const atCell=(i,j)=>[...world(i,j),height(i,j)];
const creekTiles=[[1,2,'sandbags',.065],[3,4,'crate',-.13],[4,2,'sandbags',1.485],[2,0,'crate',.045],[0,4,'dice',.183],[6,3,'sandbags',1.53],[8,4,'dice',-.19],[9,1,'crate',.087],[10,5,'sandbags',.058],[7,0,'sandbags',.074],[4,6,'crate',-.135],[8,6,'crate',.1],[2,5,'sandbags',-.067]];
const mailTiles=[[2,2,'sandbags',.1],[3,0,'crate',.05],[5,2,'crate',-.07],[7,0,'dice',-.1],[8,2,'sandbags',.13],[10,1,'crate',-.04],[12,2,'sandbags',.04],[14,0,'crate',.01],[16,2,'sandbags',.1],[18,1,'dice',-.1],
 [2,4,'crate',.14],[3,6,'sandbags',.1],[5,4,'dice',-.1],[7,5,'sandbags',-.2],[8,6,'crate',.09],[10,4,'sandbags',-.11],[11,5,'crate',-.16],[13,4,'sandbags',.08],[15,5,'dice',-.19],[17,6,'crate',.2]];
let coverTiles=creekTiles;
function activateBoard(id){
 if(night===!!id)return;
 night=!!id;cols=night?19:11;topology=null;coverTiles=night?mailTiles:creekTiles
}
function mailHeight(i,j){
 if(j===3)return .215;
 if((j<2&&(i>=3&&i<=5||i>=14&&i<=16))||(j>4&&i>=8&&i<=10))return .315;
 return .009
}
function desk(r){
 if(night){mailDesk(r);return}
 const draw=r.submit.bind(r);
 draw('oak',0,0,0);draw('creek',0,0,.001);
 draw('ruler',0,4,0,.009,1.105);draw('ruler',0,-4,0,-.006,1.105);
 draw('fieldbook',-7,5,.001);draw('atlas',8,4,.001);
 draw('cards',-6,-5,.003,-.012);
 for(let [i,j,what,a] of coverTiles)draw(what,...atCell(i,j),a,what==='dice'?.823:1);
 draw('pencil',-8.7,8.31,.015,-.055);
 draw('pencil',5.31,-8.814,.014,.138);
 draw('roll',-13.73,4.631,0);
 draw('roll',12.84,-6.822,0,.4,.86);
 draw('clip',-10.87,-7.85,.016,-.74,1.24);
 draw('clip',-11.947,1.205,.016,1.19,1.16);
 draw('clip',7.716,7.965,.016,-.42,1.25);
 draw('clip',9.435,8.386,.013,.621,.961);
 draw('pencil',12.817,1.258,.01,1.522);
 draw('dice',-12.98,-4.681,.015,-.233,1.113);
 draw('dice',-14.17,-1.665,.015,.214,1.023);
 draw('dice',3.067,8.73,.012,.263,.978);
 draw('cards',-4.982,-9.83,.012,-.261);
 draw('clip',-5.01,-9.92,.158,-.88);
 draw('pencil',-16.27,-2.132,.02,-1.455);
 draw('clip',12.91,6.863,.01,.734);
 draw('wireless',-3.63,7.718,.008,-.159);
}
function tank(r,x,y,z,a,t,flash=0){
 r.submit('hull',x,y,z,a,.914,tanPaint,0,0,flash);
 r.submit('turret',x,y,z+.674,t,.914,tanPaint,0,0,flash)
}
function lineModel(r,A,B,what='bolt',tint=GOLD){
 const [x,y,z]=A,dx=B[0]-x,dy=B[1]-y,dz=B[2]-z;
 const len=hypot(dx,dy,dz);
 if(len>.00001)r.submit(what,x,y,z,atan2(dx,-dy),len,tint,atan2(hypot(dx,dy),dz),0,0,true)
}
function titleScene(r,t){
 let wide=innerWidth/innerHeight;
 let p=wide<1.02;
 let a=-.31+.036*sin(t*.314);
 let horizontal=p?-.05:Math.min(.97,wide*.492);
 let span=p?5.38:Math.max(3.62,4.7/wide);
 r.begin({x:.25-horizontal*cos(a),y:-horizontal*sin(a),z:p?.39:1.14,a,b:.35+.012*sin(t*.27),span,persp:.13});
 const draw=r.submit.bind(r);
 draw('oak',0,0,0);
 draw('cards',.143,.17,.012,-.116);
 draw('captain',.364,-.071,.158,-1.16,1.253,armyPaint);
 draw('rifle',2.344,1.145,.16,-.61,1.068,armyPaint);
 draw('radio',-1.421,.677,.155,-.508,.998,armyPaint);
 draw('flag',2.13,2.075,.016,.024,1.103,armyPaint);
 draw('sandbags',2.906,-.395,.166,.179,1.056);
 draw('sandbags',-1.796,-.797,.161,-.076,1.078);
 draw('dice',3.918,2.191,.017,-.27,1.32);
 draw('dice',-3.68,1.79,.018,.269);
 draw('crate',-2.198,2.71,.013,-.316);
 draw('pencil',-.004,-2.488,.033,.252,1.058);
 draw('clip',1.29,-1.279,.161,-.495,.73);
 draw('fieldbook',-.31,5.667,.012,.074);
 draw('atlas',6.795,5.929,.012,-.259);
 draw('wireless',-1.842,4.733,.527,.387,1.48);
 tank(r,1.112,5.043,.531,-.711,-.7+.12*sin(t*.42));
 draw('roll',-5.97,3.825,.02);
 draw('ruler',-3.87,-1.438,.05,-.973);
 draw('clip',3.179,-2.189,.026,.743);
 draw('medkit',-1.027,-1.327,.168,.26);
 draw('pencil',4.866,1.66,.014,-1.361);
 r.end(.94,0,!r.titleShadow);r.titleShadow=true
}


// Night Mail. Everything on the writing desk, including the train, stamp
// and semaphore arm, is a rigid instance from the two Blender workshops.
const signals=[[4,1,'A','21677e',0],[9,-1,'B','165953',1],[15,1,'C','933e34',3]];
function mailDesk(r){
 const draw=r.submit.bind(r),stage=stageOnScreen;
 draw('nightOak',0,0,0);draw('railway',0,0,.002);
 for(const [i,dir,label,paint,p] of signals){
  const x=world(i,0)[0];
  draw('ticketpad',x,dir*5,.002,0,1,{ticket:paint});
  let t=stage>p||state.signal===p?1:0;
  if(cue?.type==='train'&&cue.signal===p)t=clamp((now-cueStart)*4,0,1);
  const good=t>.55,px=x-1.127,py=dir*7.576;
  draw('lampPost',px,py,.007,0,1,{lamp:good?'74ff7b':'ff571e'});
  draw('semaphore',px,py-.313,1.698,0,1,{ruby:good?'268253':'c32d19'},0,-.97*t)
 }
 for(let [i,j,what,a] of coverTiles)draw(what,...atCell(i,j),a,what==='dice'?.823:1);
 const prog=cue?.type==='train'?clamp((now-cueStart-.14)/(cue.length-.22),0,1):0;
 const ease=prog*prog*(3-2*prog);
 const pos=cue?.type==='train'?mix(cue.from,cue.to,ease):railStops[stage];
 const x=(pos-9)*2,roll=sin(prog*PI)*sin(prog*PI*10)*.012;
 draw('express',x,0,.006,0,1,null,roll);
 draw('windKey',x-.915,0,2.032,.37+PI*pos*1.7);
 draw('tender',x-2.585,0,.006,0,1,null,-roll);
 if(stage<5&&cue?.type!=='delivery')draw('letter',x-2.58,0,1.197,-.073,.956);
 draw('postbox',19.94,-5.884,.002,-.17,1.14);
 draw('letter',16,-8.11,.014,.36,1.907);draw('letter',17.28,-8.39,.186,-.168,1.638);
 draw('cards',-11.538,-9.635,.009,-.13,.898);
 draw('letter',-12.15,-9.552,.147,.137,2.166);
 draw('clip',-10.028,-9.205,.155,.27);
 draw('clip',7.706,-7.964,.006,-.679,1.089);
 draw('pencil',3.183,-9.382,.013,-.169,1,null);
 draw('pencil',-3.4,8.745,.009,.152,1,{wood:'579bbf'});
 draw('pencil',-20.59,2.93,.005,1.474);
 draw('roll',20.473,5.305,.001,.14,.779,{blue:'b52a23',sky:'ea6343'});
 draw('roll',-19.903,-6.694,.009,.1,.759);
 draw('letter',5.824,8.426,.02,-.24,1.939);
 draw('clip',2.986,7.754,.015,.105);
 draw('clip',-16.676,8.305,.013,-.57,1.3);
 draw('dice',17.821,8.29,.005,-.223,1.12,{die:'0e4e60'});
 draw('dice',15.282,8.18,.004,.128,.92)
}

