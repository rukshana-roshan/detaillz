import { SITE, ICONS, SERVICE_GROUPS, SERVICES } from './data.mjs';

export const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function orgSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE.name,
    url: SITE.domain,
    logo: SITE.logoSvg,
    slogan: SITE.tagline,
    email: SITE.email,
    description: SITE.description
  };
}

export function breadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: it.url
    }))
  };
}

export function headerHtml(base, current) {
  const megaCols = SERVICE_GROUPS.map(g => {
    const list = SERVICES.filter(s => s.group === g.id);
    return `<div class="mega-col"><h3>${esc(g.title)}</h3><ul>${
      list.map(s => `<li><a href="${base}services/${s.slug}.html"><strong>${esc(s.shortName)}</strong><span>${esc(s.navDesc)}</span></a></li>`).join('')
    }</ul></div>`;
  }).join('');

  const drawerGroups = SERVICE_GROUPS.map(g => {
    const list = SERVICES.filter(s => s.group === g.id);
    return `<div class="drawer-sub-group"><h4>${esc(g.title)}</h4>${
      list.map(s => `<a href="${base}services/${s.slug}.html">${esc(s.shortName)}</a>`).join('')
    }</div>`;
  }).join('');

  const isCurrent = id => current === id ? ' aria-current="page"' : '';

  return `<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <div class="wrap">
    <a class="logo" href="${base}index.html" aria-label="Detaillz home">
      <img src="${base}img/brand/detaillz-horizontal-reversed.png" alt="Detaillz" width="240" height="52">
    </a>
    <nav aria-label="Main">
      <ul>
        <li>
          <button class="nav-trigger${current === 'services' ? ' current' : ''}" type="button" data-mega-trigger aria-expanded="false" aria-controls="services-mega">
            Services ${ICONS.chevDown}
          </button>
        </li>
        <li><a class="nav-link" href="${base}work.html"${isCurrent('work')}>Work</a></li>
        <li><a class="nav-link" href="${base}studio.html"${isCurrent('studio')}>Studio</a></li>
        <li><a class="nav-link" href="${base}pricing.html"${isCurrent('pricing')}>Pricing</a></li>
        <li><a class="nav-link" href="${base}about.html"${isCurrent('about')}>About</a></li>
        <li><a class="nav-link" href="${base}blog.html"${isCurrent('blog')}>Blog</a></li>
      </ul>
    </nav>
    <div class="top-actions">
      <a class="btn" href="${base}contact.html">Get a free estimate</a>
      <button class="menu" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-drawer">
        <span class="bars"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg></span>
        <span class="x"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg></span>
      </button>
    </div>
  </div>
</header>

<div class="mega" id="services-mega" role="region" aria-label="Services directory" hidden>
  <div class="wrap mega-inner">
    ${megaCols}
    <div class="mega-cta">
      <div>
        <h4>Not sure where to start?</h4>
        <p style="margin-top:6px">Use our 6-step project builder to combine services and see published starting prices.</p>
      </div>
      <div style="display:grid;gap:8px;width:100%">
        <a class="btn" href="${base}build.html">Build your project ${ICONS.arrow}</a>
        <a class="btn second" href="${base}services.html" style="border-color:rgba(255,255,255,.3)">All 12 services</a>
      </div>
    </div>
  </div>
</div>
<div class="mega-backdrop" id="mega-backdrop" hidden></div>

<div class="mobile-drawer" id="mobile-drawer" aria-label="Mobile navigation" hidden>
  <ul class="drawer-list">
    <li>
      <button class="drawer-acc-btn" type="button" aria-expanded="false" aria-controls="drawer-services-sub">
        Services ${ICONS.chevDown}
      </button>
      <div class="drawer-sub" id="drawer-services-sub" hidden>
        <a class="more" href="${base}services.html" style="color:var(--mint);min-height:40px">View all 12 services ${ICONS.arrow}</a>
        ${drawerGroups}
      </div>
    </li>
    <li><a class="drawer-link" href="${base}work.html"${isCurrent('work')}>Work</a></li>
    <li><a class="drawer-link" href="${base}studio.html"${isCurrent('studio')}>Studio</a></li>
    <li><a class="drawer-link" href="${base}pricing.html"${isCurrent('pricing')}>Pricing</a></li>
    <li><a class="drawer-link" href="${base}build.html"${isCurrent('build')}>Build your project</a></li>
    <li><a class="drawer-link" href="${base}about.html"${isCurrent('about')}>About</a></li>
    <li><a class="drawer-link" href="${base}blog.html"${isCurrent('blog')}>Blog</a></li>
    <li><a class="drawer-link" href="${base}contact.html"${isCurrent('contact')}>Contact</a></li>
  </ul>
  <div class="drawer-cta">
    <a class="btn lg" href="${base}contact.html">Get a free estimate ${ICONS.arrow}</a>
    <a class="btn second lg" href="${base}build.html">Build your project</a>
  </div>
  <div class="drawer-meta">
    <p>We reply within one business day.</p>
    <p><a href="mailto:${SITE.email}">${SITE.email}</a></p>
  </div>
</div>`;
}

