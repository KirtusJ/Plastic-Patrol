// Run the shipping resolver, with no animation timing or DOM.
const fs=require('fs'),assert=require('node:assert/strict');
const files=['backend','gates','tactics','desk'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n');
new Function('require','fs','assert',files+'\n('+check.toString()+')()')(require,fs,assert);
function check(){
 let total=0,examined=0;
 for(let j=0;j<7;j++)for(let i=0;i<11;i++){
  if(!terrain(i,j))continue;
  let a=addUnit({units:[],next:0},'captain',i,j);
  let open={units:[a]};
  for(let [k,path] of routeMap(open,a,false)){
   let start=a;
   for(let t of path){
    let [x,y]=fromKey(t);assert.ok(terrain(x,y));assert.equal(taxicab(start,{i:x,j:y}),1);
    start={i:x,j:y};
   }
   assert.equal(k,path.at(-1));examined++;
  }
  const count=routeMap(open,a,false).size;
  if(!total)total=count+1;
  assert.equal(count,total-1)
 }
 console.log(total,'connected free spaces,',examined,'ordered paths verified');
 for(const [name,b] of Object.entries(gates)){
  for(let i=0;i<100;i++)assert.equal(permits(name,i),i<=b[2]-1);
  for(let i of [-1,.1,NaN,4294967295])assert.equal(permits(name,i),false);
 }
 let s=startState();
 assert.equal(resolveOrder(s,{type:'fire',id:0,target:0}),null);
 assert.equal(resolveOrder(s,{type:'move',id:0,i:5,j:4}),null);
 assert.equal(resolveOrder(s,{type:'move',id:0,i:0,j:3}),null);
 assert.equal(resolveOrder(s,{type:'move',id:0,i:12,j:4}),null);
 assert.equal(resolveOrder(s,{type:'move',id:0,i:3,j:4}),null);
 let test=resolveOrder(s,{type:'fire',id:0,target:3});
 assert.equal(test.s.units[0].ap,1);
 assert.equal(resolveOrder(test.s,{type:'fire',id:0,target:3}),null);
 assert.equal(resolveOrder(test.s,{type:'fire',id:0,target:3,special:true}),null);
 assert.equal(resolveOrder(test.s,{type:'move',id:3,i:2,j:3}),null);
 let hold=startState();for(let i=0;i<25&&!hold.end;i++)hold=resolveOrder(hold,{type:'end'}).s;
 assert.equal(hold.end,'defeat');console.log('No orders → defeated in',hold.turn,'turns');
 function AI(s,bridge=1,variant=0){
  const friend=alive(s,0).filter(u=>u.ap),foe=alive(s,1),hurt=alive(s,0).filter(u=>u.max-u.hp>=3);
  if(!friend.length)return {type:'end'};
  const destinations=[[3,0],[6,bridge],[8,3],[10,0],[8,1]];
  const [gi,gj]=destinations[s.stage];
  const actions=[{type:'end',score:.1}];
  for(let u of friend){
   if(u.kind==='radio'&&available(u,s)&&hurt.length)actions.push({type:'aid',id:u.id,score:83+hurt.length*8});
   for(let v of foe){
    if(reason(u,v))continue;
    const special=available(u,s)&&u.kind!=='radio'&&(u.kind!=='rocket'||v.kind==='tank'||s.stage!==2);
    let k=damage(u,v,special);
    let score=36+k*3+(v.hp<=k?29:0)+(v.kind==='tank'?26:0)+(u.kind==='captain'?6:0);
    actions.push({id:u.id,type:'fire',target:v.id,special,score})
   }
   let map=routeMap(s,u);
   for(let [k,path] of map){
    let [i,j]=fromKey(k);
    let target={i:gi,j:gj};
    if(s.stage===2&&u.kind==='rocket')target=foe.find(a=>a.kind==='tank');
    if(s.stage<=1&&bridge===5&&u.id===1)target={i:6,j:5};
    let gain=taxicab(u,target)-taxicab({i,j},target);
    let score=gain*3+(cover({i,j})?1:0)+((u.i<=4&&i>=5)?2:0);
    if(s.stage===0&&i===3&&j===0||s.stage===1&&i===6&&j===bridge||s.stage===3&&i===10&&j===0)score=73;
    if(s.stage===4&&onAtlas(u)&&!onAtlas({i,j}))score=-10;
    if(s.stage===1&&i===6&&j!==bridge)score=-100;
    if(s.stage===0&&u.kind==='radio')score+=4;
    if(variant)score+=Math.sin(i*7+j*5+variant*3+u.id)*2;
    actions.push({type:'move',i,j,id:u.id,score})
   }
  }
  actions.sort((a,b)=>b.score-a.score);let act=actions[0];delete act.score;return act
 }
 let wins=0,logs=[];
 for(let hard of [false,true])for(let bridge of [1,5])for(let variant=0;variant<5;variant++){
  let s=startState(hard),commands=[],history=[],idx=0;
  while(!s.end&&idx++<150){
   let cmd=AI(s,bridge,variant);
   let result=resolveOrder(s,cmd);
   assert.ok(result,JSON.stringify(cmd));
   assert.deepEqual(result,resolveOrder(s,cmd));let next=result.s;
   for(const u of next.units){
    assert.ok(terrain(u.i,u.j));
    if(u.hp)assert.equal(occupant(next,u.i,u.j).id,u.id);
    assert.ok(u.ap>=0&&u.ap<=2);assert.ok(u.hp>=0&&u.hp<=u.max)
   }
   assert.equal(s.flags&next.flags,s.flags);assert.ok(next.stage>=s.stage);
   if(next.stage!==s.stage)history.push([next.stage,next.turn]);
   commands.push(cmd);s=next;
  }
  const summary={hard,bridge,variant,turn:s.turn,stage:s.stage,end:s.end,remaining:alive(s,0).map(a=>a.hp),history};
  logs.push(summary);
  if(!variant)console.log(summary);
  if(s.end==='victory'){
   wins++;
   if(!hard&&!variant)fs.writeFileSync('checks/orders-'+bridge+'.json',JSON.stringify(commands,null,1))
  }
 }
 console.log('Scripted wins',wins,'/',logs.length);
 fs.writeFileSync('checks/trials.json',JSON.stringify(logs,null,1));
 assert.ok(wins>0)
}
