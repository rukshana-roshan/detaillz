import fs from 'node:fs';
import path from 'node:path';
import { SITE, ICONS, SERVICE_GROUPS, SERVICES, PLANS, PACKAGES, PROJECTS, PORTFOLIO_PROJECTS, ARTICLES } from './data.mjs';
import { layout, esc, orgSchema, breadcrumbSchema, ctaBand } from './templates.mjs';

const ROOT = path.resolve(process.cwd());
const write = (rel, html) => {
  const full = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html, 'utf8');
};

const checkLi = txt => `<li>${ICONS.check}<span>${esc(txt)}</span></li>`;

// ---- Shared Plan Cards Builder ----
function renderPlans(base = '') {
  return PLANS.map(p => `
    <div class="card tilt${p.featured ? ' pick' : ''}">
      <div class="row1">
        <h3>${esc(p.name)}</h3>
        ${p.featured ? '<span class="badge amber diamond">Most popular</span>' : ''}
      </div>
      <p class="amt" data-month="${p.monthly}">$${p.monthly.toLocaleString('en-US')}</p>
      <p class="per">per month</p>
      <p class="save-note" aria-live="polite"></p>
      <p class="desc">${esc(p.tagline)}</p>
      <ul>${p.features.map(checkLi).join('')}</ul>
      <a class="btn${p.featured ? '' : ' second'}" href="${base}contact.html?plan=${p.id}">Start with ${esc(p.name)}${p.featured ? ' ' + ICONS.arrow : ''}</a>
    </div>`).join('');
}

// ---- Shared Custom Mini Visuals for Bento Cards ----
function serviceVisual(s, base = '') {
  if (s.slug === 'mobile-apps') {
    return `<div class="svc-vis tint"><div class="mini-app-ui" aria-hidden="true">
      <div class="mini-phone"><div class="mp-bar"></div><div class="mp-hero"></div><div class="mp-line"></div><div class="mp-line" style="width:72%"></div><div class="mp-btn"></div></div>
      <div class="mini-phone" style="transform:translateY(-10px)"><div class="mp-bar" style="width:40%;background:var(--indigo)"></div><div class="mp-line"></div><div class="mp-line"></div><div class="mp-hero" style="height:34px;background:var(--ink)"></div><div class="mp-btn" style="background:var(--ok)"></div></div>
    </div></div>`;
  }
  if (s.slug === 'digital-marketing') {
    return `<div class="svc-vis tint"><div class="mini-campaign" aria-hidden="true">
      <div class="mini-post"><span class="mp-ico">${ICONS.mega}</span><div><b>Monthly campaign plan</b><span>Social · Email · Content calendar</span></div></div>
      <div class="mini-post"><span class="mp-ico">${ICONS.check}</span><div><b>Approved before publishing</b><span>Every post reviewed by you</span></div></div>
      <div class="mini-post"><span class="mp-ico">${ICONS.search}</span><div><b>Plain-language reporting</b><span>Clicks, enquiries &amp; top content</span></div></div>
    </div></div>`;
  }
  if (s.slug === 'media-production') {
    return `<div class="svc-vis dark"><div class="mini-media-frame" aria-hidden="true">
      <div class="mm-screen"><svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></div>
      <div class="mm-timeline"><span></span><span></span><span></span></div>
      <div style="display:flex;justify-content:space-between;font-size:11px;color:#CBD5E1"><span>Reel · Short · Web Hero</span><span>4K → Web</span></div>
    </div></div>`;
  }
  if (s.slug === 'web-hosting' || s.slug === 'domains') {
    return `<div class="svc-vis"><div class="mini-host-rack" aria-hidden="true">
      ${s.slug === 'web-hosting'
        ? `<div class="mh-row"><strong>SSL Certificate</strong><span>● Active</span></div><div class="mh-row"><strong>Routine Backups</strong><span>● Enabled</span></div><div class="mh-row"><strong>Human Support</strong><span>● Included</span></div>`
        : `<div class="mh-row"><strong>yourbrand.com</strong><span>● Client owned</span></div><div class="mh-row"><strong>DNS &amp; Email SPF</strong><span>● Configured</span></div><div class="mh-row"><strong>HTTPS Redirect</strong><span>● Ready</span></div>`}
    </div></div>`;
  }
  if (s.slug === 'automation') {
    return `<div class="svc-vis tint"><div class="mini-workflow" aria-hidden="true">
      <span class="mw-node accent">New enquiry</span><span class="mw-arrow">→</span>
      <span class="mw-node">Save to CRM</span><span class="mw-arrow">→</span>
      <span class="mw-node">Instant reply</span>
    </div></div>`;
  }
  if (s.slug === 'tech-consulting') {
    return `<div class="svc-vis"><div class="mini-campaign" aria-hidden="true">
      <div class="mini-post"><span class="mp-ico">${ICONS.compass}</span><div><b>Stack &amp; AI review</b><span>Vendor-neutral written guidance</span></div></div>
      <div class="mini-post"><span class="mp-ico">${ICONS.receipt}</span><div><b>Clear priority roadmap</b><span>Zero jargon · You own the plan</span></div></div>
    </div></div>`;
  }
  const tall = ['websites', 'ecommerce', 'seo', 'branding', 'artificial-intelligence'].includes(s.slug);
  return `<div class="svc-vis${tall ? ' tall' : ''}"><img src="${base}${s.img}" alt="${esc(s.imgAlt)}" loading="lazy" width="700" height="560"></div>`;
}

