// Shared by the portfolio and Color Atlas. Turkish is the source language.
function createLanguage(english) {
  const storageKey = 'aysegul-language-v1';
  const requested = new URL(location.href).searchParams.get('lang');
  const valid = value => value==='tr' || value==='en';
  let lang = 'tr';
  try {
    const saved = localStorage.getItem(storageKey);
    if (valid(saved)) lang = saved;
  } catch {}
  if (valid(requested)) {
    lang = requested;
    remember();
  }
  function remember() {
    try { localStorage.setItem(storageKey,lang) } catch {}
  }
  function translate(source) {
    return lang==='en' && Object.hasOwn(english,source) ? english[source] : source;
  }
  function t(source,...values) {
    return translate(source).replace(/\{(\d+)\}/g,(_,i)=>translate(values[i]));
  }
  // Bind individual text nodes so switching languages never replaces a control,
  // a canvas, a selected puzzle tile or an unsaved layer.
  const text = new WeakMap(), attributes = new WeakMap();
  function set(el,source,...values) {
    el.textContent = t(source,...values);
    if (el.firstChild) text.set(el.firstChild,[source,...values]);
  }
  function attr(el,key,source,...values) {
    if (!attributes.has(el)) attributes.set(el,new Map());
    attributes.get(el).set(key,[source,...values]);
    el.setAttribute(key,t(source,...values));
  }
  function render(node,initial) {
    if (node.nodeType===3) {
      if (initial && Object.hasOwn(english,node.data.trim())) {
        text.set(node,[node.data.trim()]);
      }
      const entry = text.get(node);
      if (entry) {
        const value = t(...entry);
        if (node.data.trim()!==value) node.data = node.data.replace(/\S[\s\S]*\S|\S/,()=>value);
      }
      return;
    }
    if (node.nodeType!==1 || ['SCRIPT','STYLE','NOSCRIPT'].includes(node.tagName)) return;
    if (initial) {
      for (const key of ['aria-label','alt','title','placeholder']) {
        const source = node.getAttribute(key);
        if (source && Object.hasOwn(english,source)) attr(node,key,source);
      }
    } else {
      attributes.get(node)?.forEach((entry,key)=>node.setAttribute(key,t(...entry)));
    }
    for (const child of node.childNodes) render(child,initial);
  }
  function url(path) {
    const result = new URL(path,location.href);
    if (lang==='en') result.searchParams.set('lang','en');
    else result.searchParams.delete('lang');
    return result;
  }
  const listeners = [];
  const buttons = document.querySelectorAll('[data-language]');
  function refresh(initial=false) {
    document.documentElement.lang = lang;
    render(document.body,initial);
    for (const b of buttons) {
      b.lang = lang==='tr'?'en':'tr';
      b.textContent = b.lang.toUpperCase();
      b.setAttribute('aria-label',lang==='tr'?'Switch to English':'Türkçeye geç');
    }
    for (const fn of listeners) fn();
  }
  for (const b of buttons) b.addEventListener('click',()=>{
    lang = lang==='tr'?'en':'tr';
    remember();
    history.replaceState(history.state,'',url(location.href));
    refresh();
  });
  refresh(true);
  return {get lang(){return lang}, t, set, attr, url, onChange(fn){listeners.push(fn);fn()}};
}
