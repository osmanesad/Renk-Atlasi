// Offline only. The resulting site needs no packages or server-side code.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname,'../ayseguldag');
const read = name => fs.readFileSync(path.join(root,name),'utf8');
// Change local asset URLs when the contents change, including on artwork and game pages.
const {createHash} = require('node:crypto');
const versions = new Map();
function write(name,data) {
  const file = path.join(root,name);
  if (name.endsWith('.html')) {
    data = data.replace(/((?:href|src)=")((?:\.\.\/)?[\w/-]+\.(?:css|js)|(?:renk-atlasi\/)?renk-atlasi-assets\/kralice-32\.png)(?:\?v=[\da-f]+)?"/g,
      (_,prefix,src)=>{
        const asset = path.resolve(path.dirname(file),src);
        if (!versions.has(asset)) {
          const content = src.endsWith('.png') ? fs.readFileSync(asset) : fs.readFileSync(asset,'utf8').replace(/\r\n/g,'\n');
          versions.set(asset,createHash('sha256').update(content).digest('hex').slice(0,12));
        }
        return prefix+src+'?v='+versions.get(asset)+'"';
      });
  }
  fs.writeFileSync(file,data);
}
const model = vm.runInNewContext(read('eserler/katalog.js')+'\n'+read('js/model.js')+'\nportfolio');
const {all,lang,title,local,fields,slug} = model;
const site = 'https://ayseguldag.com/';
require('./atlas.cjs')(root,model,write);
const person = {'@type':'Person','@id':site+'#aysegul',name:'Ayşegül Dağ',url:site,sameAs:['https://www.instagram.com/lulashel/']};
const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
if (all.some(w=>!slug(w)) || new Set(all.map(slug)).size!==all.length) throw Error('Her eserin benzersiz bir adresi olmalı.');
const index = read('index.html');
const viewer = index.match(/<dialog[\s\S]+?<\/dialog>/)[0];
const meta = work=>{
  const url = work ? site+model.path(work) : site;
  const name = work ? title(work)+' — Ayşegül Dağ' : index.match(/<title>(.*?)<\/title>/)[1];
  const description = work ? local(work.alt)||title(work) : index.match(/name="description" content="([^"]+)"/)[1];
  const cover = work||model.byId.get('kagit-17');
  const image = site+'paylasim/'+slug(cover)+'.jpg';
  const schema = work ? {
    '@type':'VisualArtwork',url,name:title(work),description,creator:person,
    image:work.views.map(v=>site+v.src),dateCreated:work.year||undefined,
    artMedium:local(work.materials)||local(work.technique)||undefined,
    isPartOf:local(work.series)||undefined
  } : person;
  return [
    '<link rel="canonical" href="'+url+'">',
    ...Object.entries({type:'website',locale:'tr_TR',url,title:name,description,image,'image:type':'image/jpeg',
      'image:width':1200,'image:height':630,'image:alt':local(cover.alt)||title(cover)})
      .map(([k,v])=>'<meta property="og:'+k+'" content="'+esc(v)+'">'),
    '<meta name="twitter:card" content="summary_large_image">',
    '<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org',...schema}).replaceAll('<','\\u003c')+'</script>'
  ].join('\n  ');
};
const links = all.map(w=>'<a href="'+model.path(w)+'">'+esc(title(w))+'</a>').join('\n    ');
write('index.html',index.replace(/<!-- seo -->[\s\S]*?<!-- \/seo -->/,()=>'<!-- seo -->\n  '+meta()+'\n  <!-- /seo -->')
  .replace(/<!-- archive -->[\s\S]*?<!-- \/archive -->/,()=>'<!-- archive -->\n    '+links+'\n    <!-- /archive -->'));
fs.mkdirSync(path.join(root,'eser'),{recursive:true});
for(const work of all) {
  const name = esc(title(work)), alt = esc(local(work.alt)||title(work));
  const photos = work.views.map(({src,w,h,label},i)=>'<figure><img '+(i?'loading="lazy" ':'')+'src="../'+esc(src)+'" width="'+w+'" height="'+h+'" alt="'+alt+'">'+(label?'<figcaption>'+esc(label)+'</figcaption>':'')+'</figure>');
  write(model.path(work),`<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${name} — Ayşegül Dağ</title>
  <meta name="description" content="${alt}">
  ${meta(work)}
  <meta name="theme-color" content="#f6f1e8">
  <link rel="icon" type="image/png" sizes="180x180" href="../malzeme/ad-180.png">
  <link rel="apple-touch-icon" sizes="180x180" href="../malzeme/ad-180.png">
  <link rel="stylesheet" href="../css/sayfa.css">
  <script defer src="../eserler/katalog.js"></script>
  <script defer src="../js/language.js"></script>
  <script defer src="../js/english.js"></script>
  <script defer src="../js/model.js"></script>
  <script defer src="../js/galeri.js"></script>
</head>
<body data-detail="${esc(work.id)}">
<main class="static">
  <a href="../#calismalar">Ayşegül Dağ · Eserler</a>
  <h1>${name}</h1>
${fields(work).map(([key,value])=>'<p>'+esc(key)+' · '+esc(value)+'</p>').join('\n  ')}
  ${photos.join('\n  ')}
  <p>Eserler © Ayşegül DAĞ</p>
</main>
${viewer}
</body>
</html>
`);
}
write('robots.txt','User-agent: *\nAllow: /\nSitemap: '+site+'sitemap.xml\n');
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
  ['','renk-atlasi/',...all.map(model.path)].map(p=>'  <url><loc>'+site+p+'</loc></url>').join('\n')+'\n</urlset>\n');

// Derivatives are separate, aspect-preserving copies. Never write to eserler/.
async function previews() {
  const sharp = require('sharp');
  for (const dir of ['paylasim','onizleme/acilar','onizleme/kucuk']) fs.mkdirSync(path.join(root,dir),{recursive:true});
  for (const [name,width] of [['isim',640],['bant',200],['firca',280]]) {
    await sharp(path.join(root,'malzeme',name+'.webp')).resize(width).webp({quality:90}).toFile(path.join(root,'onizleme',name+'.webp'));
  }
  for (const work of all) {
    if (work.small) await sharp(path.join(root,work.views[0].src)).resize(380).webp({quality:88}).toFile(path.join(root,work.small));
    await sharp(path.join(root,work.views[0].src)).resize(1200,630,{fit:'contain',background:'#f6efe4'})
      .jpeg({quality:93,chromaSubsampling:'4:4:4'}).toFile(path.join(root,'paylasim',slug(work)+'.jpg'));
    for (const photo of work.views) {
      if (!photo.thumb) continue;
      await sharp(path.join(root,photo.src)).resize(140,100,{fit:'inside'}).webp({quality:86}).toFile(path.join(root,photo.thumb));
    }
  }
}
if (process.argv.includes('--images')) previews().catch(error=>{console.error(error);process.exitCode=1});
console.log(all.length+' eser sayfası oluşturuldu.');
