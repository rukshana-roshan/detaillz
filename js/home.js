// Homepage scroll scenes. No dependencies; css/home.css holds the static fallback.
{
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const span = (p, from, to) => clamp((p - from) / (to - from));
  const smooth = t => t * t * (3 - 2 * t);
  const navH = () => document.querySelector('.top')?.offsetHeight || 0;
  // How far a tall section has scrolled past its pinned stage, 0 to 1
  const progress = (section, stage) =>
    clamp((navH() - section.getBoundingClientRect().top) / Math.max(1, section.offsetHeight - stage.offsetHeight));

  const jump = document.querySelector('#jump');
  const open = document.querySelector('#open');
  const updates = [];

  // ---- 1. Opening: the logo's centre tile grows into the photo ----
  if (open && !calm) {
    const stage = open.querySelector('.open-stage');
    const media = open.querySelector('.open-media');
    const img = media.querySelector('img');
    const veil = open.querySelector('.open-veil');
    const dot = open.querySelector('.open-dot');
    const hint = open.querySelector('.open-hint');
    const copy = open.querySelector('.open-copy');
    let geo;

    const measure = () => {
      const s = stage.getBoundingClientRect(), d = dot.getBoundingClientRect();
      geo = { w: s.width, h: s.height, size: d.width, x: d.left - s.left + d.width / 2, y: d.top - s.top + d.height / 2 };
    };

    const paint = p => {
      const { w, h, size, x, y } = geo;
      const t = smooth(span(p, 0.02, 0.6));
      const full = Math.max(w, h) * 1.02;
      const side = size * Math.pow(full / size, t);     // even-feeling growth at every scale
      const drift = clamp((side - size) / (full - size));
      const cx = x + (w / 2 - x) * drift, cy = y + (h / 2 - y) * drift;
      const l = cx - side / 2, tp = cy - side / 2;
      const r = side * 0.22 * (1 - span(t, 0.75, 1));
      media.style.visibility = t > 0 ? 'visible' : 'hidden';
      media.style.clipPath = t >= 1 ? 'none'
        : `inset(${tp.toFixed(1)}px ${(w - l - side).toFixed(1)}px ${(h - tp - side).toFixed(1)}px ${l.toFixed(1)}px round ${r.toFixed(1)}px)`;
      veil.style.opacity = (1 - span(t, 0.12, 0.5)).toFixed(3);
      // Early on, slide the photo so a face sits inside the tile, not blank wall
      const zoom = 1.22 - 0.22 * span(p, 0.02, 0.8), z = zoom - 1;
      // ...but never so far that the photo's own edge shows inside the tile
      const fx = clamp((cx - w * 0.64) * (1 - drift), Math.min(l + side, w) - w - z * 0.4 * w, Math.max(l, 0) + z * 0.6 * w);
      const fy = clamp((cy - h * 0.42) * (1 - drift), Math.min(tp + side, h) - h - z * 0.55 * h, Math.max(tp, 0) + z * 0.45 * h);
      img.style.transform = `translate(${fx.toFixed(1)}px, ${fy.toFixed(1)}px) scale(${zoom.toFixed(4)})`;
      document.body.classList.toggle('at-logo', tp > 0); // header returns as the photo reaches it
      hint.style.opacity = (1 - span(p, 0, 0.06)).toFixed(3);
      const c = smooth(span(p, 0.6, 0.76));
      copy.style.opacity = c.toFixed(3);
      copy.style.transform = `translateY(${((1 - c) * 40).toFixed(1)}px)`;
      copy.classList.toggle('on', c > 0.6);
    };

    let shown = -1;
    updates.push((dt, reset) => {
      if (reset || !geo) measure();
      const want = progress(open, stage);
      // Wheel steps are coarse, so ease towards the scroll position
      shown = shown < 0 || Math.abs(want - shown) < 0.0004 ? want : shown + (want - shown) * (1 - Math.exp(-dt / 90));
      paint(shown);
      return shown !== want;
    });

    // Keyboard users who tab to the buttons are taken to where they are visible
    copy.addEventListener('focusin', () => {
      if (!copy.classList.contains('on')) scrollTo({ top: open.offsetTop + (open.offsetHeight - stage.offsetHeight) * 0.85 - navH(), behavior: 'instant' });
    });
    document.fonts?.ready.then(() => wake(true));
  }

  // Static page: the header returns once the large one has scrolled away
  if (open && calm) {
    const title = open.querySelector('.open-logo');
    updates.push(() => { document.body.classList.toggle('at-logo', title.getBoundingClientRect().bottom > navH()); });
  }

  // ---- 2. Brand band tiles close up ----
  const mosaic = document.querySelector('.dtz-mosaic');
  if (mosaic && !calm) {
    updates.push(() => {
      const r = mosaic.parentElement.getBoundingClientRect();
      mosaic.style.setProperty('--m', (1 - smooth(clamp((innerHeight - r.top) / (innerHeight * 0.75)))).toFixed(3));
    });
  }

  // ---- 3. Service tour: scrolling steps through the tabs ----
  const tour = document.querySelector('.tour');
  if (tour) {
    const stage = tour.querySelector('.tour-stage');
    const tabs = [...tour.querySelectorAll('[data-cap-tab]')];
    const pinned = matchMedia('(min-width: 1025px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)');
    let current = 0, own = false;
    updates.push(() => {
      if (!pinned.matches) return;
      const i = Math.min(tabs.length - 1, Math.floor(progress(tour, stage) * tabs.length));
      if (i === current) return;
      current = i;
      own = true; tabs[i].click(); own = false;
    });
    // Choosing a tab moves the page to that step, so scroll and tabs always agree
    const follow = () => {
      if (!pinned.matches || own) return;
      current = tabs.findIndex(t => t.getAttribute('aria-selected') === 'true');
      const run = tour.offsetHeight - stage.offsetHeight;
      const top = tour.getBoundingClientRect().top + scrollY - navH();
      scrollTo({ top: top + run * (current + 0.5) / tabs.length, behavior: 'instant' });
    };
    tour.querySelector('.cap-tabs').addEventListener('click', follow);
    tour.querySelector('.cap-tabs').addEventListener('keydown', e => { if (e.key.startsWith('Arrow')) follow(); });
  }

  if (open) updates.push(() => { document.body.classList.toggle('in-open', open.getBoundingClientRect().bottom > innerHeight * 0.5); });

  // ---- 4. Jump menu ----
  if (jump) {
    updates.push(() => {
      const t = tour?.getBoundingClientRect();
      const covers = t && innerWidth < 1420 && t.top < innerHeight * 0.5 && t.bottom > innerHeight * 0.6; // would sit on the tour's button
      const on = !covers && (!open || open.getBoundingClientRect().bottom < innerHeight * 0.9);
      jump.classList.toggle('on', on);
      if (!on) jump.open = false;
    });
    jump.addEventListener('click', e => { if (e.target.closest('a')) jump.open = false; });
    document.addEventListener('click', e => { if (!jump.contains(e.target)) jump.open = false; });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && jump.open) { jump.open = false; jump.querySelector('summary').focus(); }
    });
  }

  // ---- One frame loop, asleep unless something is moving ----
  let raf = 0, last = 0, stale = false;
  const frame = now => {
    raf = 0;
    const dt = Math.min(60, now - last || 16); last = now;
    const reset = stale; stale = false;
    if (updates.map(u => u(dt, reset)).some(Boolean)) wake();
  };
  function wake(reset) {
    if (reset === true) stale = true;
    if (!raf) raf = requestAnimationFrame(frame);
  }
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', () => wake(true));
  wake(true);
}