// =========================================================================
// 1. HOMEPAGE (index.html)
// =========================================================================
const buildIndex = () => {
  const hero = `
<section class="hero" aria-labelledby="hero-title">
  <div class="media playing">
    <div class="field" aria-hidden="true">
      <img src="img/tiles-2400.webp" srcset="img/tiles-1400.webp 1400w, img/tiles-2400.webp 2400w" sizes="100vw" alt="" width="2400" height="1306" fetchpriority="high">
    </div>
  </div>
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <div class="hero-meta-strip">
        <span class="hero-eyebrow"><span class="pulse" aria-hidden="true"></span>AI-first digital studio</span>
        <span class="hero-avail"><i aria-hidden="true"></i>Taking new projects</span>
      </div>
      <h1 class="display" id="hero-title">Every detail,<br><em>handled.</em></h1>
      <p class="lead">We build and run your website, brand and content, so you can focus on running your business.</p>
      <div class="btns">
        <a class="btn lg" href="contact.html">Get a free estimate ${ICONS.arrow}</a>
        <a class="btn second lg" href="studio.html">Explore the tools</a>
      </div>
      <p class="hero-sublink">Want to combine services first? <a href="build.html">Try the project configurator →</a></p>
    </div>

    <div class="eco-wrap">
      <div class="eco-frame-glow" aria-hidden="true"></div>
      <div class="eco-stage" id="eco-stage" role="group" aria-label="Interactive Detaillz Digital Ecosystem preview using concept sample interfaces">
        <svg class="eco-wires" viewBox="0 0 660 490" preserveAspectRatio="none" aria-hidden="true">
          <path class="flow" data-eco-wire="social-website" d="M 185 88 C 225 88, 225 120, 265 120"/>
          <path class="flow" data-eco-wire="website-crm" d="M 415 110 C 445 110, 445 95, 470 95"/>
          <path class="flow" data-eco-wire="mobile-website" d="M 155 340 C 195 340, 200 280, 240 280"/>
          <path class="flow" data-eco-wire="website-ai" d="M 405 315 C 440 315, 440 355, 475 355"/>
          <path class="flow" data-eco-wire="crm-ai" d="M 555 210 L 555 290"/>
        </svg>

        <button type="button" class="eco-node eco-social" data-eco-node="social" aria-label="Inspect Social Content preview">
          <div class="eco-social-top"><span>Social post</span><span class="eco-social-chip">Approved</span></div>
          <div class="eco-social-art">Your site loads fast.<br><span>Customers notice.</span></div>
          <div class="eco-social-meta"><span>Instagram</span><span>Sample</span></div>
        </button>

        <button type="button" class="eco-node eco-desktop" data-eco-node="website" aria-label="Inspect Desktop Website preview">
          <div class="eco-chrome"><span class="eco-dots"><i></i><i></i><i></i></span><span>oakandalder.concept</span><span class="eco-label">Concept</span></div>
          <img src="img/scr-launch-website.webp" alt="Concept desktop website preview for Oak &amp; Alder interior design studio" width="760" height="475">
        </button>

        <button type="button" class="eco-node eco-crm" data-eco-node="crm" aria-label="Inspect Detaillz Studio CRM preview">
          <div class="eco-crm-head"><span>Detaillz Studio</span><span class="eco-crm-sample">Sample data</span></div>
          <div class="eco-crm-kpis">
            <div><strong>24</strong><span>New enquiries</span></div>
            <div><strong>3</strong><span>Workspaces</span></div>
          </div>
          <div class="eco-crm-row"><b>Sara</b><span class="eco-crm-tag">Hot lead</span></div>
          <div class="eco-crm-row"><b>Imran</b><span class="eco-crm-tag">Booked</span></div>
        </button>

        <button type="button" class="eco-node eco-mobile" data-eco-node="mobile" aria-label="Inspect Mobile Brand preview">
          <div class="eco-mobile-bar"><span>Lumen</span><span>Concept</span></div>
          <img src="img/screen-brand-starter.webp" alt="Concept mobile brand identity screen for Lumen lighting studio" width="310" height="671">
        </button>

        <button type="button" class="eco-node eco-ai" data-eco-node="ai" aria-label="Inspect AI Assistant preview">
          <div class="eco-ai-head"><span class="ai-dot" aria-hidden="true"></span><span>Ask Harbour · Concept AI</span></div>
          <div class="eco-ai-body">
            <div class="eco-msg user">Can you move a 2-bed flat Saturday?</div>
            <div class="eco-msg bot">Yes, morning &amp; afternoon are open. Leave your number and Sam will confirm pricing.</div>
          </div>
        </button>
      </div>

      <div class="eco-bar" role="group" aria-label="Highlight an ecosystem layer">
        <button type="button" class="eco-pill" data-eco-pick="website" aria-pressed="false">Website</button>
        <button type="button" class="eco-pill" data-eco-pick="mobile" aria-pressed="false">Mobile</button>
        <button type="button" class="eco-pill" data-eco-pick="social" aria-pressed="false">Social</button>
        <button type="button" class="eco-pill" data-eco-pick="crm" aria-pressed="false">CRM / Studio</button>
        <button type="button" class="eco-pill" data-eco-pick="ai" aria-pressed="false">AI Assistant</button>
      </div>
      <p class="eco-caption" id="eco-caption" aria-live="polite">Select any part of the ecosystem to see how everything connects.</p>
    </div>
  </div>

  <div class="wrap hero-foot">
    <p><span class="label">Price</span>Clear pricing before work starts</p>
    <p><span class="label">People</span>One person who answers</p>
    <p><span class="label">Ownership</span>You own what we build</p>
    <div class="end">
      <span>Concept designs · sample data</span>
      <button class="play" type="button" aria-label="Pause hero motion">
        <svg class="pa" width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z"/></svg>
        <svg class="pl" width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 2l10 6-10 6z"/></svg>
      </button>
    </div>
  </div>
</section>`;

  const ticker = `
<div class="ticker-band" id="promise-ticker" aria-label="Detaillz core standards">
  <div class="wrap ticker-wrap">
    <div class="ticker-viewport">
      <div class="ticker-track">
        <span>Written pricing before work starts</span>
        <span>One person who answers</span>
        <span>You own what we build</span>
        <span>Human approval on AI</span>
        <span>12 integrated services</span>
        <span>No hidden setup fees</span>
        <span>Written pricing before work starts</span>
        <span>One person who answers</span>
        <span>You own what we build</span>
        <span>Human approval on AI</span>
        <span>12 integrated services</span>
        <span>No hidden setup fees</span>
      </div>
    </div>
    <button type="button" class="ticker-ctrl" data-ticker-toggle aria-pressed="false" aria-label="Pause banner motion">Pause</button>
  </div>
</div>`;

  const spotlightSlugs = ['websites', 'ecommerce', 'branding', 'seo', 'automation', 'artificial-intelligence'];
  const spotlightList = spotlightSlugs.map(slug => SERVICES.find(s => s.slug === slug)).filter(Boolean);
  const spotlight = `
<section class="sec" id="capabilities" aria-labelledby="h-cap">
  <div class="wrap">
    <div class="head" data-r>
      <div><p class="label">Core capabilities</p><h2 id="h-cap">Built as one connected system</h2><p class="lead">Select a capability to preview deliverables, starting prices and how it fits into your business.</p></div>
      <div class="side"><a class="more" href="services.html">Browse all 12 services ${ICONS.arrow}</a></div>
    </div>
    <div class="cap-spot" id="cap-spotlight" data-r>
      <div class="cap-tabs" role="tablist" aria-label="Core studio capabilities">
        ${spotlightList.map((s, idx) => `
          <button type="button" class="cap-tab" role="tab" data-cap-tab="${s.slug}" aria-selected="${idx === 0}" tabindex="${idx === 0 ? 0 : -1}">
            <span class="c-num">0${idx + 1}</span>
            <span><span class="c-title">${esc(s.shortName)}</span><span class="c-sub">${esc(s.priceLabel)}</span></span>
            ${ICONS.arrow}
          </button>`).join('')}
      </div>
      <div class="cap-stage">
        ${spotlightList.map((s, idx) => `
          <div class="cap-panel${idx === 0 ? ' is-active' : ''}" role="tabpanel" data-cap-panel="${s.slug}" ${idx === 0 ? '' : 'hidden'}>
            <div class="cap-panel-vis${s.slug === 'media-production' ? ' dark' : ''}">
              <img src="${s.img}" alt="${esc(s.imgAlt)}" width="760" height="520" loading="lazy">
            </div>
            <div class="cap-panel-body">
              <div class="cap-panel-head">
                <h3>${esc(s.name)}</h3>
                <span class="badge">${esc(s.priceLabel)}</span>
              </div>
              <p class="lead" style="font-size:17px">${esc(s.desc)}</p>
              <ul class="cap-delivs">${s.deliverables.slice(0, 4).map(d => `<li>${ICONS.check}<span>${esc(d)}</span></li>`).join('')}</ul>
              <div class="cap-panel-foot">
                <a class="more" href="services/${s.slug}.html">View full service ${ICONS.arrow}</a>
                <a class="btn sm" href="build.html?service=${s.slug}">Add to project estimate</a>
              </div>
            </div>
          </div>`).join('')}
      </div>
    </div>

    <div class="engage-grid" data-r>
      <div class="engage-card">
        <div class="e-top"><h3>Fixed one-off scope</h3><span class="badge">From $800</span></div>
        <p>Ideal for a defined launch — a new website, online store, brand kit, local SEO boost, automation setup or AI assistant — quoted in writing before we start.</p>
        <a class="more" href="pricing.html#packages">Compare one-off packages ${ICONS.arrow}</a>
      </div>
      <div class="engage-card" style="background:var(--ink);border-color:var(--line-dark);color:var(--body-dark)">
        <div class="e-top"><h3 style="color:#fff">Monthly growth partner</h3><span class="badge amber diamond">From $500/mo</span></div>
        <p>One calm team keeping your website, SEO, design, content and workflows moving every month. No contract, no setup fee, and 15% off yearly billing.</p>
        <a class="more" style="color:var(--mint)" href="pricing.html#plans">Compare monthly plans ${ICONS.arrow}</a>
      </div>
    </div>
  </div>
</section>`;

  const paths = `
<section class="sec paper" aria-labelledby="h-paths">
  <div class="wrap">
    <div class="head" data-r>
      <div><p class="label">Two paths in</p><h2 id="h-paths">Two ways to grow. One team behind you.</h2><p class="lead">Whether you want a trusted team running your digital growth or want to inspect the autonomous tools yourself.</p></div>
    </div>
    <div class="paths" data-r>
      <div class="card path ink tilt">
        <span class="path-tag">Path B · Business owners</span>
        <h3>Let us run your digital growth.</h3>
        <p>More customers, less hassle. We build and run the essentials while you approve the decisions that matter.</p>
        <ul>
          ${checkLi('Get a professional, fast website you own')}
          ${checkLi('Attract more customers with local search & content')}
          ${checkLi('Improve your brand identity consistently')}
          ${checkLi('Automate repetitive enquiries and follow-ups')}
          ${checkLi('Approve important decisions before anything publishes')}
        </ul>
        <a class="btn lg" href="contact.html">Get a free estimate ${ICONS.arrow}</a>
      </div>
      <div class="card path tilt">
        <span class="path-tag">Path A · Builders and tech leads</span>
        <h3>Explore autonomous AI tools.</h3>
        <p>Real workflows you can inspect. Preview our upcoming workspace, Detaillz Studio, built around approval gates and ownership.</p>
        <ul>
          ${checkLi('Explore autonomous AI workflows and chat assistants')}
          ${checkLi('Inspect an interactive product demonstration')}
          ${checkLi('Discover Detaillz Studio (currently in development)')}
          ${checkLi('Preview white-label contract & WCAG contrast logic')}
        </ul>
        <a class="btn second lg" href="studio.html">Explore the tools ${ICONS.arrow}</a>
      </div>
    </div>
  </div>
</section>`;

  const servicesBento = `
<section class="sec paper" id="services-overview" aria-labelledby="h-svcs">
  <div class="wrap">
    <div class="head" data-r>
      <div><p class="label">Services</p><h2 id="h-svcs">Twelve services, one calm team</h2><p class="lead">Clear outcomes without technical jargon. Start with one service or combine several inside our project configurator.</p></div>
      <div class="side"><a class="btn second" href="build.html">Build your project ${ICONS.arrow}</a></div>
    </div>

    ${SERVICE_GROUPS.map(g => {
      const list = SERVICES.filter(s => s.group === g.id);
      const gridCls = g.id === 'build' ? 'bento-build' : g.id === 'found' ? 'bento-build' : 'trio';
      const spans = g.id === 'build'
        ? ['bento-span-7', 'bento-span-5', 'bento-span-4', 'bento-span-4', 'bento-span-4']
        : g.id === 'found'
          ? ['bento-span-6', 'bento-span-6', 'bento-span-7', 'bento-span-5']
          : ['', '', ''];
      return `<div class="svc-group-block" data-r>
        <div class="svc-group-head">
          <div><h3>${esc(g.title)}</h3><p class="muted small">${esc(g.desc)}</p></div>
          <a class="more" href="services.html#${g.id}">Explore ${esc(g.title)} ${ICONS.arrow}</a>
        </div>
        <div class="${gridCls}">
          ${list.map((s, idx) => `
            <article class="svc-card tilt ${spans[idx] || ''}">
              ${serviceVisual(s)}
              <div class="svc-body">
                <div class="svc-top">
                  <h4>${esc(s.shortName)}</h4>
                  <span class="svc-price">${esc(s.priceLabel)}</span>
                </div>
                <p class="svc-benefit">${esc(s.benefit)}</p>
                <p>${esc(s.desc)}</p>
                <div class="svc-actions">
                  <a class="more" href="services/${s.slug}.html">View service ${ICONS.arrow}</a>
                  <a class="btn sm second" href="build.html?service=${s.slug}">Estimate</a>
                </div>
              </div>
            </article>`).join('')}
        </div>
      </div>`;
    }).join('')}
  </div>
</section>`;

  const journey = `
<section class="sec ink arch-grid" aria-labelledby="h-journey">
  <div class="wrap">
    <div class="head" data-r>
      <div><p class="label">Digital growth journey</p><h2 id="h-journey">Four connected stages. Fewer gaps.</h2><p class="lead">Click any stage below to see how Detaillz connects discovery, trust, conversion and retention into one system.</p></div>
    </div>
    <div id="journey-interactive" data-r>
      <div class="j-stepper" role="group" aria-label="Digital growth journey stages">
        <button type="button" class="j-step-btn is-active" data-stage-btn="1" aria-pressed="true"><span>01</span><strong>Get found</strong></button>
        <button type="button" class="j-step-btn" data-stage-btn="2" aria-pressed="false"><span>02</span><strong>Win trust</strong></button>
        <button type="button" class="j-step-btn" data-stage-btn="3" aria-pressed="false"><span>03</span><strong>Make it easy</strong></button>
        <button type="button" class="j-step-btn" data-stage-btn="4" aria-pressed="false"><span>04</span><strong>Keep them</strong></button>
      </div>
      <div class="j-detail" id="journey-detail" aria-live="polite">
        <div class="j-detail-top">
          <span class="j-num">01</span>
          <div>
            <h3>Get found</h3>
            <p class="lead">Help nearby and ready-to-buy customers discover your business cleanly—before they ever hear your name.</p>
          </div>
        </div>
        <ul class="j-detail-grid">
          <li>${ICONS.check}<span>Technical &amp; local SEO foundations</span></li>
          <li>${ICONS.check}<span>Google Business Profile optimisation</span></li>
          <li>${ICONS.check}<span>Targeted paid campaigns (Scale plan)</span></li>
          <li>${ICONS.check}<span>Consistent listings &amp; search structure</span></li>
        </ul>
        <div class="j-detail-foot">
          <a class="more" style="color:var(--mint)" href="services/seo.html">Explore SEO &amp; visibility ${ICONS.arrow}</a>
          <a class="btn second sm" href="build.html">Configure your stack</a>
        </div>
      </div>
    </div>
  </div>
</section>`;

  const renderPortfolioCard = p => `
    <article class="pf-card">
      <a class="pf-media" href="${esc(p.liveUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${esc(p.title)} live demo">
        <img src="${p.img}" alt="${esc(p.alt)}" width="640" height="360" loading="eager" decoding="async">
      </a>
      <div class="pf-body">
        <span class="pf-cat">${esc(p.category)}</span>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.desc)}</p>
        <div class="pf-tags">${p.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>
        <div class="pf-links">
          <a class="more" href="${esc(p.liveUrl)}" target="_blank" rel="noopener noreferrer">View live ↗</a>
          ${p.repoUrl ? `<a class="pf-repo" href="${esc(p.repoUrl)}" target="_blank" rel="noopener noreferrer">GitHub</a>` : ''}
        </div>
      </div>
    </article>`;

  const portfolioCarousel = `
<section class="sec ink arch-grid pf-sec" id="portfolio-carousel" aria-labelledby="h-pf">
  <div class="wrap">
    <div class="head" data-r>
      <div>
        <p class="label">Portfolio projects</p>
        <h2 id="h-pf">Built projects &amp; live demos</h2>
        <p class="lead">Real web, e-commerce, full-stack and AI studio projects from Rukshana’s portfolio — auto-scrolling smoothly. Hover any card or press Pause to inspect.</p>
      </div>
      <div class="side pf-controls">
        <button type="button" class="pf-btn" data-pf-prev aria-label="Previous project">←</button>
        <button type="button" class="pf-btn pf-play" data-pf-toggle aria-pressed="false" aria-label="Pause automatic carousel">Pause</button>
        <button type="button" class="pf-btn" data-pf-next aria-label="Next project">→</button>
      </div>
    </div>
  </div>
  <div class="pf-viewport" id="pf-viewport" aria-label="Automatic horizontal project carousel">
    <div class="pf-track" id="pf-track">
      ${PORTFOLIO_PROJECTS.map(renderPortfolioCard).join('')}
      ${PORTFOLIO_PROJECTS.map(renderPortfolioCard).join('')}
    </div>
  </div>
  <div class="wrap pf-foot">
    <p class="small muted">Showing 8 web, e-commerce, full-stack &amp; AI projects. Interactive demos and sample builds are clearly linked.</p>
    <a class="more" style="color:var(--mint)" href="https://rukshana-roshan.github.io/portfolio-rukshana/" target="_blank" rel="noopener noreferrer">Open full portfolio ${ICONS.arrow}</a>
  </div>
</section>`;

  const workPreview = `
<section class="sec" aria-labelledby="h-work">
  <div class="wrap">
    <div class="head" data-r>
      <div><p class="label">Concept work</p><h2 id="h-work">Concept work, shown honestly</h2><p class="lead">Every business shown below is fictional—created to demonstrate our design, UX and workflow standards until client projects are authorised for publication.</p></div>
      <div class="side"><a class="more" href="work.html">Filter all concept work ${ICONS.arrow}</a></div>
    </div>
    <ul class="work">
      ${PROJECTS.map(pr => `
        <li class="${pr.size}" data-r>
          <a class="shot tilt" href="work.html#case-${pr.id}">
            <span class="pic"><img${pr.isScreen ? ' class="screen"' : ''} src="${pr.img}" alt="${esc(pr.alt)}" loading="lazy" width="900" height="720"></span>
          </a>
          <div class="cap">
            <div><h3>${esc(pr.name)}</h3><p>${esc(pr.subtitle)}</p></div>
            <span class="badge amber diamond">Concept</span>
          </div>
        </li>`).join('')}
    </ul>
  </div>
</section>`;

  const featuredCase = `
<section class="sec paper" aria-labelledby="h-case">
  <div class="wrap">
    <div class="head" data-r>
      <div><p class="label">Concept case study</p><h2 id="h-case">How we approach a brief</h2><p class="lead">From problem to measurement strategy. Zero fabricated metrics or invented outcomes.</p></div>
      <div class="side"><a class="more" href="work.html#case-oak">See all case studies ${ICONS.arrow}</a></div>
    </div>
    <article class="case" data-r>
      <div class="shot"><span class="pic"><img src="img/launch-website.webp" alt="Oak &amp; Alder concept website on laptop" loading="lazy" width="900" height="700"></span></div>
      <div class="body">
        <span class="badge amber diamond">Concept study · Fictional interior design studio</span>
        <h3>Oak &amp; Alder: a website that books home visits</h3>
        <dl>
          <div><dt>The brief</dt><dd>${esc(PROJECTS[0].brief)}</dd></div>
          <div><dt>Our approach</dt><dd>${esc(PROJECTS[0].approach)}</dd></div>
          <div><dt>Deliverables</dt><dd><ul>${PROJECTS[0].deliverables.map(d => `<li>${esc(d)}</li>`).join('')}</ul></dd></div>
          <div><dt>Measurement plan</dt><dd>${esc(PROJECTS[0].measure)}</dd></div>
        </dl>
        <a class="btn second" href="build.html?service=websites">Configure a similar website ${ICONS.arrow}</a>
      </div>
    </article>
  </div>
</section>`;

  const studioPreview = `
<section class="sec ink arch-grid" aria-labelledby="h-studio">
  <div class="wrap studio-split">
    <div class="txt" data-r>
      <span class="badge amber diamond">In development · Interactive demo</span>
      <h2 id="h-studio">Detaillz Studio</h2>
      <p class="lead">Business owners approve what matters, and the routine runs itself.</p>
      <p>Explore our interactive product demonstration showing content calendars, approval workflows, lead CRM, reporting structure and white-label theme presets—clearly using sample data.</p>
      <div class="btns">
        <a class="btn lg" href="studio.html">Open interactive demo ${ICONS.arrow}</a>
        <a class="btn second lg" href="contact.html#need-studio">Request early access</a>
      </div>
    </div>
    <div data-r>
      <a href="studio.html" style="display:block;border-radius:16px;overflow:hidden;border:1px solid var(--line-dark-strong);box-shadow:var(--lift-dark)">
        <img src="img/studio-concept-v1.png" alt="Detaillz Studio dashboard concept interface with sample data for Oak &amp; Alder, Ridgewell and Lumen Studio" width="1280" height="720" loading="lazy">
      </a>
      <p class="caption" style="color:var(--muted-dark);margin-top:10px">Concept UI preview with fictional client records. Production app is in development.</p>
    </div>
  </div>
</section>`;

  const trust = `
<section class="sec" aria-labelledby="h-trust">
  <div class="wrap">
    <div class="head" data-r>
      <div><p class="label">Transparency first</p><h2 id="h-trust">Good work. No guesswork.</h2><p class="lead">We build trust through written pricing, clear ownership and honest communication—never fake reviews or invented statistics.</p></div>
    </div>
    <div class="trust-grid" data-r>
      <div class="trust-card"><span class="icon">${ICONS.receipt}</span><h3>Clear pricing</h3><p>Written scope and price agreed before work starts. No setup fees or hidden surprises.</p></div>
      <div class="trust-card"><span class="icon">${ICONS.user}</span><h3>One person who answers</h3><p>You talk directly to the person managing your work, not a ticket queue or call centre.</p></div>
      <div class="trust-card"><span class="icon">${ICONS.key}</span><h3>Client ownership</h3><p>Once paid for, final deliverables belong to you. Take them over any time.</p></div>
      <div class="trust-card"><span class="icon">${ICONS.shield}</span><h3>Human approval</h3><p>Autonomous tools handle routine prep; people approve what goes out under your name.</p></div>
      <div class="trust-card"><span class="icon">${ICONS.ruler}</span><h3>Honest concept work</h3><p>Fictional concepts are clearly badged as Concept until real clients approve publishing.</p></div>
      <div class="trust-card"><span class="icon">${ICONS.check}</span><h3>Clear handover &amp; support</h3><p>Every website and store ships with documentation and training so your team feels confident.</p></div>
    </div>

    <div class="card empty" data-r style="margin-top:var(--space-6);background:var(--paper)">
      <span class="icon">${ICONS.quote}</span>
      <div>
        <p class="label">Client reviews</p>
        <h3 class="h3-size">No reviews yet, and none made up</h3>
        <p>We publish client testimonials only with real names and written permission. Until then, test how we work with a free estimate—a clear plan and written price within one business day.</p>
        <a class="more" href="contact.html">Get a free estimate ${ICONS.arrow}</a>
      </div>
    </div>
  </div>
</section>`;

  const pricing = `
<section class="sec paper" aria-labelledby="h-pricing">
  <div class="wrap">
    <div class="head" data-r>
      <div><p class="label">Pricing</p><h2 id="h-pricing">Hire the whole team by the month</h2><p class="lead">No contract, no setup fee. All prices in USD. One-off packages start at $800.</p></div>
      <div class="side">
        <div class="seg" data-billing-toggle role="group" aria-label="Billing period">
          <button type="button" data-bill="month" aria-pressed="true">Monthly</button>
          <button type="button" data-bill="year" aria-pressed="false">Yearly, save 15%</button>
        </div>
      </div>
    </div>
    <div class="plans" data-r>${renderPlans()}</div>
    <div class="plans-foot">
      <p class="muted">Prefer a single project? Compare all monthly plans and fixed starting packages.</p>
      <a class="more" href="pricing.html">Full pricing &amp; comparison table ${ICONS.arrow}</a>
    </div>
  </div>
</section>`;

  const homeFaqs = [
    ['How quickly will you reply?', 'Within one business day. A real person reads every estimate request.'],
    ['What will my project cost?', 'Monthly plans start at $500. One-off packages start at $800. We agree the exact price in writing before work starts.'],
    ['Do I own the website and files?', 'Yes. Once paid in full, you own the final deliverables. Third-party tools and font licences keep their own terms.'],
    ['Can I update the website myself?', 'Yes. Every website package includes training and handover so your team can edit content directly.'],
    ['Can I change or cancel my plan?', 'Yes. Upgrade, downgrade or cancel any time; changes take effect from your next billing period.'],
    ['Do you guarantee rankings or sales?', 'No one honestly can. Search and marketing depend on many factors outside anyone’s control. We commit to quality execution and honest reporting.']
  ];

  const faq = `
<section class="sec" aria-labelledby="h-faq">
  <div class="wrap faq">
    <div data-r><p class="label">FAQ</p><h2 id="h-faq">Questions, answered</h2><p>Still unsure? Email <a href="mailto:${SITE.email}">${SITE.email}</a> or use our <a href="build.html">project configurator</a>.</p></div>
    <div class="qa" data-r>${homeFaqs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
  </div>
</section>`;

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: homeFaqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } }))
  };

  write('index.html', layout({
    title: 'Detaillz | Every detail, handled.',
    description: 'Detaillz is an AI-first digital studio that builds and runs your website, brand and content. Clear written pricing, one person who answers, and you own what we build.',
    canonical: `${SITE.domain}/`,
    current: 'home',
    schemas: [orgSchema(), { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.name, url: SITE.domain }, faqSchema],
    headExtra: `<link rel="preload" href="img/tiles-1400.webp" as="image" imagesrcset="img/tiles-1400.webp 1400w, img/tiles-2400.webp 2400w" imagesizes="100vw">`,
    scripts: ['js/hero.js'],
    content: hero + ticker + paths + spotlight + journey + servicesBento + portfolioCarousel + workPreview + featuredCase + studioPreview + trust + pricing + faq + ctaBand('')
  }));
};

