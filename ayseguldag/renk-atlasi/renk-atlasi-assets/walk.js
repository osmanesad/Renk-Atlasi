'use strict';
function readAtlas(key,fallback){
  try{return JSON.parse(localStorage.getItem('atlas-'+key+'-v1'))??fallback}catch{return fallback}
}
function storeAtlas(key,value){
  try{localStorage.setItem('atlas-'+key+'-v1',JSON.stringify(value));return true}
  catch{notify('Kayıt yapılamadı. Bu oturumda devam edebilirsin.');return false}
}
const trip=readAtlas('street',{}), held=new Map();
let stopNo=stops[trip?.stopNo] && Number.isInteger(trip.stopNo)?trip.stopNo:0;
const found=new Set(stops.filter(s=>Array.isArray(trip.found)&&trip.found.includes(s.id)).map(s=>s.id));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let px=clamp(Number(trip.x)||46,18,302),py=clamp(Number(trip.y)||153,121,177),face=1;
const target=()=>[stopNo%2?61:255,132+stopNo%3*14];
function saveTrip(){storeAtlas('street',{stopNo,x:px,y:py,found:[...found]})}
function near(){const [x,y]=target();return Math.hypot(px-x,py-y)<32}
function refreshStreet(){
  const s=stops[stopNo], collected=found.has(s.id);
  ui.set($('place'),s.mood);
  $('number').textContent=(stopNo+1)+' / 8';
  ui.set($('bag'),'ÇANTA {0}/8',found.size);
  $('take').disabled=!collected&&!near();
  ui.set($('take'),collected?'Yapbozu aç':'Fotoğrafı al');
  ui.set($('clue'),collected?'✦ Fotoğraf, renk ve doku çantanda.{0}':near()?'Fotoğrafı buldun! E ile çantana ekle.':'{0} Parlayan fotoğrafa yaklaş.',
    collected?(done.has(s.id)?' ✓ Kolaj tamamlandı.':''):(target()[0]>px?'Sağa git →':'← Sola git'));
}
let frameTime=0,streetRequest=0;
function enterStreet(){
  resetPet();visitStreet();held.clear();show('walk');refreshStreet();$('walkBack').focus();
  frameTime=0;if(!streetRequest)streetRequest=requestAnimationFrame(streetFrame);
}
$('walkOpen').onclick=enterStreet;
$('walkBack').onclick=()=>{saveTrip();goHome();$('walkOpen').focus()};
function changeStop(delta){
  stopNo=(stopNo+delta+8)%8;px=stopNo%2?274:46;py=153;face=stopNo%2?-1:1;
  resetPet();visitStreet();held.clear();refreshStreet();saveTrip();
}
$('prevStop').onclick=()=>changeStop(-1);
$('nextStop').onclick=()=>changeStop(1);
$('take').onclick=()=>{
  const id=stops[stopNo].id;
  if(found.has(id)){saveTrip();held.clear();startScene(id);$('back').focus()}
  else if(near()){found.add(id);markSeen(id);saveTrip();refreshStreet()}
};
const vectors={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]};
const keys={arrowleft:'left',arrowright:'right',arrowup:'up',arrowdown:'down',w:'up',s:'down',a:'left',d:'right'};
function moveCat(dx,dy){
  if(pose)resetPet();
  const before=near();
  px=clamp(px+dx,18,302);py=clamp(py+dy,121,177);
  if(dx)face=Math.sign(dx);
  if(before!==near())refreshStreet();
}
function press(key,dir){
  held.set(key,dir);
  const [dx,dy]=vectors[dir];moveCat(dx*5,dy*5);
}
for(const dir of Object.keys(vectors)){
  const b=$(dir);
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(e.pointerId,dir)};
  b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>held.delete(e.pointerId);
  b.onclick=e=>{if(!e.detail)press('click',dir);held.delete('click')};
}
window.addEventListener('keydown',e=>{
  if(view!=='walk'||$('tutorial').open||e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.key.toLowerCase();
  if(keys[k]){e.preventDefault();if(!e.repeat)press(k,keys[k])}
  if(k==='e'&&!e.repeat)$('take').onclick();
});
window.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>held.clear());
window.addEventListener('pagehide',saveTrip);
$('helpTop').onclick=()=>{held.clear();if(view==='walk')notify('Oklar / WASD ile yürü · E ile al veya aç');else openHelp()};
function streetFrame(tm){
  streetRequest=0;
  if(view!=='walk')return;
  const dt=Math.min(.05,(tm-(frameTime||tm))/1000);frameTime=tm;
  let dx=0,dy=0;
  for(const dir of held.values()){dx+=vectors[dir][0];dy+=vectors[dir][1]}
  const speed=dt*96/(Math.hypot(dx,dy)||1);
  if(dx||dy)moveCat(dx*speed,dy*speed);
  drawStreet(reduced?0:tm/1000,!!(dx||dy));
  streetRequest=requestAnimationFrame(streetFrame);
}
function drawStreet(t,moving){
  const canvas=$('street'),c=canvas.getContext('2d'),s=stops[stopNo];
  const shift=reduced?0:Math.round((160-px)/10);
  c.save();c.translate(shift-16,0);c.scale(1.1,.8);
  scene(canvas,s.kind,t,false,true);c.restore();
  rect(c,0,112,320,68,'#574878');
  for(let y=114;y<180;y+=11){
    rect(c,0,y,320,1,'#372e58');
    for(let x=y%2*19;x<320;x+=38)rect(c,x,y,1,11,'#372e58');
  }
  for(let i=0;i<34;i++)rect(c,rng(i)*320,117+rng(i+30)*60,3+rng(i)*11,1,i%3?s.color:'#988abc');
  for(const x of [16,294]){
    rect(c,x,69,4,47,'#211932');rect(c,x-5,65,14,14,'#241936');
    rect(c,x-3,67,10,10,'#ffe994');rect(c,x-7,63,18,3,'#261b42');
    rect(c,x-3,112,10,5,'#241936');
  }
  const [x,y]=target(),bob=Math.round(Math.sin(t*3)*2);
  if(!found.has(s.id)){
    rect(c,x-10,y-23+bob,20,23,'#fff8dd');rect(c,x-8,y-21+bob,16,15,s.color);
    const im=photo(s.id);
    if(im.naturalWidth){
      const scale=15/Math.max(im.naturalWidth,im.naturalHeight);
      const w=im.naturalWidth*scale,h=im.naturalHeight*scale;
      c.drawImage(im,x-w/2,y-13.5+bob-h/2,w,h);
    }
    for(let i=0;i<3;i++)rect(c,x-5+i*2,y-33+i*2+bob,10-i*4,2,'#ffe45c');
  }
  rect(c,px-16,py-2,32,4,'#302449');
  drawPet(c,t,moving);
}
