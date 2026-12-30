(() => {
  const $ = id => document.getElementById(id);
  const {artist,local,title,all,filter,fields,path,byId} = portfolio;
  const direct = document.body.dataset.detail;
  const base = document.createElement('base');
  base.href = new URL(direct?'../':'./',location.href);
  document.head.prepend(base);
  const home = base.href;
  if (!direct) {
    // Anchor links retain the actual entry URL, including index.html on local servers.
    base.href = location.href.split('#')[0];
  }
  const dialog = $('viewer');
  const workURL = work=>ui.url(new URL(path(work),home));
  const homeTitle = 'Ayşegül Dağ — Tuval, analog fotoğraf ve kolaj';
  let activeView = 0;
  let group = all, start = 0, sequence = all, index, origin, opener;
  const pageSize = 6;
  const filters = document.querySelectorAll('[data-filter]');
  let type = '';
  let renderPage;

  if (!direct) {
    for (const [key,slot] of [['portrait',0],['studio',1]]) {
      if (!artist[key]?.src) continue;
      const image = new Image();
      image.src = artist[key].src;
      image.alt = artist[key].alt || '';
      image.loading = 'lazy';
      image.className = 'paper';
      $('photos').children[slot].replaceWith(image);
    }
    if (artist.handwriting?.src) {
      Object.assign($('handwriting'),artist.handwriting,{hidden:false});
    }
    if (artist.email) {
      Object.assign($('email'),{href:'mailto:'+artist.email,textContent:artist.email,hidden:false});
    }
    const header = document.querySelector('header');
    const links = [...header.querySelectorAll('nav a')];
    const updateHeader = () => {
      header.classList.toggle('pinned',scrollY>18);
      const atEnd = scrollY+innerHeight>=document.documentElement.scrollHeight-2;
      const current = atEnd ? links.at(-1) : links.findLast(link=>document.querySelector(link.hash).getBoundingClientRect().top<innerHeight*.45);
      for (const link of links) {
        if (link===current) link.setAttribute('aria-current','location');
        else link.removeAttribute('aria-current');
      }
    };
    window.addEventListener('scroll',updateHeader,{passive:true});
    updateHeader();
    renderPage = function(offset, navigate=false) {
      start = offset;
      const spread = document.createElement('div');
      spread.className = 'spread';
      const batch = group.slice(start,start+pageSize);
      for (const work of batch) {
        const button = document.createElement('a');
        button.href = workURL(work);
        const label = document.createElement('span');
        const image = new Image();
        const {src,w,h} = work.views[0];
        image.loading = 'lazy';
        image.decoding = 'async';
        image.sizes = '(max-width:680px) '+([0,3].includes(spread.childElementCount)?'76':'43')+'vw, 28vw';
        image.srcset = [work.small && work.small+' 380w',work.preview && work.preview+' 540w',src+' '+w+'w'].filter(Boolean).join(', ');
        image.fetchPriority = 'low';
        image.src = src;
        image.alt = local(work.alt)||title(work);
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
        spread.firstChild?.focus({preventScroll:true});
        $('calismalar').scrollIntoView({behavior:'instant'});
      }
    };
    $('earlier').onclick = ()=>renderPage(start-pageSize,true);
    $('later').onclick = ()=>renderPage(start+pageSize,true);
    for (const button of filters) {
      button.querySelector('span').textContent = filter(button.dataset.filter).length;
      button.insertAdjacentHTML('beforeend','<svg viewBox="0 0 200 53" preserveAspectRatio="none" aria-hidden="true"><path d="M8 32C28 5 181 -1 192 22S36 56 12 39S99 2 151 9"/></svg>');
      button.onclick = () => {
        filters.forEach(b=>b.setAttribute('aria-pressed',b===button));
        type = button.dataset.filter;
        group = filter(type);
        renderPage(0);
      };
    }
    const focus = new URL(location.href).searchParams.get('eser');
    if (byId.has(focus)) {
      const requested = new URL(location.href).searchParams.get('filtre');
      if (requested && filter(requested).includes(byId.get(focus))) {
        [...filters].find(b=>b.dataset.filter===requested)?.click();
      }
      window.addEventListener('load',()=>requestAnimationFrame(()=>locate(byId.get(focus))),{once:true});
      base.href = ui.url(home).href;
      history.replaceState(null,'',ui.url(home+'#calismalar'));
    }
  }

  function locate(work) {
    const pos = group.indexOf(work);
    if (pos<0) return;
    const offset = Math.floor(pos/pageSize)*pageSize;
    if (start!==offset) renderPage(offset);
    const target = [...$('collection').querySelectorAll('[data-work]')].find(el=>el.dataset.work===work.id);
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'center',behavior:'instant'});
  }

  function zoom(on, x=.5, y=.5) {
    const frame = $('frame');
    $('zoom').setAttribute('aria-pressed',on);
    ui.attr($('zoom'),'aria-label',on?'Uzaklaştır':'Yakınlaştır');
    frame.scrollLeft = on ? frame.scrollWidth*x-frame.clientWidth/2 : 0;
    frame.scrollTop = on ? frame.scrollHeight*y-frame.clientHeight/2 : 0;
  }
  $('zoom').onclick = e => {
    const rect = $('frame').getBoundingClientRect();
    zoom($('zoom').getAttribute('aria-pressed')!=='true',
      e.detail ? (e.clientX-rect.left)/rect.width : .5,
      e.detail ? (e.clientY-rect.top)/rect.height : .5);
  };

  function browse(step,view=0) {
    index = (index+step+sequence.length)%sequence.length;
    const work = sequence[index];
    const bar = $('views');
    $('caption').textContent = title(work);
    const play = $('playArt');
    play.hidden = !/^kagit-(0[1-9]|[1-3]\d|4[0-2])$/.test(work.id);
    if (play.hidden) play.removeAttribute('href');
    else play.href = ui.url(new URL('renk-atlasi/?eser='+work.id,home));
    $('position').textContent = (index+1)+' / '+sequence.length;
    $('shareStatus').textContent = '';
    $('manual').hidden = true;
    const info = fields(work);
    $('metadata').hidden = !info.length;
    $('metadata').replaceChildren(...info.map(([key,value])=>{
      const p = document.createElement('p');
      p.textContent = key+' · '+value;
      return p;
    }));
    const state = {work:work.id,origin,type};
    history.replaceState(state,'',workURL(work));
    document.title = title(work)+' — Ayşegül Dağ';
    function show(i) {
      activeView = i;
      zoom(false);
      const photo = work.views[i];
      $('large').src = photo.src;
      $('large').alt = (photo.label ? ui.t(photo.label)+' · ' : '')+(local(work.alt)||title(work));
      Array.from(bar.children).forEach((button,j)=>button.setAttribute('aria-pressed',j===i));
      bar.children[i]?.scrollIntoView({inline:'nearest',block:'nearest',behavior:'instant'});
    }
    bar.replaceChildren();
    bar.hidden = work.views.length===1;
    if (!bar.hidden) work.views.forEach((photo,i)=>{
      const button = document.createElement('button');
      const image = new Image();
      image.src = photo.thumb||photo.src;
      image.alt = '';
      button.append(image,photo.label ? ui.t(photo.label) : String(i+1));
      button.onclick = ()=>show(i);
      bar.append(button);
    });
    show(view);
  }


  function open(id,source,view=0) {
    origin = source;
    sequence = source==='collection' ? group : all;
    index = sequence.indexOf(byId.get(id));
    dialog.showModal();
    browse(0,view);
  }
  function restore() {
    if (!dialog.open) return;
    dialog.close();
    document.title = ui.t(homeTitle);
    if (origin==='collection') {
      const work = sequence[index];
      // Browser history may restore scroll after popstate. Recenter on the next frame.
      requestAnimationFrame(()=>{if (!dialog.open) locate(work)});
    }
    else opener?.focus({preventScroll:true});
  }
  function close() {
    if (direct) {
      const url = ui.url(home);
      url.searchParams.set('eser',sequence[index].id);
      if (type) url.searchParams.set('filtre',type);
      location.replace(url);
    } else {
      history.back();
    }
  }
  if (direct) {
    type = history.state?.type||'';
    group = filter(type);
    open(direct,history.state?.origin||'');
  } else {
    document.addEventListener('click', e=>{
      const button = e.target.closest('[data-work]');
      if (!button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      opener = button;
      history.pushState(null,'',location.href);
      open(button.dataset.work,button.closest('#collection')?'collection':'cover',Number(button.dataset.view||0));
    });
    window.addEventListener('popstate',e=>{
      if (e.state?.work) open(e.state.work,e.state.origin);
      else restore();
    });
  }
  const gameLinks = [...document.querySelectorAll('.atlas-start,.puzzle-preview')];
  const description = document.querySelector('meta[name="description"]');
  const originalDescription = description.content;
  function localize() {
    if (!direct) {
      const entry = ui.url(base.href);
      base.href = entry.href;
      for (const link of gameLinks) link.href = ui.url(link.href);
      renderPage(start);
      description.content = ui.lang==='en'
        ? 'Explore Ayşegül Dağ’s paintings, film photographs and collages, discover her materials and get in touch.'
        : originalDescription;
    } else {
      const original = byId.get(direct);
      document.querySelector('.static h1').textContent = title(original);
      description.content = local(original.alt);
      document.querySelectorAll('.static img').forEach(img=>img.alt=local(original.alt));
    }
    if (!dialog.open) {
      document.title = ui.t(homeTitle);
      return;
    }
    // Keep the selected angle and zoom position while relabelling the viewer.
    const work = sequence[index];
    const frame = $('frame');
    const left = frame.scrollLeft, top = frame.scrollTop;
    const enlarged = $('zoom').getAttribute('aria-pressed')==='true';
    browse(0,activeView);
    if (enlarged) {
      zoom(true);
      frame.scrollLeft = left;
      frame.scrollTop = top;
    }
  }
  ui.onChange(localize);
  window.addEventListener('popstate',()=>{
    history.replaceState(history.state,'',ui.url(location.href));
  });
  $('copy').onclick = async()=>{
    const url = workURL(sequence[index]).href;
    const manual = $('manual');
    try {
      await navigator.clipboard.writeText(url);
      ui.set($('shareStatus'),'Bağlantı kopyalandı.');
    } catch {
      manual.hidden = false;
      manual.value = url;
      manual.focus();
      manual.select();
      ui.set($('shareStatus'),'Bağlantıyı seçip kopyalayabilirsin.');
    }
  };
  dialog.oncancel = e=>{e.preventDefault();close()};
  $('prev').onclick = ()=>browse(-1);
  $('next').onclick = ()=>browse(1);
  $('close').onclick = close;
  let swipe;
  $('frame').addEventListener('touchstart',e=>{
    swipe = e.touches.length===1 && $('zoom').getAttribute('aria-pressed')!=='true' ? e.touches[0] : null;
  },{passive:true});
  $('frame').addEventListener('touchmove',e=>{
    if (e.touches.length!==1) swipe = null;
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
  $('frame').addEventListener('touchcancel',()=>{swipe=null});
  dialog.addEventListener('keydown', e=>{
    if ($('zoom').getAttribute('aria-pressed')==='true') return;
    if (e.target===$('manual')) return;
    if (e.key==='ArrowLeft'||e.key==='ArrowRight') {
      e.preventDefault();
      browse(e.key==='ArrowLeft'?-1:1);
    }
  });
})();