export function ctaBand(base, heading = 'Tell us what you need. We reply with a plan and a price.') {
  return `<section class="sec grad cta" aria-labelledby="cta-band-h">
  <div class="wrap">
    <h2 id="cta-band-h" data-r>${esc(heading)}</h2>
    <div class="side" data-r>
      <p>Start with our quick estimate form or configure a multi-service project in minutes. No cost and no obligation.</p>
      <div class="chips">
        <a href="${base}build.html?service=websites">A website</a>
        <a href="${base}build.html?service=ecommerce">An online store</a>
        <a href="${base}build.html?service=seo">SEO</a>
        <a href="${base}build.html?service=digital-marketing">Marketing</a>
        <a href="${base}build.html?service=branding">Branding</a>
        <a href="${base}build.html?service=automation">Automation</a>
        <a href="${base}build.html?service=artificial-intelligence">AI assistant</a>
      </div>
      <div class="btns">
        <a class="btn lg" href="${base}contact.html">Get a free estimate ${ICONS.arrow}</a>
        <a class="btn second lg" href="${base}build.html">Build your project</a>
      </div>
      <div class="cta-email-row">
        <p class="small">Or email <a class="mail" href="mailto:${SITE.email}">${SITE.email}</a></p>
        <button type="button" class="copy-pill" data-copy-email="${SITE.email}">Copy email</button>
      </div>
    </div>
  </div>
</section>`;
}

export function footerHtml(base, showMobileBar = true) {
  return `<footer class="ink">
  <div class="wrap foot-top">
    <div class="brand">
      <img src="${base}img/brand/detaillz-horizontal-reversed.png" alt="Detaillz" width="240" height="52" loading="lazy">
      <p>Every detail, handled. Detaillz builds and runs your website, brand and content, so you can focus on running your business.</p>
      <span class="foot-status"><i aria-hidden="true"></i>Replies within 1 business day</span>
    </div>
    <nav aria-label="Services">
      <h2 class="label">Services</h2>
      <ul>
        <li><a href="${base}services/websites.html">Websites</a></li>
        <li><a href="${base}services/ecommerce.html">Online stores</a></li>
        <li><a href="${base}services/seo.html">SEO</a></li>
        <li><a href="${base}services/digital-marketing.html">Digital marketing</a></li>
        <li><a href="${base}services/branding.html">Branding</a></li>
        <li><a href="${base}services/automation.html">Automation</a></li>
        <li><a href="${base}services/artificial-intelligence.html">AI assistants</a></li>
      </ul>
    </nav>
    <nav aria-label="Studio">
      <h2 class="label">Detaillz</h2>
      <ul>
        <li><a href="${base}work.html">Work</a></li>
        <li><a href="${base}studio.html">Detaillz Studio</a></li>
        <li><a href="${base}build.html">Build your project</a></li>
        <li><a href="${base}pricing.html">Pricing</a></li>
        <li><a href="${base}about.html">About</a></li>
        <li><a href="${base}blog.html">Blog</a></li>
        <li><a href="${base}contact.html">Contact</a></li>
      </ul>
    </nav>
    <div class="reach">
      <h2 class="label">Contact</h2>
      <a href="mailto:${SITE.email}">${SITE.email}</a>
      <p class="small muted">We reply within one business day.</p>
      <a href="${SITE.bookingUrl}">Book a call</a>
      <a href="${SITE.portalUrl}">Client login</a>
      <a href="${SITE.catalogueUrl}">Task catalogue</a>
    </div>
  </div>
  <div class="wrap">
    <div class="legal small">
      <span>&copy; 2026 Detaillz. All rights reserved.</span>
      <div>
        <a href="${base}privacy.html">Privacy policy</a>
        <a href="${base}terms.html">Terms</a>
        <a href="#top">Back to top</a>
      </div>
    </div>
  </div>
</footer>
${showMobileBar ? `<div class="mobile-bar" id="mobile-bar"><a class="btn" href="${base}contact.html">Get a free estimate ${ICONS.arrow}</a></div>` : ''}`;
}

export function layout({
  title,
  description,
  canonical,
  base = '',
  current = '',
  schemas = [orgSchema()],
  bodyClass = '',
  headExtra = '',
  scripts = [],
  showMobileBar = true,
  robots = '',
  ogType = 'website',
  content
}) {
  return `<!DOCTYPE html>
<html lang="en" id="top">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${robots ? `<meta name="robots" content="${esc(robots)}">` : ''}
${robots !== 'noindex' ? `<link rel="canonical" href="${esc(canonical)}">` : ''}
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="${SITE.name}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${SITE.ogImage}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#02023C">
<link rel="icon" href="${base}favicon.ico" sizes="32x32">
<link rel="icon" href="${base}img/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${base}img/icon-180.png">
<link rel="preload" href="${base}fonts/heading.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${base}fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
${headExtra}
<link rel="stylesheet" href="${base}css/tokens.css">
<link rel="stylesheet" href="${base}css/site.css">
<link rel="stylesheet" href="${base}css/features.css">
<script>document.documentElement.classList.add('js')</script>
<script type="application/ld+json">${JSON.stringify(schemas.length === 1 ? schemas[0] : schemas)}</script>
</head>
<body${bodyClass ? ` class="${bodyClass}"` : ''}>
${headerHtml(base, current)}
<main id="main">
${content}
</main>
${footerHtml(base, showMobileBar)}
<script src="${base}js/site.js" defer></script>
<script src="${base}js/showcase.js" defer></script>
${scripts.map(s => `<script src="${base}${s}" defer></script>`).join('\n')}
</body>
</html>
`;
}
