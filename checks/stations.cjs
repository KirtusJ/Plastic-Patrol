const fs=require('node:fs'),assert=require('node:assert/strict');
const body=['backend','gates','tactics','desk'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n');
new Function('fs','assert',body+'\n('+test.toString()+')()')(fs,assert);
function test(){
 const scenarios=[];
 for(const stage of [0,1,3])for(const side of [0,1]){
  const s={...startState(false,1),stage,units:[],next:0};dockTrain(s);
  const x=crossing(stage),main=addUnit(s,'captain',...mailGoals[stage]);
  let v=addUnit(s,side?'sentry':'radio',x,3,side);
  let fx=[];checkMission(s,fx);assert.equal(s.stage,stage);
  assert.ok(pendingRail(s));assert.equal(fx.length,0);
  // Step off the ticket. At this point only the latch can release the train.
  main.i--;checkMission(s,fx);assert.equal(s.stage,stage);
  if(side)v.hp=0;else v.j=2;
  checkMission(s,fx);assert.equal(s.stage,stage+1);assert.equal(fx.filter(q=>q.type==='train').length,1);
  checkMission(s,fx);assert.equal(fx.filter(q=>q.type==='train').length,1);
  scenarios.push({stage,side,stop:engineStop,latched:true})
 }
 let s=startState(false,1);
 const pair=[{i:1,j:2},{i:1,j:4}];
 assert.equal(clearShot(...pair),false);
 s.stage=1;dockTrain(s);assert.equal(clearShot(...pair),true);
 s.stage=0;dockTrain(s);assert.equal(clearShot(...pair),false);
 let old=JSON.parse(fs.readFileSync('checks/red.json')).ready;
 let s1=resolveOrder(old,{type:'move',id:0,i:8,j:0}).s;
 let s2=resolveOrder(s1,{type:'move',id:0,i:10,j:0}).s;
 let s3=resolveOrder(s2,{type:'end'}).s,r=resolveOrder(s3,{type:'end'});
 assert.equal(r.s.end,'victory');assert.ok(!r.fx.some(q=>q.type==='lock'));assert.ok(!siegeUnit(r.s)?.lock);
 const extra=JSON.parse(fs.readFileSync('checks/mail-orders.json'));
 let board=startState(false,1),turns=0,locks=0,delivered=0;
 for(const c of extra.route){
  let next=resolveOrder(board,c);assert.ok(next);
  if(c.type==='end')turns++;
  locks+=next.fx.filter(q=>q.type==='lock').length;delivered+=next.fx.filter(q=>q.type==='delivery').length;board=next.s
 }
 assert.equal(delivered,1);assert.equal(board.end,'victory');
 const results={scenarios,trainBlocks:true,sightReset:true,victoryLockRemoved:true,locks,turns,delivered};
 console.log(results);fs.writeFileSync('checks/stations.json',JSON.stringify(results,null,1))
}
