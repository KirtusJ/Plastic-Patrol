// Offline build. Standard Node only. Embed the immutable Blender pack and
// the actual Wasm binaries. No Python, HTTP server or runtime imports.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.dirname(__dirname);
const read=n=>fs.readFileSync(path.join(__dirname,n),'utf8').replace(/^\uFEFF/,'').replaceAll('\r\n','\n');
const bytes=n=>fs.readFileSync(path.join(root,n)).toString('base64');
const between=(src,a,b)=>{
 const i=src.indexOf(a),j=src.indexOf(b,i);
 assert.ok(i>=0&&j>i,'Heliograph source mismatch '+a);return src.slice(i,j)
};
function validator(){
 const body=read('upstream/render.txt').split('# Camera coordinates')[0];
 const result=[];
 for(const fn of body.split('\nfn ').slice(1)){
  const name=fn.split('(')[0],vars=new Set(),pointers={};
  assert.ok(['hg_shape','helio_validate'].includes(name));
  const lines=['case "start":'];
  for(let line of fn.split('\n').slice(1)){
   line=line.trim();if(!line||line.startsWith('#'))continue;
   if(line.startsWith('link ')){lines.push('case "'+line.slice(5)+'":');continue}
   if(line.includes('->')){
    const [cond,dest]=line.split('->');
    lines.push((cond?'if ('+cond.slice(3).trim()+') ':'')+'{ pc="'+dest.trim()+'";continue; }');continue
   }
   if(line.startsWith('return ')){lines.push(line+';');continue}
   const ref=/^(\w+): (\w+)\[\] = m \+ (\w+)$/.exec(line);
   if(ref){const [,id,type,index]=ref;pointers[id]={u32:['Uint32',4],i16:['Int16',2],u16:['Uint16',2]}[type];
    vars.add(id);lines.push(id+'=m+'+index+';');continue}
   line=line.replace(/: [iu]\d+/g,'').replace(/(\w+)\[(\d+)\]/g,(_,a,i)=>{
    const [method,stride]=pointers[a];return 'data.get'+method+'('+a+'+'+(i*stride)+',true)'
   }).replace('hg_shape(m, len)','hg_shape(data, m, len)');
   vars.add(line.split(' ')[0]);lines.push(line+';')
  }
  result.push('function '+name+'(data,m,len){let '+[...vars].sort().join(',')+',pc="start";while(true){switch(pc){\n'+lines.join('\n')+'\n}}}')
 }
 assert.equal(result.length,2);return result.join('\n')
}
function adapt(){
 const src=read('upstream/gl.js'),part=(a,b)=>between(src,a,b);
 const common=part('const MAP=','const geometryVertex=')+part('const layersVertex=','const layersFragment=')+part('function program(','export class HeliographGL');
 // Convert Heliograph's tightly packed 9-byte disk format once. ANGLE can
 // fetch aligned signed words directly and avoid shader-side byte joins.
 const bind=part('    bindGeometry(','    draw(framePtr').replace('size>=128','size>=1024')
 .replace(/            \/\/ Byte attributes[\s\S]*?(?=            e\.indices=)/,`            g.enableVertexAttribArray(0);g.enableVertexAttribArray(1);
            g.vertexAttribPointer(0,4,g.SHORT,false,12,0);
            g.vertexAttribPointer(1,4,g.BYTE,true,12,8);
`)
 .replace('g.bufferData(g.ARRAY_BUFFER,b,g.STATIC_DRAW,m+12,v*9);',`const aligned=new Uint8Array(v*12);
        for(let i=0,j=0;i<v*9;i+=9,j+=12){
          const a=e.data;
          aligned[j]=a[i];aligned[j+1]=a[i+1];aligned[j+2]=a[i+2];aligned[j+3]=a[i+3];
          aligned[j+4]=a[i+4];aligned[j+5]=a[i+5];
          aligned[j+8]=a[i+6];aligned[j+9]=a[i+7];aligned[j+10]=a[i+8]
        }
        g.bufferData(g.ARRAY_BUFFER,aligned,g.STATIC_DRAW);`);
 return common+read('heliograph.js')
  .replace('// @HG_BIND',()=>bind)
}
function main(){
 const {pack,bytes:geometry}=require('./pack.cjs')();
 const backend=read('backend.js');
 for(const n of ['field','bridge']){
  const blob=bytes('src/backend/'+n+'.wasm');assert.ok(backend.includes(blob),'Re-link '+n);
  assert.equal(WebAssembly.Module.imports(new WebAssembly.Module(Buffer.from(blob,'base64'))).length,0)
 }
 const source=[validator(),'const modelPack='+JSON.stringify(pack)+';','const mesh64="'+geometry.toString('base64')+'";',adapt(),backend,...['gates','tactics','audio','desk','cabinet','play'].map(f=>read(f+'.js'))].join('\n').replace('@@SCORE@@',()=>bytes('art/Tape Creek.mp3'));
 new Function(source);
 const html=read('index.html').replace('/*STYLE*/',()=>read('style.css')).replace('/*SCRIPT*/',()=>source);
 const out=process.argv[2]||path.join(root,'outputs/Plastic Patrol.html');
 fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,html);
 console.log(path.basename(out),Buffer.byteLength(html),'bytes')
}
main();

