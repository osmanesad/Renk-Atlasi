'use strict';
const mint='#80ffbf';
let secret=readAtlas('mint',false)===true,pose='',poseStart=0;
function resetPet(){
  pose='';
  $('purr').textContent=secret?'✦ Nane yeşili çantanda.':'Bir sır mı var? Kraliçe Tabağı’nın kokladığı yere dikkat et.';
}
function react(action){
  held.clear();pose=action;poseStart=performance.now();
  let msg=action==='sit'?'Kraliçe Tabağı oturdu, kuyruğunu kıvırdı. Yürüyünce kalkar.':'Hop! Bir pati izi daha.';
  if(action==='sniff'){
    msg=stopNo!==0?'Koku gece kafesine doğru gidiyor…':'Sol fenerin dibinden ferah bir koku geliyor…';
    if(!stopNo&&Math.hypot(px-18,py-121)<42){
      secret=true;storeAtlas('mint',true);
      msg='✦ Nane yeşili! Rengi defterinde ve atölyende bulabilirsin.';
    }
  }
  $('purr').textContent=msg;
}
for(const action of ['sit','hop','sniff'])$(action).onclick=()=>react(action);
function drawPet(c,t,moving){
  const age=(performance.now()-poseStart)/1000;
  if(pose==='sit'){
    c.save();c.translate(Math.round(px),Math.round(py));c.scale(face,1);
    rect(c,-9,-17,17,17,'#101226');rect(c,-6,-24,14,12,'#101226');
    rect(c,-6,-28,4,5,'#101226');rect(c,4,-28,4,5,'#101226');
    rect(c,-4,-21,4,3,'#ffdf38');rect(c,3,-21,4,3,'#ffdf38');
    rect(c,0,-17,2,1,'#ef95ab');rect(c,-16,-4,9,4,'#101226');
    rect(c,-16,-7+Math.sin(t*3),4,5,'#101226');rect(c,0,-7,1,7,'#44345e');c.restore();
    return;
  }
  const hop=pose==='hop'&&age<.65&&!reduced?24*4*(age/.65)*(1-age/.65):0;
  const sniff=pose==='sniff'&&age<1.6;
  c.save();c.translate(Math.round(px),Math.round(py-hop));
  if(sniff)c.rotate(face*(.23+Math.sin(t*12)*.07));
  cat(c,0,-15,1,moving?t:0,face);c.restore();
  if(sniff||pose==='hop'&&age<.65){
    const x=px+face*12,y=py-35-hop;
    rect(c,x-3,y,7,2,mint);rect(c,x,y-3,2,7,mint);
  }
}
