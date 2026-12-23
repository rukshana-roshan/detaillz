// Detaillz Interactive Agency Showcases (Homepage & Inner Pages)
// 1. Capabilities Spotlight Switcher (Netguru/Semicolans-inspired editorial tab showcase)
// 2. Interactive 4-Stage Digital Growth Journey stepper
// 3. One-click copy email convenience button
{
  // ---- 1. Capabilities Spotlight Switcher ----
  const spot = document.querySelector('#cap-spotlight');
  if (spot) {
    const tabs = [...spot.querySelectorAll('[data-cap-tab]')];
    const panels = [...spot.querySelectorAll('[data-cap-panel]')];

    const activate = id => {
      tabs.forEach(t => {
        const on = t.dataset.capTab === id;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      panels.forEach(p => {
        const on = p.dataset.capPanel === id;
        p.hidden = !on;
        p.classList.toggle('is-active', on);
      });
    };

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => activate(tab.dataset.capTab));
      tab.addEventListener('keydown', e => {
        let next = -1;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (idx + 1) % tabs.length;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (idx - 1 + tabs.length) % tabs.length;
        if (next >= 0) {
          e.preventDefault();
          activate(tabs[next].dataset.capTab);
          tabs[next].focus();
        }
      });
    });
  }

  // ---- 2. Interactive Growth Journey Stage Switcher ----
  const journey = document.querySelector('#journey-interactive');
  if (journey) {
    const btns = [...journey.querySelectorAll('[data-stage-btn]')];
    const detail = journey.querySelector('#journey-detail');
    const stageData = {
      '1': {
        num: '01',
        title: 'Get found',
        lead: 'Help nearby and ready-to-buy customers discover your business cleanly—before they ever hear your name.',
        items: ['Technical & local SEO foundations', 'Google Business Profile optimisation', 'Targeted paid campaigns (Scale plan)', 'Consistent listings & search structure'],
        link: 'services/seo.html',
        linkLabel: 'Explore SEO & visibility'
      },
      '2': {
        num: '02',
        title: 'Win trust',
        lead: 'First impressions happen in seconds. A crisp website, cohesive brand and clear copy remove doubt fast.',
        items: ['Fast, mobile-first custom website', 'Cohesive logo, palette & type system', 'Clear jargon-free messaging', 'Editorial visuals & short-form media'],
        link: 'services/websites.html',
        linkLabel: 'Explore Websites & branding'
      },
      '3': {
        num: '03',
        title: 'Make it easy',
        lead: 'Turn interest into action with frictionless enquiries, online buying and instant answers day or night.',
        items: ['Simple enquiry & booking forms', 'Mobile-ready online store & checkout', '24/7 AI chat assistant trained on your facts', 'Instant routing into your CRM or inbox'],
        link: 'services/artificial-intelligence.html',
        linkLabel: 'Explore AI & conversion tools'
      },
      '4': {
        num: '04',
        title: 'Keep them',
        lead: 'Stay top-of-mind calmly with consistent follow-ups, review requests and honest monthly visibility.',
        items: ['Automated follow-ups & reminders', 'Monthly email newsletters', 'Happy-customer review requests', 'Plain-language monthly reporting'],
        link: 'services/automation.html',
        linkLabel: 'Explore Automation & care'
      }
    };

    const setStage = key => {
      const d = stageData[key];
      if (!d || !detail) return;
      btns.forEach(b => {
        const on = b.dataset.stageBtn === key;
        b.setAttribute('aria-pressed', String(on));
        b.classList.toggle('is-active', on);
      });
      detail.innerHTML = `
        <div class="j-detail-top">
          <span class="j-num">${d.num}</span>
          <div>
            <h3>${d.title}</h3>
            <p class="lead">${d.lead}</p>
          </div>
        </div>
        <ul class="j-detail-grid">${d.items.map(i => `<li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg><span>${i}</span></li>`).join('')}</ul>
        <div class="j-detail-foot">
          <a class="more" style="color:var(--mint)" href="${d.link}">${d.linkLabel} <svg class="arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></a>
          <a class="btn second sm" href="build.html">Configure your stack</a>
        </div>`;
    };

    btns.forEach(b => b.addEventListener('click', () => setStage(b.dataset.stageBtn)));
  }

  // ---- 3. One-click copy email buttons ----
  document.querySelectorAll('[data-copy-email]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const email = btn.dataset.copyEmail || 'hello@detaillz.com';
      const orig = btn.innerHTML;
      try {
        await navigator.clipboard.writeText(email);
        btn.textContent = 'Copied ' + email;
      } catch {
        btn.textContent = email;
      }
      setTimeout(() => { btn.innerHTML = orig; }, 2400);
    });
  });

  // ---- 4. Pause marquee on click for accessibility ----
  const ticker = document.querySelector('#promise-ticker');
  const tickerBtn = document.querySelector('[data-ticker-toggle]');
  if (ticker && tickerBtn) {
    tickerBtn.addEventListener('click', () => {
      const paused = ticker.classList.toggle('is-paused');
      tickerBtn.setAttribute('aria-pressed', String(paused));
      tickerBtn.setAttribute('aria-label', paused ? 'Resume banner motion' : 'Pause banner motion');
      tickerBtn.textContent = paused ? 'Play' : 'Pause';
    });
  }
}

  // ---- 5. Automatic Side Carousel (Portfolio Projects) ----
  {
    const pfViewport = document.querySelector('#pf-viewport');
    const pfTrack = document.querySelector('#pf-track');
    if (pfViewport && pfTrack) {
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const toggleBtn = document.querySelector('[data-pf-toggle]');
      const prevBtn = document.querySelector('[data-pf-prev]');
      const nextBtn = document.querySelector('[data-pf-next]');
      let paused = calm;
      let hovering = false;
      let offset = 0;
      let lastTs = 0;
      let startX = null;
      const SPEED = 44; // px/s calm horizontal side glide

      const halfWidth = () => pfTrack.scrollWidth / 2;

      const applyTransform = () => {
        const half = halfWidth();
        if (half <= 0) return;
        while (offset >= half) offset -= half;
        while (offset < 0) offset += half;
        pfTrack.style.transform = `translate3d(${-offset.toFixed(1)}px, 0, 0)`;
      };

      const tick = ts => {
        if (!lastTs) lastTs = ts;
        const dt = Math.min(0.05, (ts - lastTs) / 1000);
        lastTs = ts;
        if (!paused && !hovering && !document.hidden) {
          offset += SPEED * dt;
          applyTransform();
        }
        requestAnimationFrame(tick);
      };

      const syncToggle = () => {
        if (!toggleBtn) return;
        toggleBtn.setAttribute('aria-pressed', String(paused));
        toggleBtn.setAttribute('aria-label', paused ? 'Play automatic carousel' : 'Pause automatic carousel');
        toggleBtn.textContent = paused ? 'Play' : 'Pause';
      };

      const stepCard = dir => {
        const card = pfTrack.querySelector('.pf-card');
        const step = card ? card.offsetWidth + 24 : 360;
        offset += dir * step;
        pfTrack.style.transition = calm ? 'none' : 'transform 420ms cubic-bezier(.19,1,.22,1)';
        applyTransform();
        setTimeout(() => { pfTrack.style.transition = ''; }, 440);
      };

      pfViewport.addEventListener('pointerenter', () => { hovering = true; });
      pfViewport.addEventListener('pointerleave', () => { hovering = false; });
      pfViewport.addEventListener('focusin', () => { hovering = true; });
      pfViewport.addEventListener('focusout', () => { hovering = false; });

      // Touch swipe support on mobile
      pfViewport.addEventListener('touchstart', e => {
        startX = e.touches[0].clientX;
        hovering = true;
      }, { passive: true });
      pfViewport.addEventListener('touchend', e => {
        if (startX !== null) {
          const dx = startX - e.changedTouches[0].clientX;
          if (Math.abs(dx) > 40) stepCard(dx > 0 ? 1 : -1);
          startX = null;
        }
        hovering = false;
      }, { passive: true });

      toggleBtn?.addEventListener('click', () => { paused = !paused; syncToggle(); });
      prevBtn?.addEventListener('click', () => stepCard(-1));
      nextBtn?.addEventListener('click', () => stepCard(1));

      syncToggle();
      requestAnimationFrame(tick);
    }
  }

  // ---- 6. Hero Editorial Photography Auto Side Carousel ----
  {
    const root = document.querySelector('#hero-carousel');
    const track = document.querySelector('#hero-gallery-track');
    if (root && track) {
      const slides = [...track.querySelectorAll('.hero-slide')];
      const dots = [...root.querySelectorAll('[data-hero-dot]')];
      const prevBtn = root.querySelector('[data-hero-prev]');
      const nextBtn = root.querySelector('[data-hero-next]');
      const toggleBtn = root.querySelector('[data-hero-toggle]');
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const INTERVAL = 4600;
      let idx = 0;
      let paused = calm;
      let hovering = false;
      let timer = 0;
      let startX = null;

      const show = nextIdx => {
        idx = (nextIdx + slides.length) % slides.length;
        track.style.transform = `translate3d(${-idx * 100}%, 0, 0)`;
        dots.forEach((d, i) => d.setAttribute('aria-selected', String(i === idx)));
      };

      const syncBtn = () => {
        if (!toggleBtn) return;
        toggleBtn.setAttribute('aria-pressed', String(paused));
        toggleBtn.setAttribute('aria-label', paused ? 'Play hero slideshow' : 'Pause hero slideshow');
        toggleBtn.textContent = paused ? 'Play' : 'Pause';
      };

      const schedule = () => {
        clearInterval(timer);
        if (paused) return;
        timer = setInterval(() => {
          if (!hovering && !document.hidden) show(idx + 1);
        }, INTERVAL);
      };

      dots.forEach(d => d.addEventListener('click', () => { show(Number(d.dataset.heroDot)); schedule(); }));
      prevBtn?.addEventListener('click', () => { show(idx - 1); schedule(); });
      nextBtn?.addEventListener('click', () => { show(idx + 1); schedule(); });
      toggleBtn?.addEventListener('click', () => { paused = !paused; syncBtn(); schedule(); });

      root.addEventListener('pointerenter', () => { hovering = true; });
      root.addEventListener('pointerleave', () => { hovering = false; });
      root.addEventListener('focusin', () => { hovering = true; });
      root.addEventListener('focusout', () => { hovering = false; });

      // Mobile touch swipe
      root.addEventListener('touchstart', e => { startX = e.touches[0].clientX; hovering = true; }, { passive: true });
      root.addEventListener('touchend', e => {
        if (startX !== null) {
          const dx = startX - e.changedTouches[0].clientX;
          if (Math.abs(dx) > 40) { show(idx + (dx > 0 ? 1 : -1)); schedule(); }
          startX = null;
        }
        hovering = false;
      }, { passive: true });

      show(0);
      syncBtn();
      schedule();
    }
  }

  // ---- 7. Pulse Interactive Case Study Switcher ----
  {
    const root = document.querySelector('#pulse-case-switcher');
    const dataEl = document.querySelector('#pulse-cases-data');
    if (root && dataEl) {
      let items = [];
      try { items = JSON.parse(dataEl.textContent || '[]'); } catch {}
      const tabs = [...root.querySelectorAll('[data-case-id]')];
      const media = root.querySelector('#pc-media');
      const img = root.querySelector('#pc-img');
      const badge = root.querySelector('#pc-badge');
      const title = root.querySelector('#pc-title');
      const brief = root.querySelector('#pc-brief');
      const delivs = root.querySelector('#pc-delivs');
      const link = root.querySelector('#pc-link');

      const showCase = id => {
        const c = items.find(x => x.id === id);
        if (!c) return;
        tabs.forEach(t => t.setAttribute('aria-selected', String(t.dataset.caseId === id)));
        media?.classList.toggle('is-contain', Boolean(c.isWorkflow));
        if (img) { img.src = c.img; img.alt = c.alt || c.name; }
        if (badge) badge.textContent = 'concept study · ' + c.industryLabel;
        if (title) title.textContent = c.name + ': ' + c.subtitle;
        if (brief) brief.textContent = c.brief;
        if (delivs) {
          delivs.innerHTML = (c.delivs || []).map(d =>
            `<li><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg><span>${d.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</span></li>`
          ).join('');
        }
        if (link) link.href = 'work.html#case-' + c.id;
      };

      tabs.forEach(t => t.addEventListener('click', () => showCase(t.dataset.caseId)));
    }
  }
