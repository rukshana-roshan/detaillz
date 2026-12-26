import fs from 'node:fs';
import crypto from 'node:crypto';
import { SITE, ICONS, SERVICES } from './data.mjs';
import { EXPERTISE } from './content.mjs';

// Content-based version tag, so browsers fetch a changed file straight away
const v = rel => `${rel}?v=${crypto.createHash('md5').update(fs.readFileSync(rel, 'utf8').replace(/\r\n/g, '\n')).digest('hex').slice(0, 8)}`;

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
  const areaLink = e => `<li><a href="${base}services/${e.page}.html"><strong>${esc(e.name)}</strong><span>${esc(e.tags.join(', '))}</span></a></li>`;
  const megaCols = [EXPERTISE.slice(0, 3), EXPERTISE.slice(3, 5), EXPERTISE.slice(5)]
    .map(col => `<div class="mega-col"><ul>${col.map(areaLink).join('')}</ul></div>`).join('');
  const drawerGroups = `<div class="drawer-sub-group">${EXPERTISE.map(e => `<a href="${base}services/${e.page}.html">${esc(e.name)}</a>`).join('')}</div>`;

  const isCurrent = id => current === id ? ' aria-current="page"' : '';

  return `<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <div class="wrap">
    <a class="logo" href="${base}index.html" aria-label="Detaillz home">
      <img src="${base}img/brand/detaillz-horizontal-colour.png" alt="Detaillz" width="240" height="52">
    </a>
    <nav aria-label="Main">
      <ul>
        <li>
          <button class="nav-trigger${current === 'services' ? ' current' : ''}" type="button" data-mega-trigger aria-expanded="false" aria-controls="services-mega">
            Services ${ICONS.chevDown}
          </button>
        </li>
        <li><a class="nav-link" href="${base}work.html"${isCurrent('work')}>Our work</a></li>
        <li><a class="nav-link" href="${base}approach.html"${isCurrent('approach')}>Our approach</a></li>
        <li><a class="nav-link" href="${base}pricing.html"${isCurrent('packages')}>Packages</a></li>
        <li><a class="nav-link" href="${base}about.html"${isCurrent('about')}>About us</a></li>
        <li><a class="nav-link" href="${base}blog.html"${isCurrent('blog')}>Insights</a></li>
      </ul>
    </nav>
    <div class="top-actions">
      <a class="btn" href="${base}contact.html">Start your project</a>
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
        <p style="margin-top:6px">Tell us where you are today and where you want to go. We will help you find the right approach.</p>
      </div>
      <div style="display:grid;gap:8px;width:100%">
        <a class="btn" href="${base}contact.html">Request a custom proposal</a>
        <a class="btn second" href="${base}services.html" style="border-color:rgba(255,255,255,.3)">All services</a>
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
        <a class="more" href="${base}services.html" style="color:var(--indigo);min-height:40px">View all services ${ICONS.arrow}</a>
        ${drawerGroups}
      </div>
    </li>
    <li><a class="drawer-link" href="${base}work.html"${isCurrent('work')}>Our work</a></li>
    <li><a class="drawer-link" href="${base}approach.html"${isCurrent('approach')}>Our approach</a></li>
    <li><a class="drawer-link" href="${base}pricing.html"${isCurrent('packages')}>Packages</a></li>
    <li><a class="drawer-link" href="${base}about.html"${isCurrent('about')}>About us</a></li>
    <li><a class="drawer-link" href="${base}blog.html"${isCurrent('blog')}>Insights</a></li>
    <li><a class="drawer-link" href="${base}contact.html"${isCurrent('contact')}>Contact</a></li>
  </ul>
  <div class="drawer-cta">
    <a class="btn lg" href="${base}contact.html">Start your project</a>
  </div>
  <div class="drawer-meta">
    <p>We reply within one business day.</p>
    <p><a href="mailto:${SITE.email}">${SITE.email}</a></p>
  </div>
</div>`;
}

export function ctaBand(base) {
  return `<section class="sec ink in-cta" aria-labelledby="cta-band-h">
  <div class="wrap">
    <h2 class="in-big" id="cta-band-h" data-r>Let’s create something extraordinary.</h2>
    <div data-r>
      <p class="lead">Have an idea? Planning a launch? Ready to take your brand to the next level? Whatever your next move, we’re ready to explore it with you.</p>
      <div class="btns">
        <a class="btn lg" href="${base}contact.html">Start your project</a>
        <a class="btn second lg" href="mailto:${SITE.email}">Email ${SITE.email}</a>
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
      <p>A creative digital studio bringing strategy, design and technology together to build brands that matter.</p>
      <p class="foot-tag">Every detail, handled.</p>
      <span class="foot-status"><i aria-hidden="true"></i>Replies within 1 business day</span>
    </div>
    <nav aria-label="Explore">
      <h2 class="label">Explore</h2>
      <ul>
        <li><a href="${base}index.html">Home</a></li>
        <li><a href="${base}about.html">About us</a></li>
        <li><a href="${base}work.html">Our work</a></li>
        <li><a href="${base}approach.html">Our approach</a></li>
        <li><a href="${base}pricing.html">Packages</a></li>
        <li><a href="${base}blog.html">Insights</a></li>
        <li><a href="${base}contact.html">Contact</a></li>
      </ul>
    </nav>
    <nav aria-label="Our expertise">
      <h2 class="label">Our expertise</h2>
      <ul>${EXPERTISE.map(e => `<li><a href="${base}services/${e.page}.html">${esc(e.name)}</a></li>`).join('')}</ul>
    </nav>
    <div class="reach">
      <h2 class="label">Contact</h2>
      <a href="mailto:${SITE.email}">${SITE.email}</a>
      <p class="small muted">We reply within one business day.</p>
      <a href="${SITE.bookingUrl}">Book a call</a>
    </div>
  </div>
  <div class="legal-band">
    <div class="wrap">
      <div class="legal small">
        <span>&copy; 2026 Detaillz. All rights reserved.</span>
        <div>
          <a href="${base}privacy.html">Privacy policy</a>
          <a href="${base}terms.html">Terms &amp; conditions</a>
          <a href="#top">Back to top</a>
        </div>
      </div>
    </div>
  </div>
</footer>
${showMobileBar ? `<div class="mobile-bar" id="mobile-bar"><a class="btn" href="${base}contact.html">Start your project</a></div>` : ''}`;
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
  styles = [],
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
<link rel="stylesheet" href="${base}css/pulse-theme.css">
<link rel="stylesheet" href="${base}${v('css/inside.css')}">
${styles.map(s => `<link rel="stylesheet" href="${base}${s}">\n`).join('')}<script>document.documentElement.classList.add('js')</script>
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
<script src="${base}${v('js/inside.js')}" defer></script>
${scripts.map(s => `<script src="${base}${s}" defer></script>`).join('\n')}
</body>
</html>
`;
}
