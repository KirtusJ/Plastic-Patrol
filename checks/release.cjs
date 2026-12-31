// Extract our own archive into an empty working directory. Check every entry
// against SHA256SUMS and prove that the offline rebuild is byte-stable.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const hash=p=>require('node:crypto').createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const archive='outputs/Plastic Patrol - Night Mail Kit.zip';
fs.mkdirSync('work',{recursive:true});
const cwd=fs.mkdtempSync(path.resolve('work/kit-'));
const run=(bin,args)=>{
 const proc=require('node:child_process').spawnSync(bin,args,{cwd,encoding:'utf8',windowsHide:true});
 if(proc.error)throw proc.error;
 assert.equal(proc.status,0,proc.stderr?.slice(-380))
};
run(process.platform==='win32'?'tar.exe':'unzip',process.platform==='win32'?['-xf',path.resolve(archive)]:['-q',path.resolve(archive)]);
const rows=fs.readFileSync(path.join(cwd,'SHA256SUMS'),'utf8').trim().split('\n').map(s=>s.split('  '));
const check=()=>{for(const [expected,n] of rows)assert.equal(hash(path.join(cwd,n)),expected,n)};
check();
assert.deepEqual(rows.map(r=>r[1]).filter(p=>p.endsWith('.py')),['src/browser_bridge.py']);
run(process.execPath,['src/build.cjs']);run(process.execPath,['src/lab.cjs']);check();
run(process.execPath,['src/package.cjs']);assert.equal(hash(path.join(cwd,archive)),hash(archive));
console.log('Verified',rows.length,'files plus manifest. Identical game, report, CSV and ZIP.',hash(archive));
