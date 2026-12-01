export function animateHome(hero) {
  const photo = hero.querySelector('.print');
  photo.addEventListener('click', () => {
    photo.setAttribute('aria-pressed', String(photo.getAttribute('aria-pressed') !== 'true'));
  });

  const gsap = globalThis.gsap;
  if (!gsap) return () => {};

  const motion = gsap.matchMedia();
  motion.add('(prefers-reduced-motion: no-preference)', () => {
    const stars = hero.querySelectorAll('.cover-star');
    const atmosphere = gsap.timeline({ paused: true });
    stars.forEach((star, index) => {
      atmosphere.to(star, {
        opacity: 0.42, scale: 0.86, duration: 2.6 + index * 0.48,
        ease: 'sine.inOut', repeat: -1, yoyo: true
      }, index * 0.8);
    });
    atmosphere.fromTo(hero.querySelector('.orbit-planet'), { offsetDistance: '8%' }, {
      offsetDistance: '108%', duration: 38, ease: 'none', repeat: -1
    }, 0);

    let inView = true;
    const entrance = gsap.timeline({
      defaults: { ease: 'power2.out', duration: 0.7 },
      onComplete: () => { if (inView) atmosphere.play(); }
    });
    entrance
      .from(hero.querySelectorAll('.title-line > span'), { yPercent: 78, autoAlpha: 0, stagger: 0.17 })
      .from(hero.querySelectorAll('.intro .eyebrow, .hero-cn, .hero-description, .hero-actions'), {
        y: 9, autoAlpha: 0, stagger: 0.075
      }, '-=0.13')
      .from(hero.querySelector('.print-drop'), {
        y: -24, rotation: -5, autoAlpha: 0, duration: 0.93, ease: 'power3.out'
      }, '-=0.29');

    if (!('IntersectionObserver' in globalThis)) return;
    const visibility = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      atmosphere.paused(!inView || entrance.progress() < 1);
    });
    visibility.observe(hero);
    return () => visibility.disconnect();
  });

  motion.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine) and (min-width: 681px)', () => {
    const cover = hero.querySelector('.cover');
    const tilt = hero.querySelector('.print-tilt');
    const turnX = gsap.quickTo(tilt, 'rotationX', { duration: 0.5, ease: 'power2.out' });
    const turnY = gsap.quickTo(tilt, 'rotationY', { duration: 0.5, ease: 'power2.out' });
    function follow(event) {
      if (event.pointerType !== 'mouse') return;
      const { left, top, width, height } = cover.getBoundingClientRect();
      turnX((0.5 - (event.clientY - top) / height) * 9);
      turnY(((event.clientX - left) / width - 0.5) * 11);
    }
    const rest = () => { turnX(0); turnY(0); };
    cover.addEventListener('pointermove', follow);
    cover.addEventListener('pointerleave', rest);
    return () => {
      cover.removeEventListener('pointermove', follow);
      cover.removeEventListener('pointerleave', rest);
    };
  });
  return () => motion.revert();
}