// =========================================================================
// 2. SERVICES OVERVIEW (services.html)
// =========================================================================
const buildServicesHub = () => {
  const content = `
<header class="page">
  <div class="wrap">
    <div class="txt">
      <p class="crumbs"><a href="index.html">Home</a> <span aria-hidden="true">/</span> Services</p>
      <h1>Twelve services, one team</h1>
      <p class="lead">Pick the single service you need today. The rest are ready when you grow—with the same person answering.</p>
      <div class="btns">
        <a class="btn lg" href="build.html">Build your project ${ICONS.arrow}</a>
        <a class="btn second lg" href="pricing.html">See pricing</a>
      </div>
    </div>
    <div class="scene" data-scene="layers" aria-hidden="true"></div>
  </div>
</header>
<section class="sec">
  <div class="wrap">
    ${SERVICE_GROUPS.map(g => {
      const list = SERVICES.filter(s => s.group === g.id);
      return `<div class="svc-group-block" id="${g.id}" data-r>
        <div class="svc-group-head">
          <div><h2>${esc(g.title)}</h2><p class="lead muted">${esc(g.desc)}</p></div>
        </div>
        <div class="bento-build">
          ${list.map(s => `
            <article class="svc-card tilt bento-span-6" id="${s.slug}">
              ${serviceVisual(s)}
              <div class="svc-body">
                <div class="svc-top">
                  <h3>${esc(s.name)}</h3>
                  <span class="svc-price">${esc(s.priceLabel)}</span>
                </div>
                <p class="svc-benefit">${esc(s.benefit)}</p>
                <p>${esc(s.desc)}</p>
                <div class="svc-actions">
                  <a class="more" href="services/${s.slug}.html">View service details ${ICONS.arrow}</a>
                  <a class="btn sm second" href="build.html?service=${s.slug}">Add to project</a>
                </div>
              </div>
            </article>`).join('')}
        </div>
      </div>`;
    }).join('')}
  </div>
</section>
<section class="sec paper">
  <div class="wrap">
    <div class="head" data-r><div><p class="label">How projects run</p><h2>Four clear steps from brief to handover</h2></div></div>
    <ol class="flow" data-r>
      <li><span class="n">1</span><h3 class="h4-size">Discovery</h3><p>We learn your goals and agree exact scope, timeline and price in writing.</p></li>
      <li><span class="n">2</span><h3 class="h4-size">Production</h3><p>We design and build with calm check-ins so there are no late surprises.</p></li>
      <li><span class="n">3</span><h3 class="h4-size">Delivery</h3><p>You review and approve. We launch and train you to run everything yourself.</p></li>
      <li><span class="n">4</span><h3 class="h4-size">Support</h3><p>Stay on a monthly plan or reach out whenever your business needs an update.</p></li>
    </ol>
  </div>
</section>
${ctaBand('')}`;

  write('services.html', layout({
    title: 'Services | Detaillz',
    description: 'Explore all 12 Detaillz services across Build it, Get found and Run smoother—websites, e-commerce, apps, hosting, domains, SEO, marketing, branding, media, automation, AI and consulting.',
    canonical: `${SITE.domain}/services.html`,
    current: 'services',
    schemas: [orgSchema(), breadcrumbSchema([{ name: 'Home', url: SITE.domain + '/' }, { name: 'Services', url: SITE.domain + '/services.html' }])],
    scripts: ['js/scene.js'],
    content
  }));
};

