// Join independent Blender exports without changing any existing mesh offset.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
module.exports=function packArt(){
 const buf=[],pack={models:{},levels:{},palette:{}};
 let offset=0;
 for(const key of ['Patrol','Mail']){
  const file=path.resolve(__dirname,'../art',key),doc=JSON.parse(fs.readFileSync(file+'.json')),raw=fs.readFileSync(file+'.hg');
  Object.assign(pack.palette,doc.palette);
  for(const key of ['models','levels'])for(const [name,items] of Object.entries(doc[key])){
   assert(!pack[key][name],name);
   pack[key][name]=items.map(([c,p,v,t])=>{
    assert.ok(p>=0&&p+12+9*v+6*t<=raw.length&&v===raw.readUInt32LE(p),name);
    return [c,p+offset,v,t]
   })
  }
  buf.push(raw);offset+=raw.length
 }
 return {pack,bytes:Buffer.concat(buf)}
}
