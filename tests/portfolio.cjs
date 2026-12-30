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
assert.ok(works.every(work=>work.alt?.tr?.trim() && work.alt?.en?.trim()),'Her eserin bir görsel betimlemesi olmalı.');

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
  const pathname = src.split(/[?#]/)[0];
  const target = pathname.endsWith('/') ? pathname+'index.html' : pathname;
  assert.ok(fs.statSync(path.join(site,target)).isFile(),src);
  if (/\.(js|css)$/.test(target)) assert.match(src,/\?v=[a-f0-9]{12}$/);
  if (target.endsWith('.js')) new vm.Script(read(target),{filename:target});
  if (target.endsWith('.css')) {
    for (const [,asset] of read(target).matchAll(/url\(['"]?([^'")]+)['"]?\)/g)) {
      assert.ok(fs.existsSync(path.join(site,path.dirname(target),asset)),src+' → '+asset);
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

const model = vm.runInNewContext(read('eserler/katalog.js')+'\n'+read('js/model.js')+'\nportfolio');
assert.equal(model.title({id:'kagit-100'}),'Kâğıt 100');
assert.equal(model.title({id:'tuval-101',title:{tr:'Örnek'}}),'Örnek');
assert.equal(model.slug({slug:'İĞDE ÇİÇEĞİ ŞÜKRÜ ı'}),'igde-cicegi-sukru-i');
assert.equal(model.fields({}).length,0);
assert.equal(model.fields({year:2020,technique:'a',materials:['a','b'],dimensions:'c',series:'d',artistNote:{tr:'e'}}).length,6);
const base = 'https://ayseguldag.com/';
const sitemap = read('sitemap.xml');
assert.equal((sitemap.match(/<loc>/g)||[]).length,works.length+2);
assert.ok(read('robots.txt').includes(base+'sitemap.xml'));
const jsonld = page=>JSON.parse(page.match(/<script type="application\/ld\+json">([^<]*)<\/script>/)[1]);
assert.equal(jsonld(html)['@type'],'Person');
assert.ok(html.includes('rel="canonical" href="'+base+'"'));
assert.equal(new Set(works.map(model.slug)).size,works.length);
for (const work of works) {
  const route = model.path(work);
  const detail = read(route);
  assert.ok(html.includes('href="'+route+'"'));
  assert.ok(sitemap.includes('<loc>'+base+route+'</loc>'));
  assert.ok(detail.includes('rel="canonical" href="'+base+route+'"'));
  assert.ok(detail.includes('property="og:url" content="'+base+route+'"'));
  const share = 'paylasim/'+model.slug(work)+'.jpg';
  assert.ok(detail.includes('property="og:image" content="'+base+share+'"'));
  const data = jsonld(detail);
  assert.equal(data['@type'],'VisualArtwork');
  assert.equal(data.creator.name,'Ayşegül Dağ');
  assert.equal(data.name,model.title(work));
  assert.equal(data.image[0],base+work.views[0].src);
  assert.ok(detail.includes('<h1>'+model.title(work)+'</h1>'));
  for(const view of work.views) assert.ok(detail.includes('src="../'+view.src+'"'));
  for(const asset of [share,work.small,...work.views.map(v=>v.thumb)].filter(Boolean)) {
    assert.ok(fs.statSync(path.join(site,asset)).size>0,asset);
  }
}
console.log('PASS: static detail pages, Unicode slugs, 100+ IDs, metadata, sitemap, thumbnails and social images');

function checkIcons(markup) {
  assert.match(markup, /rel="apple-touch-icon"[^>]+ad-180\.png/);
  for(const [,control] of markup.matchAll(/<(?:button|a)\b[^>]*>([\s\S]*?)<\/(?:button|a)>/g)) {
    assert.doesNotMatch(control.replace(/<[^>]+>/g,''),/[←↑→↗×−+\uFE0F]/u);
  }
  for (const id of ['prev','next','close','copy']) {
    assert.ok(markup.match(new RegExp('id="'+id+'"[^>]*><svg class="icon')));
  }
}
checkIcons(html);
for (const work of works) checkIcons(read(model.path(work)));
console.log('PASS: vector controls and mobile home screen icon');

assert.match(read('css/sayfa.css'),/\.fragments i\s*\{[^}]*kagit-01\.webp/);
const play = read('renk-atlasi/index.html');
for (const page of [html,play,...works.map(w=>read(model.path(w)))]) {
  assert.doesNotMatch(page,/aysegul\.html|Söğürmeli Yokuş/i);
}
for (const [,src,query] of play.matchAll(/(?:href|src)="(renk-atlasi-assets\/[^"?]+\.(?:css|js))([^"]*)"/g)) {
  assert.ok(fs.statSync(path.join(site,'renk-atlasi',src)).isFile(),src);
  assert.match(query,/^\?v=[a-f0-9]{12}$/,src);
}
assert.ok(html.includes('href="renk-atlasi/"') && sitemap.includes('<loc>'+base+'renk-atlasi/</loc>'));
assert.ok(play.includes('href="../#renk-atlasi"') && play.includes('@G0324D'));
for(const alias of ['renkatlasi.html','renk-atlasi.html']) assert.equal(play,read('renk-atlasi/'+alias));
assert.ok(fs.readFileSync(path.join(site,'renk-atlasi/aysegul.html')).equals(fs.readFileSync(path.join(site,'../public/aysegul.html'))));
const gameFiles = 'renk-atlasi-assets/';
const bundled = vm.runInNewContext(read('renk-atlasi/'+gameFiles+'art.js')+'\nART');
const standalone = vm.runInNewContext(read('../public/'+gameFiles+'art.js')+'\nART');
assert.equal(bundled.length,42);
for (const [i,entry] of bundled.entries()) {
  const key = 'kagit-'+String(i+1).padStart(2,'0');
  assert.equal(entry.src,'../'+byId.get(key).views[0].src);
  assert.ok(fs.readFileSync(path.join(site,'renk-atlasi',entry.src)).equals(fs.readFileSync(path.join(site,'../public',standalone[i].src))));
}
for (const file of fs.readdirSync(path.join(site,'../public',gameFiles))) {
  if (file==='art.js'||file==='images') continue;
  assert.ok(fs.readFileSync(path.join(site,'renk-atlasi',gameFiles,file)).equals(fs.readFileSync(path.join(site,'../public',gameFiles,file))),file);
}
console.log('PASS: bundled Atlas, portfolio return, story and all matching artwork files');
