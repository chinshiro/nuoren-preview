/* Seven-chapter customer revision. All media resolves beside this script. */
(() => {
  const one = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const assetBase = new URL('./', document.currentScript.src);
  const asset = name => new URL('assets/' + name, assetBase).href;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const still = new URLSearchParams(location.search).has('still');
  const hero = one('.hero');
  const heroImage = one('.hero-product img');
  const views = [
    ['pt6000-three-quarter-cutout.png','ROYPOW Platinum PT6000 battery, three-quarter view'],
    ['pt6000-connections-cutout.png','ROYPOW Platinum PT6000 battery, connection panel'],
    ['pt6000-front-angle-cutout.png','ROYPOW Platinum PT6000 battery, front angle']
  ];
  const heroButtons = all('[data-product-banner]');
  const heroToggle = one('[data-hero-toggle]');
  let view=0, heroPaused=still||reduced.matches, hovering=false, heroVisible=true;
  heroButtons.forEach((button,index)=>button.addEventListener('click',()=>{
    view=index;
    heroImage.src=asset(views[index][0]);
    heroImage.alt=views[index][1];
    heroButtons.forEach((item,i)=>item.setAttribute('aria-pressed',String(index===i)));
    if(!still&&!reduced.matches) heroImage.animate([{opacity:.5},{opacity:1}],{duration:400,easing:'ease-out'});
  }));
  function heroState(){
    heroToggle.setAttribute('aria-pressed',String(heroPaused));
    heroToggle.setAttribute('aria-label',(heroPaused?'Play':'Pause')+' homepage banners');
    heroToggle.disabled=still||reduced.matches;
  }
  heroToggle.addEventListener('click',()=>{heroPaused=!heroPaused;heroState();});
  hero.addEventListener('mouseenter',()=>hovering=true);
  hero.addEventListener('mouseleave',()=>hovering=false);
  new IntersectionObserver(entries=>heroVisible=entries[0].isIntersecting,{threshold:.15}).observe(hero);
  setInterval(()=>{
    if(heroPaused||hovering||!heroVisible||document.hidden||hero.contains(document.activeElement)||one('dialog[open]')) return;
    heroButtons[(view+1)%views.length].click();
  },7000);

  const announcement=one('.hc-announcement');
  const notices=[
    ['Meet PT6000. 48V 120Ah.','#categories'],
    ['12-year warranty. Explore the details.','#ownership'],
    ['Find the right fit for your cart.','#ownership']
  ];
  let notice=0, noticesPaused=still||reduced.matches;
  const noticeToggle=one('[data-announcement-toggle]');
  function showNotice(index){
    notice=(index+notices.length)%notices.length;
    const link=one('[data-announcement-link]');
    link.textContent=notices[notice][0];link.href=notices[notice][1];
    one('#hc-announcement-status').textContent=`Announcement ${notice+1} of ${notices.length}`;
  }
  function noticeState(){
    noticeToggle.setAttribute('aria-pressed',String(noticesPaused));
    noticeToggle.setAttribute('aria-label',(noticesPaused?'Play':'Pause')+' announcements');
    noticeToggle.disabled=still||reduced.matches;
  }
  one('[data-announcement-prev]').addEventListener('click',()=>showNotice(notice-1));
  one('[data-announcement-next]').addEventListener('click',()=>showNotice(notice+1));
  noticeToggle.addEventListener('click',()=>{noticesPaused=!noticesPaused;noticeState();});
  setInterval(()=>{if(!noticesPaused&&!document.hidden&&!announcement.contains(document.activeElement))showNotice(notice+1);},5500);
  reduced.addEventListener('change',()=>{heroPaused=still||reduced.matches;noticesPaused=heroPaused;heroState();noticeState();});
  heroState();noticeState();

  const film=one('#hc-video-dialog');
  let filmTrigger;
  all('[data-brand-film]').forEach(button=>button.addEventListener('click',()=>{
    filmTrigger=button;
    const frame=document.createElement('iframe');
    frame.src='https://www.youtube-nocookie.com/embed/-u0TtBIITnw?autoplay=1&rel=0';
    frame.title='Welcome to ROYPOW Headquarters — official ROYPOW film';
    frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen=true;
    frame.referrerPolicy='strict-origin-when-cross-origin';
    one('.hc-video-player').replaceChildren(frame);
    film.showModal();document.body.classList.add('modal-open');
  }));
  one('[data-close-film]').addEventListener('click',()=>film.close());
  film.addEventListener('close',()=>{
    one('.hc-video-player').replaceChildren();
    if(!one('dialog[open]'))document.body.classList.remove('modal-open');
    filmTrigger?.focus({preventScroll:true});
  });
  film.addEventListener('click',event=>{
    if(event.target!==film)return;
    const r=film.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)film.close();
  });

  if(window.gsap&&window.ScrollTrigger&&!still){
    gsap.registerPlugin(ScrollTrigger);
    const media=gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)',()=>{
      all('.client-reveal,.hc-review').forEach(element=>gsap.from(element,{y:18,opacity:0,duration:.7,ease:'power2.out',scrollTrigger:{trigger:element,start:'top 96%',once:true}}));
    });
    Promise.resolve(document.fonts?.ready).then(()=>ScrollTrigger.refresh());
    all('img').forEach(img=>{if(!img.complete)img.addEventListener('load',()=>ScrollTrigger.refresh(),{once:true});});
  }
})();
