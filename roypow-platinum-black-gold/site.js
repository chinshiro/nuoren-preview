const nav = document.querySelector('#main-nav');
const menuToggle = document.querySelector('.menu-toggle');
const navMenus = [...nav.querySelectorAll('details')];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function enter(element, { distance = 14, delay = 0, duration = 520 } = {}) {
  if (reducedMotion.matches || !element.animate) return;
  element.animate(
    [{ opacity: 0, transform: `translateY(${distance}px)` }, { opacity: 1, transform: 'none' }],
    { delay, duration, easing: 'cubic-bezier(.22,.68,.28,1)', fill: 'backwards' },
  );
}

const revealTargets = document.querySelectorAll([
  '.home-products > h2', '.home-why > h2', '.testimonials > h2', '.feature-product',
  '.product-card', '.why-card', '.review-card', '.support-tile', '.video-placeholder',
  '.story-banner', '.page-intro h1', '.page-intro p', '.split-panel', '.editorial-split',
  '.article-card', '.article-cover', '.article-prose > section', '.contact-info',
  '.contact-panel', '.service-section',
].join(','));
if ('IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(entries => {
    let delay = 0;
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const element = entry.target;
      reveal.unobserve(element);
      // Immediately show the section reached through an anchor or keyboard focus.
      if (!element.matches(':target, :focus-within') && !element.querySelector(':target')) {
        enter(element, { delay });
        delay = Math.min(delay + 48, 144);
      }
      if (element.classList.contains('route-tile')) element.classList.add('route-entered');
    });
  }, { threshold: 0.08 });
  revealTargets.forEach(element => reveal.observe(element));
}

function closeMenu() {
  nav.removeAttribute('data-open');
  menuToggle.setAttribute('aria-expanded', 'false');
  navMenus.forEach(menu => { menu.open = false; });
}

menuToggle.addEventListener('click', () => {
  const open = nav.toggleAttribute('data-open');
  menuToggle.setAttribute('aria-expanded', String(open));
  if (!open) closeMenu();
});

navMenus.forEach(menu => {
  menu.addEventListener('toggle', () => {
    if (menu.open) navMenus.filter(other => other !== menu).forEach(other => { other.open = false; });
  });
});

document.addEventListener('click', event => {
  if (!event.target.closest('.site-header')) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return;
  const openMenu = navMenus.find(menu => menu.open);
  if (openMenu) {
    openMenu.open = false;
    openMenu.querySelector('summary').focus();
  } else if (nav.hasAttribute('data-open')) {
    closeMenu();
    menuToggle.focus();
  }
});

document.querySelectorAll('[data-dialog]').forEach(trigger => {
  const dialog = document.getElementById(trigger.dataset.dialog);
  trigger.addEventListener('click', () => {
    closeMenu();
    dialog.showModal();
  });
});

const search = document.querySelector('#search-dialog input');
const searchLinks = [...document.querySelectorAll('#search-results a')];
search.addEventListener('input', () => {
  const words = search.value.toLowerCase().trim().split(/\s+/);
  searchLinks.forEach(link => {
    const text = link.textContent.toLowerCase();
    link.hidden = !words.every(word => text.includes(word));
  });
  document.querySelector('[data-no-results]').hidden = searchLinks.some(link => !link.hidden);
});

document.querySelectorAll('[data-gallery]').forEach(gallery => {
  const primary = gallery.querySelector('.gallery-image');
  const enlarged = gallery.querySelector('.enlarged-image');
  const label = gallery.querySelector('[data-gallery-label]');
  const options = [...gallery.querySelectorAll('[data-view]')];
  let changeId = 0;
  options.forEach(button => {
    button.addEventListener('click', async () => {
      const currentChange = ++changeId;
      if (button.getAttribute('aria-pressed') === 'true') return;
      const image = button.querySelector('img');
      try {
        await image.decode();
      } catch {
        if (currentChange === changeId) label.textContent = 'This view is unavailable. Please try again.';
        return;
      }
      if (currentChange !== changeId) return;
      const src = image.getAttribute('src');
      const alt = 'PT6000 battery, ' + button.dataset.label.toLowerCase();
      primary.src = src;
      primary.alt = alt;
      if (enlarged) {
        enlarged.src = src;
        enlarged.alt = alt;
      }
      label.textContent = button.dataset.label;
      options.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
      primary.getAnimations().forEach(animation => animation.cancel());
      enter(primary, { distance: 6, duration: 330 });
    });
    button.addEventListener('keydown', event => {
      const step = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0;
      if (!step) return;
      event.preventDefault();
      const next = options[(options.indexOf(button) + step + options.length) % options.length];
      next.focus();
      next.click();
    });
  });
});

const voltageFilter = document.querySelector('[data-voltage-filter]');
if (voltageFilter) {
  const controls = [...voltageFilter.querySelectorAll('[data-filter]')];
  const cards = [...document.querySelectorAll('[data-voltage]')];
  const status = voltageFilter.querySelector('[data-filter-result]');
  voltageFilter.hidden = false;
  controls.forEach(button => button.addEventListener('click', () => {
    const voltage = button.dataset.filter;
    controls.forEach(control => control.setAttribute('aria-pressed', String(control === button)));
    cards.forEach(card => {
      const show = voltage === 'all' || card.dataset.voltage === voltage;
      const entering = card.hidden && show;
      card.hidden = !show;
      if (entering) enter(card, { distance: 8, duration: 300 });
    });
    status.textContent = voltage === 'all' ? 'Showing all voltages.' : `Showing ${voltage} batteries.`;
  }));
  window.addEventListener('hashchange', () => {
    const card = cards.find(item => location.hash === '#' + item.id);
    if (card?.hidden) {
      controls[0].click();
      card.scrollIntoView();
    }
  });
}

