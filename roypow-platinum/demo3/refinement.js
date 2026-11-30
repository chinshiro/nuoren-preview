/* Client-requested motion: announcements, product angles, zoom, capability ribbon. */
(() => {
  const one = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const still = new URLSearchParams(location.search).has('still');
  if (still) document.documentElement.classList.add('hc-still');
  // Pauses on hover/focus, outside the viewport, hidden tab, or explicit pause.
  function rotator(root, button, {delay, advance, canPlay = () => true, label}) {
    let paused = still || reduced.matches, hovering = false, focused = false, visible = false, timer;
    function paint() {
      button.setAttribute('aria-pressed', String(paused));
      button.setAttribute('aria-label', (paused ? 'Play ' : 'Pause ') + label);
      button.disabled = still || reduced.matches;
      root.dataset.autoPaused = String(paused);
    }
    function schedule() {
      clearTimeout(timer);
      if (paused || hovering || focused || !visible || document.hidden || !canPlay()) return;
      timer = setTimeout(() => {advance();schedule();}, delay);
    }
    button.addEventListener('click', () => {paused = !paused;paint();schedule();});
    root.addEventListener('mouseenter', () => {hovering = true;schedule();});
    root.addEventListener('mouseleave', () => {hovering = false;schedule();});
    root.addEventListener('focusin', () => {focused = true;schedule();});
    root.addEventListener('focusout', () => queueMicrotask(() => {focused = root.contains(document.activeElement);schedule();}));
    document.addEventListener('visibilitychange', schedule);
    reduced.addEventListener('change', () => {paused = reduced.matches;paint();schedule();});
    new IntersectionObserver(entries => {visible = entries[0].isIntersecting;schedule();},{threshold:.1}).observe(root);
    paint();schedule();
    return {restart:schedule};
  }
  const messages = [
    {text:'Meet PT6000. 48V 120Ah.',href:'#featured'},
    {text:'Find the right fit for your cart.',href:'#fitment'},
    {text:"Dealer partnerships. Let’s talk.",href:'#dealers'}
  ];
  let announcement = 0;
  const bar = one('.hc-announcement'), link = one('[data-announcement-link]');
  function displayAnnouncement(index) {
    announcement = (index + messages.length) % messages.length;
    link.textContent = messages[announcement].text;link.href = messages[announcement].href;
    bar.dataset.announcement = String(announcement);
    one('#hc-announcement-status').textContent = `Announcement ${announcement + 1} of ${messages.length}`;
    if (!reduced.matches && !still) link.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:500,easing:'cubic-bezier(.22,1,.36,1)'});
  }
  const notices = rotator(bar,one('[data-announcement-toggle]'),{delay:5500,advance:()=>displayAnnouncement(announcement+1),label:'announcements'});
  one('[data-announcement-prev]').addEventListener('click',()=>{displayAnnouncement(announcement-1);notices.restart();});
  one('[data-announcement-next]').addEventListener('click',()=>{displayAnnouncement(announcement+1);notices.restart();});
  const gallery = one('.gallery');
  const productViews = all('.gallery [data-photo]');
  if (!window.platinumProductMotion) window.platinumProductMotion = () => {
    if (!reduced.matches && !still) one('.product-photo-wrap').animate([{opacity:.3,transform:'translateX(12px)'},{opacity:1,transform:'translateX(0)'}],{duration:650,easing:'cubic-bezier(.22,1,.36,1)'});
  };
  const views = rotator(one('.product-visual'),one('[data-gallery-toggle]'),{
    delay:6000,label:'product views',canPlay:()=>!gallery.hidden,
    advance:()=>{const current=productViews.findIndex(b=>b.getAttribute('aria-pressed')==='true');productViews[(current+1)%productViews.length].click();}
  });
  productViews.forEach(button=>button.addEventListener('click',views.restart));
  all('[data-voltage]').forEach(button=>button.addEventListener('click',views.restart));
  all('.voltage-tabs [role=tab]').forEach(button=>button.addEventListener('keydown',()=>queueMicrotask(views.restart)));
  const ribbon = one('.hc-capability-marquee'), ribbonToggle = one('[data-capability-toggle]');
  function ribbonState(paused) {
    ribbon.dataset.paused = String(paused);ribbonToggle.setAttribute('aria-pressed',String(paused));
    ribbonToggle.setAttribute('aria-label',(paused?'Play ':'Pause ')+'capabilities scrolling');
    ribbonToggle.disabled = reduced.matches || still;
  }
  ribbonState(reduced.matches || still);
  ribbonToggle.addEventListener('click',()=>ribbonState(ribbon.dataset.paused!=='true'));
  reduced.addEventListener('change',()=>ribbonState(reduced.matches));
  if (window.gsap && window.ScrollTrigger && !reduced.matches && !still) {
    gsap.registerPlugin(ScrollTrigger);
    const camera = gsap.matchMedia();
    camera.add({desktop:'(min-width:761px)',mobile:'(max-width:760px)',reduce:'(prefers-reduced-motion: reduce)'},context=>{
      if (context.conditions.reduce) return;
      gsap.fromTo('.hc-campaign-art>img',{scale:1},{scale:context.conditions.mobile?1.025:1.085,ease:'none',scrollTrigger:{trigger:'#product-campaign',start:'top 85%',end:'bottom 20%',scrub:1.1,invalidateOnRefresh:true}});
    });
    Promise.resolve(document.fonts?.ready).then(()=>ScrollTrigger.refresh());
  }
})();
