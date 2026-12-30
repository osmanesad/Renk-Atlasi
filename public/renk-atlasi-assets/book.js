'use strict';
const notes=readAtlas('book',{});
function validIds(list){
  return Array.isArray(list)?list.filter(id=>Number.isInteger(id)&&id>=1&&id<=42):[];
}
const seen=new Set([...done,...found,...validIds(notes.seen)]);
const visited=new Set([...found,...validIds(notes.visited)]);
function saveBook(){storeAtlas('book',{seen:[...seen],visited:[...visited]})}
function markSeen(id){if(!seen.has(id)){seen.add(id);saveBook()}}
function visitStreet(){
  const id=stops[stopNo].id;
  if(!visited.has(id)){visited.add(id);saveBook()}
}
let bookOrigin;
function openBook(){
  bookOrigin=view;held.clear();saveTrip();show('book');$('bookBack').focus();
  ui.set($('secretLog'),secret?'✦ Nane yeşili · Kraliçe Tabağı’nın gece kafesinde bulduğu gizli renk':'? Kraliçe Tabağı’nın burnuna güven…');
  $('log').replaceChildren();$('prints').replaceChildren();
  stops.forEach((s,i)=>{
    const state=found.has(s.id)?'✦ Toplandı':visited.has(s.id)?'Gezildi':'Keşfet';
    const b=tool('log','{0} · {1}',()=>{
      if(i!==stopNo)changeStop(i-stopNo);
      enterStreet();
    },s.mood,state);
    if(found.has(s.id))b.style.borderLeftColor=s.color;
  });
  ui.set($('bookCount'),'{0} / 42 görüldü · {1} tamamlandı',seen.size,done.size);
  ART.forEach((a,i)=>{
    const id=i+1,b=document.createElement('button'),caption=document.createElement('span');
    const im=document.createElement('img');
    im.loading='lazy';im.alt='';
    if(seen.has(id))im.src=a.src;
    ui.set(caption,'{0} · {1}',String(id).padStart(2,'0'),done.has(id)?'✓ Tamamlandı':seen.has(id)?'Görüldü':'Görülmedi');
    b.append(im,caption);b.onclick=()=>{
      previewID=id;markSeen(id);im.src=a.src;
      if(!done.has(id))ui.set(caption,'{0} · {1}',String(id).padStart(2,'0'),done.has(id)?'✓ Tamamlandı':seen.has(id)?'Görüldü':'Görülmedi');
      ui.set($('bookCount'),'{0} / 42 görüldü · {1} tamamlandı',seen.size,done.size);
      ui.set($('detailTitle'),'Çalışma {0}{1}',id,(a.description?' · '+a.description:'')+(a.story?' · '+a.story:''));
      $('detailImage').src=a.src;$('detail').showModal();
    };
    $('prints').append(b);
  });
}
$('journal').onclick=$('bookOpen').onclick=openBook;
$('bookBack').onclick=()=>bookOrigin==='walk'?enterStreet():goHome();
$('workOpen').onclick=$('make').onclick;
