const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../public');
const a=vm.runInNewContext(fs.readFileSync(path.join(root,'renk-atlasi-assets/art.js'),'utf8')+'\nART');
assert.equal(a.length,42);
for (const x of a) {
 assert.ok(x.w>0&&x.h>0);
 const data=fs.readFileSync(path.join(root,x.src));
 assert.equal(data.subarray(0,4).toString(),'RIFF');
 assert.equal(data.subarray(8,12).toString(),'WEBP');
}
const p=fs.readFileSync(path.join(root,'renkatlasi.html'),'utf8');
const alias=fs.readFileSync(path.join(root,'renk-atlasi.html'),'utf8');
assert.equal(p,alias,'İki giriş dosyasını eşitle.');
for(const rel of ['renk-atlasi-assets/art.js','renk-atlasi-assets/game.js','renk-atlasi-assets/style.css'])assert.ok(fs.existsSync(path.join(root,rel)));
assert.ok(!p.includes('data:image/webp;base64,'));console.log('PASS: 42 WebP, iki eşit giriş, bağımsız CSS/JS');
const first=fs.readFileSync(path.join(root,'aysegul.html'),'utf8');
assert.ok(first.includes('Söğürmeli Yokuş'));
assert.match(first,/location\.href\s*=\s*['"]renk-?atlasi\.html['"]/);
assert.doesNotMatch(p,/aysegul\.html|Söğürmeli Yokuş/i);
assert.ok(!first.includes('id="poemScreen"'));
assert.match(first,/function\s+start\s*\(\s*\)\s*\{\s*beginGame\(\)\s*;?\s*\}/);
for (const m of first.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)) {
 if(m[1].trim()) new vm.Script(m[1]);
}
console.log('PASS: Söğürmeli Yokuş kaynak ve JS sözdizimi, yalnızca Renk Atlası’na geçiş, şiirsiz açılış');
const ids=[...p.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(ids.length,new Set(ids).size);
for(const [,src] of p.matchAll(/<script src="([^"]+)"/g)){
 const js=fs.readFileSync(path.join(root,src),'utf8');
 for(const [,id] of js.matchAll(/\$\('([^']+)'\)/g))assert(ids.includes(id),src+' missing '+id);
}
console.log('PASS: script paths, unique IDs and static DOM references');
for (const html of [first,p,alias]) {
  assert.match(html, /href="https:\/\/www\.instagram\.com\/lulashel\/"[^>]*>Ayşegül DAĞ @lulashel<\/a>/);
}
assert.match(first,/href="https:\/\/www\.instagram\.com\/masondase\/"[^>]*>Mason Dase @masondase<\/a>/);
assert.match(p,/Tasarım ve geliştirme · Mason Dase <a href="https:\/\/github\.com\/osmanesad"[^>]*>@G0324D<\/a>/);
assert.ok(p.includes('Destek · Yapay zekâ'));
console.log('PASS: original story credits and updated Atlas developer profile');
for(const [rel,size] of [['icon',32],['apple-touch-icon',180]]){
 const src='renk-atlasi-assets/kralice-'+size+'.png';
 for(const html of [first,p,alias])assert(html.match(new RegExp('<link rel="'+rel+'"[^>]*>'))?.[0].includes('href="'+src+'"'));
 const png=fs.readFileSync(path.join(root,src));
 assert.equal(png.readUInt32BE(16),size);
 assert.equal(png.readUInt32BE(20),size);
}
console.log('PASS: üç girişte sekme ve mobil ikonları');
