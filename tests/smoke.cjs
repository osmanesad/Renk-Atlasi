const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
class E{constructor(){this.children=[];this.hidden=false;this.style={setProperty(){}};this.dataset={};this.classList={toggle(){},add(){},remove(){}};this.listeners={}}replaceChildren(){this.children=[]}append(...v){this.children.push(...v);for(let x of v)x.parent=this}insertBefore(t){this.append(t)}remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this)}querySelectorAll(){return this.children.filter(x=>x.className?.split(' ').includes('tile'))}setAttribute(){}focus(){}showModal(){this.open=true}close(){this.open=false;this.listeners.close?.()}addEventListener(k,v){this.listeners[k]=v}getBoundingClientRect(){return {left:0,top:0,width:100,height:100}}getContext(){return {fillRect(){},rotate(){},strokeRect(){},drawImage(){},save(){},translate(){},scale(){},restore(){}}}closest(){return this}contains(t){return this.children.includes(t)}setPointerCapture(){}releasePointerCapture(){}}
const els={},by=id=>els[id]??=new E(),listeners={};let stored={},target=null;
const ctx=vm.createContext({URL,location:{href:'http://studio.test/'},document:{getElementById:by,querySelectorAll:()=>[],createElement:()=>new E(),body:new E(),documentElement:new E(),elementFromPoint:()=>target},window:{scrollTo(){},addEventListener(k,v){listeners[k]=v}},localStorage:{getItem:k=>stored[k],setItem:(k,v)=>stored[k]=v},clearTimeout,setTimeout:()=>1,console,requestAnimationFrame:()=>0,performance:{now:()=>1000},matchMedia:()=>({matches:false})});
const scripts=['language.js','english.js','art.js','game.js','walk.js','work.js','book.js','companion.js'].map(x=>fs.readFileSync(path.join(__dirname,'../public/renk-atlasi-assets',x),'utf8'));scripts.forEach(s=>vm.runInContext(s,ctx));const run=s=>vm.runInContext(s,ctx);

