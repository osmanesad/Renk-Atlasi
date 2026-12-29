// Optional interaction tests. Run with Playwright and Chrome installed.
const assert = require('node:assert/strict');
const path = require('node:path');
const {chromium} = require('playwright');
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
  const mobile = width<500;
  const page = await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
    const url = new URL(route.request().url());
    const file = path.resolve(root,'.'+url.pathname);
    if (url.origin!=='http://studio.test'||!file.startsWith(root+path.sep)) return route.abort();
    return route.fulfill({path:file});
  });
  await page.goto('http://studio.test/index.html');
  const tap = selector => mobile ? page.tap(selector) : page.click(selector);
  const pause = () => page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  const ink = () => page.evaluate(()=>{
    const canvas = document.getElementById('layer');
    return canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data.some(n=>n);
  });
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
  assert.ok(!await page.isVisible('#kit'));
  await tap('.down');
  assert.equal(await page.locator('.spread button').count(),6);
  await tap('.spread button');
  assert.equal(await page.textContent('#position'),'1 / 47');
  if (mobile) {
    await page.selectOption('#angle',{index:2});
    assert.match(await page.getAttribute('#large','src'),/tuval-01-2.webp/);
    const input = await page.context().newCDPSession(page);
    for (const [type,x] of [['touchStart',265],['touchMove',170],['touchMove',85],['touchEnd',0]]) {
      await input.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:190}]:[]});
    }
    await input.detach();
  } else await page.keyboard.press('ArrowRight');
  assert.equal(await page.textContent('#position'),'2 / 47');
  assert.equal(await page.getAttribute('#zoom','aria-pressed'),'false');
  assert.equal(await page.getAttribute('#viewer a','href'),'https://www.instagram.com/lulashel/');
  await tap('#close');
  const ids = [];
  for (;;) {
    ids.push(...await page.locator('.spread button').evaluateAll(items=>items.map(item=>item.dataset.work)));
    if (await page.isDisabled('#later')) break;
    await tap('#later');
  }
  assert.equal(ids.length,47);
  assert.equal(new Set(ids).size,47);
  await tap('#earlier');
  assert.equal(await page.locator('.spread button').first().getAttribute('data-work'),ids[36]);
  await tap('nav a[href="#iletisim"]');
  assert.ok(await page.locator('#iletisim a').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight));
  await tap('#try');
  assert.equal(await page.locator('#materials button').count(),12);
  await tap('#materials button:has-text("Ruj")');
  if (mobile) {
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
  assert.match(await page.getAttribute('#large','src'),/^eserler\/tuval\//);
  await tap('#close');
  await tap('nav a');
  await tap('#clear');
  assert.ok(await page.evaluate(()=>scrollY>0));
  await tap('[data-filter=tuval]');
  assert.equal(await page.locator('.spread button').count(),5);
  assert.deepEqual(errors,[]);
  await page.close();
  console.log('PASS: portfolio interactions',width,height);
}

(async()=>{
  const browser = await chromium.launch({channel:'chrome'});
  try {
    for(const size of [[360,640],[390,844],[1440,900]]) await check(browser,...size);
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
