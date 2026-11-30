/* Progressive visual interactions for the three local home designs. */
(() => {
  const one = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const still = new URLSearchParams(location.search).has('still');
  const film = one('#hc-video-dialog');
  const guide = one('#hc-guide-dialog');
  const cookies = one('#hc-cookie-dialog');
  let overlayTrigger = null;
  let mediaAllowed = false;
  const readChoice = () => {try {return JSON.parse(localStorage.getItem('roypow-preview-privacy-v2') || 'null');} catch {return null;}};
  const choice = readChoice();
  mediaAllowed = !!choice?.externalVideo;
  function remember(externalVideo) {mediaAllowed = externalVideo;try {localStorage.setItem('roypow-preview-privacy-v2',JSON.stringify({essential:true,externalVideo}));} catch {} one('.hc-cookie-banner').hidden = true;}
  if (!choice) one('.hc-cookie-banner').hidden = false;
  function show(dialog, trigger) {overlayTrigger = trigger;dialog.showModal();document.body.classList.add('modal-open');}
  all('[data-brand-film]').forEach(button => button.addEventListener('click', () => {
    // Deliberate play is permission to request the official external video. No preloading.
    remember(true);
    const frame = document.createElement('iframe');
    frame.src = 'https://www.youtube-nocookie.com/embed/-u0TtBIITnw?autoplay=1&rel=0';
    frame.title = 'Welcome to ROYPOW Headquarters — official ROYPOW video';
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    one('.hc-video-player').replaceChildren(frame);
    show(film,button);
  }));
  all('[data-guide]').forEach(button => button.addEventListener('click', () => show(guide,button)));
  all('[data-cookie-preferences]').forEach(button => button.addEventListener('click', () => {one('#hc-media-consent').checked = mediaAllowed;show(cookies,button);}));
  one('[data-save-cookies]').addEventListener('click', () => {remember(one('#hc-media-consent').checked);cookies.close();});
  one('[data-essential-cookies]').addEventListener('click', () => remember(false));
  one('[data-accept-cookies]').addEventListener('click', () => remember(true));
  one('[data-close-film]').addEventListener('click', () => film.close());
  one('[data-close-guide]').addEventListener('click', () => guide.close());
  one('[data-close-cookie]').addEventListener('click', () => cookies.close());
  one('[data-guide-fitment]').addEventListener('click', () => guide.close());
  [film,guide,cookies].forEach(dialog => {
    dialog.addEventListener('click', event => {if(event.target !== dialog) return;const r = dialog.getBoundingClientRect();if(event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();});
    dialog.addEventListener('close', () => {if(dialog === film) one('.hc-video-player').replaceChildren();if(!one('dialog[open]')) document.body.classList.remove('modal-open');if(overlayTrigger?.isConnected) overlayTrigger.focus({preventScroll:true});});
  });
  one('.hc-newsletter-form').addEventListener('submit', event => {
    event.preventDefault();
    one('.hc-subscribe-status').textContent = 'Subscriptions open at launch. Your email has not been submitted.';
  });
  all('[data-story-filter]').forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.storyFilter;
    all('[data-story-filter]').forEach(item => item.setAttribute('aria-pressed',String(item === button)));
    all('[data-story]').forEach(item => item.hidden = filter !== 'all' && item.dataset.story !== filter);
    one('.hc-filter-status').textContent = filter === 'all' ? 'All stories' : button.textContent + ' stories';
    window.ScrollTrigger?.refresh();
  }));
  const slides = [
    {image:'golf-course.jpg',title:'Platinum power.<br>For your cart.',copy:'48V 120Ah. Meet PT6000.',cta:'Explore the batteries',href:'#featured'},
    {image:'residential-drive.jpg',title:'For your<br>everyday drive.',copy:'Find a battery for your cart.',cta:'Find your fit',href:'#fitment'},
    {image:'resort-fleet.jpg',title:'Become a<br>Platinum dealer.',copy:'For dealers, installers and fleets.',cta:'Become a Dealer',href:'#dealers'}
  ];
  all('[data-hero-slide]').forEach(button => button.addEventListener('click', () => {
    const slide = slides[Number(button.dataset.heroSlide)];
    const image = one('.hero-image');image.src = window.roypowPreviewAsset('assets/'+slide.image);image.alt = 'Illustrative golf cart campaign scene';
    one('#hero-title').innerHTML = slide.title;
    one('.hero-description').textContent = slide.copy;
    const cta = one('.hero-actions .button');cta.textContent = slide.cta;cta.href = slide.href;
    const secondary=one('.hero-secondary');if(secondary)secondary.hidden=secondary.getAttribute('href')===slide.href;
    all('[data-hero-slide]').forEach(item => item.setAttribute('aria-pressed',String(item === button)));
    if (!reduced.matches && !still) one('.hero-content').animate([{opacity:.25,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],{duration:550,easing:'cubic-bezier(.22,1,.36,1)'});
  }));
  // Existing B/C motion remains responsible for its original chapters.
  if(window.gsap && window.ScrollTrigger && !still && !reduced.matches) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    all('.hc-reveal').forEach(element => window.gsap.from(element,{y:26,opacity:0,duration:1,ease:'power3.out',scrollTrigger:{trigger:element,start:'top 95%',once:true}}));
    all('.hc-campaign>img').forEach(image => window.gsap.fromTo(image,{scale:1.025},{scale:1,ease:'none',scrollTrigger:{trigger:image.parentElement,start:'top bottom',end:'bottom top',scrub:1.1}}));
    Promise.resolve(document.fonts?.ready).then(()=>window.ScrollTrigger.refresh());
    all('img').forEach(image=>{if(!image.complete) image.addEventListener('load',()=>window.ScrollTrigger.refresh(),{once:true});});
  }
})();
