// Run after the game and journal are ready. Ignore unknown and malformed deep links.
(() => {
  const url = new URL(location.href);
  const key = url.searchParams.get('eser');
  if (!/^kagit-\d{2}$/.test(key)) return;
  const id = Number(key.slice(6));
  if (!art(id)) return;
  const back = $('portfolioLink');
  back.href = new URL('eser/'+key+'.html',back.href).href;
  ui.set(back,'Esere dön');
  startScene(id,id===1 && !lessonDone);
  // A refresh after returning to the atlas should not restart this puzzle.
  url.searchParams.delete('eser');
  history.replaceState(history.state,'',url);
})();

ui.onChange(()=>{
  document.title=ui.t('Ayşegül’ün Renk Atlası');
  const back=$('portfolioLink');
  back.href=ui.url(back.href);
});
