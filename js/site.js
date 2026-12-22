// Detaillz Core UI Behaviour — Vanilla JS, zero external dependencies.
{
  const all = (sel, root = document) => [...root.querySelectorAll(sel)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const smooth = calm ? 'auto' : 'smooth';

  // ---- Header: sticky border, Desktop Services Mega-Menu, Mobile Drawer ----
  const top = document.querySelector('.top');
  if (top) {
    const onScroll = () => top.classList.toggle('stuck', scrollY > 8);
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Desktop Mega Menu
    const trigger = document.querySelector('[data-mega-trigger]');
    const mega = document.querySelector('#services-mega');
    const backdrop = document.querySelector('#mega-backdrop');
    let megaCloseTimer = 0;

    const setMega = open => {
      if (!trigger || !mega) return;
      clearTimeout(megaCloseTimer);
      trigger.setAttribute('aria-expanded', String(open));
      mega.classList.toggle('open', open);
      mega.hidden = !open;
      if (backdrop) {
        backdrop.classList.toggle('open', open);
        backdrop.hidden = !open;
      }
    };

    if (trigger && mega) {
      trigger.addEventListener('click', () => {
        const isOpen = trigger.getAttribute('aria-expanded') === 'true';
        setMega(!isOpen);
      });
      if (backdrop) backdrop.addEventListener('click', () => setMega(false));
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && trigger.getAttribute('aria-expanded') === 'true') {
          setMega(false);
          trigger.focus();
        }
      });
      document.addEventListener('click', e => {
        if (!e.target.closest('.top') && !e.target.closest('#services-mega')) {
          setMega(false);
        }
      });
    }

    // Mobile Drawer (matched to CSS breakpoint: max-width 1024px)
    const menuBtn = top.querySelector('.menu');
    const drawer = document.querySelector('#mobile-drawer');
    const setDrawer = open => {
      if (!menuBtn || !drawer) return;
      top.classList.toggle('open', open);
      drawer.classList.toggle('open', open);
      drawer.hidden = !open;
      document.documentElement.classList.toggle('lock', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (open) {
        setMega(false);
        const first = drawer.querySelector('a, button');
        if (first) first.focus();
      }
    };

    if (menuBtn && drawer) {
      menuBtn.addEventListener('click', () => setDrawer(!drawer.classList.contains('open')));
      drawer.addEventListener('click', e => {
        const acc = e.target.closest('.drawer-acc-btn');
        if (acc) {
          const panel = document.getElementById(acc.getAttribute('aria-controls'));
          const exp = acc.getAttribute('aria-expanded') === 'true';
          acc.setAttribute('aria-expanded', String(!exp));
          if (panel) panel.hidden = exp;
          return;
        }
        if (e.target.closest('a')) setDrawer(false);
      });
      addEventListener('keydown', e => {
        if (!drawer.classList.contains('open')) return;
        if (e.key === 'Escape') {
          setDrawer(false);
          menuBtn.focus();
        }
        if (e.key === 'Tab') {
          const focusables = [menuBtn, ...all('a[href], button:not([disabled])', drawer)].filter(el => el.offsetParent !== null);
          const idx = focusables.indexOf(document.activeElement);
          if (e.shiftKey && idx <= 0) {
            e.preventDefault();
            focusables[focusables.length - 1]?.focus();
          } else if (!e.shiftKey && idx === focusables.length - 1) {
            e.preventDefault();
            focusables[0]?.focus();
          }
        }
      });
      matchMedia('(min-width: 1025px)').addEventListener('change', e => {
        if (e.matches) setDrawer(false);
      });
    }
  }

  // ---- Scroll Reveal (Brand Kit p13: move up 22px, 400ms, once) ----
  const marked = all('[data-r]');
  if (!calm && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
    marked.forEach(el => io.observe(el));
    addEventListener('hashchange', () => marked.forEach(el => el.classList.add('in')));
  } else {
    marked.forEach(el => el.classList.add('in'));
  }

  // ---- Subtle 3D Pointer Tilt (max ~5 degrees, desktop hover only) ----
  if (!calm && matchMedia('(hover: hover)').matches) {
    for (const el of all('.tilt')) {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty('--ry', (x * 8).toFixed(2) + 'deg');
        el.style.setProperty('--rx', (-y * 6).toFixed(2) + 'deg');
      }, { passive: true });
      el.addEventListener('pointerleave', () => {
        el.style.removeProperty('--rx');
        el.style.removeProperty('--ry');
      });
    }
  }

  // ---- Monthly / Yearly Pricing Toggle (exact 15% yearly discount) ----
  for (const seg of all('[data-billing-toggle]')) {
    const scope = seg.closest('section') || document;
    seg.addEventListener('click', e => {
      const btn = e.target.closest('button[data-bill]');
      if (!btn) return;
      const yearly = btn.dataset.bill === 'year';
      all('button[data-bill]', seg).forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      all('.amt[data-month]', scope).forEach(el => {
        const base = Number(el.dataset.month);
        const monthly = yearly ? Math.round(base * 0.85) : base;
        el.textContent = '$' + monthly.toLocaleString('en-US');
        const per = el.nextElementSibling;
        if (per && per.classList.contains('per')) {
          per.textContent = yearly ? 'per month, billed yearly ($' + (monthly * 12).toLocaleString('en-US') + '/yr)' : 'per month';
        }
        const save = el.parentElement.querySelector('.save-note');
        if (save) {
          save.textContent = yearly ? 'You save $' + ((base - monthly) * 12).toLocaleString('en-US') + ' per year (15% off)' : '';
        }
      });
    });
  }

  // ---- Reading Progress Bar on Blog Articles ----
  const readBar = document.querySelector('#read-progress');
  const article = document.querySelector('article.prose');
  if (readBar && article) {
    const updateRead = () => {
      const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (scrollY / scrollable) * 100));
      readBar.style.width = pct.toFixed(1) + '%';
    };
    addEventListener('scroll', updateRead, { passive: true });
    updateRead();
  }

  // ---- Unobtrusive Mobile Sticky Estimate Bar ----
  const mBar = document.querySelector('#mobile-bar');
  if (mBar) {
    document.body.classList.add('has-mobile-bar');
    const toggleBar = () => {
      const hideAtFooter = (window.innerHeight + scrollY) >= (document.documentElement.scrollHeight - 220);
      mBar.classList.toggle('show', scrollY > 380 && !hideAtFooter);
    };
    addEventListener('scroll', toggleBar, { passive: true });
    toggleBar();
  }

  // ---- Smooth Back to Top ----
  all('a[href="#top"]').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      scrollTo({ top: 0, behavior: smooth });
    });
  });
}