// =========================================================================
// 3. ALL 12 INDIVIDUAL SERVICE PAGES (services/<slug>.html)
// =========================================================================
const buildServicePages = () => {
  for (const s of SERVICES) {
    const base = '../';
    const grp = SERVICE_GROUPS.find(g => g.id === s.group);
    const concept = PROJECTS.find(p => p.id === s.conceptId) || PROJECTS[0];
    const related = SERVICES.filter(x => x.group === s.group && x.slug !== s.slug).slice(0, 3);

    const content = `
<header class="page">
  <div class="wrap" style="display:block;min-height:0">
    <div class="svc-hero-grid">
      <div class="txt">
        <p class="crumbs"><a href="${base}index.html">Home</a> <span aria-hidden="true">/</span> <a href="${base}services.html">Services</a> <span aria-hidden="true">/</span> ${esc(grp.title)}</p>
        <span class="badge dark-soft">${esc(s.priceLabel)}</span>
        <h1>${esc(s.name)}</h1>
        <p class="lead">${esc(s.desc)}</p>
        <div class="btns">
          <a class="btn lg" href="${base}build.html?service=${s.slug}">Estimate this service ${ICONS.arrow}</a>
          <a class="btn second lg" href="${base}contact.html?service=${s.slug}">Quick enquiry</a>
        </div>
      </div>
      <div class="svc-hero-vis">
        <img src="${base}${s.img}" alt="${esc(s.imgAlt)}" width="800" height="640">
      </div>
    </div>
  </div>
</header>

<section class="sec">
  <div class="wrap">
    <div class="two-col" data-r>
      <div class="card">
        <p class="label">The challenge</p>
        <h2 class="h3-size" style="margin-block:10px">What holds most businesses back</h2>
        <p>${esc(s.problem)}</p>
      </div>
      <div class="card" style="background:var(--ink);color:var(--body-dark);border-color:var(--line-dark)">
        <p class="label" style="color:var(--mint)">Our solution</p>
        <h2 class="h3-size" style="margin-block:10px;color:#fff">${esc(s.benefit)}</h2>
        <p>${esc(s.solution)}</p>
      </div>
    </div>
  </div>
</section>

<section class="sec paper">
  <div class="wrap">
    <div class="two-col" data-r>
      <div>
        <p class="label">Business benefits</p>
        <h2 class="h3-size" style="margin:8px 0 18px">Why teams choose Detaillz</h2>
        <ul class="deliv-list">${s.benefits.map(b => `<li>${ICONS.check}<span>${esc(b)}</span></li>`).join('')}</ul>
      </div>
      <div>
        <p class="label">Deliverables</p>
        <h2 class="h3-size" style="margin:8px 0 18px">What is included in scope</h2>
        <ul class="deliv-list">${s.deliverables.map(d => `<li>${ICONS.check}<span>${esc(d)}</span></li>`).join('')}</ul>
        <p class="small muted" style="margin-top:14px">Starting price: <strong>${esc(s.priceLabel)}</strong> (USD). Exact scope and price are always agreed in writing before work begins.</p>
      </div>
    </div>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="head" data-r>
      <div><p class="label">Related concept project</p><h2>${esc(concept.name)}</h2><p class="lead">${esc(concept.subtitle)}</p></div>
      <div class="side"><span class="badge amber diamond">Concept · Fictional business</span></div>
    </div>
    <article class="case" data-r>
      <div class="shot"><span class="pic"><img${concept.isScreen ? ' class="screen"' : ''} src="${base}${concept.img}" alt="${esc(concept.alt)}" loading="lazy"></span></div>
      <div class="body">
        <dl>
          <div><dt>Brief</dt><dd>${esc(concept.brief)}</dd></div>
          <div><dt>Approach</dt><dd>${esc(concept.approach)}</dd></div>
          <div><dt>How we measure</dt><dd>${esc(concept.measure)}</dd></div>
        </dl>
        <a class="btn second" href="${base}work.html#case-${concept.id}">View full concept brief ${ICONS.arrow}</a>
      </div>
    </article>
  </div>
</section>

<section class="sec paper">
  <div class="wrap faq">
    <div data-r><p class="label">Service FAQ</p><h2 class="h3-size">Common questions</h2></div>
    <div class="qa" data-r>${s.faqs.map(f => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="head" data-r><div><p class="label">Explore more</p><h2 class="h3-size">Related ${esc(grp.title.toLowerCase())} services</h2></div></div>
    <div class="trio" data-r>
      ${related.map(r => `<div class="card hoverable" style="display:grid;gap:10px;align-content:start">
        <span class="icon">${ICONS[r.icon]}</span>
        <h3 class="h4-size">${esc(r.shortName)}</h3>
        <p class="small">${esc(r.desc)}</p>
        <a class="more" href="${r.slug}.html">View service ${ICONS.arrow}</a>
      </div>`).join('')}
    </div>
  </div>
</section>
${ctaBand(base, `Ready to scope ${s.shortName.toLowerCase()}?`)}`;

    const serviceSchema = {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: s.name,
      description: s.desc,
      provider: { '@type': 'Organization', name: SITE.name, url: SITE.domain },
      areaServed: 'Worldwide'
    };

    write(`services/${s.slug}.html`, layout({
      title: `${s.name} | Detaillz`,
      description: s.desc,
      canonical: `${SITE.domain}/services/${s.slug}.html`,
      base,
      current: 'services',
      schemas: [
        orgSchema(),
        serviceSchema,
        breadcrumbSchema([
          { name: 'Home', url: SITE.domain + '/' },
          { name: 'Services', url: SITE.domain + '/services.html' },
          { name: s.name, url: `${SITE.domain}/services/${s.slug}.html` }
        ])
      ],
      content
    }));
  }
};

