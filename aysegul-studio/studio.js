'use strict';
const get=id=>document.getElementById(id);
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const num=n=>String(n).padStart(2,'0');
const canvases=CANVASES.map((views,i)=>({title:'Tuval '+num(i+1),views}));
const papers=ART.map((item,i)=>({title:'Kâğıt '+num(i+1),views:[item]}));
const mix=[canvases[0],papers[38],canvases[1],papers[33],canvases[2],papers[4],canvases[3],papers[0],canvases[4]];
const groups=[[...mix,...papers.filter(p=>!mix.includes(p))],canvases,papers];
const picks=[[0,1],[1,0],[2,2],[4,2],[6,1],[8,1],[3,0]];
const modal=document.querySelector('dialog');
let current=0,revision=0,visible=0,group=0,sequence=[],cursor=0;
function animate(node,frames,duration=600){
  if(!motion.matches)node.animate(frames,{duration,easing:'cubic-bezier(.2,.75,.28,1)'});
}
function describe(){
  const [id,v]=picks[current];
  get('detailName').textContent=mix[id].title+(v?' · Detay':' · Kolaj');
  get('count').textContent=num(current+1)+' / '+num(picks.length);
}
async function slide(step){
  current=(current+step+picks.length)%picks.length;
  const [id,v]=picks[current],token=++revision;
  const img=new Image();
  img.alt='';img.src=mix[id].views[v].src;
  try{await img.decode()}catch{if(token===revision)get('detailName').textContent='Görsel yüklenemedi';return}
  if(token!==revision)return;
  const box=get('slides');
  box.replaceChildren(box.lastElementChild,img);
  describe();
  const closed=step>0?'inset(0 0 0 100%)':'inset(0 100% 0 0)';
  animate(img,[{clipPath:closed},{clipPath:'inset(0 0 0 0)'}],850);
}
get('prev').onclick=()=>slide(-1);
get('next').onclick=()=>slide(1);
get('inspect').onclick=()=>openWork(picks.map(([id])=>mix[id]),current);
let touch;
get('top').onpointerdown=e=>{
  if(!e.target.closest('a,button')&&e.isPrimary){e.currentTarget.setPointerCapture(e.pointerId);touch=[e.clientX,e.clientY]}
};
get('top').onpointercancel=()=>touch=null;
get('top').onpointerup=e=>{
  if(!touch)return;
  const x=e.clientX-touch[0],y=e.clientY-touch[1];touch=null;
  if(Math.abs(x)>45&&Math.abs(x)>Math.abs(y))slide(x<0?1:-1);
};
get('top').onpointermove=e=>{
  if(motion.matches||e.pointerType!=='mouse')return;
  const style=get('slides').style;
  style.setProperty('--x',(0.5-e.clientX/innerWidth)*3+'vw');
  style.setProperty('--y',(0.5-e.clientY/innerHeight)*3+'vh');
};
const observer=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
    animate(entry.target,[{opacity:0,transform:'translateY(32px)'},{opacity:1,transform:'none'}],700);
    observer.unobserve(entry.target);
  }
});
function append(){
  const list=groups[group],end=Math.min(visible+9,list.length);
  for(let i=visible;i<end;i++){
    const work=list[i],src=work.views[0];
    const btn=document.createElement('button'),img=new Image(),label=document.createElement('small'),box=document.createElement('span');
    btn.className='card';label.textContent=work.title+' ';
    const arrow=get('inspect').querySelector('.icon').cloneNode(true);
    label.append(arrow);
    const badge=document.createElement('i');
    badge.append(arrow.cloneNode(true));box.append(badge);
    img.loading='lazy';img.width=src.w;img.height=src.h;img.alt='';img.src=src.src;
    btn.onclick=()=>openWork(list,i);box.append(img);btn.append(box,label);
    get('grid').append(btn);observer.observe(btn);
  }
  visible=end;
  get('more').hidden=visible===list.length;
}
get('more').onclick=()=>{
  const first=visible;append();get('grid').children[first].focus({preventScroll:true});
};
const tabs=document.querySelectorAll('.filters button');
tabs.forEach((tab,i)=>tab.onclick=()=>{
  tabs.forEach(b=>b.setAttribute('aria-pressed',b===tab));
  group=i;visible=0;get('grid').replaceChildren();append();
});
function zoom(on,x=.5,y=.5){
  const f=get('frame');
  get('zoom').setAttribute('aria-pressed',on);
  get('zoom').setAttribute('aria-label',on?'Küçült':'Büyüt');
  f.scrollLeft=on?(x*2-.5)*f.clientWidth:0;
  f.scrollTop=on?(y*2-.5)*f.clientHeight:0;
}
get('zoom').onclick=e=>{
  const r=get('frame').getBoundingClientRect();
  zoom(get('zoom').getAttribute('aria-pressed')==='false',e.detail?(e.clientX-r.left)/r.width:.5,e.detail?(e.clientY-r.top)/r.height:.5);
};
function browse(step){
  cursor=(cursor+step+sequence.length)%sequence.length;
  const work=sequence[cursor],bar=get('angles');
  get('caption').textContent=work.title;bar.replaceChildren();
  function show(view){
    zoom(false);get('large').src=view.src;get('large').alt=work.title+' · '+(view.label||'Kolaj');
    for(const b of bar.children)b.setAttribute('aria-pressed',b.textContent===view.label);
  }
  if(work.views.length>1)for(const v of work.views){
    const b=document.createElement('button');b.textContent=v.label;b.onclick=()=>show(v);bar.append(b);
  }
  show(work.views[0]);
}
function openWork(list,i){
  sequence=list;cursor=i;browse(0);modal.showModal();
  animate(modal,[{opacity:0},{opacity:1}],260);
}
get('close').onclick=()=>modal.close();
get('back').onclick=()=>browse(-1);
get('forward').onclick=()=>browse(1);
window.addEventListener('keydown',e=>{
  if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
  const step=e.key==='ArrowRight'?1:-1;
  if(modal.open){
    if(get('zoom').getAttribute('aria-pressed')==='false')browse(step);
  }else if(scrollY<innerHeight*.5)slide(step);
});
const edge=Array.from({length:301},(_,i)=>i/3+'% '+(30+12*Math.sin(i*.24)+Math.random()*28)+'%');
get('edge').style.clipPath='polygon('+edge.join(',')+',100% 100%,0 100%)';
describe();append();
animate(get('top').querySelector('.title'),[{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'none'}],900);
observer.observe(get('about').querySelector('.photos'));
