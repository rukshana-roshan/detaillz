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