const testimonials = document.querySelector('[data-testimonials]');
if (testimonials) {
  const track = testimonials.querySelector('.review-grid');
  testimonials.querySelectorAll('[data-review-step]').forEach(button => {
    button.addEventListener('click', () => {
      const step = Number(button.dataset.reviewStep);
      if (track.scrollWidth <= track.clientWidth + 2) {
        if (step > 0) track.append(track.firstElementChild);
        else track.prepend(track.lastElementChild);
        enter(track, { distance: 0, duration: 240 });
        return;
      }
      const cards = [...track.children];
      const offsets = cards.map(card => card.offsetLeft - cards[0].offsetLeft);
      const end = track.scrollWidth - track.clientWidth;
      const positions = [...new Set(offsets.map(offset => Math.min(offset, end)))];
      const current = positions.reduce((best, left, index) =>
        Math.abs(left - track.scrollLeft) < Math.abs(positions[best] - track.scrollLeft) ? index : best, 0);
      const next = (current + step + positions.length) % positions.length;
      track.scrollTo({
        left: positions[next],
        behavior: reducedMotion.matches ? 'auto' : 'smooth',
      });
    });
  });
}

const formTopics = {
  fitment: 'Compatibility',
  range: 'Range',
  dealer: 'Find a dealer',
};
const summaryText = {
  fitment: fields => [fields.get('brand'), fields.get('model'), fields.get('year'), fields.get('voltage')].filter(Boolean).join(' · '),
  range: fields => [fields.get('battery'), fields.get('seats') + ' seats', fields.get('terrain')].join(' · '),
  dealer: fields => 'US ZIP code ' + fields.get('zip'),
};
const summaryNotes = {
  fitment: 'A team member can help confirm compatibility.',
  range: 'A mileage estimate requires confirmed range data.',
  dealer: 'Ask the team for your nearest dealer.',
};

document.querySelectorAll('form[data-summary]').forEach(form => {
  const mode = form.dataset.summary;
  const result = form.querySelector('.form-result');
  form.addEventListener('input', () => { result.hidden = true; });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const summary = summaryText[mode](new FormData(form));
    const params = new URLSearchParams({ topic: formTopics[mode], details: summary });
    result.hidden = false;
    result.querySelector('[role="status"]').textContent = summary + '. ' + summaryNotes[mode];
    result.querySelector('[data-inquiry]').href = 'contact.html?' + params + '#contact-form';
    enter(result, { distance: 6, duration: 300 });
  });
});

const contact = document.querySelector('[data-contact]');
if (contact) {
  const params = new URLSearchParams(location.search);
  const topic = params.get('topic');
  if ([...contact.elements.topic.options].some(option => option.value === topic)) contact.elements.topic.value = topic;
  if (params.has('details')) contact.elements.message.value = params.get('details').slice(0, 900);
  const result = contact.querySelector('.form-result');
  const mailLink = result.querySelector('[data-mail]');
  const recipient = mailLink.getAttribute('href');
  contact.addEventListener('input', () => { result.hidden = true; });
  contact.addEventListener('submit', event => {
    event.preventDefault();
    const fields = new FormData(contact);
    const subject = encodeURIComponent('ROYPOW Platinum · ' + fields.get('topic'));
    const body = encodeURIComponent([
      'Name: ' + fields.get('name'),
      'Email: ' + fields.get('email'),
      '',
      fields.get('message'),
    ].join('\n'));
    mailLink.href = recipient + '?subject=' + subject + '&body=' + body;
    result.hidden = false;
    enter(result, { distance: 6, duration: 300 });
  });
}

const sectionLinks = [...document.querySelectorAll('.service-index a, .section-jump a')];
const sectionTargets = sectionLinks.map(link => document.getElementById(link.hash.slice(1)));
const article = document.querySelector('[data-reading]');
const progress = document.querySelector('.reading-progress');
if (sectionLinks.length || article) {
  let scheduled = false;
  function syncScroll() {
    scheduled = false;
    if (article) {
      const bounds = article.getBoundingClientRect();
      const readableHeight = Math.max(1, bounds.height - window.innerHeight);
      const fraction = Math.max(0, Math.min(1, -bounds.top / readableHeight));
      progress.style.setProperty('--reading-progress', fraction);
    }
    if (sectionLinks.length) {
      const marker = Math.min(185, window.innerHeight * 0.35);
      const index = sectionTargets.findLastIndex(section => section.getBoundingClientRect().top <= marker);
      sectionLinks.forEach((link, position) => {
        if (position === index) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }
  }
  function scheduleScrollSync() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(syncScroll);
  }
  ['scroll', 'resize', 'hashchange', 'load'].forEach(event =>
    window.addEventListener(event, scheduleScrollSync, { passive: true }));
  scheduleScrollSync();
}
