const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),dist=path.join(root,'dist'),sandbox={window:{}};
for(const name of ['questions.js','stage1-questions.js'])vm.runInNewContext(fs.readFileSync(path.join(dist,name),'utf8'),sandbox);
for(const [list,count,papers] of [[sandbox.window.STAGE1_QUESTIONS,100,2],[sandbox.window.QUESTIONS,140,4]]){
 assert.equal(list.length,count);assert.equal(new Set(list.map(q=>q.id)).size,count);
 assert.equal(new Set(list.map(q=>q.paper)).size,papers);
 for(const q of list){assert.ok(q.prompt);assert.ok(q.answer);if(q.type==='choice'){assert.equal(q.options.length,3);assert.ok('ABC'.includes(q.answer));}if(q.type==='fill')assert.ok(q.accepted.length);}
}
const all=[...sandbox.window.STAGE1_QUESTIONS,...sandbox.window.QUESTIONS];assert.equal(new Set(all.map(q=>q.id)).size,240);
const html=fs.readFileSync(path.join(dist,'index.html'),'utf8');
assert.ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('./dist/index.html'),'Missing repository root entry');
assert.ok(fs.existsSync(path.join(root,'.nojekyll')),'Missing root .nojekyll');
for(const [,file] of html.matchAll(/(?:src|href)="([^"]+)"/g))if(!/^(?:https?:|#|data:)/.test(file))assert.ok(fs.existsSync(path.join(dist,file)),`Missing asset: ${file}`);
for(let i=1;i<=4;i++)assert.ok(fs.existsSync(path.join(dist,'papers',`paper-${i}.pdf`)));
for(let i=1;i<=2;i++)assert.ok(fs.existsSync(path.join(dist,'papers',`stage1-paper-${i}.docx`)));
for(const name of fs.readdirSync(dist).filter(n=>n.endsWith('.js')))new vm.Script(fs.readFileSync(path.join(dist,name),'utf8'),{filename:name});
console.log('PASS: separate stage banks (100 / 140), unique IDs, answers, source files, local asset links and JavaScript syntax.');
