// Deterministic ZIP using the standard Node library. Run from the project root.
'use strict';
const fs=require('node:fs'),z=require('node:zlib'),assert=require('node:assert/strict');
const sha=b=>require('node:crypto').createHash('sha256').update(b).digest('hex');
const name='outputs/Plastic Patrol - Night Mail Kit.zip';
const files=['README.md','REVIEW.md','NOTICE.md','CITATION.cff','CHANGELOG.md','.gitignore','.gitattributes','outputs/Tape Creek.blend','outputs/Night Mail.blend','outputs/Night Mail.png','outputs/Big Red.png','outputs/Plastic Patrol.html',
 'outputs/Patrol Preview.mp4','outputs/Performance.html','outputs/Native traces.csv'];
for(const root of ['src','art','checks','docs','brand']){
 for(const ent of fs.readdirSync(root,{recursive:true,withFileTypes:true})){
  if(!ent.isFile())continue;
  const path=require('node:path'),rel=path.relative('.',path.join(ent.parentPath,ent.name)).replaceAll('\\','/');
  if(/(?:field\.o$|__pycache__|\.pyc$|\.blend\d+$|\.sqlite-(?:wal|shm|journal)$|\.DS_Store|\.tmp$)/i.test(rel))continue;
  files.push(rel)
 }
}
assert.deepEqual(files.filter(p=>p.endsWith('.py')),['src/browser_bridge.py']);
const game=fs.readFileSync('outputs/Plastic Patrol.html'),report=fs.readFileSync('outputs/Performance.html');
assert.ok(report.includes(sha(game))&&report.includes(game.toString('base64')),'Regenerate the frame viewer');
assert.ok(JSON.parse(fs.readFileSync('checks/Verified.json')).ok);
const local=[],directory=[],manifest=[];
let offset=0;
function add(p,raw){
 const label=Buffer.from(p),zip=z.deflateRawSync(raw,{level:6}),crc=z.crc32(raw);
 assert.ok(z.inflateRawSync(zip).equals(raw),p);
 const hdr=Buffer.alloc(30);
 hdr.writeUInt32LE(0x04034b50);hdr.writeUInt16LE(20,4);hdr.writeUInt16LE(0x800,6);hdr.writeUInt16LE(8,8);
 hdr.writeUInt16LE((46<<9)|(12<<5)|31,12);
 hdr.writeUInt32LE(crc,14);hdr.writeUInt32LE(zip.length,18);hdr.writeUInt32LE(raw.length,22);
 hdr.writeUInt16LE(label.length,26);
 const central=Buffer.alloc(46);
 central.writeUInt32LE(0x02014b50);central.writeUInt16LE(20,4);hdr.copy(central,6,4,30);
 central.writeUInt32LE(offset,42);
 local.push(hdr,label,zip);directory.push(central,label);
 offset+=hdr.length+label.length+zip.length;
}
for(const p of files.sort()){
 const b=fs.readFileSync(p);add(p,b);manifest.push(sha(b)+'  '+p)
}
add('SHA256SUMS',Buffer.from(manifest.join('\n')+'\n'));
const central=Buffer.concat(directory),end=Buffer.alloc(22);
end.writeUInt32LE(0x06054b50);end.writeUInt16LE(files.length+1,8);end.writeUInt16LE(files.length+1,10);
end.writeUInt32LE(central.length,12);end.writeUInt32LE(offset,16);
const archive=Buffer.concat([...local,central,end]);
fs.writeFileSync(name,archive);console.log(name,files.length+1,'files',archive.length,'bytes',sha(archive));
