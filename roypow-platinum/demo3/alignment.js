/* Keep Feishu's recommendation zoom and later automatic product views separate. */
(() => {
  const one=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const still=new URLSearchParams(location.search).has('still');
  if (window.gsap && window.ScrollTrigger && !still) {
    gsap.registerPlugin(ScrollTrigger);
    const media=gsap.matchMedia();
    media.add({desktop:'(min-width:761px)',mobile:'(max-width:760px)',reduce:'(prefers-reduced-motion: reduce)'},context=>{
      if(context.conditions.reduce) return;
      gsap.fromTo('.hc-recommend-scroll-camera',{scale:1},{scale:context.conditions.mobile?1.025:1.055,ease:'none',scrollTrigger:{id:'recommendation-zoom',trigger:'#recommended-products',start:'top 88%',end:'bottom 25%',scrub:1,invalidateOnRefresh:true}});
    });
    Promise.resolve(document.fonts?.ready).then(()=>ScrollTrigger.refresh());
  }
  const hero=one('.hero'), toggle=one('[data-hero-toggle]');
  const scenic=all('[data-hero-slide]'), product=all('[data-product-banner]');
  const controls=scenic.length?scenic:product;
  const images=[
    {src:window.roypowPreviewAsset('assets/pt6000-three-quarter-cutout.png'),alt:'ROYPOW Platinum PT6000 battery, three-quarter view'},
    {src:window.roypowPreviewAsset('assets/pt6000-connections-cutout.png'),alt:'ROYPOW Platinum PT6000 battery, connection panel'},
    {src:window.roypowPreviewAsset('assets/pt6000-front-angle-cutout.png'),alt:'ROYPOW Platinum PT6000 battery, front angle'}
  ];
  let paused=still||reduced.matches, timer, visible=false, hovering=false, focused=false;
  function paint(){toggle.disabled=still||reduced.matches;toggle.setAttribute('aria-pressed',String(paused));toggle.setAttribute('aria-label',(paused?'Play ':'Pause ')+'homepage banners');hero.dataset.bannerPaused=String(paused);}
  function schedule(){clearTimeout(timer);if(paused||hovering||focused||!visible||document.hidden)return;timer=setTimeout(()=>{let current=controls.findIndex(b=>b.getAttribute('aria-pressed')==='true');controls[(current+1)%controls.length].click();schedule();},7000);}
  product.forEach((button,index)=>button.addEventListener('click',()=>{
    const image=one('.hero-product img');image.src=images[index].src;image.alt=images[index].alt;
    product.forEach((item,i)=>item.setAttribute('aria-pressed',String(i===index)));
    if(!still&&!reduced.matches)image.animate([{opacity:.2},{opacity:1}],{duration:650,easing:'ease-out'});
  }));
  controls.forEach(button=>button.addEventListener('click',schedule));
  toggle.addEventListener('click',()=>{paused=!paused;paint();schedule();});
  hero.addEventListener('mouseenter',()=>{hovering=true;schedule();});hero.addEventListener('mouseleave',()=>{hovering=false;schedule();});
  hero.addEventListener('focusin',()=>{focused=true;schedule();});hero.addEventListener('focusout',()=>queueMicrotask(()=>{focused=hero.contains(document.activeElement);schedule();}));
  document.addEventListener('visibilitychange',schedule);reduced.addEventListener('change',()=>{paused=reduced.matches;paint();schedule();});
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;schedule();},{threshold:.15}).observe(hero);
  paint();schedule();
})();
