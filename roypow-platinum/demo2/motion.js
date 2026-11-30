/* Motion is progressive enhancement. The full page stays usable without it. */
(() => {
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  if (!gsap || !ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ignoreMobileResize:true});

  const staticReview = new URLSearchParams(location.search).has('still');
  if (staticReview) return;
  const mm = gsap.matchMedia();
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Preserve readable words and line breaks while adding scroll color treatment.
  document.querySelectorAll('.word-reveal').forEach(title => {
    const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      const fragment = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(token => {
        if (!token) return;
        if (/^\s+$/.test(token)) fragment.append(document.createTextNode(token));
        else { const span = document.createElement('span'); span.className = 'word'; span.textContent = token; fragment.append(span); }
      });
      node.replaceWith(fragment);
    });
  });

  function setup() {
    mm.add({
      desktop:'(min-width:1024px)',
      mobile:'(max-width:1023px)',
      reduce:'(prefers-reduced-motion: reduce)'
    }, context => {
      const {desktop, reduce} = context.conditions;
      if (reduce) return;
      const intro = gsap.timeline({defaults:{ease:'power3.out'}});
      intro.from('.hero h1 .line-mask>span',{yPercent:115,duration:1.15,stagger:.13},.05)
        .from('.hero-intro',{y:20,opacity:0,duration:.9,stagger:.1},.2)
        .from('.hero-product-image',{y:55,opacity:0,rotation:-4,duration:1.45},.1)
        .from('.hero-product-label,.hero-scroll,.hero-base',{y:18,opacity:0,duration:.95,stagger:.08},.7);

      gsap.to('.scroll-progress',{scaleX:1,ease:'none',scrollTrigger:{trigger:document.documentElement,start:0,end:'max',scrub:.25}});
      if (desktop) {
        gsap.to('.hero-product-image img',{y:65,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1.2}});
        const scene = gsap.timeline({scrollTrigger:{trigger:'.scene',start:'top top',end:'+=40%',pin:'.scene-stage',scrub:1.1,anticipatePin:1,invalidateOnRefresh:true}});
        scene.fromTo('.scene-media',{clipPath:'inset(13% 15% 13% 15% round 42px)'},{clipPath:'inset(0% 0% 0% 0% round 0px)',duration:1,ease:'power1.inOut'},0)
          .fromTo('.scene-media>img',{scale:1.16},{scale:1,duration:1.6,ease:'none'},0)
          .fromTo('.scene-copy',{y:45,opacity:0},{y:0,opacity:1,duration:.6},.6)
          .fromTo('.scene-bottom',{opacity:0},{opacity:1,duration:.4},.85);
      } else {
        gsap.from('.scene-media>img',{scale:1.08,duration:1.3,ease:'power2.out',scrollTrigger:{trigger:'.scene',start:'top 90%',once:true}});
        gsap.from('.scene-copy',{y:25,opacity:0,duration:1,scrollTrigger:{trigger:'.scene-copy',start:'top 95%',once:true}});
      }

      document.querySelectorAll('.reveal').forEach(element => {
        gsap.from(element,{y:desktop?42:22,opacity:0,duration:1.05,ease:'power3.out',scrollTrigger:{trigger:element,start:'top 94%',once:true}});
      });
      gsap.from('.voltage-tabs>button',{y:24,opacity:0,stagger:.12,duration:.85,ease:'power3.out',scrollTrigger:{trigger:'.voltage-tabs',start:'top 92%',once:true}});
      gsap.from('.product-visual',{y:desktop?45:20,opacity:0,duration:1.1,ease:'power3.out',scrollTrigger:{trigger:'.product-visual',start:'top 92%',once:true}});
      gsap.from('.detail-story-grid>article',{y:24,opacity:0,stagger:.08,duration:.9,ease:'power3.out',scrollTrigger:{trigger:'.detail-story-grid',start:'top 90%',once:true}});
      gsap.from('.product-copy',{y:30,opacity:0,duration:1.05,ease:'power3.out',scrollTrigger:{trigger:'.product-copy',start:'top 92%',once:true}});
      document.querySelectorAll('.system-accordion summary').forEach(summary => {
        gsap.from(summary,{x:desktop?-30:-15,opacity:0,duration:1,ease:'power3.out',scrollTrigger:{trigger:summary,start:'top 94%',once:true}});
      });
      gsap.fromTo('.dealer-media>img',{yPercent:-5,scale:1.13},{yPercent:5,scale:1.08,ease:'none',scrollTrigger:{trigger:'.dealer-section',start:'top bottom',end:'bottom top',scrub:1.1}});
      ScrollTrigger.refresh();
    });
  }
  Promise.resolve(document.fonts?.ready).then(setup);
  window.addEventListener('load', () => ScrollTrigger.refresh(), {once:true});
  document.querySelectorAll('img').forEach(img => { if (!img.complete) img.addEventListener('load', () => ScrollTrigger.refresh(), {once:true}); });

  // Small interaction motion never delays navigation or form feedback.
  window.platinumProductMotion = () => {
    if (!motionQuery.matches) gsap.fromTo('.product-photo-wrap',{opacity:.25,x:18},{opacity:1,x:0,duration:.6,ease:'power3.out',overwrite:true});
  };
  const hover = window.matchMedia('(hover:hover) and (pointer:fine)');
  document.querySelectorAll('.magnetic').forEach(button => {
    button.addEventListener('pointermove', event => {
      if (!hover.matches || motionQuery.matches) return;
      const rect = button.getBoundingClientRect();
      gsap.to(button,{x:(event.clientX-rect.left-rect.width/2)*.1,y:(event.clientY-rect.top-rect.height/2)*.12,duration:.45,ease:'power3.out',overwrite:true});
    });
    button.addEventListener('pointerleave', () => gsap.to(button,{x:0,y:0,duration:motionQuery.matches?0:.6,ease:'power3.out',overwrite:true}));
  });
})();
