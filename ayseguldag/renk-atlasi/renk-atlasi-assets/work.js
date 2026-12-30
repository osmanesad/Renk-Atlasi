'use strict';
const paper=$('paper'), photos=new Map(), historyStack=[];
let layers=[], active=-1, grip=null;
function tool(parent,label,action,...values){
  const b=document.createElement('button');ui.set(b,label,...values);b.onclick=action;
  $(parent).append(b);return b;
}
function photo(id){
  if(!photos.has(id)){
    const im=document.createElement('img');
    im.onload=()=>paint();im.src=art(id).src;photos.set(id,im);
  }
  return photos.get(id);
}
function sizeOf(l){
  return [l.w,l.w*(l.type==='Fotoğraf'?art(l.id).h/art(l.id).w:.72)];
}
function paint(exporting=false){
  const c=paper.getContext('2d');
  rect(c,0,0,960,720,'#fff5d9');
  layers.forEach((l,i)=>{
    const [w,h]=sizeOf(l);
    c.save();c.translate(l.x,l.y);c.rotate(l.angle);
    if(l.type==='Fotoğraf'){
      const im=photo(l.id);if(im.naturalWidth)c.drawImage(im,-w/2,-h/2,w,h);
    }else{
      rect(c,-w/2,-h/2,w,h,l.color);
      if(l.type==='Doku'){
        for(let j=0;j<150;j++)rect(c,(rng(j)-.5)*w,(rng(j+200)-.5)*h,w/26,3,'#ffffff99');
      }
    }
    c.restore();
  });
  if(!exporting&&layers[active]){
    const l=layers[active],[w,h]=sizeOf(l);
    c.save();c.translate(l.x,l.y);c.rotate(l.angle);
    c.strokeStyle='#271940';c.lineWidth=6;c.strokeRect(-w/2,-h/2,w,h);
    c.strokeStyle='#6fffe4';c.lineWidth=3;c.strokeRect(-w/2,-h/2,w,h);c.restore();
  }
  ui.set($('layerLabel'),layers.length?'{0} / {1} · {2}':'Çantandan bir malzeme seç',active+1,layers.length,layers[active]?.type);
  $('undo').disabled=!historyStack.length;
  $('png').disabled=!layers.length||layers.some(l=>l.type==='Fotoğraf'&&!photo(l.id).naturalWidth);
}
function remember(){
  historyStack.push({layers:layers.map(l=>({...l})),active});
  if(historyStack.length>60)historyStack.shift();
}
function addLayer(type,id,color){
  remember();active=layers.length;
  layers.push({type,id,color,x:400+active%5*40,y:300+active%5*30,w:300,angle:0});paint();
}
function materials(){
  $('supplies').replaceChildren();
  if(secret)tool('supplies','✦ Nane yeşili',()=>addLayer('Renk',0,mint)).style.borderColor=mint;
  if(!found.size&&!secret)ui.set($('supplies'),'Sokakta parlayan fotoğrafı alarak çantanı doldur.');
  for(const s of stops.filter(s=>found.has(s.id))){
    for(const type of ['Fotoğraf','Renk','Doku']){
      const b=tool('supplies','{0} {1}',()=>addLayer(type,s.id,s.color),type,s.id);
      b.style.borderColor=s.color;
      if(type==='Fotoğraf'){
        const thumb=document.createElement('img');thumb.src=art(s.id).src;thumb.alt='';b.append(thumb);
      }
    }
  }
}
function reorder(delta){
  const i=clamp(active+delta,0,layers.length-1);
  layers.splice(i,0,layers.splice(active,1)[0]);active=i;
}
const edits={
  'Döndür':l=>l.angle+=Math.PI/12,'Büyüt':l=>l.w=Math.min(900,l.w*1.15),
  'Küçült':l=>l.w=Math.max(60,l.w/1.15),'Öne':()=>reorder(1),'Arkaya':()=>reorder(-1),
  'Sil':()=>{layers.splice(active,1);active=layers.length-1}
};
tool('edits','Katman seç',()=>{if(layers.length){active=(active+1)%layers.length;paint()}});
for(const [name,edit] of Object.entries(edits))tool('edits',name,()=>{
  if(active<0)return;
  remember();edit(layers[active]);paint();
});
function point(e){
  const r=paper.getBoundingClientRect();
  return [(e.clientX-r.left)*960/r.width,(e.clientY-r.top)*720/r.height];
}
paper.onpointerdown=e=>{
  if(grip)return;
  const [x,y]=point(e);
  for(let i=layers.length-1;i>=0;i--){
    const l=layers[i],dx=x-l.x,dy=y-l.y,[w,h]=sizeOf(l),a=Math.cos(l.angle),b=Math.sin(l.angle);
    if(Math.abs(dx*a+dy*b)>w/2||Math.abs(dy*a-dx*b)>h/2)continue;
    active=i;grip={dx,dy,id:e.pointerId};paper.setPointerCapture(e.pointerId);paint();break;
  }
};
function placeLayer(x,y){Object.assign(layers[active],{x:clamp(x,0,960),y:clamp(y,0,720)});paint()}
paper.onpointermove=e=>{
  if(!grip||grip.id!==e.pointerId||active<0)return;
  if(!grip.moved){remember();grip.moved=true}
  const [x,y]=point(e);placeLayer(x-grip.dx,y-grip.dy);
};
paper.onpointerup=paper.onpointercancel=paper.onlostpointercapture=e=>{if(grip?.id===e.pointerId)grip=null};
paper.onkeydown=e=>{
  const v=vectors[keys[e.key.toLowerCase()]],l=layers[active];
  if(v&&l){e.preventDefault();remember();placeLayer(l.x+v[0]*10,l.y+v[1]*10)}
};
$('undo').onclick=()=>{
  const old=historyStack.pop();if(old){layers=old.layers;active=old.active;paint()}
};
$('blank').onclick=()=>{remember();layers=[];active=-1;paint()};
$('draft').onclick=()=>{if(storeAtlas('draft',layers))notify('Taslak kaydedildi')};
function restoreDraft(){
  const data=readAtlas('draft',null);
  if(!Array.isArray(data)||!data.every(l=>l&&(found.has(l.id)||(secret&&l.id===0&&l.type==='Renk'&&l.color===mint))&&['Fotoğraf','Doku','Renk'].includes(l.type)&&
    [l.x,l.y,l.w,l.angle].every(Number.isFinite)&&l.w>=60&&l.w<=900&&/^#[0-9a-f]{6}$/i.test(l.color)))return notify('Geçerli taslak bulunamadı');
  remember();layers=data;active=layers.length-1;paint();
}
$('loadDraft').onclick=restoreDraft;
$('png').onclick=()=>{
  try{
    paint(true);const a=document.createElement('a');
    a.download='benim-kolajim.png';a.href=paper.toDataURL('image/png');a.click();
  }catch{notify('PNG alınamadı. Oyunu yerel HTTP üzerinden aç.')}finally{paint()}
};
$('make').onclick=()=>{held.clear();saveTrip();show('work');materials();paint();$('workBack').focus()};
$('workBack').onclick=enterStreet;
