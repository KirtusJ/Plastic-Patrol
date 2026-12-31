// Offline board, run, progression and save invariants. Real rules in both missions.
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=['backend','gates','tactics','desk'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n');
new Function('fs','assert',src+'\n('+test.toString()+')()')(fs,assert);
function test(){
 const plain=startState(false,0),fresh=startState(false,1);
 assert.equal(cols,19);let open=0,pairs=0;
 const metric=(u,v)=>Math.abs(u.i-v.i)+Math.abs(u.j-v.j);
 const size=cols*7;
 for(let k=0;k<size;k++){
  const [i,j]=fromKey(k);assert.equal(keyAt(i,j),k);
  if(!terrain(i,j))continue;
  const unit={i,j,kind:'captain',side:0,hp:9};open++;
  const paths=routeMap({units:[unit]},unit,false);
  assert.equal(paths.size,96);
  for(let [dest,path] of paths){
   let a=unit;
   for(const z of path){
    const b=square(...fromKey(z));assert.equal(metric(a,b),1);assert.ok(terrain(b.i,b.j));a=b
   }
   assert.equal(path.at(-1),dest);pairs++;
   assert.equal(taxicab(unit,a),metric(unit,a));
   assert.equal(dist2(unit,a),(a.i-unit.i)**2+(a.j-unit.j)**2)
  }
 }
 function heuristic(state,variant){
  const enemies=alive(state,1),allies=alive(state,0),lock=siegeUnit(state)?.lock;
  let mark=mailGoals[state.stage]||[siegeUnit(state)?.i,siegeUnit(state)?.j];
  if(pendingRail(state))mark=[crossing(state.stage),3];
  const options=[{score:.5,cmd:{type:'end'}}];
  for(const u of allies.filter(x=>x.ap)){
   const current=danger(lock,u.i,u.j);
   if(u.kind==='radio'&&available(u,state)&&allies.some(v=>v.max-v.hp>=3))options.push({score:105,cmd:{id:u.id,type:'aid'}});
   for(const v of enemies){
    const special=u.kind!=='radio'&&available(u,state);
    if(reason(u,v,special))continue;
    const damageNow=damage(u,v,special),score=51+damageNow*3+(v.hp<=damageNow?26:0)+(v.kind==='rook'?54:0)+(pendingRail(state)&&same(v,...mark)?40:0);
    options.push({score,cmd:{id:u.id,type:'fire',target:v.id,special}})
   }
   const map=routeMap(state,u),goal=square(...mark);
   let target=goal;
   if(u.id%2===0&&state.stage===0&&variant%2)target=square(9,5);
   if(u.id%2===1&&state.stage===1&&variant%3===1)target=square(14,1);
   // Shortest distance to the current station from either track bank.
   function budget(x){
    if((x.j-3)*(target.j-3)<0)return Math.min(...[4,9,14].map(k=>Math.abs(k-x.i)+Math.abs(k-target.i)))+Math.abs(x.j-target.j);
    return metric(x,target)
   }
   for(const [key,path] of map){
    const [i,j]=fromKey(key),risk=danger(lock,i,j),p={i,j};
    let score=(budget(u)-budget(p))*5+(cover(p)?1.8:0)+Math.sin(key+variant*1.817+u.id)*variant*.57+(i-u.i)*.2;
    if(same(goal,i,j)&&!pendingRail(state))score=91;
    if(j===3)score-=4;
    if(pendingRail(state)&&u.j===3&&u.i===crossing(state.stage))score+=126;
    if(variant<6)score+=(current-risk)*11;
    if(state.kits.some(a=>a[0]===i&&a[1]===j)&&u.max-u.hp>3)score+=47;
    options.push({score,cmd:{id:u.id,type:'move',i,j}})
   }
  }
  options.sort((a,b)=>b.score-a.score);
  return options[0].cmd
 }
 const outcomes=[];let best=999;
 for(const hard of [false,true])for(let variant=0;variant<10;variant++){
  let s=startState(hard,1),route=[],history=[],salvos=0,locks=0,trains=0,blocked=0,saved=null,travel=null;
  for(let n=0;n<140&&!s.end;n++){
   let cmd=heuristic(s,variant),r=resolveOrder(s,cmd);assert.ok(r,JSON.stringify(cmd));
   assert.deepEqual(resolveOrder(clone(s),cmd),r);
   if(r.s.stage!==s.stage)history.push([r.s.stage,r.s.turn]);
   for(const q of r.fx){
    if(q.type==='train'){
     assert.ok(!occupant(r.s,crossing(q.signal),3));
     trains++;if(!travel)travel={before:s,cmd}
    }
    if(q.type==='lock'){locks++;saved??=r.s}
    if(q.siege)salvos++;
   }
   if(pendingRail(r.s))blocked++;
   s=r.s;route.push(cmd);
   for(const u of s.units.filter(v=>v.hp)){
    assert.ok(terrain(u.i,u.j));assert.equal(u.id,occupant(s,u.i,u.j).id);
    assert.ok(u.hp>0&&u.hp<=u.max&&u.ap>=0&&u.ap<=2)
   }
  }
  outcomes.push({variant,hard,stage:s.stage,turn:s.turn,end:s.end,remaining:alive(s,0).length,orders:route.length,trains,locks,salvos,blocked,history});
  if(s.end==='victory'){
   assert.equal(trains,3);assert.ok(!siegeUnit(s));
   if(!hard&&route.length<best&&saved){
    best=route.length;
    fs.writeFileSync('checks/mail-orders.json',JSON.stringify({route,saved,travel},null,1))
   }
  }
 }
 let hold=startState(false,1);for(let i=0;i<40&&!hold.end;i++)hold=resolveOrder(hold,{type:'end'}).s;
 const a=resolveOrder(plain,{type:'move',id:0,i:1,j:3});assert.ok(a);assert.equal(cols,11);
 const win=outcomes.filter(v=>v.end==='victory');
 fs.writeFileSync('checks/mail.json',JSON.stringify({pairs,open,hold:hold.end,outcomes},null,1));
 console.log(open,pairs,win.length,'won',win.filter(w=>w.hard).length,'veteran',best,'shortest',hold.end);
 console.log(outcomes.map(d=>[d.variant,d.hard?'Vet':'Reg',d.stage,d.turn,d.end,d.remaining,d.locks,d.salvos].join(' ')).join('\n'));
 assert.ok(best<999)
}