// =========================================================================
// 4. WORK & CONCEPT PORTFOLIO (work.html)
// =========================================================================
const buildWork = () => {
  const content = `
<header class="page">
  <div class="wrap">
    <div class="txt">
      <p class="crumbs"><a href="index.html">Home</a> <span aria-hidden="true">/</span> Work</p>
      <h1>Concept work, shown honestly</h1>
      <p class="lead">Every project here is a fictional concept built to show how we design, write, structure and measure real briefs. We never disguise concepts as client results.</p>
    </div>
    <div class="scene" data-scene="screens" data-images="img/scr-launch-website.webp,img/scr-online-store.webp,img/scr-ai-chat-assistant.webp" aria-hidden="true"></div>
  </div>
</header>

<section class="sec">
  <div class="wrap">
    <div class="filter-bar" role="region" aria-label="Filter concept projects">
      <div class="filter-group">
        <span class="filter-label">Industry:</span>
        <button type="button" class="filter-btn" data-filter-industry="all" aria-pressed="true">All</button>
        <button type="button" class="filter-btn" data-filter-industry="interiors" aria-pressed="false">Interiors</button>
        <button type="button" class="filter-btn" data-filter-industry="lighting" aria-pressed="false">Lighting</button>
        <button type="button" class="filter-btn" data-filter-industry="food" aria-pressed="false">Food</button>
        <button type="button" class="filter-btn" data-filter-industry="furniture" aria-pressed="false">Furniture</button>
        <button type="button" class="filter-btn" data-filter-industry="services" aria-pressed="false">Services</button>
      </div>
      <div class="filter-group">
        <span class="filter-label">Service:</span>
        <button type="button" class="filter-btn" data-filter-service="all" aria-pressed="true">All</button>
        <button type="button" class="filter-btn" data-filter-service="websites" aria-pressed="false">Websites</button>
        <button type="button" class="filter-btn" data-filter-service="ecommerce" aria-pressed="false">E-commerce</button>
        <button type="button" class="filter-btn" data-filter-service="branding" aria-pressed="false">Branding</button>
        <button type="button" class="filter-btn" data-filter-service="seo" aria-pressed="false">SEO</button>
        <button type="button" class="filter-btn" data-filter-service="automation" aria-pressed="false">Automation</button>
        <button type="button" class="filter-btn" data-filter-service="artificial-intelligence" aria-pressed="false">AI</button>
      </div>
    </div>
    <p class="small muted" id="work-count" aria-live="polite" style="margin-bottom:20px">Showing all 6 concept projects</p>

    <ul class="work">
      ${PROJECTS.map(pr => `
        <li class="${pr.size}" data-project data-industry="${pr.industry}" data-service="${pr.services.join(',')}" data-r>
          <a class="shot tilt" href="#case-${pr.id}">
            <span class="pic"><img${pr.isScreen ? ' class="screen"' : ''} src="${pr.img}" alt="${esc(pr.alt)}" loading="lazy"></span>
          </a>
          <div class="cap">
            <div><h3>${esc(pr.name)}</h3><p>${esc(pr.subtitle)} · ${esc(pr.industryLabel)}</p></div>
            <span class="badge amber diamond">Concept</span>
          </div>
        </li>`).join('')}
    </ul>

    <div class="card empty" id="work-empty" hidden style="margin-top:24px">
      <span class="icon">${ICONS.search}</span>
      <div><h3>No concept matches those filters</h3><p>Try clearing one of the filters to view all six concept projects.</p><button type="button" class="btn second" id="work-reset">Reset filters</button></div>
    </div>
  </div>
</section>

<section class="sec paper" id="cases-t">
  <div class="wrap">
    <div class="head" data-r>
      <div><p class="label">Full concept briefs</p><h2>Challenge, solution &amp; measurement</h2><p class="lead">No revenue, traffic or conversion percentages are claimed because every business below is fictional.</p></div>
    </div>
    ${PROJECTS.map((pr, idx) => `
      <article class="case" id="case-${pr.id}" data-r>
        <div class="shot"><span class="pic"><img${pr.isScreen ? ' class="screen"' : ''} src="${pr.img}" alt="${esc(pr.alt)}" loading="lazy"></span></div>
        <div class="body">
          <div class="case-num-row">
            <span class="case-idx">0${idx + 1}</span>
            <div>
              <span class="badge amber diamond" style="margin-bottom:8px">Concept study · ${esc(pr.industryLabel)}</span>
              <h3>${esc(pr.name)}: ${esc(pr.subtitle)}</h3>
            </div>
          </div>
          <dl>
            <div><dt>Design challenge</dt><dd>${esc(pr.brief)}</dd></div>
            <div><dt>Proposed solution</dt><dd>${esc(pr.approach)}</dd></div>
            <div><dt>Deliverables</dt><dd><ul>${pr.deliverables.map(d => `<li>${esc(d)}</li>`).join('')}</ul></dd></div>
            <div><dt>Measurement strategy</dt><dd>${esc(pr.measure)}</dd></div>
          </dl>
          <a class="btn second" href="build.html?service=${pr.services[0]}">Estimate a project like this ${ICONS.arrow}</a>
        </div>
      </article>`).join('')}
  </div>
</section>
${ctaBand('', 'Have a real brief of your own? Tell us about it.')}`;

  write('work.html', layout({
    title: 'Work & concept case studies | Detaillz',
    description: 'Explore all six Detaillz concept projects—Oak & Alder, Lumen, Harbour Movers, Corner Crumb Bakery, Ridgewell and Enquiry Workflow—honestly labelled with no fake metrics.',
    canonical: `${SITE.domain}/work.html`,
    current: 'work',
    schemas: [orgSchema(), breadcrumbSchema([{ name: 'Home', url: SITE.domain + '/' }, { name: 'Work', url: SITE.domain + '/work.html' }])],
    scripts: ['js/scene.js', 'js/work.js'],
    content
  }));
};

// =========================================================================
// 5. DETAILLZ STUDIO INTERACTIVE DEMO (studio.html)
// =========================================================================
const buildStudio = () => {
  const content = `
<header class="page">
  <div class="wrap page-split-wide">
    <div class="txt">
      <p class="crumbs"><a href="index.html">Home</a> <span aria-hidden="true">/</span> Detaillz Studio</p>
      <span class="badge amber diamond">In development · Interactive demo</span>
      <h1>You approve. The routine runs itself.</h1>
      <p class="lead">One calm workspace for planning, creating, approving, scheduling and reporting on social media—with clearly labelled sample data below.</p>
      <div class="btns">
        <a class="btn lg" href="#demo-workspace">Try interactive demo ${ICONS.arrow}</a>
        <a class="btn second lg" href="contact.html#need-studio">Request early access</a>
      </div>
    </div>
    <div class="card ink" style="align-self:center">
      <p class="label">Honest status</p>
      <h2 class="h4-size" style="margin:8px 0">Demo only — not live yet</h2>
      <p class="small">This page is an interactive front-end preview built from our Studio planning specification. No real social accounts are connected and nothing posts live. The original standalone simulator HTML file was not included in the uploaded archive; this demo preserves and expands the planned Studio workflows.</p>
    </div>
  </div>
</header>

<section class="sec" id="demo-workspace" aria-labelledby="demo-h">
  <div class="wrap">
    <div class="head" data-r>
      <div><p class="label">Interactive walkthrough</p><h2 id="demo-h">Explore Detaillz Studio</h2><p class="lead">Click through the sidebar views, toggle publishing modes, test the approval queue with Undo, filter sample leads, or preview the white-label theme contract.</p></div>
    </div>

    <div class="studio-shell" id="studio-demo" role="region" aria-label="Interactive Detaillz Studio sample workspace">
      <aside class="studio-side">
        <div class="studio-brand">
          <img src="img/brand/detaillz-symbol-reversed.png" alt="Detaillz symbol" width="28" height="28">
          <span id="studio-brand-name">Detaillz Studio</span>
        </div>
        <div class="studio-nav" role="tablist" aria-label="Studio demo modules">
          <button type="button" role="tab" data-studio-tab="overview" aria-selected="true">Overview</button>
          <button type="button" role="tab" data-studio-tab="approvals" aria-selected="false">Approvals</button>
          <button type="button" role="tab" data-studio-tab="calendar" aria-selected="false">Content calendar</button>
          <button type="button" role="tab" data-studio-tab="leads" aria-selected="false">Leads CRM</button>
          <button type="button" role="tab" data-studio-tab="reports" aria-selected="false">Reports</button>
          <button type="button" role="tab" data-studio-tab="whitelabel" aria-selected="false">White-label</button>
        </div>
        <div class="studio-side-foot">
          <strong>Sample data mode</strong><br>
          Changes stay in your browser session only. Production app uses role-based permissions.
        </div>
      </aside>
      <div class="studio-main" id="studio-view" role="tabpanel" aria-live="polite"></div>
    </div>
  </div>
</section>

<section class="sec paper">
  <div class="wrap">
    <div class="head" data-r>
      <div><p class="label">Planned architecture</p><h2>Built for agencies, teams &amp; business owners</h2><p class="lead">Core modules defined in our Studio application specification.</p></div>
    </div>
    <div class="trio" data-r>
      <div class="card"><span class="icon">${ICONS.bot}</span><h3 class="h4-size">AI content creation</h3><p>Draft captions, ideas and multi-format repurposing for Reels, Shorts, LinkedIn, X and Google Business updates.</p></div>
      <div class="card"><span class="icon">${ICONS.shield}</span><h3 class="h4-size">Role-based approvals</h3><p>Separate Owner, Project Manager, Team Member and Client views. Nothing schedules without required approval.</p></div>
      <div class="card"><span class="icon">${ICONS.palette}</span><h3 class="h4-size">White-label workspaces</h3><p>Hand over under your client’s logo and primary colour while keeping typography, layout and status contrast locked.</p></div>
      <div class="card"><span class="icon">${ICONS.workflow}</span><h3 class="h4-size">Publishing schedules</h3><p>Choose <em>I approve</em>, <em>Auto in 24h</em> or <em>Auto-Pilot</em> per workspace so autonomy always matches trust.</p></div>
      <div class="card"><span class="icon">${ICONS.user}</span><h3 class="h4-size">Enquiries &amp; leads</h3><p>Keep website, Instagram and WhatsApp enquiries alongside content schedules in one searchable inbox.</p></div>
      <div class="card"><span class="icon">${ICONS.search}</span><h3 class="h4-size">Plain-language reports</h3><p>Every monthly report ends with three clear notes: what worked, what needs attention and what to make next.</p></div>
    </div>
  </div>
</section>

<section class="sec ink">
  <div class="wrap studio-split">
    <div class="txt" data-r>
      <p class="label">Concept reference</p>
      <h2>Calm operations, at a glance</h2>
      <p>The public marketing website stays separate from the Studio application. When Studio launches, authenticated workspaces will protect client records, internal prompts and role permissions on secure server infrastructure.</p>
      <a class="btn lg" href="contact.html#need-studio">Join the early-access list ${ICONS.arrow}</a>
    </div>
    <div data-r>
      <img src="img/studio-concept-v1.png" alt="Detaillz Studio concept UI reference" width="1280" height="720" loading="lazy" style="border-radius:16px;border:1px solid var(--line-dark-strong)">
    </div>
  </div>
</section>`;

  write('studio.html', layout({
    title: 'Detaillz Studio (Interactive Demo) | Detaillz',
    description: 'Explore an interactive demo of Detaillz Studio—our upcoming AI-first social media operations workspace with approvals, content calendar, CRM and white-label presets.',
    canonical: `${SITE.domain}/studio.html`,
    current: 'studio',
    robots: 'index, follow',
    schemas: [orgSchema(), breadcrumbSchema([{ name: 'Home', url: SITE.domain + '/' }, { name: 'Studio', url: SITE.domain + '/studio.html' }])],
    scripts: ['js/studio-demo.js'],
    content
  }));
};

