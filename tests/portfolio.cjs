const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const vm = require('node:vm');

const site = path.resolve(__dirname, '../ayseguldag');
const original = path.resolve(__dirname, '../aysegul-studio');
const read = file => fs.readFileSync(path.join(site,file),'utf8');
const html = read('index.html');
const works = vm.runInNewContext(read('eserler/katalog.js')+'\neserler');
const byId = new Map(works.map(work=>[work.id,work]));
assert.equal(works.length,47);
assert.equal(byId.size,47);
assert.ok(works.every(work=>work.alt?.trim()),'Her eserin bir görsel betimlemesi olmalı.');

const sources = [
  ['tuval','tuvaller/fotograflar.js','CANVASES'],
  ['kagit','renk-atlasi-assets/art.js','ART']
];
const files = new Set();
for (const [type,file,key] of sources) {
  const items = vm.runInNewContext(fs.readFileSync(path.join(original,file),'utf8')+'\n'+key);
  items.forEach((item,index)=>{
    const id = type+'-'+String(index+1).padStart(2,'0');
    const views = byId.get(id).views;
    const expected = [item].flat();
    assert.equal(views.length,expected.length,id);
    views.forEach(({src,w,h,label},i)=>{
      const source = expected[i];
      assert.deepEqual([w,h,label],[source.w,source.h,source.label],src);
      assert.ok(fs.readFileSync(path.join(site,src)).equals(fs.readFileSync(path.join(original,source.src))),src);
      files.add(src);
    });
  });
}
assert.equal(files.size,73);

for (const [,id,i,src] of html.matchAll(/data-work="([^"]+)"(?: data-view="(\d+)")?[^>]*>\s*<img[^>]*src="([^"]+)"/g)) {
  assert.equal(byId.get(id).views[i||0].src,src);
}
for (const [,src] of html.matchAll(/(?:href|src)="(?!https:|#)([^"]+)"/g)) {
  assert.ok(fs.existsSync(path.join(site,src)),src);
  if (src.endsWith('.js')) new vm.Script(read(src),{filename:src});
  if (src.endsWith('.css')) {
    for (const [,asset] of read(src).matchAll(/url\(['"]?([^'")]+)['"]?\)/g)) {
      assert.ok(fs.existsSync(path.join(site,path.dirname(src),asset)),src+' → '+asset);
    }
  }
}
for (const work of works.filter(work=>work.id.startsWith('tuval'))) {
  const preview = fs.statSync(path.join(site,'onizleme',work.id+'.webp'));
  assert.ok(preview.size>0 && preview.size<fs.statSync(path.join(site,work.views[0].src)).size);
}
for (const [,src] of html.matchAll(/srcset="(onizleme\/[^ ]+)/g)) assert.ok(fs.existsSync(path.join(site,src)));
for (const name of ['dal','bant','gul','gul-pembe','gul-beyaz','ruj','sonil','doku',...Array.from({length:6},(_,i)=>'boya-'+i)]) {
  assert.ok(fs.existsSync(path.join(site,'malzeme',name+'.webp')),name);
}
console.log('PASS: 47 eser, 73 özgün görsel, detay eşleşmeleri ve portfolyo dosyaları');
