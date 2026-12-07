(() => {
  const one = (selector, scope = document) => scope.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const search = one('#header-search');
  const field = one('#presentation-search');
  const results = all('[data-search-terms]');
  const trigger = one('[data-presentation-search]');
  function closeSearch() {
    search.hidden = true;
    trigger.setAttribute('aria-expanded','false');
    if(search.contains(document.activeElement)) trigger.focus({preventScroll:true});
  }
  trigger.addEventListener('click',() => {
    const open = search.hidden;
    closeMenus(); closeMobile();
    search.hidden = !open;
    trigger.setAttribute('aria-expanded',String(open));
    if(open) field.focus();
  });
  one('[data-close-search]').addEventListener('click',closeSearch);
  document.addEventListener('keydown',event => {if(event.key === 'Escape' && !search.hidden) closeSearch();});
  document.addEventListener('click',event => {if(!event.target.closest('#header') && !search.hidden) closeSearch();});
  function filter() {
    const query = field.value.trim().toLowerCase();
    let count = 0;
    results.forEach((button,index) => {
      const match = query ? query.split(/\s+/).every(word => button.dataset.searchTerms.includes(word)) : index < 6;
      button.hidden = !match;
      if(match) count++;
    });
    one('.presentation-search-status').textContent = query ? (count ? `${count} ${count === 1 ? 'result' : 'results'}` : 'No results. Try a voltage, product or support topic.') : 'Popular searches';
  }
  field.addEventListener('input',filter);
  one('.presentation-search-form').addEventListener('submit',event => {event.preventDefault();filter();});
  results.forEach(button => button.addEventListener('click',() => {
    if(button.dataset.searchVoltage) { const tab=one(`#tab-${button.dataset.searchVoltage}`); if(tab) tab.click(); else currentVoltage=button.dataset.searchVoltage; }
    closeSearch();
  }));
  const desktop = matchMedia('(min-width:1181px) and (hover:hover)');
  all('.nav-group').forEach(group => {
    const button=one('.nav-toggle',group);
    const panel=document.getElementById(group.querySelector('.nav-toggle').getAttribute('aria-controls'));
    const open=()=>{closeMenus();button.setAttribute('aria-expanded','true');panel.hidden=false;};
    group.addEventListener('pointerenter',()=>{if(desktop.matches) open();});
    group.addEventListener('pointerleave',()=>{if(desktop.matches && !group.contains(document.activeElement)) closeMenus();});
    button.addEventListener('keydown',event=>{if(event.key==='ArrowDown'){event.preventDefault();open();panel.querySelector('a,button')?.focus();}});
  });
  filter();
})();
