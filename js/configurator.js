// Signature Feature: Interactive 6-Step Project Configurator ("Build your project")
// Uses ONLY published starting prices. Never invents add-on pricing.
// Saves non-personal configuration draft in localStorage only (never stores email/phone/name).
{
  const root = document.querySelector('#project-configurator');
  if (!root) { /* not on this page */ } else {
    const DRAFT_KEY = 'detaillz_project_draft_v1';

    const goals = [
      { id: 'launch', label: 'Launch a new business', desc: 'Start with a crisp site, brand and basic search.' },
      { id: 'redesign', label: 'Redesign my website', desc: 'Modernise an outdated site for speed and enquiries.' },
      { id: 'sell', label: 'Sell products online', desc: 'Build or upgrade a smooth online store.' },
      { id: 'customers', label: 'Attract more customers', desc: 'Improve local SEO, visibility and campaigns.' },
      { id: 'brand', label: 'Improve my brand', desc: 'Logo, colours, type and stationery system.' },
      { id: 'automate', label: 'Automate my business', desc: 'Cut repetitive lead, CRM and admin tasks.' },
      { id: 'ai', label: 'Explore AI solutions', desc: '24/7 customer assistant or smarter workflows.' }
    ];

    const services = [
      { id: 'websites', label: 'Website design & development', desc: 'Responsive site you can edit yourself', price: 1500, priceLabel: 'From $1,500' },
      { id: 'ecommerce', label: 'E-commerce development', desc: 'Online store setup, payments & shipping', price: 3500, priceLabel: 'From $3,500' },
      { id: 'mobile-apps', label: 'Mobile app development', desc: 'iOS & Android app build', price: null, priceLabel: 'Custom quotation' },
      { id: 'web-hosting', label: 'Web hosting', desc: 'Managed, secure hosting & support', price: null, priceLabel: 'Custom quotation' },
      { id: 'domains', label: 'Domain registration', desc: 'Find, register and connect your domain', price: null, priceLabel: 'Custom quotation' },
      { id: 'seo', label: 'Search engine optimisation (SEO)', desc: 'Local SEO Boost & technical fixes', price: 800, priceLabel: 'From $800' },
      { id: 'digital-marketing', label: 'Digital marketing', desc: 'Campaigns, ads & social content', price: null, priceLabel: 'From $1,200/mo plan or custom' },
      { id: 'branding', label: 'Graphic design & branding', desc: 'Brand Starter: logo, guide & assets', price: 900, priceLabel: 'From $900' },
      { id: 'media-production', label: 'Media production', desc: 'Video, audio & visual brand assets', price: null, priceLabel: 'Custom quotation' },
      { id: 'automation', label: 'Business automation', desc: 'Automation Setup (up to 3 workflows)', price: 1200, priceLabel: 'From $1,200' },
      { id: 'artificial-intelligence', label: 'Artificial intelligence', desc: 'AI Chat Assistant trained on your site', price: 1800, priceLabel: 'From $1,800' },
      { id: 'tech-consulting', label: 'Tech consulting', desc: 'Plain-English technical advisory', price: null, priceLabel: 'Custom quotation' }
    ];

    const budgets = ['Under $1,000', '$1,000 – $2,500', '$2,500 – $5,000', '$5,000 – $10,000', '$10,000+', 'Monthly plan (from $500/mo)', 'Not sure yet'];
    const timelines = ['As soon as possible', 'Within 2–4 weeks', 'Within 1–2 months', 'Flexible / planning ahead'];
    const stepNames = ['Goal', 'Services', 'Details', 'Timeline', 'Review', 'Submit'];

    let state = {
      step: 1,
      goal: '',
      services: [],
      details: {
        webPages: 'Up to 7 pages (Launch website)',
        webBooking: 'Yes, booking or enquiry form',
        webContent: 'I have draft text & images',
        webDomain: 'Yes, I already have a domain',
        webExisting: '',
        ecomProducts: 'Up to 50 products',
        ecomPayments: 'Card payments (Stripe/local gateway)',
        ecomShipping: 'Standard flat-rate or local pickup',
        ecomManage: 'Yes, train our team to edit products',
        mktAudience: 'Local customers',
        mktChannels: 'Google Search & Maps',
        mktGoal: 'More enquiries & calls',
        notes: ''
      },
      budget: '',
      timeline: ''
    };

    // Load non-PII draft from localStorage
    try {
      const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
      if (saved && Array.isArray(saved.services)) {
        state = { ...state, ...saved, details: { ...state.details, ...(saved.details || {}) }, step: Math.min(5, Math.max(1, saved.step || 1)) };
      }
    } catch { /* ignore storage errors */ }

    // Support URL preselection (?service=websites)
    const preSvc = new URLSearchParams(location.search).get('service');
    if (preSvc && services.some(s => s.id === preSvc) && !state.services.includes(preSvc)) {
      state.services.push(preSvc);
    }

    const saveDraft = () => {
      try { localStorage.setItem(DRAFT_KEY, JSON.stringify(state)); } catch { /* ignore */ }
    };

    const panel = root.querySelector('#cfg-panel');
    const summaryEl = root.querySelector('#cfg-summary-body');
    const stepperEl = root.querySelector('#cfg-stepper');
    const doneEl = root.querySelector('#cfg-done');

    const calcTotals = () => {
      const picked = services.filter(s => state.services.includes(s.id));
      const priced = picked.filter(s => typeof s.price === 'number');
      const unpriced = picked.filter(s => s.price === null);
      const sum = priced.reduce((acc, s) => acc + s.price, 0);
      return { picked, priced, unpriced, sum };
    };

    const renderStepper = () => {
      stepperEl.innerHTML = stepNames.map((n, idx) => {
        const num = idx + 1;
        const cls = num === state.step ? 'active' : num < state.step ? 'done' : '';
        return `<button type="button" class="cfg-step-dot ${cls}" data-goto="${num}" ${num > state.step ? 'aria-disabled="true"' : ''} aria-label="Step ${num}: ${n}"><i></i><span>${num}. ${n}</span></button>`;
      }).join('');
    };

    const renderSummary = () => {
      const { picked, priced, unpriced, sum } = calcTotals();
      const goalObj = goals.find(g => g.id === state.goal);
      summaryEl.innerHTML = `
        <div class="cfg-sum-list">
          <div class="cfg-sum-row"><span>Goal</span><strong>${goalObj ? goalObj.label : 'Not picked yet'}</strong></div>
          <div class="cfg-sum-row"><span>Services</span><strong>${picked.length} selected</strong></div>
          ${picked.map(s => `<div class="cfg-sum-row"><span>${s.label}</span><strong>${s.price ? '$' + s.price.toLocaleString('en-US') + '+' : 'Custom'}</strong></div>`).join('')}
          ${state.budget ? `<div class="cfg-sum-row"><span>Budget</span><strong>${state.budget}</strong></div>` : ''}
          ${state.timeline ? `<div class="cfg-sum-row"><span>Timeline</span><strong>${state.timeline}</strong></div>` : ''}
        </div>
        <div class="cfg-total-box">
          <span>Indicative starting prices (USD)</span>
          <strong>${priced.length ? 'From $' + sum.toLocaleString('en-US') + (unpriced.length ? ' + custom' : '') : (unpriced.length ? 'Custom quotation' : 'Select services')}</strong>
          <p class="caption" style="color:#A5B4CE;margin-top:6px">Not a binding quote. Published starting prices only — add-ons are quoted in writing before work starts.</p>
        </div>
        <button type="button" class="btn second sm" data-clear-draft style="width:100%">Start fresh</button>`;
    };

    const navBar = (canBack = true, nextLabel = 'Continue') => `
      <div class="cfg-nav">
        ${canBack ? '<button type="button" class="btn second" data-prev>Back</button>' : '<span></span>'}
        <button type="button" class="btn lg" data-next><span>${nextLabel}</span><svg class="arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></button>
      </div>`;

    const renderStep = () => {
      renderStepper();
      renderSummary();
      const s = state.step;

      if (s === 1) {
        panel.innerHTML = `
          <span class="stepno">Step 1 of 6</span>
          <h2 class="h3-size">What is your main goal?</h2>
          <p class="muted" style="margin-top:6px">Choose the outcome closest to what you want to achieve.</p>
          <p class="err" id="cfg-err" role="alert"></p>
          <div class="cfg-choices">
            ${goals.map(g => `
              <label class="cfg-opt">
                <input type="radio" name="cfg-goal" value="${g.id}" ${state.goal === g.id ? 'checked' : ''}>
                <span><b>${g.label}</b><small>${g.desc}</small></span>
              </label>`).join('')}
          </div>
          ${navBar(false, 'Choose services')}`;
        return;
      }

      if (s === 2) {
        panel.innerHTML = `
          <span class="stepno">Step 2 of 6</span>
          <h2 class="h3-size">Select the services you need</h2>
          <p class="muted" style="margin-top:6px">Pick one or more. Starting prices shown are our published one-off packages.</p>
          <p class="err" id="cfg-err" role="alert"></p>
          <div class="cfg-choices">
            ${services.map(sv => `
              <label class="cfg-opt">
                <input type="checkbox" name="cfg-svc" value="${sv.id}" ${state.services.includes(sv.id) ? 'checked' : ''}>
                <span><b>${sv.label}</b><small>${sv.desc}</small><span class="price-tag">${sv.priceLabel}</span></span>
              </label>`).join('')}
          </div>
          ${navBar(true, 'Customise requirements')}`;
        return;
      }

      if (s === 3) {
        const hasWeb = state.services.includes('websites');
        const hasEcom = state.services.includes('ecommerce');
        const hasMkt = state.services.includes('digital-marketing') || state.services.includes('seo');
        panel.innerHTML = `
          <span class="stepno">Step 3 of 6</span>
          <h2 class="h3-size">Tailor your requirements</h2>
          <p class="muted" style="margin-top:6px">Answer only what applies so we can prepare a sharper written estimate. No unpriced add-on fees are invented here.</p>
          <div style="margin-top:20px">
            ${hasWeb ? `
              <div class="cfg-qblock">
                <h4>Website details</h4>
                <div class="fields" style="margin:0">
                  <label>Approximate number of pages
                    <select data-d="webPages">
                      ${['1–3 pages (simple landing)', 'Up to 7 pages (Launch website)', '8–15 pages', '15+ pages / custom'].map(v => `<option ${state.details.webPages === v ? 'selected' : ''}>${v}</option>`).join('')}
                    </select>
                  </label>
                  <label>Booking or enquiry functionality
                    <select data-d="webBooking">
                      ${['Yes, booking or enquiry form', 'Calendar call booking', 'Simple contact form only', 'Not sure yet'].map(v => `<option ${state.details.webBooking === v ? 'selected' : ''}>${v}</option>`).join('')}
                    </select>
                  </label>
                  <label>Content &amp; copywriting
                    <select data-d="webContent">
                      ${['I have draft text & images', 'Need help polishing copy', 'Need full copywriting & visuals'].map(v => `<option ${state.details.webContent === v ? 'selected' : ''}>${v}</option>`).join('')}
                    </select>
                  </label>
                  <label>Existing domain name
                    <select data-d="webDomain">
                      ${['Yes, I already have a domain', 'No, help me pick & register one'].map(v => `<option ${state.details.webDomain === v ? 'selected' : ''}>${v}</option>`).join('')}
                    </select>
                  </label>
                  <label class="wide">Current website URL (optional)
                    <input type="url" data-d="webExisting" placeholder="https://example.com" value="${state.details.webExisting.replace(/"/g, '&quot;')}">
                  </label>
                </div>
              </div>` : ''}
            ${hasEcom ? `
              <div class="cfg-qblock">
                <h4>Online store details</h4>
                <div class="fields" style="margin:0">
                  <label>Number of products
                    <select data-d="ecomProducts">
                      ${['Up to 50 products', '51–250 products', '250+ products'].map(v => `<option ${state.details.ecomProducts === v ? 'selected' : ''}>${v}</option>`).join('')}
                    </select>
                  </label>
                  <label>Payment setup needed
                    <select data-d="ecomPayments">
                      ${['Card payments (Stripe/local gateway)', 'Bank transfer / cash on delivery', 'Multiple currencies / subscriptions'].map(v => `<option ${state.details.ecomPayments === v ? 'selected' : ''}>${v}</option>`).join('')}
                    </select>
                  </label>
                  <label>Shipping requirements
                    <select data-d="ecomShipping">
                      ${['Standard flat-rate or local pickup', 'Weight/zone-based shipping', 'Digital products only'].map(v => `<option ${state.details.ecomShipping === v ? 'selected' : ''}>${v}</option>`).join('')}
                    </select>
                  </label>
                  <label>Product management
                    <select data-d="ecomManage">
                      ${['Yes, train our team to edit products', 'Have Detaillz manage updates monthly'].map(v => `<option ${state.details.ecomManage === v ? 'selected' : ''}>${v}</option>`).join('')}
                    </select>
                  </label>
                </div>
              </div>` : ''}
            ${hasMkt ? `
              <div class="cfg-qblock">
                <h4>Marketing &amp; search details</h4>
                <div class="fields" style="margin:0">
                  <label>Target audience
                    <select data-d="mktAudience">
                      ${['Local customers', 'National market', 'International / multi-region'].map(v => `<option ${state.details.mktAudience === v ? 'selected' : ''}>${v}</option>`).join('')}
                    </select>
                  </label>
                  <label>Priority channels
                    <select data-d="mktChannels">
                      ${['Google Search & Maps', 'Instagram / Facebook / TikTok', 'LinkedIn & email', 'Mix of search & social'].map(v => `<option ${state.details.mktChannels === v ? 'selected' : ''}>${v}</option>`).join('')}
                    </select>
                  </label>
                  <label class="wide">Primary business goal
                    <select data-d="mktGoal">
                      ${['More enquiries & calls', 'More online store sales', 'Stronger brand presence', 'Consistent content every month'].map(v => `<option ${state.details.mktGoal === v ? 'selected' : ''}>${v}</option>`).join('')}
                    </select>
                  </label>
                </div>
              </div>` : ''}
            <div class="cfg-qblock">
              <h4>Extra notes or must-haves (optional)</h4>
              <div class="fields" style="margin:0">
                <label class="wide">Anything else we should know?
                  <textarea data-d="notes" placeholder="Share links, tools you already use, or questions...">${state.details.notes}</textarea>
                </label>
              </div>
            </div>
          </div>
          ${navBar(true, 'Budget & timeline')}`;
        return;
      }

      if (s === 4) {
        panel.innerHTML = `
          <span class="stepno">Step 4 of 6</span>
          <h2 class="h3-size">Budget and launch timeline</h2>
          <p class="muted" style="margin-top:6px">Helps us recommend the cleanest scope — fixed one-off package or monthly plan.</p>
          <p class="err" id="cfg-err" role="alert"></p>
          <div style="margin-top:18px">
            <h3 class="h4-size">Approximate budget (USD)</h3>
            <div class="cfg-choices">
              ${budgets.map(b => `<label class="cfg-opt"><input type="radio" name="cfg-budget" value="${b}" ${state.budget === b ? 'checked' : ''}><span><b>${b}</b></span></label>`).join('')}
            </div>
            <h3 class="h4-size" style="margin-top:18px">Preferred timeframe</h3>
            <div class="cfg-choices">
              ${timelines.map(t => `<label class="cfg-opt"><input type="radio" name="cfg-timeline" value="${t}" ${state.timeline === t ? 'checked' : ''}><span><b>${t}</b></span></label>`).join('')}
            </div>
          </div>
          ${navBar(true, 'Review project summary')}`;
        return;
      }

      if (s === 5) {
        const { picked, priced, unpriced, sum } = calcTotals();
        const goalObj = goals.find(g => g.id === state.goal);
        panel.innerHTML = `
          <span class="stepno">Step 5 of 6</span>
          <h2 class="h3-size">Review your project summary</h2>
          <p class="muted" style="margin-top:6px">Check every detail before entering your contact information. You can edit any step.</p>
          <div class="cfg-qblock" style="margin-top:18px">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h4>Goal &amp; timeline</h4><button type="button" class="btn ghost sm" data-goto="1">Edit</button></div>
            <p class="small"><strong>Goal:</strong> ${goalObj ? goalObj.label : '—'}<br><strong>Budget:</strong> ${state.budget || 'Not specified'}<br><strong>Timeline:</strong> ${state.timeline || 'Not specified'}</p>
          </div>
          <div class="cfg-qblock">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h4>Selected services (${picked.length})</h4><button type="button" class="btn ghost sm" data-goto="2">Edit</button></div>
            ${picked.map(sv => `<div class="studio-row"><span>${sv.label}</span><strong>${sv.priceLabel}</strong></div>`).join('')}
          </div>
          <div class="cfg-qblock">
            <h4>Indicative starting total</h4>
            <p style="font-size:20px;font-weight:700;color:var(--ink)">${priced.length ? 'From $' + sum.toLocaleString('en-US') + (unpriced.length ? ' + custom quoted items' : '') : 'Custom quotation'}</p>
            <p class="small muted" style="margin-top:6px">This is an indicative starting point based only on published packages, not a confirmed quote or paid order. We reply within one business day with a written scope and final price.</p>
          </div>
          ${navBar(true, 'Continue to submit')}`;
        return;
      }

      if (s === 6) {
        panel.innerHTML = `
          <span class="stepno">Step 6 of 6</span>
          <h2 class="h3-size">Where should we send your written quote?</h2>
          <p class="muted" style="margin-top:6px">No account required. We use your details only to prepare and reply to this request.</p>
          <p class="err" id="cfg-err" role="alert"></p>
          <form id="cfg-submit-form" novalidate>
            <div class="fields">
              <label>Full name *<input id="cfg-name" name="name" autocomplete="name" required></label>
              <label>Business name<input id="cfg-biz" name="business" autocomplete="organization"></label>
              <label>Email *<input id="cfg-email" name="email" type="email" autocomplete="email" required></label>
              <label>Phone (optional)<input id="cfg-phone" name="phone" type="tel" autocomplete="tel"></label>
              <label class="wide">Preferred contact method
                <select id="cfg-pref" name="preferred_contact">
                  <option>Email</option>
                  <option>Phone call</option>
                  <option>Video call (book later)</option>
                </select>
              </label>
              <label class="wide">Project description (optional)<textarea id="cfg-desc" name="message" placeholder="Add any final context...">${state.details.notes}</textarea></label>
            </div>
            <label class="hp" aria-hidden="true">Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label>
            <div class="cfg-nav">
              <button type="button" class="btn second" data-prev>Back to review</button>
              <button type="submit" class="btn lg"><span>Submit project request</span><svg class="arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></button>
            </div>
            <p class="caption" style="margin-top:12px">Estimate request only — no payment is taken today. See our <a href="privacy.html">privacy policy</a>.</p>
          </form>`;
      }
    };

    const buildSummaryText = (name, biz, email, phone, pref, desc) => {
      const { picked, priced, unpriced, sum } = calcTotals();
      const goalObj = goals.find(g => g.id === state.goal);
      return [
        'DETAILLZ PROJECT REQUEST',
        'Goal: ' + (goalObj ? goalObj.label : '—'),
        'Services: ' + picked.map(s => s.label + ' (' + s.priceLabel + ')').join(', '),
        'Indicative published total: ' + (priced.length ? 'From $' + sum.toLocaleString('en-US') + (unpriced.length ? ' + custom' : '') : 'Custom quotation'),
        'Budget: ' + (state.budget || 'Not specified'),
        'Timeline: ' + (state.timeline || 'Not specified'),
        '---',
        'Requirements:',
        state.services.includes('websites') ? `Website: ${state.details.webPages} | ${state.details.webBooking} | ${state.details.webContent} | ${state.details.webDomain} ${state.details.webExisting ? '(' + state.details.webExisting + ')' : ''}` : null,
        state.services.includes('ecommerce') ? `Store: ${state.details.ecomProducts} | ${state.details.ecomPayments} | ${state.details.ecomShipping} | ${state.details.ecomManage}` : null,
        (state.services.includes('digital-marketing') || state.services.includes('seo')) ? `Marketing: ${state.details.mktAudience} | ${state.details.mktChannels} | ${state.details.mktGoal}` : null,
        '---',
        'Name: ' + name,
        biz && 'Business: ' + biz,
        'Email: ' + email,
        phone && 'Phone: ' + phone,
        'Preferred contact: ' + pref,
        desc && '\nNotes:\n' + desc
      ].filter(Boolean).join('\n');
    };

    root.addEventListener('click', e => {
      if (e.target.closest('[data-clear-draft]')) {
        try { localStorage.removeItem(DRAFT_KEY); } catch {}
        state = { ...state, step: 1, goal: '', services: [], budget: '', timeline: '', details: { ...state.details, notes: '', webExisting: '' } };
        doneEl.hidden = true;
        panel.hidden = false;
        renderStep();
        return;
      }
      const goBtn = e.target.closest('[data-goto]');
      if (goBtn) {
        const n = Number(goBtn.dataset.goto);
        if (n <= state.step) { state.step = n; saveDraft(); renderStep(); }
        return;
      }
      if (e.target.closest('[data-prev]')) {
        state.step = Math.max(1, state.step - 1);
        saveDraft();
        renderStep();
        root.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      if (e.target.closest('[data-next]')) {
        const err = panel.querySelector('#cfg-err');
        if (state.step === 1 && !state.goal) {
          if (err) err.textContent = 'Pick a starting goal so we can tailor the next step.';
          return;
        }
        if (state.step === 2 && !state.services.length) {
          if (err) err.textContent = 'Select at least one service to build your project.';
          return;
        }
        if (state.step === 4 && (!state.budget || !state.timeline)) {
          if (err) err.textContent = 'Choose both an approximate budget and preferred timeline.';
          return;
        }
        state.step = Math.min(6, state.step + 1);
        saveDraft();
        renderStep();
        root.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });

    panel.addEventListener('change', e => {
      if (e.target.name === 'cfg-goal') state.goal = e.target.value;
      if (e.target.name === 'cfg-svc') {
        const id = e.target.value;
        state.services = e.target.checked ? [...new Set([...state.services, id])] : state.services.filter(x => x !== id);
      }
      if (e.target.name === 'cfg-budget') state.budget = e.target.value;
      if (e.target.name === 'cfg-timeline') state.timeline = e.target.value;
      if (e.target.dataset.d) state.details[e.target.dataset.d] = e.target.value;
      saveDraft();
      renderSummary();
    });

    panel.addEventListener('input', e => {
      if (e.target.dataset.d) {
        state.details[e.target.dataset.d] = e.target.value;
        saveDraft();
      }
    });

    panel.addEventListener('submit', async e => {
      if (e.target.id !== 'cfg-submit-form') return;
      e.preventDefault();
      const f = e.target;
      const err = panel.querySelector('#cfg-err');
      const nameEl = f.querySelector('#cfg-name');
      const emailEl = f.querySelector('#cfg-email');
      const badName = !nameEl.value.trim();
      const badEmail = !emailEl.value.trim() || !emailEl.checkValidity();
      nameEl.setAttribute('aria-invalid', String(badName));
      emailEl.setAttribute('aria-invalid', String(badEmail));
      if (badName || badEmail) {
        err.textContent = badName ? 'Please enter your full name.' : 'Please enter a valid email address (e.g. name@example.com).';
        (badName ? nameEl : emailEl).focus();
        return;
      }
      err.textContent = '';

      const submitBtn = f.querySelector('[type="submit"]');
      const lbl = submitBtn.querySelector('span');
      submitBtn.disabled = true;
      lbl.textContent = 'Submitting…';

      const text = buildSummaryText(
        nameEl.value.trim(),
        f.querySelector('#cfg-biz').value.trim(),
        emailEl.value.trim(),
        f.querySelector('#cfg-phone').value.trim(),
        f.querySelector('#cfg-pref').value,
        f.querySelector('#cfg-desc').value.trim()
      );

      const fd = new FormData(f);
      fd.append('source', 'project_configurator');
      state.services.forEach(sId => {
        const obj = services.find(x => x.id === sId);
        if (obj) fd.append('need[]', obj.label);
      });
      fd.set('message', text);

      let accepted = false;
      let ref = '';
      let msg = '';
      try {
        const res = await fetch('send.php', { method: 'POST', body: fd, headers: { 'Accept': 'application/json' } });
        const json = await res.json().catch(() => ({}));
        if (res.ok && json.ok === true) {
          accepted = true;
          ref = json.ref || '';
        } else {
          msg = json.message || 'Server could not confirm delivery right now.';
        }
      } catch {
        msg = 'Server endpoint is not reachable in this preview environment.';
      }

      submitBtn.disabled = false;
      lbl.textContent = 'Submit project request';
      panel.hidden = true;
      doneEl.hidden = false;
      doneEl.querySelector('[data-cfg-sent]').hidden = !accepted;
      doneEl.querySelector('[data-cfg-unsent]').hidden = accepted;
      if (accepted) {
        const refBox = doneEl.querySelector('[data-cfg-ref]');
        if (refBox) { refBox.textContent = ref ? 'Reference: ' + ref : 'Request received'; refBox.hidden = !ref; }
        try { localStorage.removeItem(DRAFT_KEY); } catch {}
      } else {
        const reason = doneEl.querySelector('[data-cfg-reason]');
        if (reason) reason.textContent = msg;
      }
      doneEl.querySelector('.msg').textContent = text;
      doneEl.querySelector('[data-cfg-mail]').href = 'mailto:hello@detaillz.com?subject=' + encodeURIComponent('Project request from ' + nameEl.value.trim()) + '&body=' + encodeURIComponent(text);
      doneEl.focus();
      doneEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    doneEl.querySelector('[data-cfg-copy]')?.addEventListener('click', async e => {
      const pre = doneEl.querySelector('.msg');
      try { await navigator.clipboard.writeText(pre.textContent); e.currentTarget.textContent = 'Copied'; }
      catch { getSelection().selectAllChildren(pre); e.currentTarget.textContent = 'Selected — press Ctrl+C'; }
    });
    doneEl.querySelector('[data-cfg-edit]')?.addEventListener('click', () => {
      doneEl.hidden = true;
      panel.hidden = false;
    });

    renderStep();
  }
}
