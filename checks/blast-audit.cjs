const fs=require('node:fs'),assert=require('node:assert/strict');
const load=()=>['backend','gates','tactics','desk'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n');
const audit=()=>{
 const result=[];
 for(const map of [0,1])for(const veteran of [false,true]){
  startState(veteran,map);
  const d={map,veteran,tests:0,oldExposure:0,newExposure:0,oneMoveEscapes:0,openCenters:0,minExits:99,normal:[],legacy:[]};
  const power=8+Number(veteran);
  for(let y=0;y<7;y++)for(let x=0;x<cols;x++){
   if(!terrain(x,y))continue;
   const lock={i:x,j:y,power,glance:true},old={i:x,j:y,power};
   const s={units:[],next:0},a=addUnit(s,'captain',x,y);
   const escape=[...routeMap(s,a)].filter(([k])=>!danger(lock,...fromKey(k)));
   d.openCenters++;d.minExits=Math.min(escape.length,d.minExits);d.oneMoveEscapes+=+(escape.length>0);
   for(let i=0;i<cols;i++)for(let j=0;j<7;j++){
    const value=danger(lock,i,j),legacy=danger(old,i,j),dx=Math.abs(i-x),dy=Math.abs(j-y);
    assert.equal(value,Math.max(dx,dy)>1?0:dx&&dy?power-5:dx+dy?power-3:power);
    assert.equal(legacy,Math.max(dx,dy)>1?0:dx+dy?power-3:power);
    if(terrain(i,j)){d.oldExposure+=legacy;d.newExposure+=value}
    d.tests++;
   }
  }
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
   const args={i:4,j:2,power};
   d.normal.push(danger({...args,glance:true},4+i,2+j));d.legacy.push(danger(args,4+i,2+j))
  }
  result.push(d)
 }
 return result
}
let report=new Function('assert',load()+'\nreturn ('+audit.toString()+')()')(assert);
console.log(report);fs.writeFileSync('checks/blast-audit.json',JSON.stringify(report,null,1))
