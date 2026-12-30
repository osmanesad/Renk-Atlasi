(() => {
  const $ = id => document.getElementById(id);
  const layer = $('layer'), ctx = layer.getContext('2d');
  const kit = $('kit');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const paints = ['#ed006c','#ff6100','#ffcb00','#289503','#103fe3','#191712'];
  const names = ['Pembe','Turuncu','Sarı','Yeşil','Mavi','Siyah'];
  const options = ['Parlak boya','Mat boya','Oje','Ruj','Gül','Dal','Yaprak','Bant','Kraft','Şönil','Sim','Kum'];
  const photos = {'Gül':'gul','Pembe taç':'gul-pembe','Beyaz taç':'gul-beyaz','Ruj':'ruj','Dal':'dal','Yaprak':'dal','Bant':'bant','Şönil':'sonil'};
  const touch = matchMedia('(any-pointer:coarse)');
  const textures = new Map();
  const stamps = {};
  const marks = [];
  let color = 0, tool = options[0], active = false, open = false;
  let current = null, pointer = null, cursor = null, frame = 0;
  let undoClear = null;
  let drawing = false, pending = null;

  // Replay a stroke with the same grain and scatter on every redraw.
  function texture(seed) {
    return () => ((seed = Math.imul(seed,1664525)+1013904223 >>> 0) / 4294967296);
  }
  function dot(c,x,y,r,fill) {
    c.fillStyle = fill;
    c.beginPath();
    c.arc(x,y,r,0,Math.PI*2);
    c.fill();
  }
  function stamp(c,kind,tint,random) {
    if (photos[kind]) {
      const img = stamps[kind];
      if (!img.naturalWidth) return;
      c.shadowColor = '#31160144';
      c.shadowOffsetY = 2;
      c.shadowBlur = 3;
      if (kind==='Yaprak') c.drawImage(img,74,117,83,202,-19,-48,39,96);
      else if (kind.endsWith('taç')) c.drawImage(img,-38,-38,76,76);
      else if (kind==='Ruj') c.drawImage(img,-46,-46,92,92);
      else c.drawImage(img,-66,-66,132,132);
    } else {
      // Reuse small transparent textures instead of repainting every grain on scroll.
      const key = kind==='Sim' ? tint : kind;
      if (!textures.has(key)) {
        const tile = document.createElement('canvas');
        tile.width = tile.height = 256;
        const brush = tile.getContext('2d');
        brush.scale(2,2);
        brush.translate(64,64);
        grain(brush,kind,tint,texture(791));
        textures.set(key,tile);
      }
      c.drawImage(textures.get(key),-64,-64,128,128);
    }
  }
  function grain(c,kind,tint,random) {
    if (kind==='Kraft') {
      c.fillStyle = '#c29867';
      c.beginPath();
      for (const side of [-1,1]) {
        for (let i=0;i<=20;i++) c.lineTo((i-10)*6*side,side*(29+random()*5));
      }
      c.fill();
      for(let i=0;i<620;i++) dot(c,random()*120-60,random()*60-30,random(),random()<.5?'#60220430':'#ffedbb55');
    } else if (kind==='Kum'||kind==='Sim') {
      const glitter = kind==='Sim';
      for(let i=0;i<(glitter?95:590);i++) {
        const a = random()*Math.PI*2, d = random()*53;
        const x = d*Math.cos(a), y = d*Math.sin(a);
        const palette = glitter ? [tint,'#ffcc2d','#fff7d9','#ca8d18'] : ['#b48c54','#875733','#eac282','#eedbbc'];
        dot(c,x,y,random()*(glitter?2.5:1.3)+.3,palette[Math.floor(random()*4)]);
        if (glitter && i%12===0) {
          c.fillStyle = '#fff';
          c.fillRect(x-5,y,10,1.5);
          c.fillRect(x,y-5,1.5,10);
        }
      }
    }
  }
  function paint(c,mark,points,random,age) {
    const {kind,tint} = mark;
    const gloss = kind==='Oje'||kind==='Parlak boya';
    const size = kind==='Oje'?15:kind==='Ruj'?23:34;
    c.lineCap = c.lineJoin = 'round';
    function line(dx,dy,width,style) {
      c.strokeStyle = style;
      c.lineWidth = width;
      c.beginPath();
      c.moveTo(dx-.1,dy);
      for (const [x,y] of points) c.lineTo(x+dx,y+dy);
      c.stroke();
    }
    if (kind==='Ruj') {
      if (points.length===1) {
        c.rotate(random()*.55-.28);
        stamp(c,kind,tint,random);
        return;
      }
      line(0,0,size,tint);
      for(let i=0;i<16;i++) line(random()*14-7,random()*25-12,random()*1.8,i%2?'#56002555':'#fff3d555');
      return;
    }
    line(0,0,size,tint);
    for(let i=0;i<15;i++) {
      const a = random()*Math.PI*2, r = random()*size*1.45;
      dot(c,Math.cos(a)*r,Math.sin(a)*r,random()*size*.14,tint);
    }
    if (gloss) {
      const [x,y] = points.at(-1);
      const length = (12+random()*28)*age;
      c.strokeStyle = tint;
      c.lineWidth = size*.18;
      c.beginPath();
      c.moveTo(x,y);
      c.lineTo(x,y+length);
      c.stroke();
      dot(c,x,y+length,size*.15,tint);
      line(-size*.15,-size*.33,size*.085,'#ffffff77');
      dot(c,-size*.23,-size*.25,size*.09,'#fff9');
      dot(c,x-1,y+length-1,1.3,'#ffffffbb');
    }
  }
  function draw(c,mark,age=1) {
    const random = texture(mark.seed);
    if (options.indexOf(mark.kind)<4) {
      paint(c,mark,mark.points,random,age);
    } else {
      let petal = mark.petal;
      for(const [x,y] of mark.points) {
        c.save();
        c.translate(x,y);
        c.rotate(random()*.95-.48);
        const kind = mark.kind==='Gül' && petal!==undefined
          ? (petal++%2 ? 'Beyaz taç' : 'Pembe taç') : mark.kind;
        stamp(c,kind,mark.tint,random);
        c.restore();
      }
    }
  }
  function request() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  function render(time) {
    frame = 0;
    ctx.clearRect(0,0,innerWidth,innerHeight);
    const bounds = new Map();
    for (const mark of marks) {
      if (!mark.anchor.isConnected) continue;
      if (!bounds.has(mark.anchor)) bounds.set(mark.anchor,mark.anchor.getBoundingClientRect());
      const rect = bounds.get(mark.anchor);
      const y = rect.top + mark.top*rect.height;
      if (y+mark.max < -100 || y+mark.min > innerHeight+100) continue;
      const wet = mark.kind==='Oje'||mark.kind==='Parlak boya';
      const age = !wet||reduced.matches ? 1 : Math.min(1,(time-mark.start)/480);
      ctx.save();
      ctx.translate(mark.left*rect.width+rect.left,y);
      draw(ctx,mark,age);
      ctx.restore();
      if (age<1) request();
    }
    if (active && cursor) {
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cursor.x,cursor.y,14,0,Math.PI*2);
      ctx.stroke();
    }
  }
  function resize() {
    const ratio = Math.min(devicePixelRatio,touch.matches ? 1.5 : 2);
    layer.width = innerWidth*ratio;
    layer.height = innerHeight*ratio;
    ctx.scale(ratio,ratio);
    request();
  }
  function makeMark(x,y,kind=tool,tint=paints[color]) {
    const anchor = [...document.querySelectorAll('.spread')].find(el=>{
      const box = el.getBoundingClientRect();
      return box.top<=y && box.bottom>=y;
    }) || [...document.querySelectorAll('main section,footer')].find(el=>el.getBoundingClientRect().bottom>=y) || document.body;
    const rect = anchor.getBoundingClientRect();
    return {anchor,left:(x-rect.left)/rect.width,top:(y-rect.top)/rect.height,
      x,y,kind,tint,points:[[0,0]],min:0,max:0,start:performance.now(),seed:Math.floor(Math.random()*1e8)};
  }
  function put(x,y) {
    const first = marks.length===0;
    undoClear = null;
    current = makeMark(x,y);
    if (tool==='Gül') {
      const previous = marks.findLast(m=>m.kind==='Gül');
      current.petal = previous ? previous.petal+previous.points.length : 0;
    }
    marks.push(current);
    $('status').textContent = '';
    if (first) update();
    request();
  }
  layer.onpointerdown = e=>{
    if (!active || pointer!==null || e.button!==0) return;
    if (open) {expand(false);return}
    pointer = e.pointerId;
    layer.setPointerCapture(pointer);
    cursor = null;
    if (e.pointerType==='touch' && !drawing) {
      pending = {x:e.clientX,y:e.clientY};
    } else put(e.clientX,e.clientY);
  };
  layer.onpointermove = e=>{
    if (pending && pointer===e.pointerId) {
      if (Math.hypot(e.clientX-pending.x,e.clientY-pending.y)>9) pending = null;
      return;
    }
    if (!current || pointer!==e.pointerId) return;
    const dx = e.clientX-current.x, dy = e.clientY-current.y;
    const [x,y] = current.points.at(-1);
    const distance = options.indexOf(current.kind)<4 ? 2 : current.kind==='Sim'||current.kind==='Kum' ? 20 : current.kind==='Gül' ? 60 : 85;
    if (Math.hypot(dx-x,dy-y)<distance) return;
    current.min = Math.min(current.min,dy);
    current.max = Math.max(current.max,dy);
    current.points.push([dx,dy]);
    request();
  };
  layer.onpointerup = e=>{
    if (pending && e.pointerId===pointer) put(pending.x,pending.y);
  };
  layer.onlostpointercapture = e=>{
    if (e.pointerId===pointer) {current=null;pointer=null;pending=null}
  };
  // Some mobile browsers suppress the synthetic click immediately after a fast stroke.
  let actionTap = null;
  kit.addEventListener('touchstart',e=>{
    actionTap = drawing && e.touches.length===1 ? e.touches[0] : null;
  },{passive:true});
  kit.addEventListener('touchend',e=>{
    const start = actionTap;
    actionTap = null;
    const end = e.changedTouches[0];
    const button = e.target.closest('button');
    if (!start || !button || !e.cancelable || Math.hypot(start.clientX-end.clientX,start.clientY-end.clientY)>9) return;
    e.preventDefault();
    button.click();
  },{passive:false});
  layer.onkeydown = e=>{
    if (!active) return;
    cursor ||= {x:innerWidth/2,y:innerHeight/2};
    if (e.key===' '||e.key==='Enter') put(cursor.x,cursor.y);
    else if (e.key.startsWith('Arrow')) {
      const delta = e.shiftKey ? 60 : 12;
      cursor.x += (Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft'))*delta;
      cursor.y += (Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp'))*delta;
      cursor.x = Math.max(0,Math.min(innerWidth,cursor.x));
      cursor.y = Math.max(0,Math.min(innerHeight,cursor.y));
    } else return;
    e.preventDefault();
    request();
  };
  document.addEventListener('click',e=>{
    if (open && !kit.contains(e.target) && !e.target.closest('#try')) expand(false);
  });

  function update() {
    kit.hidden = !open&&!active&&!marks.length&&!undoClear;
    kit.classList.toggle('compact',!open&&!active);
    $('try').setAttribute('aria-expanded',open||active);
    kit.classList.toggle('expanded',open);
    document.body.classList.toggle('painting',active);
    layer.classList.toggle('freehand',drawing);
    $('tap').setAttribute('aria-pressed',!drawing);
    $('draw').setAttribute('aria-pressed',drawing);
    for (const area of document.querySelectorAll('header, main, footer')) area.inert = active;
    $('tools').hidden = !open;
    $('mode').hidden = !active;
    $('actions').hidden = !active&&!marks.length&&!undoClear;
    $('done').hidden = !active&&!open&&!undoClear;
    ui.set($('done').querySelector('span'),active ? 'Bitir' : 'Kapat');
    $('clear').hidden = !active&&!marks.length;
    ui.set($('undo').querySelector('span'),undoClear ? 'Temizlemeyi geri al' : 'Geri al');
    kit.classList.toggle('edited',!$('actions').hidden);
    $('options').setAttribute('aria-expanded',open);
    ui.set($('options').querySelector('b'),open ? 'Kapat' : 'Malzemeler');
    ui.set($('selected'),tool);
    $('undo').disabled = !marks.length&&!undoClear;
    $('clear').disabled = !marks.length;
    [...$('colors').children].forEach((b,i)=>b.setAttribute('aria-pressed',active&&color===i));
    [...$('materials').children].forEach((b,i)=>b.setAttribute('aria-pressed',active&&tool===options[i]));
  }
  function expand(value) {
    if (value && !$('materials').childElementCount) prepareTools();
    open = value;
    update();
    if (!open && !active && kit.hidden && kit.contains(document.activeElement)) $('try').focus({preventScroll:true});
  }
  function select(kind) {
    tool = kind;
    active = true;
    expand(false);
    ui.set($('status'),touch.matches
      ? (drawing ? 'Parmağınla çiz. Kaydırmak için Dokun’u seç.' : 'İz bırakmak için dokun, gezinmek için kaydır.')
      : 'Tıkla ya da sürükle. Bitirmek için Esc’ye bas.');
    layer.focus({preventScroll:true});
  }
  function samples() {
    [...$('materials').children].forEach((b,i)=>{
      const c = b.querySelector('canvas').getContext('2d');
      c.clearRect(0,0,110,88);
      c.save();
      c.translate(55,44);
      c.scale(.64,.64);
      if (i<3) c.translate(-25,0);
      draw(c,{kind:options[i],points:i<3?[[0,0],[50,-13]]:[[0,0]],tint:paints[color],seed:42});
      c.restore();
    });
  }
  function prepareTools() {
    for (const kind of options) {
      const b = document.createElement('button'), icon = document.createElement('canvas');
      icon.width = 110;
      icon.height = 88;
      icon.setAttribute('aria-hidden','true');
      const label = document.createElement('span');
      ui.set(label,kind);
      b.append(icon,label);
      b.onclick = ()=>select(kind);
      $('materials').append(b);
    }
    for (const [kind,src] of Object.entries(photos)) {
      const img = stamps[kind] = new Image();
      img.onload = ()=>{samples();request()};
      img.src = 'malzeme/'+src+'.webp';
    }
    names.forEach((name,i)=>{
      const b = document.createElement('button'), img = new Image();
      img.src = 'malzeme/boya-'+i+'.webp';
      ui.attr(img,'alt',name);
      ui.attr(b,'title',name);
      b.append(img);
      b.onclick = ()=>{
        color = i;
        samples();
        select(options.indexOf(tool)<4||tool==='Sim'?tool:options[0]);
      };
      $('colors').append(b);
    });
    samples();
    resize();
  }
  $('tap').onclick = ()=>{drawing=false;select(tool)};
  $('draw').onclick = ()=>{drawing=true;select(tool)};
  $('undo').onclick = ()=>{
    if (undoClear) {marks.push(...undoClear);undoClear=null}
    else marks.pop();
    update();
    request();
  };
  $('clear').onclick = ()=>{
    undoClear = marks.splice(0);
    color = 0;
    tool = options[0];
    samples();
    finish();
  };
  function finish() {
    active = false;
    drawing = false;
    cursor = current = pending = pointer = null;
    $('status').textContent = '';
    expand(false);
    request();
    (kit.hidden ? $('try') : $('reopen')).focus({preventScroll:true});
  }
  $('done').onclick = ()=>{
    if (!active&&!open) undoClear=null;
    finish();
  };
  $('options').onclick = ()=>expand(!open);
  $('try').onclick = $('reopen').onclick = ()=>{
    expand(!open);
    if (open) $('materials').firstChild.focus({preventScroll:true});
  };
  document.addEventListener('keydown',e=>{
    if (e.key==='Escape' && !$('viewer').open) {
      if (open) expand(false);
      else if (active) $('done').click();
    }
  });
  window.addEventListener('scroll',()=>{
    if (marks.length) request();
  },{passive:true});
  window.addEventListener('resize',()=>{if ($('materials').childElementCount) resize()});
  new ResizeObserver(()=>{if (marks.length) request()}).observe($('collection'));
  update();
})();
