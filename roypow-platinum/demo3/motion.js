/* Lightweight enhancement over normal theme sections; no pinned chapters. */
(() => {
  const {gsap,ScrollTrigger}=window;
  if(!gsap||!ScrollTrigger||new URLSearchParams(location.search).has('still')) return;
  gsap.registerPlugin(ScrollTrigger);
  const media=gsap.matchMedia();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  Promise.resolve(document.fonts?.ready).then(()=>{
    media.add('(prefers-reduced-motion: no-preference)',()=>{
      gsap.from('.hero h1,.hero-actions',{opacity:0,y:18,duration:.85,stagger:.1,ease:'power2.out'});
      document.querySelectorAll('.reveal,.product-feature,.drive-copy,.scene-copy').forEach(element=>{
        gsap.from(element,{opacity:0,y:20,duration:.8,ease:'power2.out',scrollTrigger:{trigger:element,start:'top 95%',once:true}});
      });
      ScrollTrigger.refresh();
    });
  });
  window.platinumProductMotion=()=>{
    if(!reduced.matches) gsap.fromTo('.product-photo-wrap',{opacity:.3},{opacity:1,duration:.45,ease:'power2.out',overwrite:true});
  };
  window.addEventListener('load',()=>ScrollTrigger.refresh(),{once:true});
  document.querySelectorAll('img').forEach(img=>{if(!img.complete)img.addEventListener('load',()=>ScrollTrigger.refresh(),{once:true});});
})();
