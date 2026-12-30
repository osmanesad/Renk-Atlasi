// Optional interaction tests. Run with Playwright and Chrome installed.
const assert = require('node:assert/strict');
const path = require('node:path');
const {chromium,webkit} = require('playwright');
const root = path.resolve(__dirname,'../ayseguldag');

async function swipe(page) {
  const input = await page.context().newCDPSession(page);
  const send = (type,touchPoints) => input.send('Input.dispatchTouchEvent',{type,touchPoints});
  await send('touchStart',[{x:160,y:385}]);
  for (let y=375;y>=165;y-=15) await send('touchMove',[{x:160,y}]);
  await send('touchEnd',[]);
  await input.detach();
}

async function check(browser,width,height) {
  const mobile = width<=768;
  const chrome = browser.browserType().name()==='chromium';
  const page = await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
  page.setDefaultTimeout(6000);
  console.log('Testing',browser.browserType().name(),width);
  const errors = [];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
    const url = new URL(route.request().url());
    const file = path.resolve(root,'.'+(url.pathname.endsWith('/')?url.pathname+'index.html':url.pathname));
    if (url.origin!=='http://studio.test'||!file.startsWith(root+path.sep)) return route.abort();
    return route.fulfill({path:file});
  });
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async url=>{window.copied=url}}});
  });
  await page.goto('http://studio.test/index.html');
  const typography = await page.evaluate(async()=>{
    await document.fonts.ready;
    const sample = 'Ayşegül DAĞ İletişim Çığ Öykü';
    const faces = await Promise.all(['430 17px Nunito','400 35px Fraunces','italic 400 46px Fraunces']
      .map(spec=>document.fonts.load(spec,sample)));
    return {
      loaded:faces.every(list=>list.length>0 && list.every(f=>f.status==='loaded')),
      body:getComputedStyle(document.body).fontFamily.split(',')[0],
      heading:getComputedStyle(document.querySelector('#calismalar h2')).fontFamily.split(',')[0]
    };
  });
  assert.deepEqual(typography,{loaded:true,body:'Nunito',heading:'Fraunces'});
  const layout = async (stage,selector)=>{
    const report = await page.evaluate(selector=>{
      const boxes = [...document.querySelectorAll(selector)].filter(el=>el.offsetWidth).map(el=>el.getBoundingClientRect());
      return {
        overflow:document.documentElement.scrollWidth>innerWidth,
        overlap:boxes.some((a,i)=>boxes.slice(i+1).some(b=>a.left<b.right-2&&b.left<a.right-2&&a.top<b.bottom-2&&b.top<a.bottom-2)),
        small:boxes.some(b=>b.width<39||b.height<39)
      };
    },selector);
    assert.deepEqual(report,{overflow:false,overlap:false,small:false},stage+' '+width+' '+JSON.stringify(report));
  };
  await layout('hero','.brand,nav a,.instagram,.utilities .language,.desk button,.down');
  assert.deepEqual(await page.locator('.desk button').evaluateAll(items=>items.map(i=>i.dataset.work)),['kagit-17','tuval-01','kagit-36']);
  const tap = selector => mobile ? page.tap(selector) : page.click(selector);
  const pause = () => page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  const ink = () => page.evaluate(()=>{
    const canvas = document.getElementById('layer');
    return canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data.some(n=>n);
  });
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
  assert.ok(!await page.isVisible('#kit'));
  await tap('nav a[href="#renk-atlasi"]');
  await layout('game links','.puzzle-preview,.atlas-start');
  await page.waitForFunction(()=>{
    const cat=document.querySelector('.atlas-start img');
    return cat.complete && cat.naturalWidth===32 && cat.naturalHeight===32;
  });
  const pieces = await page.locator('.fragments i').evaluateAll(async tiles=>{
    const image = new Image();
    image.src = getComputedStyle(tiles[0]).backgroundImage.slice(5,-2);
    await image.decode();
    return tiles.filter(tile=>tile.offsetWidth>60 && tile.offsetHeight>45 &&
      getComputedStyle(tile).backgroundImage.includes('kagit-01.webp')).length;
  });
  assert.equal(pieces,4);
  await tap('.atlas-start');
  await page.waitForSelector('#home');
  assert.equal(page.url(),'http://studio.test/renk-atlasi/');
  assert.deepEqual(await page.locator('header a').evaluateAll(links=>links.map(a=>a.id)),['portfolioLink']);
  await layout('game header','.identity button,.headlinks a,#helpTop');
  assert.equal(await page.getAttribute('footer a[href*="github"]','href'),'https://github.com/osmanesad');
  await tap('#portfolioLink');
  await page.waitForSelector('.puzzle-preview');
  await tap('.puzzle-preview');
  await page.waitForSelector('#board .tile');
  assert.equal(await page.locator('#board .tile').count(),4);
  await tap('#portfolioLink');
  await page.waitForSelector('#viewer[open]');
  assert.match(page.url(),/eser\/kagit-01.html$/);
  await page.goto('http://studio.test/index.html');
  await page.evaluate(()=>document.fonts.ready);
  await tap('.down');
  assert.equal(await page.locator('.spread a').count(),6);
  await layout('gallery','.spread a,#filters button');
  assert.deepEqual(await page.locator('.spread a').evaluateAll(items=>items.map(i=>i.dataset.work)),['tuval-02','kagit-29','kagit-11','kagit-39','tuval-03','kagit-32']);
  await tap('.spread a');
  assert.equal(await page.textContent('#position'),'1 / 47');
  assert.equal(await page.isVisible('#playArt'),false);
  await layout('viewer','#prev,#next,#close,#copy,.links a');
  await tap('#views button:nth-child(3)');
  assert.match(await page.getAttribute('#large','src'),/tuval-02-2.webp/);
  await tap('#zoom');
  assert.equal(await page.getAttribute('#zoom','aria-pressed'),'true');
  await page.locator('#frame').evaluate(el=>{el.scrollTop=15;el.scrollLeft=15});
  assert.ok(await page.locator('#frame').evaluate(el=>el.scrollLeft>0&&el.scrollTop>0));
  await tap('#zoom');
  await tap('#copy');
  assert.equal(await page.evaluate(()=>window.copied),'http://studio.test/eser/tuval-02.html');
  await page.evaluate(()=>{navigator.clipboard.writeText=async()=>{throw Error('blocked')}});
  await tap('#copy');
  assert.equal(await page.inputValue('#manual'),'http://studio.test/eser/tuval-02.html');
  await page.locator('#next').focus();
  if (mobile && chrome) {
    const input = await page.context().newCDPSession(page);
    for (const [type,x] of [['touchStart',265],['touchMove',170],['touchMove',85],['touchEnd',0]]) {
      await input.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:190}]:[]});
    }
    await input.detach();
  } else await page.keyboard.press('ArrowRight');
  assert.equal(await page.textContent('#position'),'2 / 47');
  assert.equal(await page.isVisible('#playArt'),true);
  assert.match(await page.getAttribute('#playArt','href'),/renk-atlasi\/\?eser=kagit-29$/);
  assert.equal(await page.getAttribute('#zoom','aria-pressed'),'false');
  assert.equal(await page.getAttribute('#viewer .links a','href'),'https://www.instagram.com/lulashel/');
  await tap('#close');
  await page.waitForSelector('#viewer',{state:'hidden'});
  await tap('.spread a:nth-child(6)');
  await tap('#next');
  const seventh = await page.evaluate(()=>portfolio.all[6].id);
  await tap('#close');
  await page.waitForFunction(id=>document.activeElement?.dataset.work===id,seventh);
  await pause();
  assert.ok(await page.evaluate(()=>{const r=document.activeElement.getBoundingClientRect();return r.top<innerHeight && r.bottom>60}));
  await tap('#earlier');
  const ids = [];
  for (;;) {
    ids.push(...await page.locator('.spread a').evaluateAll(items=>items.map(item=>item.dataset.work)));
    if (await page.isDisabled('#later')) break;
    await tap('#later');
  }
  assert.equal(ids.length,47);
  assert.equal(new Set(ids).size,47);
  await tap('#earlier');
  assert.equal(await page.locator('.spread a').first().getAttribute('data-work'),ids[36]);
  await tap('[data-filter=kagit]');
  await tap('.spread a:nth-child(6)');
  await tap('#next');
  const paper7 = await page.evaluate(()=>portfolio.filter('kagit')[6].id);
  await page.goBack();
  await page.waitForFunction(id=>document.activeElement?.dataset.work===id,paper7);
  assert.equal(await page.getAttribute('[data-filter=kagit]','aria-pressed'),'true');
  await page.goForward();
  await page.waitForSelector('#viewer[open]');
  assert.ok(page.url().endsWith('/'+paper7+'.html'));
  await page.keyboard.press('Escape');
  await page.waitForSelector('#viewer',{state:'hidden'});
  await tap('nav a[href="#iletisim"]');
  assert.ok(await page.locator('#iletisim a[href]').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight));
  await tap('#try');
  assert.equal(await page.locator('#materials button').count(),12);
  await tap('#materials button:has-text("Ruj")');
  const verifyIcons = async selectors => {
    for(const selector of selectors) {
      const button = page.locator(selector);
      assert.equal(await button.locator('svg.icon:visible').count(),1,selector);
      const rect = await button.boundingBox();
      assert.ok(rect.width>=43.9 && rect.height>=43.9,selector+' must have a 44px target');
    }
  };
  await verifyIcons(['#options','#undo','#clear','#done']);
  if (mobile) await verifyIcons(['#tap','#draw']);
  await layout('paint','#colors button,#options,#tap,#draw,#actions button');
  if (mobile && chrome) {
    // A tap during inertial scrolling stops the fling instead of selecting a tool.
    await page.evaluate(()=>document.addEventListener('scrollend',()=>window.scrollSettled=true,{once:true}));
    await swipe(page);
    await page.waitForFunction(()=>scrollY>60 && window.scrollSettled);
    assert.equal(await ink(),false,'Scrolling must not paint');
    await tap('#draw');
    assert.equal(await page.getAttribute('#draw','aria-pressed'),'true');
    await page.evaluate(()=>scrollTo(0,0));
    await pause();
    await swipe(page);
    assert.equal(await page.evaluate(()=>scrollY),0,'Drawing must not scroll');
  } else if(mobile) {
    await page.touchscreen.tap(160,210);
  } else {
    await page.mouse.move(130,210);
    await page.mouse.down();
    await page.mouse.move(340,280,{steps:8});
    await page.mouse.up();
  }
  await pause();
  assert.ok(await ink());
  await tap('#undo');
  await pause();
  assert.ok(!await ink());
  if (mobile) await tap('#tap');
  for (let i=1;i<=12;i++) {
    await tap('#options');
    await tap('#materials button:nth-child('+i+')');
    if (mobile) await page.touchscreen.tap(160,210);
    else await page.mouse.click(160,210);
    await pause();
    assert.ok(await ink(),'No mark for material '+i);
    if (i!==12) {
      await tap('#undo');
      await pause();
      assert.ok(!await ink());
    }
  }
  await tap('#done');
  await tap('#clear');
  await pause();
  assert.ok(!await ink());
  await tap('#undo');
  await pause();
  assert.ok(await ink());
  await tap('.two');
  assert.equal(await page.isVisible('#layer'),false);
  await verifyIcons(['#prev','#next','#close','#copy','.links a']);
  assert.match(await page.getAttribute('#large','src'),/^eserler\/tuval\//);
  await tap('#close');
  await page.waitForSelector('#viewer',{state:'hidden'});
  await tap('nav a');
  await tap('#clear');
  assert.ok(await page.evaluate(()=>scrollY>0));
  await tap('[data-filter=tuval]');
  assert.equal(await page.locator('.spread a').count(),5);
  assert.equal(await page.locator('#colors button').count(),6);
  await page.goto('http://studio.test/eser/tuval-01.html');
  await page.waitForSelector('#viewer[open]');
  await tap('#next');
  await tap('#close');
  await page.waitForSelector('#collection a:focus');
  await page.waitForFunction(()=>document.activeElement?.dataset.work==='tuval-04');
  await page.goto('http://studio.test/eser/kagit-17.html');
  await page.waitForSelector('#viewer[open]');
  await layout('play art','.links a,#copy,#playArt');
  await tap('#playArt');
  await page.waitForSelector('#board .tile');
  assert.equal(await page.locator('#board .tile').count(),9);
  await tap('#quickHint');
  await page.locator('#hintImage').evaluate(img=>img.decode());
  assert.match(await page.getAttribute('#hintImage','src'),/kagit-17.webp$/);
  await tap('#portfolioLink');
  await page.waitForSelector('#viewer[open]');
  assert.match(page.url(),/eser\/kagit-17.html$/);
  const language = () => page.getAttribute('html','lang');
  await tap('.bar [data-language]');
  assert.equal(await language(),'en');
  assert.equal(await page.textContent('#caption'),'Paper 17');
  await layout('English viewer','.bar button');
  await tap('#playArt');
  await page.waitForSelector('#board .tile');
  assert.equal(await language(),'en');
  assert.match(await page.getAttribute('#board .tile','aria-label'),/^Piece 1/);
  await layout('English header','.identity button,.headlinks a,#helpTop');
  await tap('#board .tile');
  const state = () => page.evaluate(()=>[...order,selected,moveCount]);
  const before = await state();
  await tap('[data-language]');
  assert.equal(await language(),'tr');
  assert.match(await page.getAttribute('#board .tile','aria-label'),/^1. parça/);
  await tap('[data-language]');
  assert.deepEqual(await state(),before);
  await tap('#portfolioLink');
  await page.waitForSelector('#viewer[open]');
  assert.equal(await page.textContent('#caption'),'Paper 17');
  assert.match(page.url(),/kagit-17.html\?lang=en/);
  await tap('#close');
  await page.waitForSelector('#collection a:focus');
  assert.equal(await language(),'en');
  await page.goto('http://studio.test/');
  assert.equal(await language(),'en');
  await page.evaluate(()=>document.fonts.ready);
  await layout('English homepage','.brand,nav a,.instagram,.utilities .language,.desk button,.down');
  await tap('.utilities [data-language]');
  assert.equal(await language(),'tr');
  assert.deepEqual(errors,[]);
  await page.close();
  console.log('PASS: portfolio interactions',width,height);
}

(async()=>{
  const sizes = [[320,568],[360,640],[390,844],[430,932],[768,1024],[1440,900],[1920,1080]];
  for (const engine of process.argv.includes('--webkit')?[webkit]:[chromium]) {
    const browser = await engine.launch(engine===chromium?{channel:'chrome'}:{});
    try {
      for(let i=0;i<sizes.length;i+=2) {
        await Promise.all(sizes.slice(i,i+2).map(size=>check(browser,...size)));
      }
    } finally {await browser.close()}
  }
})().catch(e=>{console.error(e);process.exitCode=1});