// =========================================================================
// 6. PRICING (pricing.html)
// =========================================================================
const buildPricing = () => {
  const pricingFaqs = [
    ['Can I change or cancel my plan?', 'Yes. Upgrade, downgrade or cancel any time. Changes take effect from your next billing period.'],
    ['Are there setup fees or hidden charges?', 'No. Anything outside your monthly plan is quoted in writing first and only starts after you approve.'],
    ['How does the 15% yearly discount work?', 'Choosing yearly billing reduces the monthly rate by 15%: Starter $425/mo ($5,100/yr), Growth $1,020/mo ($12,240/yr), Scale $2,125/mo ($25,500/yr).'],
    ['What is not included in monthly plans?', 'Paid ad spend paid to Google/Meta, paid third-party software licences, custom font licences (such as Varien commercial licensing) and large one-off builds are quoted separately.'],
    ['What counts as a task?', 'One clearly defined piece of work, such as updating a page, designing a set of social graphics or fixing a form.']
  ];

  const content = `
<header class="page">
  <div class="wrap">
    <div class="txt">
      <p class="crumbs"><a href="index.html">Home</a> <span aria-hidden="true">/</span> Pricing</p>
      <h1>Know the price before we start</h1>
      <p class="lead">Hire the whole team by the month, or choose a fixed starting package. All prices in US dollars, agreed in writing before work begins.</p>
      <div class="btns">
        <a class="btn lg" href="build.html">Build your project ${ICONS.arrow}</a>
        <a class="btn second lg" href="#packages">One-off packages</a>
      </div>
    </div>
    <div class="scene" data-scene="towers" aria-hidden="true"></div>
  </div>
</header>

<section class="sec paper" id="plans">
  <div class="wrap">
    <div class="head" data-r>
      <div><p class="label">Monthly plans</p><h2>Hire the whole team by the month</h2><p class="lead">No contract and no setup fee. Toggle yearly billing to save 15%.</p></div>
      <div class="side">
        <div class="seg" data-billing-toggle role="group" aria-label="Billing period">
          <button type="button" data-bill="month" aria-pressed="true">Monthly</button>
          <button type="button" data-bill="year" aria-pressed="false">Yearly, save 15%</button>
        </div>
      </div>
    </div>
    <div class="plans" data-r>${renderPlans()}</div>
    <div class="plans-foot">
      <p class="small muted">Third-party ad spend, domain renewals and paid software licences are billed directly to your accounts.</p>
      <a class="more" href="${SITE.catalogueUrl}">Browse the task catalogue ${ICONS.arrow}</a>
    </div>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="head" data-r><div><p class="label">Compare plans</p><h2>Side-by-side plan inclusions</h2></div></div>
    <div class="compare-wrap" data-r>
      <table class="compare-tbl">
        <thead><tr><th>Feature</th><th>Starter ($500/mo)</th><th class="feat">Growth ($1,200/mo)</th><th>Scale ($2,500/mo)</th></tr></thead>
        <tbody>
          <tr><td>Website care &amp; updates</td><td class="yes">✓ Included</td><td class="feat yes">✓ Included</td><td class="yes">✓ Included</td></tr>
          <tr><td>Hosting &amp; domain management</td><td class="yes">✓ Included</td><td class="feat yes">✓ Included</td><td class="yes">✓ Included</td></tr>
          <tr><td>Design &amp; content tasks</td><td>2 / month</td><td class="feat">6 / month</td><td>Unlimited (1 active at a time)</td></tr>
          <tr><td>SEO</td><td>Basic upkeep</td><td class="feat">Monthly improvements</td><td>Advanced &amp; local SEO</td></tr>
          <tr><td>Branding &amp; graphic design</td><td>Basic</td><td class="feat">Full</td><td>Full</td></tr>
          <tr><td>Social media management</td><td class="no">—</td><td class="feat yes">✓ Included</td><td class="yes">✓ Included</td></tr>
          <tr><td>E-commerce or booking tweaks</td><td class="no">—</td><td class="feat yes">✓ Included</td><td class="yes">✓ Included</td></tr>
          <tr><td>Email newsletter / campaigns</td><td class="no">—</td><td class="feat">Monthly newsletter</td><td>Campaigns &amp; automation</td></tr>
          <tr><td>Paid ads management (excl. ad spend)</td><td class="no">—</td><td class="feat no">—</td><td class="yes">✓ Included</td></tr>
          <tr><td>Automation &amp; AI workflows</td><td class="no">—</td><td class="feat no">—</td><td class="yes">✓ Included</td></tr>
          <tr><td>Strategy call &amp; dedicated manager</td><td class="no">—</td><td class="feat no">—</td><td class="yes">✓ Monthly call + manager</td></tr>
          <tr><td>Support level</td><td>Email</td><td class="feat">Priority</td><td>Priority &amp; phone</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</section>

<section class="sec paper" id="packages">
  <div class="wrap">
    <div class="head" data-r>
      <div><p class="label">One-off packages</p><h2>Single projects, fixed starting prices</h2><p class="lead">Starting points in USD. Final scope and pricing are confirmed in writing before work starts.</p></div>
    </div>
    <ul class="packs">
      ${PACKAGES.map(pk => `
        <li id="${pk.id}" data-r>
          <div class="card tilt">
            <div class="pic"><img src="${pk.img}" alt="${esc(pk.name)} concept preview" loading="lazy"></div>
            <div class="in">
              <h3 class="h4-size">${esc(pk.name)}</h3>
              <p class="from">${esc(pk.price)}</p>
              <p class="small">${esc(pk.desc)}</p>
              <ul>${pk.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>
              <a class="more" href="build.html?service=${pk.serviceSlug}">Configure this package ${ICONS.arrow}</a>
            </div>
          </div>
        </li>`).join('')}
    </ul>
    <p class="caption" style="margin-top:20px">Mockup screens show fictional concept businesses, not completed client work.</p>
  </div>
</section>

<section class="sec">
  <div class="wrap faq">
    <div data-r><p class="label">Pricing FAQ</p><h2>Clear answers, no fine print</h2></div>
    <div class="qa" data-r>${pricingFaqs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
  </div>
</section>
${ctaBand('')}`;

  write('pricing.html', layout({
    title: 'Pricing | Detaillz',
    description: 'Monthly plans from $500/mo (15% off yearly) and one-off packages from $800 USD. Transparent inclusions, comparison table and no hidden fees.',
    canonical: `${SITE.domain}/pricing.html`,
    current: 'pricing',
    schemas: [
      orgSchema(),
      breadcrumbSchema([{ name: 'Home', url: SITE.domain + '/' }, { name: 'Pricing', url: SITE.domain + '/pricing.html' }]),
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: pricingFaqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
    ],
    scripts: ['js/scene.js'],
    content
  }));
};

// =========================================================================
// 7. SIGNATURE PROJECT CONFIGURATOR (build.html)
// =========================================================================
const buildConfigurator = () => {
  const content = `
<header class="page">
  <div class="wrap page-single">
    <div class="txt">
      <p class="crumbs"><a href="index.html">Home</a> <span aria-hidden="true">/</span> Build your project</p>
      <h1>Build your project</h1>
      <p class="lead">Configure your goals, services and timeline in six short steps. See published starting prices instantly—no account required.</p>
    </div>
  </div>
</header>

<section class="sec paper">
  <div class="wrap" id="project-configurator">
    <div class="cfg-steps" id="cfg-stepper" role="navigation" aria-label="Project configurator steps"></div>
    <div class="cfg-layout">
      <div>
        <div class="cfg-card" id="cfg-panel"></div>
        <div class="cfg-card done" id="cfg-done" tabindex="-1" hidden>
          <div data-cfg-sent>
            <span class="badge ok dot" style="margin-bottom:12px">Request accepted</span>
            <h2>Project request received</h2>
            <div class="ref-box" data-cfg-ref hidden></div>
            <p class="lead">Thank you. A real person will review your configured project and reply within one business day with a written scope and confirmed quotation.</p>
          </div>
          <div data-cfg-unsent>
            <span class="badge warn diamond" style="margin-bottom:12px">Not sent automatically</span>
            <h2>Copy or email your project summary</h2>
            <p data-cfg-reason class="muted" style="margin-bottom:10px"></p>
            <p>Your configured project is safely preserved below. Copy it or open it directly in your email app to send to <strong>${SITE.email}</strong>.</p>
            <div class="btns" style="margin-top:16px">
              <button type="button" class="btn" data-cfg-copy>Copy summary</button>
              <a class="btn second" data-cfg-mail href="mailto:${SITE.email}">Open in email</a>
              <button type="button" class="btn second" data-cfg-edit>Edit details</button>
            </div>
          </div>
          <pre class="msg"></pre>
        </div>
      </div>

      <aside class="cfg-summary" aria-label="Live project summary">
        <h3>Project summary</h3>
        <div id="cfg-summary-body"></div>
      </aside>
    </div>
  </div>
</section>`;

  write('build.html', layout({
    title: 'Build your project | Detaillz',
    description: 'Configure your website, online store, branding, SEO, automation or AI assistant in six steps. See published starting prices and request a written quotation.',
    canonical: `${SITE.domain}/build.html`,
    current: 'build',
    schemas: [orgSchema(), breadcrumbSchema([{ name: 'Home', url: SITE.domain + '/' }, { name: 'Build your project', url: SITE.domain + '/build.html' }])],
    scripts: ['js/configurator.js'],
    showMobileBar: false,
    content
  }));
};

// =========================================================================
// 8. ABOUT (about.html)
// =========================================================================
const buildAbout = () => {
  const content = `
<header class="page">
  <div class="wrap">
    <div class="txt">
      <p class="crumbs"><a href="index.html">Home</a> <span aria-hidden="true">/</span> About</p>
      <h1>Obsessed with the small things that make growth big</h1>
      <p class="lead">Detaillz is an AI-first digital studio. Autonomous tools handle the repetitive work, people approve what matters, and clients retain ownership.</p>
    </div>
    <div class="scene" data-scene="field" aria-hidden="true"></div>
  </div>
</header>
<section class="sec">
  <div class="wrap">
    <div class="paths" data-r>
      <div class="card path ink">
        <span class="badge dark-soft">Mission (proposed)</span>
        <h2 class="h3-size">Give every small business the digital presence of a company with a full team, without asking the owner to learn tech.</h2>
      </div>
      <div class="card path">
        <span class="badge">Vision (proposed)</span>
        <h2 class="h3-size">Business owners approve the work that matters, and the routine runs itself.</h2>
      </div>
    </div>
  </div>
</section>
<section class="sec paper">
  <div class="wrap">
    <div class="head" data-r><div><p class="label">Why Detaillz exists</p><h2>Built around detail, autonomy and ownership</h2></div></div>
    <div class="trio" data-r>
      <div class="card"><span class="icon">${ICONS.ruler}</span><h3 class="h4-size">Detail</h3><p>Craft you can see in load speed, typography, contrast, spacing and how cleanly a form works on a phone.</p></div>
      <div class="card"><span class="icon">${ICONS.bot}</span><h3 class="h4-size">Autonomy</h3><p>AI handles repetitive drafting, filing and triage around the clock—never publishing important brand messages without human sign-off.</p></div>
      <div class="card"><span class="icon">${ICONS.key}</span><h3 class="h4-size">Ownership</h3><p>Once paid for, websites, brand files and final deliverables belong to you. Take over management whenever you choose.</p></div>
    </div>
  </div>
</section>
<section class="sec">
  <div class="wrap">
    <div class="studio-split">
      <div class="txt" data-r>
        <p class="label">Honest studio standards</p>
        <h2>Human oversight on every AI workflow</h2>
        <p>We do not hide behind fake staff profiles, stock office photos or fabricated awards. Detaillz is a lean, focused studio pairing modern autonomous tooling with direct human accountability.</p>
        <p>Every enquiry is read by a person. Every quoted price is written before work starts. And every concept project on this website is clearly labelled until real clients approve publishing their names and results.</p>
        <div class="btns">
          <a class="btn" href="contact.html">Talk to us ${ICONS.arrow}</a>
          <a class="btn second" href="work.html">Inspect concept work</a>
        </div>
      </div>
      <div data-r>
        <img src="img/about.webp" alt="Interlocking tiles symbolising detail, autonomy and ownership" width="760" height="760" loading="lazy" style="border-radius:16px;border:1px solid var(--line)">
      </div>
    </div>
  </div>
</section>
<section class="sec ink">
  <div class="wrap">
    <div class="head" data-r><div><p class="label">Values (proposed)</p><h2>Four promises we keep</h2></div></div>
    <div class="quad" data-r>
      <div class="card"><span class="icon">${ICONS.receipt}</span><h3 class="h4-size">Say the price first</h3><p>Written scope, timeline and price before anything begins.</p></div>
      <div class="card"><span class="icon">${ICONS.user}</span><h3 class="h4-size">One person answers</h3><p>Talk directly to the team building your work.</p></div>
      <div class="card"><span class="icon">${ICONS.key}</span><h3 class="h4-size">You own what we build</h3><p>Final deliverables belong to you once paid.</p></div>
      <div class="card"><span class="icon">${ICONS.shield}</span><h3 class="h4-size">Proof, not promises</h3><p>We claim numbers only when genuinely measured.</p></div>
    </div>
  </div>
</section>
${ctaBand('')}`;

  write('about.html', layout({
    title: 'About | Detaillz',
    description: 'Detaillz is an AI-first digital studio guided by Detail, Autonomy and Ownership. Honest positioning with human oversight.',
    canonical: `${SITE.domain}/about.html`,
    current: 'about',
    schemas: [orgSchema(), breadcrumbSchema([{ name: 'Home', url: SITE.domain + '/' }, { name: 'About', url: SITE.domain + '/about.html' }])],
    scripts: ['js/scene.js'],
    content
  }));
};

// =========================================================================
// 9. BLOG & ARTICLES (blog.html + 3 preserved article URLs)
// =========================================================================
const buildBlog = () => {
  const feat = ARTICLES[0];
  const content = `
<header class="page">
  <div class="wrap">
    <div class="txt">
      <p class="crumbs"><a href="index.html">Home</a> <span aria-hidden="true">/</span> Blog</p>
      <h1>Thoughts and practical guides</h1>
      <p class="lead">Short, jargon-free reads on websites, local search and automation for business owners.</p>
    </div>
    <div class="scene" data-scene="pages" aria-hidden="true"></div>
  </div>
</header>

<section class="sec">
  <div class="wrap">
    <a class="card blog-featured hoverable" href="${feat.slug}" data-r>
      <img src="${feat.img}" alt="${esc(feat.alt)}" width="720" height="540">
      <div class="in">
        <span class="badge">Featured · ${esc(feat.category)}</span>
        <h2>${esc(feat.title)}</h2>
        <p class="lead">${esc(feat.desc)}</p>
        <p class="caption">${esc(feat.date)} · ${esc(feat.readTime)}</p>
        <span class="more">Read article ${ICONS.arrow}</span>
      </div>
    </a>

    <div class="blog-tools">
      <div class="filter-group" role="group" aria-label="Filter articles by category">
        <button type="button" class="filter-btn" data-blog-filter="all" aria-pressed="true">All</button>
        <button type="button" class="filter-btn" data-blog-filter="Websites" aria-pressed="false">Websites</button>
        <button type="button" class="filter-btn" data-blog-filter="SEO" aria-pressed="false">SEO</button>
        <button type="button" class="filter-btn" data-blog-filter="Automation" aria-pressed="false">Automation</button>
      </div>
      <label class="sr" for="blog-search">Search articles</label>
      <input id="blog-search" class="blog-search" type="search" placeholder="Search guides...">
    </div>
    <p class="small muted" id="blog-count" aria-live="polite" style="margin-bottom:16px">Showing 3 articles</p>

    <div class="posts">
      ${ARTICLES.map(a => `
        <a class="card post hoverable" href="${a.slug}" data-article-cat="${esc(a.category)}" data-r>
          <span class="pic"><img src="${a.img}" alt="${esc(a.alt)}" width="720" height="540" loading="lazy"></span>
          <span class="in">
            <span class="caption">${esc(a.category)} · ${esc(a.date)} · ${esc(a.readTime)}</span>
            <h2>${esc(a.title)}</h2>
            <p class="small">${esc(a.desc)}</p>
            <span class="more">Read article ${ICONS.arrow}</span>
          </span>
        </a>`).join('')}
    </div>
    <p id="blog-empty" class="muted" hidden style="margin-top:20px">No articles match that search.</p>
  </div>
</section>
${ctaBand('')}`;

  write('blog.html', layout({
    title: 'Blog | Detaillz',
    description: 'Practical guides on website costs, local SEO and small-business automation from Detaillz.',
    canonical: `${SITE.domain}/blog.html`,
    current: 'blog',
    schemas: [orgSchema(), breadcrumbSchema([{ name: 'Home', url: SITE.domain + '/' }, { name: 'Blog', url: SITE.domain + '/blog.html' }])],
    scripts: ['js/scene.js', 'js/blog.js'],
    content
  }));

  const bodies = {
    'website-cost.html': `<p>Website prices range from a few hundred dollars to tens of thousands. That is not because someone is hiding something. It is because the scope varies a lot.</p>
<h2>What drives the price</h2>
<ul><li><b>Number of pages and features.</b> A five-page brochure site is very different from a site with bookings, members or a shop.</li><li><b>Custom design versus a template.</b> Custom design takes more time but fits your brand cleanly.</li><li><b>Content.</b> Copywriting, photography and video add cost if you do not already have them.</li><li><b>Ongoing care.</b> Hosting, updates, backups and security are ongoing costs, not one-off.</li></ul>
<h2>Questions to ask any provider</h2>
<ul><li>What exactly is included, and what is not?</li><li>Who owns the site and content when it is finished?</li><li>Can I edit it myself afterwards?</li><li>What are the monthly or yearly costs after launch?</li></ul>
<h2>A practical way to budget</h2>
<p>Start with what the site needs to do for your business, such as collecting enquiries or selling products. Then price the smallest version that achieves that and grow it over time.</p>`,
    'local-seo-checklist.html': `<p>If you serve customers in a specific area, local search is one of the most valuable channels you have. These steps cover the basics.</p>
<h2>The checklist</h2>
<ol><li>Claim and complete your Google Business Profile.</li><li>Use the same name, address and phone number everywhere online.</li><li>Add your city or area to key page titles and headings.</li><li>Create a page for each main service you offer.</li><li>Ask happy customers for reviews and reply to them.</li><li>Make sure your site loads quickly on mobile.</li><li>Add helpful FAQs that answer real customer questions.</li><li>List your business in relevant local directories.</li></ol>
<h2>What to expect</h2>
<p>Local SEO builds over weeks and months. Track calls, direction requests and enquiries rather than only rankings.</p>`,
    'automate-first.html': `<p>Automation does not have to mean a big software project. Often a few simple workflows save hours every week.</p>
<h2>Good first candidates</h2>
<ol><li><b>Lead capture.</b> Send new form enquiries straight to your CRM and notify the right person.</li><li><b>Follow-up.</b> Automatic replies and reminders so no enquiry is forgotten.</li><li><b>Quotes and invoices.</b> Generate and send them from a template.</li><li><b>Appointment reminders.</b> Cut no-shows with automatic messages.</li><li><b>Reporting.</b> Pull sales and marketing numbers into one weekly summary.</li></ol>
<h2>How to choose</h2>
<p>List the tasks you repeat every week. Pick the one that takes the most time or has the most errors, automate it, then move to the next.</p>`
  };

  for (const a of ARTICLES) {
    const related = ARTICLES.filter(x => x.slug !== a.slug);
    const svc = SERVICES.find(s => s.slug === a.relatedService);
    const content = `
<div class="read-progress" id="read-progress" aria-hidden="true"></div>
<header class="page">
  <div class="wrap">
    <div class="txt">
      <p class="crumbs"><a href="index.html">Home</a> <span aria-hidden="true">/</span> <a href="blog.html">Blog</a> <span aria-hidden="true">/</span> ${esc(a.category)}</p>
      <h1>${esc(a.title)}</h1>
      <p class="lead">${esc(a.desc)}</p>
      <p class="small muted">${esc(a.date)} · ${esc(a.readTime)}</p>
    </div>
    <div class="scene" data-scene="pages" aria-hidden="true"></div>
  </div>
</header>
<section class="sec">
  <div class="wrap">
    <img class="cover" src="${a.img}" alt="${esc(a.alt)}" width="960" height="540">
    <article class="prose">
      ${bodies[a.slug]}
      <div class="card help" style="background:var(--paper)">
        <h3 class="h4-size">Need help with this?</h3>
        <p>Explore <a href="services/${svc.slug}.html">${esc(svc.name)}</a> or <a href="build.html?service=${svc.slug}">estimate your project</a>.</p>
      </div>
    </article>

    <div style="margin-top:var(--space-7);padding-top:var(--space-5);border-top:1px solid var(--line)">
      <h2 class="h3-size" style="margin-bottom:20px">Related articles</h2>
      <div class="two-col">
        ${related.map(r => `<a class="card post hoverable" href="${r.slug}"><span class="in"><span class="caption">${esc(r.category)} · ${esc(r.readTime)}</span><h3>${esc(r.title)}</h3><span class="more">Read article ${ICONS.arrow}</span></span></a>`).join('')}
      </div>
    </div>
  </div>
</section>
${ctaBand('')}`;

    write(a.slug, layout({
      title: `${a.title} | Detaillz`,
      description: a.desc,
      canonical: `${SITE.domain}/${a.slug}`,
      current: 'blog',
      ogType: 'article',
      schemas: [
        orgSchema(),
        breadcrumbSchema([
          { name: 'Home', url: SITE.domain + '/' },
          { name: 'Blog', url: SITE.domain + '/blog.html' },
          { name: a.title, url: `${SITE.domain}/${a.slug}` }
        ]),
        {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: a.title,
          description: a.desc,
          datePublished: a.isoDate,
          image: `${SITE.domain}/${a.img}`,
          mainEntityOfPage: `${SITE.domain}/${a.slug}`,
          author: { '@type': 'Organization', name: SITE.name }
        }
      ],
      scripts: ['js/scene.js'],
      content
    }));
  }
};

// =========================================================================
// 10. CONTACT (contact.html — preserves 2-step quick form + link to configurator)
// =========================================================================
const buildContact = () => {
  const needs = [
    ['need-website', 'Design or redesign our website'],
    ['need-branding', 'Graphic design and branding'],
    ['need-marketing', 'Digital marketing to make more sales'],
    ['need-social', 'Social media content'],
    ['need-app', 'Build a mobile app'],
    ['need-store', 'Build an online store'],
    ['need-ai', 'Use artificial intelligence'],
    ['need-automation', 'Automate my business'],
    ['need-consulting', 'Technology advice'],
    ['need-seo', 'SEO and search visibility'],
    ['need-hosting', 'Hosting and domains'],
    ['need-studio', 'Early access to Detaillz Studio'],
    ['need-questions', 'I have questions, please get in touch']
  ];

  const content = `
<header class="page">
  <div class="wrap">
    <div class="txt">
      <p class="crumbs"><a href="index.html">Home</a> <span aria-hidden="true">/</span> Contact</p>
      <h1>Get a free estimate</h1>
      <p class="lead">Two quick steps. A real person reads every request and replies within one business day with a clear plan and written price.</p>
      <div class="btns">
        <a class="btn second" href="build.html">Need a detailed quote? Open Project Builder ${ICONS.arrow}</a>
      </div>
    </div>
    <div class="scene" data-scene="steps" aria-hidden="true"></div>
  </div>
</header>

<section class="sec paper">
  <div class="wrap contact">
    <div class="aside">
      <h2 class="h3-size">What happens next</h2>
      <ol class="steps-list">
        <li><b>We read it</b><span>A real person reviews what you need.</span></li>
        <li><b>We reply with a plan &amp; price</b><span>In writing, within one business day.</span></li>
        <li><b>You decide</b><span>No cost and no obligation until you approve.</span></li>
      </ol>
      <div class="card" style="padding:20px">
        <p><strong style="color:var(--ink)">Rather email?</strong><br><a href="mailto:${SITE.email}">${SITE.email}</a></p>
        <p style="margin-top:12px"><strong style="color:var(--ink)">Rather talk?</strong><br><a href="${SITE.bookingUrl}">Book a call</a></p>
        <p class="caption" style="margin-top:12px">Estimate request only — no payment is taken online.</p>
      </div>
    </div>

    <div>
      <form class="card form" id="estimate-form" novalidate>
        <div class="progress" aria-hidden="true"><i class="on"></i><i></i></div>
        <fieldset>
          <legend><span class="stepno">Step 1 of 2</span>What do you need?</legend>
          <div class="opts">
            ${needs.map(([id, val]) => `<label><input type="checkbox" id="${id}" name="need[]" value="${esc(val)}">${esc(val)}</label>`).join('')}
          </div>
          <p class="err" role="alert"></p>
          <button class="btn lg" type="button" data-next><span>Continue</span> ${ICONS.arrow}</button>
        </fieldset>

        <fieldset hidden>
          <legend><span class="stepno">Step 2 of 2</span>Where should we reply?</legend>
          <div class="fields">
            <label>Your name *<input id="est-name" name="name" autocomplete="name" required></label>
            <label>Email *<input id="est-email" name="email" type="email" autocomplete="email" required></label>
            <label>Phone (optional)<input id="est-phone" name="phone" type="tel" autocomplete="tel"></label>
            <label>Business name (optional)<input id="est-business" name="business" autocomplete="organization"></label>
            <label class="wide">Tell us about your project (optional)<textarea id="est-message" name="message" maxlength="5000" placeholder="Goals, current website link, timeline..."></textarea></label>
          </div>
          <label class="hp" aria-hidden="true">Leave this empty<input id="est-website" name="website" tabindex="-1" autocomplete="off"></label>
          <p class="err" role="alert"></p>
          <div class="btns">
            <button class="btn lg" type="submit"><span>Send my request</span> ${ICONS.arrow}</button>
            <button class="btn second lg" type="button" data-back>Back</button>
          </div>
          <p class="small muted" style="margin-top:14px">We use your details only to reply to this enquiry. See our <a href="privacy.html">privacy policy</a>.</p>
        </fieldset>
      </form>

      <div class="card form done" id="estimate-done" tabindex="-1" hidden>
        <div data-sent>
          <span class="badge ok dot" style="margin-bottom:12px">Request received</span>
          <h2>Request sent</h2>
          <div class="ref-box" data-ref hidden></div>
          <p class="lead">Thank you. We will reply within one business day with a clear plan and written price.</p>
        </div>
        <div data-unsent>
          <span class="badge warn diamond" style="margin-bottom:12px">Not sent automatically</span>
          <h2>Send via email instead</h2>
          <p data-reason class="muted" style="margin-bottom:10px"></p>
          <p>Your message is ready below. Copy it into an email to <strong>${SITE.email}</strong> or retry sending.</p>
          <pre class="msg"></pre>
          <div class="btns">
            <button class="btn" type="button" data-copy>Copy my request</button>
            <a class="btn second" data-mail href="mailto:${SITE.email}">Open in email</a>
            <button class="btn second" type="button" data-retry>Retry</button>
            <button class="btn second" type="button" data-edit>Edit it</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>`;

  write('contact.html', layout({
    title: 'Get a free estimate | Detaillz',
    description: 'Request a free estimate from Detaillz in two quick steps. A real person replies within one business day with a clear plan and written price.',
    canonical: `${SITE.domain}/contact.html`,
    current: 'contact',
    schemas: [orgSchema(), breadcrumbSchema([{ name: 'Home', url: SITE.domain + '/' }, { name: 'Contact', url: SITE.domain + '/contact.html' }])],
    scripts: ['js/scene.js', 'js/contact.js'],
    showMobileBar: false,
    content
  }));
};

// =========================================================================
// 11. LEGAL & 404 (privacy.html, terms.html, 404.html)
// =========================================================================
const buildLegalAnd404 = () => {
  write('privacy.html', layout({
    title: 'Privacy policy | Detaillz',
    description: 'What Detaillz collects, why, and how to request correction or deletion.',
    canonical: `${SITE.domain}/privacy.html`,
    schemas: [orgSchema(), breadcrumbSchema([{ name: 'Home', url: SITE.domain + '/' }, { name: 'Privacy policy', url: SITE.domain + '/privacy.html' }])],
    scripts: ['js/scene.js'],
    content: `
<header class="page"><div class="wrap"><div class="txt"><p class="crumbs"><a href="index.html">Home</a> <span aria-hidden="true">/</span> Legal</p><h1>Privacy policy</h1><p class="lead">What we collect, why, and how to have it removed.</p></div><div class="scene" data-scene="calm" aria-hidden="true"></div></div></header>
<section class="sec"><div class="wrap"><div class="prose">
<p>Last updated: December 2026. <em>Template notice carried forward from existing site — review with legal counsel before production launch, especially if analytics, cookies, CRM webhooks or online payments are added.</em></p>
<h2>Information we collect</h2><p>When you contact us, submit the estimate form or complete the project configurator, we collect the details you submit—such as your name, email, phone number, business name, selected services and project notes.</p>
<h2>Local browser storage</h2><p>The interactive project configurator stores your non-personal service selections locally in your browser (<code>localStorage</code>) so you do not lose progress on refresh. Personal contact details (name, email, phone) are not saved in local storage.</p>
<h2>How we use it</h2><ul><li>To respond to your enquiry and prepare written quotes.</li><li>To store a reference log of enquiries on our server so nothing is missed.</li><li>To prevent spam and duplicate submissions (using hashed rate-limit entries).</li></ul>
<h2>Sharing</h2><p>We do not sell your personal information. We share it only with service providers needed to operate email/hosting or where required by law.</p>
<h2>Your rights</h2><p>Ask to access, correct or delete your information by emailing <a href="mailto:${SITE.email}">${SITE.email}</a>.</p>
</div></div></section>`
  }));

  write('terms.html', layout({
    title: 'Terms and conditions | Detaillz',
    description: 'The ground rules for working with Detaillz.',
    canonical: `${SITE.domain}/terms.html`,
    schemas: [orgSchema(), breadcrumbSchema([{ name: 'Home', url: SITE.domain + '/' }, { name: 'Terms', url: SITE.domain + '/terms.html' }])],
    scripts: ['js/scene.js'],
    content: `
<header class="page"><div class="wrap"><div class="txt"><p class="crumbs"><a href="index.html">Home</a> <span aria-hidden="true">/</span> Legal</p><h1>Terms and conditions</h1><p class="lead">The ground rules for working with us.</p></div><div class="scene" data-scene="calm" aria-hidden="true"></div></div></header>
<section class="sec"><div class="wrap"><div class="prose">
<p>Last updated: December 2026. <em>Template notice carried forward from existing site — review with legal counsel before production launch.</em></p>
<h2>Services &amp; estimates</h2><p>Estimates submitted through the website or project configurator are indicative starting points, not binding orders. Each project is governed by a written scope, price and timeline approved before work begins.</p>
<h2>Payment</h2><p>Payment terms are set out in each approved quotation or subscription agreement. Work may pause if invoices are overdue.</p>
<h2>Ownership</h2><p>On full payment, you own the final deliverables created for you. Third-party tools, platforms and font licences remain subject to their own terms.</p>
<h2>No guarantee of results</h2><p>Marketing and SEO outcomes depend on many factors outside our control. We commit to quality execution and honest reporting, not guaranteed rankings or sales figures.</p>
<h2>Limitation of liability</h2><p>To the extent permitted by law, our liability is limited to the amount you paid for the relevant service.</p>
<h2>Contact</h2><p>Questions about these terms: <a href="mailto:${SITE.email}">${SITE.email}</a>.</p>
</div></div></section>`
  }));

  write('404.html', layout({
    title: 'Page not found | Detaillz',
    description: 'This page could not be found.',
    canonical: `${SITE.domain}/404.html`,
    robots: 'noindex',
    scripts: ['js/scene.js'],
    content: `
<header class="page"><div class="wrap"><div class="txt"><p class="crumbs">Error 404</p><h1>We couldn&rsquo;t find that page</h1><p class="lead">The link may be old or mistyped. Use these shortcuts to get back on track.</p><div class="btns"><a class="btn lg" href="index.html">Go to home page ${ICONS.arrow}</a><a class="btn second lg" href="services.html">Browse services</a><a class="btn second lg" href="build.html">Build your project</a></div></div><div class="scene" data-scene="calm" aria-hidden="true"></div></div></header>`
  }));
};

// =========================================================================
// 12. SITEMAP & ROBOTS
// =========================================================================
const buildSeoFiles = () => {
  const today = '2026-12-22';
  const urls = [
    '/',
    '/services.html',
    ...SERVICES.map(s => `/services/${s.slug}.html`),
    '/work.html',
    '/studio.html',
    '/pricing.html',
    '/build.html',
    '/about.html',
    '/blog.html',
    ...ARTICLES.map(a => `/${a.slug}`),
    '/contact.html',
    '/privacy.html',
    '/terms.html'
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${
    urls.map(u => `  <url><loc>${SITE.domain}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')
  }\n</urlset>\n`;
  write('sitemap.xml', xml);
  write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /storage/\nDisallow: /config/\nDisallow: /scripts/\n\nSitemap: ${SITE.domain}/sitemap.xml\n`);
};

buildIndex();
buildServicesHub();
buildServicePages();
buildWork();
buildStudio();
buildPricing();
buildConfigurator();
buildAbout();
buildBlog();
buildContact();
buildLegalAnd404();
buildSeoFiles();

console.log('Generated all 27 HTML pages + sitemap.xml + robots.txt successfully.');
