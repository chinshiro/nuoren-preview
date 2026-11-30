(() => {
  const one = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const search = one('#presentation-search-dialog');
  const region = one('#presentation-region-dialog');
  const field = one('#presentation-search');
  const results = all('[data-search-terms]');
  let trigger;
  function show(dialog,button) {
    closeMenus(); closeMobile();
    trigger = button;
    dialog.showModal();
    document.body.classList.add('modal-open');
    if(dialog === search) field.focus();
  }
  all('[data-presentation-search]').forEach(button => button.addEventListener('click',() => show(search,button)));
  all('[data-presentation-region]').forEach(button => button.addEventListener('click',() => show(region,button)));
  all('[data-close-presentation]').forEach(button => button.addEventListener('click',() => button.closest('dialog').close()));
  [search,region].forEach(dialog => {
    dialog.addEventListener('click',event => {
      if(event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if(event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
    dialog.addEventListener('close',() => {
      if(!one('dialog[open]')) document.body.classList.remove('modal-open');
      if(trigger?.isConnected && trigger.getClientRects().length) trigger.focus({preventScroll:true});
    });
  });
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
  one('.presentation-search-form').addEventListener('submit',event => { event.preventDefault(); filter(); });
  results.forEach(button => button.addEventListener('click',() => {
    if(button.dataset.searchVoltage) one(`#tab-${button.dataset.searchVoltage}`).click();
    search.close();
  }));
  filter();
})();
