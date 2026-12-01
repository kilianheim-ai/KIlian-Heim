/** Scroll-Reveal + dezente Parallax-Bewegung. Respektiert prefers-reduced-motion. */
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const revealEls = document.querySelectorAll<HTMLElement>('[data-reveal]');
if (reduce || !('IntersectionObserver' in window)) {
  revealEls.forEach((el) => el.classList.add('is-in'));
} else {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );
  revealEls.forEach((el) => io.observe(el));
}

const parallax = [...document.querySelectorAll<HTMLElement>('[data-parallax]')];
if (!reduce && parallax.length) {
  let ticking = false;
  const update = () => {
    const vh = window.innerHeight;
    for (const el of parallax) {
      const host = el.parentElement!;
      const r = host.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) continue;
      const speed = parseFloat(el.dataset.parallax || '0.15');
      const progress = (r.top + r.height / 2 - vh / 2) / vh; // -1 … 1
      el.style.transform = `translate3d(0, ${(-progress * speed * 100).toFixed(2)}px, 0) scale(1.04)`;
    }
    ticking = false;
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
}
