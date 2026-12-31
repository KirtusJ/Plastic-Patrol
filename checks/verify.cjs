// Verify this release without overwriting recorded playtests or the checked-in game.
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {execFileSync}=require('node:child_process'),assert=require('node:assert/strict');
const hash=b=>require('node:crypto').createHash('sha256').update(b).digest('hex');
const root=path.resolve(__dirname,'..');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'plastic-patrol-'));
const read=p=>fs.readFileSync(path.join(dir,p));
const json=p=>JSON.parse(read('checks/'+p+'.json'));
const run=p=>execFileSync(process.execPath,[p],{cwd:dir,windowsHide:true,stdio:'pipe'});
try{
  for(const d of ['art','src','checks'])fs.cpSync(path.join(root,d),path.join(dir,d),{recursive:true});
  run('src/build.cjs');
  const name='outputs/Plastic Patrol.html',game=read(name),sha=hash(game);
  assert.equal(sha,hash(fs.readFileSync(path.join(root,name))),'Game differs from the checked-in build');
  console.log('Offline build',game.length,sha);
  for(const test of ['blast-audit','mail','stations','visibility','footing','mail-footing']){
    run('checks/'+test+'.cjs');
    console.log('Passed',test);
  }
  const blast=json('blast-audit'),mail=json('mail'),station=json('stations');
  assert.equal(blast.reduce((n,x)=>n+x.tests,0),34888);
  assert.equal(mail.pairs,9312);
  assert.equal(mail.hold,'defeat');
  assert.equal(mail.outcomes.filter(x=>x.end==='victory').length,13);
  assert.equal(station.scenarios.length,6);
  assert.ok(station.trainBlocks&&station.sightReset&&station.victoryLockRemoved);
  assert.equal(station.delivered,1);
  for(const name of ['footing','mail-footing'])assert.deepEqual(json(name).bad,[]);
  const rows=fs.readFileSync(path.join(root,'docs/1080p.csv'),'utf8').trim().split(/\r?\n/).slice(1);
  assert.equal(rows.length,6);
  const tags=new Set();
  let total=0,hitches=0;
  for(const row of rows){
    const [tag,scene,mode,seconds,frames,fps,median,p95,p99,worst,over25,over100,digest]=row.split(',');
    assert.match(tag,/^[a-zA-Z]+$/);tags.add(tag);
    const sample=json('native/'+tag),f=sample.frames;
    assert.equal(digest,sha);assert.equal(sample.hash,sha);
    assert.equal(sample.scene,scene);assert.equal(sample.mode,mode);assert.equal(sample.secs,+seconds);
    assert.ok(sample.unchanged&&!sample.glError&&!sample.errors.length);
    assert.equal(f.length,+frames);
    assert.ok(f.every(r=>r[9]===1&&r[10]===1920&&r[16]===1080));
    const times=f.slice(1).map((r,i)=>r[0]-f[i][0]).sort((a,b)=>a-b);
    const q=n=>+times[Math.floor(times.length*n)].toFixed(2);
    assert.deepEqual([q(.5),q(.95),q(.99),+times.at(-1).toFixed(2)],[+median,+p95,+p99,+worst],tag);
    assert.equal(+(1000*times.length/(f.at(-1)[0]-f[0][0])).toFixed(2),+fps);
    assert.equal(times.filter(x=>x>25).length,+over25);
    assert.equal(times.filter(x=>x>=100).length,+over100);
    total+=times.length;hitches+=+over100;
  }
  assert.equal(tags.size,6);assert.equal(total,16249);assert.equal(hitches,2);
  console.log('Verified six recorded runs,',total,'intervals,',hitches,'at least 100 ms.');
}finally{
  if(path.dirname(dir)===path.resolve(os.tmpdir())&&path.basename(dir).startsWith('plastic-patrol-')){
    fs.rmSync(dir,{recursive:true,force:true});
  }
}
