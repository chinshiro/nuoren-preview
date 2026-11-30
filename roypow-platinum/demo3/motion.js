/* Native scrolling. Real GSAP enhancement; the unanimated page is complete. */
(() => {
  const {gsap, ScrollTrigger} = window;
  if (!gsap || !ScrollTrigger || new URLSearchParams(location.search).has('still')) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ignoreMobileResize: true});
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const media = gsap.matchMedia();

  Promise.resolve(document.fonts?.ready).then(() => {
    media.add({desktop: '(min-width: 1024px)', mobile: '(max-width: 1023px)', reduce: '(prefers-reduced-motion: reduce)'}, context => {
      const {desktop, reduce} = context.conditions;
      if (reduce) return;
      gsap.timeline({defaults: {ease: 'power3.out'}})
        .from('.hero-eyebrow', {opacity: 0, y: 12, duration: .8}, 0)
        .from('.hero h1', {opacity: 0, y: 26, duration: 1.2}, .08)
        .from('.hero-subtitle,.hero-actions', {opacity: 0, y: 18, duration: .9, stagger: .1}, .22)
        .from('.hero-product', {opacity: 0, y: 42, scale: .96, duration: 1.6}, .13)
        .from('.hero-base', {opacity: 0, duration: 1}, .85);

      gsap.to('.hero-product img', {y: desktop ? 42 : 12, scale: desktop ? 1.035 : 1.015, ease: 'none', scrollTrigger: {id: 'studio-drift', trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1.15}});

      gsap.from('.product-feature', {y: desktop ? 44 : 24, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: {trigger: '.product-feature', start: 'top 93%', once: true}});
      gsap.from('.product-specs>div', {y: 18, opacity: 0, stagger: .12, duration: .85, ease: 'power2.out', scrollTrigger: {trigger: '.product-specs', start: 'top 95%', once: true}});

      if (desktop) {
        gsap.timeline({scrollTrigger: {id: 'coastal-reveal', trigger: '.drive-section', start: 'top 85%', end: 'center center', scrub: 1.1}})
          .fromTo('.drive-frame', {clipPath: 'inset(4% 5% 4% 5% round 38px)'}, {clipPath: 'inset(0% 0% 0% 0% round 30px)', ease: 'power1.inOut'}, 0)
          .fromTo('.drive-media img', {scale: 1.09}, {scale: 1, ease: 'none'}, 0);
      } else {
        gsap.from('.drive-media img', {scale: 1.035, duration: 1.4, ease: 'power2.out', scrollTrigger: {trigger: '.drive-frame', start: 'top 95%', once: true}});
      }
      gsap.from('.drive-copy>*', {opacity: 0, y: 25, stagger: .12, duration: 1, ease: 'power3.out', scrollTrigger: {trigger: '.drive-copy', start: 'top 92%', once: true}});
      document.querySelectorAll('.reveal').forEach(element => gsap.from(element, {opacity: 0, y: 24, duration: .95, ease: 'power3.out', scrollTrigger: {trigger: element, start: 'top 94%', once: true}}));
      document.querySelectorAll('.system-card').forEach((card, index) => gsap.from(card, {opacity: 0, y: 30, duration: .95, delay: desktop ? index * .07 : 0, ease: 'power3.out', scrollTrigger: {trigger: card, start: 'top 95%', once: true}}));
      document.querySelectorAll('.utility-card').forEach(card => gsap.from(card, {opacity: 0, y: 30, duration: 1.05, ease: 'power3.out', scrollTrigger: {trigger: card, start: 'top 94%', once: true}}));
      gsap.fromTo('.dealer-image img', {scale: 1.08, yPercent: -2}, {scale: 1.03, yPercent: 2, ease: 'none', scrollTrigger: {trigger: '.dealer-card', start: 'top bottom', end: 'bottom top', scrub: 1.2}});
      ScrollTrigger.refresh();
    });
  });

  window.platinumProductMotion = () => {
    if (!reduced.matches) gsap.fromTo('.product-photo-wrap', {opacity: .15, y: 10}, {opacity: 1, y: 0, duration: .65, ease: 'power2.out', overwrite: true});
  };
  window.addEventListener('load', () => ScrollTrigger.refresh(), {once: true});
  document.querySelectorAll('img').forEach(img => {
    if (!img.complete) img.addEventListener('load', () => ScrollTrigger.refresh(), {once: true});
  });
})();
