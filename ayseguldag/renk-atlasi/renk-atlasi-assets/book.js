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
  $('secretLog').textContent=secret?'✦ Nane yeşili · Kraliçe Tabağı’nın gece kafesinde bulduğu gizli renk':'? Kraliçe Tabağı’nın burnuna güven…';
  $('log').replaceChildren();$('prints').replaceChildren();
  stops.forEach((s,i)=>{
    const state=found.has(s.id)?'✦ Toplandı':visited.has(s.id)?'Gezildi':'Keşfet';
    const b=tool('log',s.mood+' · '+state,()=>{
      if(i!==stopNo)changeStop(i-stopNo);
      enterStreet();
    });
    if(found.has(s.id))b.style.borderLeftColor=s.color;
  });
  $('bookCount').textContent=seen.size+' / 42 görüldü · '+done.size+' tamamlandı';
  ART.forEach((a,i)=>{
    const id=i+1,b=document.createElement('button'),caption=document.createElement('span');
    const im=document.createElement('img');
    im.loading='lazy';im.alt='';
    if(seen.has(id))im.src=a.src;
    caption.textContent=String(id).padStart(2,'0')+' · '+(done.has(id)?'✓ Tamamlandı':seen.has(id)?'Görüldü':'Görülmedi');
    b.append(im,caption);b.onclick=()=>{
      previewID=id;markSeen(id);im.src=a.src;
      if(!done.has(id))caption.textContent=id+' · Görüldü';
      $('bookCount').textContent=seen.size+' / 42 görüldü · '+done.size+' tamamlandı';
      $('detailTitle').textContent='Çalışma '+id+(a.description?' · '+a.description:'')+(a.story?' · '+a.story:'');
      $('detailImage').src=a.src;$('detail').showModal();
    };
    $('prints').append(b);
  });
}
$('journal').onclick=$('bookOpen').onclick=openBook;
$('bookBack').onclick=()=>bookOrigin==='walk'?enterStreet():goHome();
$('workOpen').onclick=$('make').onclick;
