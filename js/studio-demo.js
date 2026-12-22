// Interactive Detaillz Studio Demo / Simulator
// Clearly labelled sample data. No backend or live publishing occurs here.
{
  const root = document.querySelector('#studio-demo');
  if (!root) { /* not on this page */ } else {
    const state = {
      tab: 'overview',
      mode: 'I approve',
      tenant: 'Detaillz',
      tenantColor: '#9B30FF',
      leadQuery: '',
      items: [
        { id: 'c1', client: 'Oak & Alder', title: 'Living room transformation carousel', channel: 'Instagram', due: 'Thu, Dec 24', status: 'Client approval', prev: 'Client approval' },
        { id: 'c2', client: 'Ridgewell', title: 'Solid oak dining table Reel edit', channel: 'TikTok', due: 'Fri, Dec 25', status: 'Internal review', prev: 'Internal review' },
        { id: 'c3', client: 'Corner Crumb', title: 'Weekend sourdough bake update', channel: 'Google Business', due: 'Sat, Dec 26', status: 'Approved', prev: 'Approved' },
        { id: 'c4', client: 'Oak & Alder', title: 'Client Q&A Story sequence', channel: 'Instagram', due: 'Mon, Dec 28', status: 'Scheduled', prev: 'Scheduled' },
        { id: 'c5', client: 'Lumen', title: 'Pendant lighting studio guide', channel: 'LinkedIn', due: 'Tue, Dec 29', status: 'In progress', prev: 'In progress' }
      ],
      leads: [
        { name: 'Sara M.', business: 'Corner Crumb Bakery', stage: 'Hot lead', channel: 'WhatsApp', last: '2 min ago', note: 'Asked about monthly content plan' },
        { name: 'Imran K.', business: 'Ridgewell Furniture', stage: 'Booked', channel: 'Instagram', last: '1 hour ago', note: 'Discovery call set for Thursday' },
        { name: 'Nila R.', business: 'Oak & Alder', stage: 'New inquiry', channel: 'Website', last: 'Yesterday', note: 'Requested quote for booking flow' },
        { name: 'Daniel T.', business: 'Harbour Movers', stage: 'Paid', channel: 'Website', last: '2 days ago', note: 'AI assistant onboarding started' }
      ]
    };

    const presets = [
      { name: 'Detaillz', hex: '#9B30FF' },
      { name: 'Flora', hex: '#6D1BC2' },
      { name: 'Culinary', hex: '#B45309' },
      { name: 'Clinic', hex: '#0F766E' },
      { name: 'Corporate', hex: '#02023C' }
    ];

    // Real WCAG relative luminance auto-contrast (Brand Kit p20)
    const lum = hex => {
      const c = hex.replace('#', '');
      const rgb = [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16) / 255)
        .map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
    };
    const contrast = (a, b) => {
      const l1 = Math.max(lum(a), lum(b)), l2 = Math.min(lum(a), lum(b));
      return (l1 + 0.05) / (l2 + 0.05);
    };
    const bestFg = hex => contrast(hex, '#FFFFFF') >= contrast(hex, '#02023C') ? '#FFFFFF' : '#02023C';

    const statusBadge = s => {
      if (s === 'Approved' || s === 'Scheduled' || s === 'Published' || s === 'Paid') return `<span class="badge ok dot">${s}</span>`;
      if (s === 'Client approval' || s === 'Hot lead') return `<span class="badge warn diamond">${s}</span>`;
      if (s === 'Changes requested') return `<span class="badge danger ring">${s}</span>`;
      if (s === 'Internal review' || s === 'Booked') return `<span class="badge dot">${s}</span>`;
      return `<span class="badge line ring">${s}</span>`;
    };

    let toastTimer = 0;
    const toast = (msg, undoFn) => {
      let el = document.querySelector('.studio-toast');
      if (el) el.remove();
      el = document.createElement('div');
      el.className = 'studio-toast';
      el.setAttribute('role', 'status');
      el.innerHTML = `<span>${msg}</span>${undoFn ? '<button type="button" data-undo>Undo</button>' : ''}`;
      document.body.appendChild(el);
      if (undoFn) {
        el.querySelector('[data-undo]').addEventListener('click', () => {
          undoFn();
          el.remove();
        });
      }
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.remove(), 4500);
    };

    const navBtns = [...root.querySelectorAll('[data-studio-tab]')];
    const view = root.querySelector('#studio-view');

    const applyTenant = () => {
      const fg = bestFg(state.tenantColor);
      root.style.setProperty('--tenant-primary', state.tenantColor);
      root.style.setProperty('--tenant-primary-fg', fg);
      const brandLabel = root.querySelector('#studio-brand-name');
      if (brandLabel) brandLabel.textContent = state.tenant === 'Detaillz' ? 'Detaillz Studio' : state.tenant + ' Workspace';
    };

    const renderOverview = () => {
      const pending = state.items.filter(i => i.status === 'Client approval' || i.status === 'Internal review').length;
      const scheduled = state.items.filter(i => i.status === 'Scheduled' || i.status === 'Approved').length;
      return `
        <div class="studio-topbar">
          <div>
            <h3>Studio overview</h3>
            <p class="small muted">Sample workspace showing how campaigns, approvals and enquiries live together.</p>
          </div>
          <span class="badge amber diamond">Sample data · Interactive demo</span>
        </div>
        <div class="studio-kpis">
          <div class="studio-kpi"><span>Active clients</span><strong>3</strong><small>Sample accounts</small></div>
          <div class="studio-kpi"><span>Pending approvals</span><strong>${pending}</strong><small>${state.mode}</small></div>
          <div class="studio-kpi"><span>Ready / Scheduled</span><strong>${scheduled}</strong><small>Next 7 days</small></div>
          <div class="studio-kpi"><span>Sample enquiries</span><strong>${state.leads.length}</strong><small>Across 3 channels</small></div>
        </div>
        <div class="studio-grid-2">
          <div class="studio-card">
            <h4>Client health</h4>
            <div class="studio-row"><strong>Oak &amp; Alder</strong><span class="badge ok dot">On track</span></div>
            <div class="studio-row"><strong>Ridgewell</strong><span class="badge ok dot">On track</span></div>
            <div class="studio-row"><strong>Corner Crumb Bakery</strong><span class="badge warn diamond">Review needed</span></div>
          </div>
          <div class="studio-card">
            <h4>Team workload (sample)</h4>
            <div class="studio-row"><span>Content designer</span><div class="bar-track"><div class="bar-fill" style="width:76%"></div></div><strong>76%</strong></div>
            <div class="studio-row"><span>Social strategist</span><div class="bar-track"><div class="bar-fill" style="width:58%"></div></div><strong>58%</strong></div>
            <div class="studio-row"><span>Account lead</span><div class="bar-track"><div class="bar-fill" style="width:42%"></div></div><strong>42%</strong></div>
          </div>
        </div>
        <div class="studio-card">
          <div class="studio-topbar">
            <h4>Publishing mode</h4>
            <div class="seg-mini" role="group" aria-label="Demo publishing mode">
              ${['I approve', 'Auto in 24h', 'Auto-Pilot'].map(m => `<button type="button" data-mode="${m}" aria-pressed="${state.mode === m}">${m}</button>`).join('')}
            </div>
          </div>
          <p class="small muted">${
            state.mode === 'I approve'
              ? 'Nothing is scheduled until you press Approve. Ideal for new accounts and sensitive campaigns.'
              : state.mode === 'Auto in 24h'
                ? 'Approved-style drafts go out 24 hours after review unless you pause or request edits.'
                : 'Routine recurring posts publish on schedule automatically. You can review or override at any time.'
          }</p>
        </div>`;
    };

    const renderApprovals = () => `
      <div class="studio-topbar">
        <div>
          <h3>Approval queue</h3>
          <p class="small muted">Try approving or requesting edits below. Changes update this demo immediately with Undo.</p>
        </div>
        <span class="badge line dot">Sample data</span>
      </div>
      <div class="studio-card">
        <div class="studio-table-wrap">
          <table class="studio-table">
            <thead><tr><th>Item</th><th>Client</th><th>Channel</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              ${state.items.map(it => `
                <tr>
                  <td>${it.title}<br><span class="caption">${it.due}</span></td>
                  <td>${it.client}</td>
                  <td>${it.channel}</td>
                  <td>${statusBadge(it.status)}</td>
                  <td>
                    <div style="display:flex;gap:6px;flex-wrap:wrap">
                      ${it.status !== 'Approved' && it.status !== 'Scheduled'
                        ? `<button type="button" class="btn sm" data-approve="${it.id}">Approve</button>
                           <button type="button" class="btn sm second" data-revise="${it.id}">Request edit</button>`
                        : `<button type="button" class="btn sm second" data-reset-item="${it.id}">Reopen</button>`}
                    </div>
                  </td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>`;

    const renderCalendar = () => `
      <div class="studio-topbar">
        <div>
          <h3>Weekly content calendar</h3>
          <p class="small muted">Every post clearly labelled by client, channel and approval stage.</p>
        </div>
        <span class="badge line dot">Sample week</span>
      </div>
      <div class="cal-grid">
        <div class="cal-day"><b>MON 22</b><div class="cal-chip ok">Oak &amp; Alder · IG Reel (Scheduled)</div></div>
        <div class="cal-day"><b>TUE 23</b><div class="cal-chip">Lumen · LinkedIn guide (Draft)</div></div>
        <div class="cal-day"><b>WED 24</b><div class="cal-chip warn">Oak &amp; Alder · Carousel (Review)</div></div>
        <div class="cal-day"><b>THU 25</b><div class="cal-chip warn">Ridgewell · TikTok edit (Review)</div></div>
        <div class="cal-day"><b>FRI 26</b><div class="cal-chip ok">Corner Crumb · GBP post (Approved)</div></div>
        <div class="cal-day"><b>SAT 27</b><span class="caption">No posts</span></div>
        <div class="cal-day"><b>SUN 28</b><span class="caption">Buffer day</span></div>
      </div>
      <div class="studio-card">
        <h4>Sample workflow pipeline</h4>
        <div class="statuses" style="display:flex;flex-wrap:wrap;gap:6px">
          ${['Idea','Brief ready','In progress','Internal review','Client approval','Approved','Scheduled','Published','Reported'].map(s => `<span class="badge line dot">${s}</span>`).join('')}
        </div>
      </div>`;

    const renderLeads = () => {
      const q = state.leadQuery.trim().toLowerCase();
      const rows = state.leads.filter(l => !q || (l.name + l.business + l.channel + l.stage + l.note).toLowerCase().includes(q));
      return `
        <div class="studio-topbar">
          <div>
            <h3>Customer enquiries (CRM)</h3>
            <p class="small muted">Unified inbox preview combining website, Instagram and WhatsApp leads.</p>
          </div>
          <label class="sr" for="studio-lead-search">Search sample leads</label>
          <input id="studio-lead-search" class="blog-search" type="search" placeholder="Filter by name, channel or stage..." value="${state.leadQuery.replace(/"/g, '&quot;')}">
        </div>
        <div class="studio-card">
          <div class="studio-table-wrap">
            <table class="studio-table">
              <thead><tr><th>Contact</th><th>Business</th><th>Stage</th><th>Channel</th><th>Last activity</th></tr></thead>
              <tbody>
                ${rows.length ? rows.map(l => `
                  <tr>
                    <td>${l.name}<br><span class="caption">${l.note}</span></td>
                    <td>${l.business}</td>
                    <td>${statusBadge(l.stage)}</td>
                    <td>${l.channel}</td>
                    <td>${l.last}</td>
                  </tr>`).join('') : '<tr><td colspan="5" class="muted">No sample leads match that filter.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>`;
    };

    const renderReports = () => `
      <div class="studio-topbar">
        <div>
          <h3>Plain-language monthly report</h3>
          <p class="small muted">Layout preview with example reporting structure — no real client metrics claimed.</p>
        </div>
        <span class="badge amber diamond">Sample layout</span>
      </div>
      <div class="studio-grid-2">
        <div class="studio-card">
          <h4>Three takeaways format</h4>
          <div class="studio-row"><span><strong>What worked</strong><br><span class="small muted">Placeholder summary highlighting your top-performing post format.</span></span></div>
          <div class="studio-row"><span><strong>Needs attention</strong><br><span class="small muted">Plain explanation of which channel or topic stalled this month.</span></span></div>
          <div class="studio-row"><span><strong>What to make next</strong><br><span class="small muted">Concrete recommendation queued for next month’s calendar.</span></span></div>
        </div>
        <div class="studio-card">
          <h4>Metrics tracked per client</h4>
          <div class="studio-row"><span>Reach &amp; impressions</span><span class="badge line">Monthly</span></div>
          <div class="studio-row"><span>Website clicks &amp; calls</span><span class="badge line">Monthly</span></div>
          <div class="studio-row"><span>Enquiries &amp; booked calls</span><span class="badge line">Monthly</span></div>
          <div class="studio-row"><span>Top content &amp; saves</span><span class="badge line">Monthly</span></div>
        </div>
      </div>`;

    const renderWhiteLabel = () => {
      const fg = bestFg(state.tenantColor);
      const ratio = contrast(state.tenantColor, fg).toFixed(1);
      return `
        <div class="studio-topbar">
          <div>
            <h3>Connections &amp; white-label</h3>
            <p class="small muted">Per client, only the logo and primary colour change. Status colours, fonts and layout stay accessible.</p>
          </div>
          <span class="badge line dot">Brand Kit p20 contract</span>
        </div>
        <div class="studio-card">
          <h4>Try a white-label preset</h4>
          <div class="wl-swatches" role="group" aria-label="White-label theme presets">
            ${presets.map(p => `<button type="button" class="wl-swatch" data-preset="${p.name}" data-hex="${p.hex}" aria-pressed="${state.tenant === p.name}"><i style="background:${p.hex}"></i>${p.name}</button>`).join('')}
          </div>
          <p class="small muted">Active contrast check: <strong>${ratio}:1</strong> (${fg === '#FFFFFF' ? 'White' : 'Detail Navy'} text on <code>${state.tenantColor}</code>) — automatically picks the highest-contrast text colour.</p>
        </div>
        <div class="studio-card">
          <h4>Planned integrations (not connected in demo)</h4>
          <div class="studio-row"><span>Instagram &amp; Facebook</span><span class="badge line ring">Ready for API</span></div>
          <div class="studio-row"><span>Google Business Profile</span><span class="badge line ring">Ready for API</span></div>
          <div class="studio-row"><span>LinkedIn &amp; YouTube</span><span class="badge line ring">Ready for API</span></div>
          <div class="studio-row"><span>WhatsApp Business</span><span class="badge line ring">Needs business account</span></div>
          <div class="studio-row"><span>n8n / Make Webhooks</span><span class="badge line ring">Planned</span></div>
        </div>`;
    };

    const render = () => {
      applyTenant();
      navBtns.forEach(b => b.setAttribute('aria-selected', String(b.dataset.studioTab === state.tab)));
      if (state.tab === 'overview') view.innerHTML = renderOverview();
      else if (state.tab === 'approvals') view.innerHTML = renderApprovals();
      else if (state.tab === 'calendar') view.innerHTML = renderCalendar();
      else if (state.tab === 'leads') view.innerHTML = renderLeads();
      else if (state.tab === 'reports') view.innerHTML = renderReports();
      else if (state.tab === 'whitelabel') view.innerHTML = renderWhiteLabel();
    };

    navBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        state.tab = btn.dataset.studioTab;
        render();
      });
    });

    view.addEventListener('click', e => {
      const modeBtn = e.target.closest('[data-mode]');
      if (modeBtn) {
        state.mode = modeBtn.dataset.mode;
        render();
        toast(`Demo publishing mode set to "${state.mode}".`);
        return;
      }
      const approveBtn = e.target.closest('[data-approve]');
      if (approveBtn) {
        const it = state.items.find(x => x.id === approveBtn.dataset.approve);
        if (it) {
          const prev = it.status;
          it.status = 'Approved';
          render();
          toast(`Approved "${it.title}" in demo.`, () => { it.status = prev; render(); });
        }
        return;
      }
      const reviseBtn = e.target.closest('[data-revise]');
      if (reviseBtn) {
        const it = state.items.find(x => x.id === reviseBtn.dataset.revise);
        if (it) {
          const prev = it.status;
          it.status = 'Changes requested';
          render();
          toast(`Marked "${it.title}" for edits.`, () => { it.status = prev; render(); });
        }
        return;
      }
      const resetBtn = e.target.closest('[data-reset-item]');
      if (resetBtn) {
        const it = state.items.find(x => x.id === resetBtn.dataset.resetItem);
        if (it) { it.status = it.prev; render(); }
        return;
      }
      const presetBtn = e.target.closest('[data-preset]');
      if (presetBtn) {
        state.tenant = presetBtn.dataset.preset;
        state.tenantColor = presetBtn.dataset.hex;
        render();
        toast(`Previewing ${state.tenant} white-label theme.`);
      }
    });

    view.addEventListener('input', e => {
      if (e.target.id === 'studio-lead-search') {
        state.leadQuery = e.target.value;
        const pos = e.target.selectionStart;
        render();
        const next = view.querySelector('#studio-lead-search');
        if (next) { next.focus(); next.setSelectionRange(pos, pos); }
      }
    });

    render();
  }
}
