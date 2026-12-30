// Shared by the browser and the offline static page generator.
const portfolio = (() => {
  const artist = { portrait:null, studio:null, handwriting:null, email:null };
  const labels = {
    tr:{tuval:'Tuval', kagit:'Kâğıt', year:'Yıl', technique:'Teknik', materials:'Malzemeler',
      dimensions:'Ölçüler', series:'Seri', artistNote:'Sanatçının notu'},
    en:{tuval:'Canvas',kagit:'Paper',year:'Year',technique:'Technique',materials:'Materials',dimensions:'Dimensions',series:'Series',artistNote:'Artist’s note'}
  };
  const lang = () => typeof ui==='undefined' ? 'tr' : ui.lang;
  const local = value => value && typeof value==='object' && !Array.isArray(value) ? value[lang()] ?? value.tr : value;
  const title = work => local(work.title) || work.id.replace(/^(tuval|kagit)-(\d+)$/,(_,type,n)=>labels[lang()][type]+' '+n.padStart(2,'0'));
  const slug = work => ((typeof work.slug==='string'?work.slug:work.slug?.tr)||work.id).trim().toLocaleLowerCase('tr')
    .replaceAll('ı','i').normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const path = work => 'eser/'+slug(work)+'.html';
  const fields = work => ['year','technique','materials','dimensions','series','artistNote']
    .map(key=>[labels[lang()][key],local(work[key])])
    .map(([k,v])=>[k,Array.isArray(v)?v.join(', '):v]).filter(([,v])=>String(v??'').trim());
  const selection = ['tuval-02','kagit-29','kagit-11','kagit-39','tuval-03','kagit-32'];
  const byId = new Map(eserler.map(work=>[work.id,work]));
  const all = [...new Set([...selection.map(id=>byId.get(id)).filter(Boolean),...eserler.filter(w=>w.featured),...eserler])];
  const filter = type => type ? all.filter(w=>w.id.startsWith(type+'-')) : all;
  return {artist,get lang(){return lang()},local,title,path,slug,fields,all,filter,byId};
})();
