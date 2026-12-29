(() => {
  const $ = id => document.getElementById(id);
  const title = work => (work.id.startsWith('tuval') ? 'Tuval ' : 'Kâğıt ') + work.id.slice(-2);
  const header = document.querySelector('header');
  const links = [...header.querySelectorAll('nav a')];
  const updateHeader = () => {
    header.classList.toggle('pinned',scrollY>18);
    const current = links.findLast(link=>document.querySelector(link.hash).getBoundingClientRect().top<innerHeight*.45);
    for (const link of links) {
      if (link===current) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
  };
  window.addEventListener('scroll',updateHeader,{passive:true});
  updateHeader();
  const featured = [0,21,1,43,33,2,9,38,3,44,4].map(i => eserler[i]);
  const all = [...new Set([...featured,...eserler])];
  const pageSize = 6;
  let group = all, start = 0, sequence, index;
  const dialog = $('viewer');

  function renderPage(offset, navigate=false) {
    start = offset;
    const spread = document.createElement('div');
    spread.className = 'spread';
    const batch = group.slice(start,start+pageSize);
    for (const work of batch) {
      const button = document.createElement('button');
      const label = document.createElement('span');
      const image = new Image();
      const {src,w,h} = work.views[0];
      image.loading = 'lazy';
      image.decoding = 'async';
      if (work.id.startsWith('tuval')) {
        image.sizes = '(max-width:680px) 44vw, 26vw';
        image.srcset = 'onizleme/'+work.id+'.webp 540w, '+src+' '+w+'w';
      }
      image.src = src;
      image.alt = work.alt;
      image.style.aspectRatio = w+'/'+h;
      button.className = 'paper';
      button.dataset.work = work.id;
      label.textContent = title(work);
      button.append(image,label);
      spread.append(button);
    }
    $('collection').replaceChildren(spread);
    $('earlier').disabled = start===0;
    $('later').disabled = start+batch.length===group.length;
    $('range').textContent = (start+1)+'–'+(start+batch.length)+' / '+group.length;
    $('pages').hidden = group.length<=pageSize;
    if (navigate) {
      spread.firstChild.focus({preventScroll:true});
      $('calismalar').scrollIntoView({behavior:'instant'});
    }
  }
  $('earlier').onclick = ()=>renderPage(start-pageSize,true);
  $('later').onclick = ()=>renderPage(start+pageSize,true);
  const filters = document.querySelectorAll('[data-filter]');
  for (const button of filters) {
    button.insertAdjacentHTML('beforeend','<svg viewBox="0 0 200 53" preserveAspectRatio="none" aria-hidden="true"><use href="#loop"/></svg>');
    button.onclick = () => {
      filters.forEach(b=>b.setAttribute('aria-pressed',b===button));
      const type = button.dataset.filter;
      group = type ? eserler.filter(work=>work.id.startsWith(type)) : all;
      renderPage(0);
    };
  }
  renderPage(0);

  function zoom(on, x=.5, y=.5) {
    const frame = $('frame');
    $('zoom').setAttribute('aria-pressed',on);
    $('zoom').setAttribute('aria-label',on?'Uzaklaştır':'Yakınlaştır');
    frame.scrollLeft = on ? frame.scrollWidth*x-frame.clientWidth/2 : 0;
    frame.scrollTop = on ? frame.scrollHeight*y-frame.clientHeight/2 : 0;
  }
  $('zoom').onclick = e => {
    const rect = $('frame').getBoundingClientRect();
    zoom($('zoom').getAttribute('aria-pressed')!=='true',
      e.detail ? (e.clientX-rect.left)/rect.width : .5,
      e.detail ? (e.clientY-rect.top)/rect.height : .5);
  };

  function browse(step, view=0) {
    index = (index+step+sequence.length)%sequence.length;
    const work = sequence[index];
    const bar = $('views');
    const angle = $('angle');
    function show(i) {
      zoom(false);
      const photo = work.views[i];
      $('caption').textContent = title(work);
      $('position').textContent = (index+1)+' / '+sequence.length;
      $('large').src = photo.src;
      $('large').alt = (photo.label ? photo.label+' · ' : '')+work.alt;
      angle.selectedIndex = i;
      Array.from(bar.children).forEach((button,j)=>button.setAttribute('aria-pressed',j===i));
    }
    bar.replaceChildren();
    angle.replaceChildren();
    angle.hidden = bar.hidden = work.views.length===1;
    angle.onchange = ()=>show(angle.selectedIndex);
    if (work.views.length>1) work.views.forEach((photo,i)=>{
      const button = document.createElement('button');
      button.textContent = photo.label;
      button.onclick = ()=>show(i);
      bar.append(button);
      angle.add(new Option(photo.label+' ('+(i+1)+' / '+work.views.length+')'));
    });
    show(view);
  }

  document.addEventListener('click', e=>{
    const button = e.target.closest('[data-work]');
    if (!button) return;
    sequence = button.closest('#collection') ? group : all;
    index = sequence.findIndex(work=>work.id===button.dataset.work);
    browse(0,Number(button.dataset.view||0));
    dialog.showModal();
  });
  $('prev').onclick = ()=>browse(-1);
  $('next').onclick = ()=>browse(1);
  $('close').onclick = ()=>dialog.close();
  let swipe;
  $('frame').addEventListener('touchstart',e=>{
    swipe = e.touches.length===1 && $('zoom').getAttribute('aria-pressed')!=='true' ? e.touches[0] : null;
  },{passive:true});
  $('frame').addEventListener('touchmove',e=>{
    if (!swipe || !e.cancelable) return;
    const dx = Math.abs(e.touches[0].clientX-swipe.clientX);
    const dy = Math.abs(e.touches[0].clientY-swipe.clientY);
    if (dx>8 && dx>1.6*dy) e.preventDefault();
  },{passive:false});
  $('frame').addEventListener('touchend',e=>{
    if (!swipe) return;
    const dx = e.changedTouches[0].clientX-swipe.clientX;
    const dy = e.changedTouches[0].clientY-swipe.clientY;
    swipe = null;
    if (Math.abs(dx)>48 && Math.abs(dx)>1.6*Math.abs(dy)) {
      if (e.cancelable) e.preventDefault();
      browse(dx<0 ? 1 : -1);
    }
  },{passive:false});
  dialog.addEventListener('keydown', e=>{
    if ($('zoom').getAttribute('aria-pressed')==='true') return;
    if (e.key==='ArrowLeft'||e.key==='ArrowRight') {
      e.preventDefault();
      browse(e.key==='ArrowLeft'?-1:1);
    }
  });
})();
