const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
fs.mkdirSync(path.join(root,'tmp'),{recursive:true});
for(const test of fs.readdirSync(path.join(root,'tests')).filter(n=>n.endsWith('.cjs')).sort()){
 console.log(`\nRunning ${test}`);
 const run=spawnSync(process.execPath,[path.join(root,'tests',test)],{cwd:root,stdio:'inherit'});
 if(run.error)throw run.error;
 if(run.status!==0)process.exit(run.status||1);
}