assert.equal(run('ART.length'),42); assert.equal(by('map').children.length,8);
run("$('start').onclick()");assert.equal(run('current'),1);assert.equal(run('lesson'),true);assert.equal(run('n'),2);assert.equal(by('board').children.length,4);assert.equal(by('difficulty').hidden,true);assert.equal(by('lessonBanner').hidden,false);
assert.equal(run('getGuide().join(",")'),'0,1');
// Simulated touch drag of first pair.
let t=by('board').children[0],u=by('board').children[1];
by('board').listeners.pointerdown({target:t,button:0,pointerId:5,pointerType:'touch',clientX:0,clientY:0});
target=u;listeners.pointermove({pointerId:5,pointerType:'touch',clientX:40,clientY:40,preventDefault(){}});listeners.pointerup({pointerId:5,clientX:40,clientY:40});
assert.equal(run('moveCount'),1);assert.equal(run('getGuide().join(",")'),'2,3');assert.equal(by('lessonStep').textContent,'2 / 2');
run('choose(2);choose(3)');assert.equal(run('solved'),true);assert.equal(stored['renk-atlasi-lesson-01-v3'],'yes');assert.equal(by('quickNext').hidden,false);assert.equal(by('quickNext').textContent,'Macera başlasın →');
run("$('quickNext').onclick()");assert.equal(run('current'),6);assert.equal(run('lesson'),false);assert.equal(run('n'),3);assert.equal(run('guideActive'),false);assert.equal(by('board').children.length,9);assert.equal(by('lessonBanner').hidden,true);assert.equal(by('difficulty').hidden,false);
run('for(let i=0;i<9;i++){let j=order.indexOf(i);if(i!==j){choose(i);choose(j)}}');assert.equal(run('solved'),true);assert.equal(stored['dase-renk-atlasi-v1'],'[1,6]');assert.equal(by('quickNext').hidden,false);
run("$('quickNext').onclick()");assert.equal(run('current'),4);run("$('hard').onclick()");assert.equal(run('n'),4);assert.equal(by('board').children.length,16);run('for(let i=0;i<16;i++){let j=order.indexOf(i);if(i!==j)swap(i,j)}');assert.equal(run('solved'),true);
run('goHome()');run("$('start').onclick()");assert.equal(run('current'),10);run("$('quickHint').onclick()");assert.equal(by('hintImage').hidden,false);run("$('quickHint').onclick()");assert.equal(by('hintImage').hidden,true);
run('gallery()');assert.equal(by('gallery').children.length,42);by('gallery').children[41].onclick();assert.equal(run('previewID'),42);run("$('puzzleDetail').onclick()");assert.equal(run('current'),42);
for(let kind of ['cafe','sea','city','garden','sun','paint','party','sunset']){ctx.kind=kind;run("scene($('sceneCanvas'),kind,2)")}
console.log('PASS: first artwork 2x2 lesson, guide updates, simulated touch drag, tap swap, saved lesson, first normal stage, 3x3/4x4, next/resume, hint, 42 artworks, eight backgrounds');
run('enterStreet();moveCat(-999,999)');
assert.equal(run('px===18&&py===177'),true);
listeners.keydown({key:'d',preventDefault(){}});
assert.equal(run('px'),23);listeners.keyup({key:'d'});
by('right').onpointerdown({pointerId:2});run('streetFrame(100);streetFrame(150)');
assert(run('px')>28);by('right').onpointerup({pointerId:2});
for(let i=0;i<8;i++){
  run('moveCat(target()[0]-px,target()[1]-py);drawStreet(1,true);$("take").onclick()');
  assert.equal(run('found.size'),i+1);
  run('$("take").onclick();for(let i=0;i<9;i++)if(order[i]!==i)swap(i,order.indexOf(i));$("quickNext").onclick()');
  assert.equal(run('view'), 'walk');assert.equal(run('stopNo'),i);
  run('changeStop(1)');
}
assert.equal(JSON.parse(stored['atlas-street-v1']).found.length,8);
console.log('PASS: eight streets, controls, collection and puzzle return');
by('make').onclick();
for(const b of by('supplies').children.slice(0,3))b.onclick();
assert.equal(run('layers.length'),3);
by('paper').onpointerdown({clientX:50,clientY:50,pointerId:1});
by('paper').onpointermove({clientX:75,clientY:40,pointerId:1});
by('paper').onpointerup({pointerId:1});
assert.equal(run('layers[2].x'),720);
by('undo').onclick();assert.equal(run('layers[2].x'),480);
run('edits.Döndür(layers[2]);reorder(-1)');
by('draft').onclick();by('blank').onclick();by('loadDraft').onclick();
assert(run("layers[1].type==='Doku'&&layers[1].angle>0"));
console.log('PASS: materials, drag, undo, rotation, order and draft');
run('enterStreet();openBook()');
assert.equal(by('prints').children.length,42);
assert.equal(by('log').children.length,8);
assert(run('seen.has(1)&&seen.has(42)&&visited.size===8'));
by('prints').children[2].onclick();
assert(JSON.parse(stored['atlas-book-v1']).seen.includes(3));
by('closeDetail').onclick();by('bookBack').onclick();assert.equal(run('view'),'walk');
const reload=vm.createContext({...ctx});
scripts.forEach(s=>vm.runInContext(s,reload));
assert(vm.runInContext('seen.has(3)&&found.size===8&&done.has(1)&&visited.size===8',reload));
console.log('PASS: journal, saved discoveries, old completion data and return');
const again=s=>vm.runInContext(s,reload);
again('enterStreet();$("sit").onclick();drawStreet(0,false)');
assert.equal(again('pose'),'sit');
again('$("hop").onclick();drawStreet(0,false);moveCat(120,0);$("sniff").onclick()');
assert(!again('secret'));
again('moveCat(-999,-999);$("sniff").onclick();drawStreet(0,false);openBook()');
assert(by('secretLog').textContent.includes('Nane'));
assert.equal(stored['atlas-mint-v1'],'true');
again('materials();$("supplies").children[0].onclick();$("draft").onclick();$("blank").onclick();restoreDraft()');
assert(again('layers[0].color===mint'));
again('localStorage.setItem=()=>{throw Error()};saveTrip();saveBook();save();enterStreet()');
assert.equal(again('view'),'walk');
console.log('PASS: cat poses, secret, journal, workshop and failed storage');

// A URL override must also work when the browser blocks persistent storage.
const en=vm.createContext({...ctx,location:{href:'http://studio.test/?lang=en'},
  localStorage:{getItem(){throw Error()},setItem(){throw Error()}}});
scripts.forEach(s=>vm.runInContext(s,en));
const english=s=>vm.runInContext(s,en);
assert.equal(english('ui.lang'),'en');
assert(english("stops.every(s=>['title','mood','desc','hint'].every(k=>ui.t(s[k])!==s[k]))"));
english('startScene(1,true)');
assert.equal(by('scene').textContent,'First collage');
english('enterStreet();moveCat(target()[0]-px,target()[1]-py);$("take").onclick();openBook()');
assert.match(by('bookCount').textContent,/seen/);
assert.match(by('log').children[0].textContent,/Collected/);
english('materials();$("supplies").children[0].onclick()');
assert.match(by('layerLabel').textContent,/Photo/);
assert.equal(english('layers[0].type'),'Fotoğraf');
console.log('PASS: English lesson, stops, journal and studio with storage disabled');
