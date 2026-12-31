// Sample real Heliograph base vertices through the shipping march motion.
const fs=require('fs'),a=require('node:assert/strict'),read=n=>fs.readFileSync(n,'utf8');
const play=read('src/play.js'),shader=read('src/heliograph.js');
const {pack:{models:mm},bytes:buf}=require('../src/pack.cjs')();
const code=['backend','gates','tactics','desk'].map(n=>read('src/'+n+'.js')).join('\n')+
 shader.slice(shader.indexOf('const TAU'),shader.indexOf('function color3'))+
 play.slice(play.indexOf('function nearer'),play.indexOf('function buildMarkers'));
new Function('fs','assert','mm','buf',code+'\n('+run.toString()+')()')(fs,a,mm,buf);
function run(){
 let vertices=role=>mm[role].flatMap(([c,m,n])=>Array.from({length:n},(_,i)=>[0,2,4].map(d=>buf.readInt16LE(m+12+9*i+d)/1024)));
 let bases=Object.fromEntries(['captain','radio','rocket','rifle','rook','hull'].map(n=>[n,vertices(n).filter(v=>v[2]<.072)]));
 let results={};
 const state=startState(false,1),stageOnScreen=0;
 globalThis.state=state;globalThis.stageOnScreen=0;globalThis.cue=null;globalThis.now=0;
 let blocks=[],listing=[];
 const submit=(name,x,y,z,a=0,s=1,paint=null,tilt=0,roll=0)=>listing.push({name,x,y,z,paint,matrix:Array.from(transform(a,s,tilt,roll))});
 desk({submit});
 for(const [i,j] of state.kits)submit('medkit',...atCell(i,j),.144,1.03);
 for(const u of state.units){
  const [x,y,z]=atCell(u.i,u.j);
  submit(modelOf(u),x,y,z+.009,u.angle,1.085,u.side?tanPaint:armyPaint)
 }
 const ref=JSON.stringify(listing,null,1);
 if(process.argv.includes('--capture'))fs.writeFileSync('art/MailScene.json',ref);
 else assert.equal(ref,fs.readFileSync('art/MailScene.json','utf8'));
 desk({submit(name,x,y,z,a=0,s=1){if(['atlas','fieldbook','cards','ruler','creek','crate','sandbags','dice','wireless','roll','pencil'].includes(name))blocks.push({name,x,y,z,a,s})}});
 function surface(x,y){
  if(Math.abs(y)<.98&&[-10,0,10].some(t=>Math.abs(x-t)<.97))return .215;
  if(Math.abs(y-5)<2.006&&Math.min(Math.abs(x+10),Math.abs(x-12))<3.006||Math.abs(y+5)<2.006&&Math.abs(x)<3.006)return .316;
  return .003
 }
 let events=0,points=0,bad=[],worst=0,heading=[],all=[],tally={};
 for(let i=0;i<19;i++)for(let j=0;j<7;j++)if(terrain(i,j)){
  for(let [x,y] of [[i+1,j],[i,j-1],[i-1,j],[i,j+1]])if(terrain(x,y)){
    for(let role of ['captain','radio','rocket','rifle','rook','hull']){
     if(role==='hull')continue;
     let v={a:atan2(x-i,y-j),role:role==='hull'?'tank':role};
     globalThis.visuals=new Map([[1,v]]);globalThis.cue={type:'march',id:1,cells:[[i,j],[x,y]],length:1,last:-1};
     globalThis.cueStart=0;globalThis.fieldSound={fx(){}};globalThis.nextCue=()=>{};globalThis.rerender=()=>{};
     let deepest=0;
     for(let t=0;t<=24;t++){
      globalThis.now=t/24;animateCue();
      const mat=transform(v.a,role==='hull'?.914:1.085,v.tilt,v.roll);
      const base=bases[role];
      for(let k=0;k<base.length;k+=role==='hull'?23:4){
       const [a,b,c]=base[k],X=v.x+a*mat[0]+b*mat[3]+c*mat[6],Y=v.y+a*mat[1]+b*mat[4]+c*mat[7],Z=v.z+v.lift+a*mat[2]+b*mat[5]+c*mat[8];
       const gap=surface(X,Y)-Z;points++;
       if(gap>deepest)deepest=gap
      }
     }
     if(deepest>.006)bad.push({role,i,j,x,y,deepest});
     events++;worst=Math.max(worst,deepest)
    }
  }
 }
 for(let role of ['rifle','captain','radio','rocket','rook']){
  let pts=vertices(role).filter(([x,y,z])=>z>1.12&&hypot(x,y)>.739);
  for(let i=0;i<19;i++)for(let j=0;j<7;j++)if(terrain(i,j)){
   const [x,y,z]=atCell(i,j);
   for(let b of blocks.filter(q=>q.name==='dice'&&hypot(q.x-x,q.y-y)<3)){
    for(let k=0;k<24;k++){
     let angle=k*PI/12;
     if(typeof safeFacing==='function')angle=safeFacing(x,y,z,angle,role);
     let M=transform(angle,1.085);
     for(let [u,v,w] of pts){
      let X=x+M[0]*u+M[3]*v-b.x,Y=y+M[1]*u+M[4]*v-b.y,Z=z+w*1.085;
      if(Z>b.z&&Z<b.z+1.65*b.s&&Math.abs(X*cos(b.a)+Y*sin(b.a))<.82*b.s&&Math.abs(-X*sin(b.a)+Y*cos(b.a))<.82*b.s){
       heading.push({i,j,k,role});break
      }
     }
    }
   }
  }
 }
 console.log('Base penetrations',bad.length,'/',events,'paths',points,'tests. Worst',worst,bad.slice(0,3));
 console.log('Weapon/die conflicts',heading.length,heading.slice(0,5));
 fs.writeFileSync('checks/mail-footing.json',JSON.stringify({events,points,worst,bad,heading},null,1))
}
