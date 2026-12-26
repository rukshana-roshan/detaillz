// Motion inside the site: photo tiles open once, steps light up as they scroll past,
// and the services index marks where you are. Without JS or with reduced motion everything is simply shown.
{
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const tiles = [...document.querySelectorAll('[data-tile]')];
  if (tiles.length) {
    // The start position is clipped, so watch the box itself with a low threshold
    const opener = new IntersectionObserver(list => {
      for (const e of list) if (e.isIntersecting) { e.target.classList.add('in'); opener.unobserve(e.target); }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
    for (const t of tiles) {
      if (calm) t.classList.add('in'); else opener.observe(t);
      t.addEventListener('focus', () => t.classList.add('in'));
    }
  }

  const groups = calm ? [] : [...document.querySelectorAll('[data-steps]')];
  const index = document.querySelector('.in-index');
  const links = index ? [...index.querySelectorAll('a')] : [];
  const targets = links.map(a => document.querySelector(a.getAttribute('href')));
  let marked = null;

  const update = () => {
    const line = innerHeight * 0.72;
    for (const g of groups) {
      const items = [...g.querySelectorAll('li')];
      const first = items[0].getBoundingClientRect(), last = items.at(-1).getBoundingClientRect();
      const stacked = last.top > first.top + 10;
      items.forEach((li, i) => {
        // Side by side: spread the five steps over the next stretch of scrolling. Stacked: each lights at the line.
        const at = stacked ? li.getBoundingClientRect().top : first.top + i * innerHeight * 0.09;
        li.classList.toggle('on', at < line);
        li.classList.toggle('done', (stacked ? at + li.offsetHeight : at + innerHeight * 0.09) < line);
      });
    }
    if (links.length) {
      let now = null;
      targets.forEach((t, i) => { if (t && t.getBoundingClientRect().top < innerHeight * 0.4) now = links[i]; });
      if (now !== marked) {
        marked?.classList.remove('on'); marked?.removeAttribute('aria-current');
        now?.classList.add('on'); now?.setAttribute('aria-current', 'true');
        if (now) now.parentElement.scrollTo({ left: now.offsetLeft - 48, behavior: calm ? 'auto' : 'smooth' });
        marked = now;
      }
    }
  };

  if (groups.length || links.length) {
    let raf = 0;
    const queue = () => { raf ||= requestAnimationFrame(() => { raf = 0; update(); }); };
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    update();
  }
}
