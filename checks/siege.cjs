// Real resolver, deterministic fixture edge cases and entire player windows.
const fs=require('fs'),assert=require('node:assert/strict');
const game=['backend','gates','tactics','desk'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n');
new Function('fs','assert',game+'\n('+test.toString()+')()')(fs,assert);
function test(){
 const receipt={};
 const end={type:'end'};
 for(const hard of [false,true]){
  const s={...startState(hard),stage:3,next:0,units:[],flags:7,kits:[]};
  const a=addUnit(s,'captain',7,2),b=addUnit(s,'rifle',8,3),c=addUnit(s,'radio',0,0);
  let res=resolveOrder(s,end);
  const marked=res.s,siege=siegeUnit(marked),lock=siege.lock;
  assert.ok(lock);assert.equal(res.fx.filter(q=>q.type==='lock').length,1);
  assert.ok(!res.fx.some(q=>q.type==='fire'));assert.equal(marked.turn,2);
  assert.ok([a,b].some(v=>same(lock,v.i,v.j)));
  assert.ok(!danger(lock,c.i,c.j));assert.equal(lock.power,8+Number(hard));
  const red=clone(marked),after=resolveOrder(red,end);
  assert.deepEqual(red,marked);assert.deepEqual(resolveOrder(clone(red),end),after);
  const fired=after.fx.find(q=>q.siege);
  assert.equal(fired.hits.length,2);
  for(const v of [a,b,c]){
   const n=v.id===c.id?0:same(lock,v.i,v.j)?lock.power:lock.power-5;
   assert.equal(getUnit(after.s,v.id).hp,Math.max(0,v.hp-n));
  }
  assert.ok(!siegeUnit(after.s).lock);
  let reloaded=resolveOrder(after.s,end);
  assert.ok(!reloaded.fx.some(q=>q.siege));
  assert.ok(reloaded.fx.some(q=>q.type==='lock'));
  assert.equal(reloaded.s.units.filter(t=>t.kind==='rook').length,1);
  let escape=marked;
  for(let origin of [a,b]){
   const unit=getUnit(escape,origin.id);
   const keys=[...routeMap(escape,unit).keys()];
   let [i,j]=fromKey(keys.find(k=>!danger(lock,...fromKey(k))));
   escape=resolveOrder(escape,{type:'move',id:unit.id,i,j}).s;
   assert.deepEqual(siegeUnit(escape).lock,lock)
  }
  const clear=resolveOrder(escape,end),miss=clear.fx.find(q=>q.siege);
  assert.ok(miss);assert.equal(miss.hits.length,0);
  assert.deepEqual(miss.target,[lock.i,lock.j]);
  let stop=clone(marked);
  const gun=siegeUnit(stop);gun.hp=1;gun.i=7;gun.j=3;
  const hit=resolveOrder(stop,{type:'fire',id:a.id,target:gun.id});
  assert.equal(getUnit(hit.s,gun.id).hp,0);assert.ok(!getUnit(hit.s,gun.id).lock);
  const next=resolveOrder(hit.s,end);
  assert.equal(siegeUnit(next.s),undefined);assert.ok(!next.fx.some(q=>q.siege||q.type==='lock'));
  receipt[hard?'veteran':'regular']={lock,fired,miss,stopped:true,reloadGap:true,saveRoundTrip:true}
 }
 // Sample every combination of up to two far-bank squares. A live target
 // should get a warning in its exact square with a full player phase to act.
 let placements=0,sides=new Set();
 for(let i=6;i<11;i++)for(let j=0;j<7;j++)if(terrain(i,j)){
  for(let k=6;k<11;k++)for(let l=0;l<7;l++)if(terrain(k,l)&&!(i===k&&j===l)&&!(i===10&&j===0)&&!(k===10&&l===0)){
   let s={...startState(),stage:3,next:0,units:[],flags:7};
   addUnit(s,'captain',i,j);addUnit(s,'radio',k,l);
   const next=resolveOrder(s,end).s;
   const u=siegeUnit(next);sides.add([u.i,u.j].join(','));
   assert.ok(u.lock);assert.equal(occupant(next,u.i,u.j),u);
   assert.equal(occupant(next,u.lock.i,u.lock.j).side,0);
   assert.ok(alive(next,0).every(p=>p.ap===2&&p.hp===p.max));
   placements++
  }
 }
 receipt.placements=placements;receipt.positions=[...sides];
 console.log(placements,receipt.positions,receipt.regular.fired.hits,receipt.veteran.fired.hits);
 fs.writeFileSync('checks/siege.json',JSON.stringify(receipt,null,1))
}
