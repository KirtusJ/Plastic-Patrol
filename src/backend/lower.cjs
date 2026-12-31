// Lower the byte-only HB03 dispatcher to structured Wasm. No general VM.
// All values on this input domain fit i32. Reject unhandled ops, memory
// accesses beyond the packet, and loops except a shared terminal return.
const assert=require('node:assert/strict');
module.exports=function lower(data){
 assert.equal(data.subarray(0,8).toString('hex'),'4842303300000001');assert.equal(data.at(-1),255);
 let i=8,labels=0;
 const code=[],byte=()=>{assert.ok(i<data.length-1);return data[i++]};
 const reg=k=>'(local.get $r'+k+')',imm=k=>'(i32.const '+k+')';
 const set=(x,v)=>'(local.set $r'+x+' '+v+')';
 const test=(op,l,r)=>'(i32.'+op+' '+l+' '+r+')';
 const branch=(n,v)=>{
  if(n>=labels)return '(br_if $b'+n+' '+v+')';
  assert.equal(code[code.indexOf(') ;; b'+n)+1],'(return (i32.const 0))');
  return '(if '+v+' (then (return (i32.const 0))))'
 };
 while(i<data.length-1){
  const a=byte(),op=a>>4,v=a&15;
  let t;
  if(a===2)t=') ;; b'+labels++;
  else if(a===3){const n=byte();assert.ok(n>=labels);t='(br $b'+n+')'}
  else if(op===1)t='(return '+reg(v)+')';
  else if(op===2)t=set(v,imm(byte()));
  else if(op===3)t=set(v,imm(((byte()|byte()<<8)<<16)>>16));
  else if(op===4||op===14){let x=byte();t=branch(byte(),test(op===14?'eq':'ne',reg(v),imm(x)))}
  else if(a===134)t='(return '+imm(byte()<<24>>24)+')';
  else if(a===168){
   const xy=byte(),k=byte();assert.ok(!(xy&15)&&k<8);t=set(xy>>4,'(local.get $p'+k+')')
  }else if(op===12){
   const xy=byte(),x=xy>>4,y=xy&15;assert.ok(v<=7);
   t=branch(byte(),test(['lt_s','le_s','eq','ne','eq','ne','lt_s','ge_s'][v],reg(x),v>=4?imm(y):reg(y)))
  }else{
   const inst={144:'add',145:'sub',146:'mul',150:'or',159:'eq',208:'add',210:'shl',212:'mul'}[a];
   assert.ok(inst,'Unexpected HB03 operation '+a);
   const xy=byte(),z=byte();
   t=set(xy>>4,test(inst,reg(xy&15),op===13?imm(z):reg(z)))
  }
  code.push(t)
 }
 const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 return '(func (export "dispatch") '+seq(8,i=>'(param $p'+i+' i32)')+'(result i32)\n'+
  seq(15,i=>'(local $r'+(i+1)+' i32)')+'\n'+seq(labels,i=>'(block $b'+(labels-i-1)+'\n')+
  code.join('\n')+'\nunreachable)'
};

