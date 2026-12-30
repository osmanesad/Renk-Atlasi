// Assemble the static subdirectory from the standalone game. Keep one set of artwork files.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

module.exports = function buildAtlas(root,model) {
  const source = path.resolve(__dirname,'../public');
  const target = path.join(root,'renk-atlasi');
  const assets = 'renk-atlasi-assets';
  fs.copyFileSync(path.join(source,assets,'language.js'),path.join(root,'js/language.js'));
  const read = file => fs.readFileSync(path.join(source,file));
  const originals = vm.runInNewContext(read(assets+'/art.js').toString()+'\nART');
  const art = originals.map((item,index)=>{
    const key = 'kagit-'+String(index+1).padStart(2,'0');
    const photo = model.byId.get(key).views[0];
    if (!read(item.src).equals(fs.readFileSync(path.join(root,photo.src)))) {
      throw new Error('Oyun ve portfolyo görseli eşleşmiyor · '+key);
    }
    return {...item,src:'../'+photo.src};
  });

  fs.mkdirSync(path.join(target,assets),{recursive:true});
  for(const file of fs.readdirSync(path.join(source,assets),{withFileTypes:true})) {
    if (file.isFile() && /\.(js|css|png)$/.test(file.name) && file.name!=='art.js') {
      fs.copyFileSync(path.join(source,assets,file.name),path.join(target,assets,file.name));
    }
  }
  fs.writeFileSync(path.join(target,assets,'art.js'),'const ART='+JSON.stringify(art)+';\n');
  fs.copyFileSync(path.join(source,'aysegul.html'),path.join(target,'aysegul.html'));
  const page = read('renkatlasi.html').toString()
    .replace('href="https://ayseguldag.com/#renk-atlasi"','href="../#renk-atlasi"')
    .replace('</head>','<link rel="canonical" href="https://ayseguldag.com/renk-atlasi/"></head>');
  for (const entry of ['index.html','renkatlasi.html','renk-atlasi.html']) {
    fs.writeFileSync(path.join(target,entry),page);
  }
};
