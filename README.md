# Detaillz — Premium 3D Digital Studio Website

Complete production-ready redesign of **www.detaillz.com** implementing Brand Kit v3.0, the interactive **3D Digital Ecosystem** hero, seven areas of expertise with 15 service pages, an interactive **Detaillz Studio** sample demonstration, a 6-step **Build your project** configurator, quote-based packages (Launch, Growth, Elevate), concept portfolio filters, blog search/filters, and hardened server-side enquiry handling.

> **Official Tagline:** Every detail, handled.  
> **Architecture:** Zero-build static HTML5 + CSS3 Design Tokens + Modular Vanilla JS + Three.js (`js/three.min.js`) + PHP (`send.php`) + Apache `.htaccess` (preserved from the original site for direct Hostinger/cPanel compatibility and fast LCP without framework bloat).

## Quick Local Preview
```bash
npx serve .
# or with Python:
python -m http.server 8080
```
Open `http://localhost:8080`. Note: `send.php` requires a PHP-enabled server (Hostinger, Apache+PHP, or `php -S localhost:8080`). On static-only previews, forms truthfully display the copy/email fallback instead of faking success.

## Regenerating Pages & Running Automated Verification
The project keeps a single source of truth for navigation, Services mega-menu, footer, services, packages, concept work, and articles inside `scripts/`:
```bash
node scripts/build.mjs    # Rebuilds all 31 HTML pages, sitemap.xml, robots.txt
node scripts/verify.mjs   # Checks links, images, H1s, titles, canonicals, JSON-LD, alt text
```

## Key Features Implemented
- **Scroll opening and service tour (`index.html`, `css/home.css`, `js/home.js`)** — The page opens on the animated Detaillz logo; its centre tile grows into the full-screen photo on scroll. The header is hidden until then. Further down, six core services advance as you scroll (desktop; plain tabs on phones and short screens). Reduced-motion and no-JS visitors get a normal stacked page.
- **Services (`services.html`, `services/*.html`)** — Seven areas of expertise defined in `scripts/content.mjs`; individual service pages come from `scripts/data.mjs`.
- **Interactive Project Configurator (`build.html`, `js/configurator.js`)** — 6-step flow with dynamic service-specific questions, no prices shown, non-PII `localStorage` draft persistence, full review/edit, and submission through `send.php`.
- **Interactive Detaillz Studio Demo (`studio.html`, `js/studio-demo.js`)** — 6 interactive tabs (Overview, Approvals with Undo toast, Content calendar, searchable Leads CRM, Reports layout, White-label theme contract with live WCAG contrast ratio calculator). Clearly marked as sample data / in development.
- **Packages (`pricing.html`)** — Launch, Growth and Elevate, each with a quote request. No public prices.
- **Our approach (`approach.html`)** — Discover, Strategise, Create, Deliver, Evolve.
- **Inside-page styling** — `css/inside.css` and `js/inside.js`. The home page opening lives separately in `css/home.css` and `js/home.js`.
- **Work / Concept Portfolio (`work.html`, `js/work.js`)** — All 6 fictional concepts with Industry + Service filters and full briefs (challenge, approach, deliverables, measurement strategy). Every fictional project is clearly badged **Concept**.
- **Blog (`blog.html`, `website-cost.html`, `local-seo-checklist.html`, `automate-first.html`)** — Featured card, category filter, live search, reading progress bar, related articles, and `BlogPosting` JSON-LD.
- **Hardened Enquiry Workflow (`send.php`)** — Handles both `contact.html` and `build.html`, adds origin check, honeypot trap, IP rate limiting, duplicate guard, unique reference ID (`DTZ-YYYYMMDD-XXXX`), protected JSONL storage (`storage/enquiries.jsonl`), and dual email notifications. Never reports success unless accepted by storage or mail.

## Clearly Distinguished Status
| Feature | Status | Notes |
|---|---|---|
| Marketing site, 15 service pages, SEO, accessibility | Complete | Ready to upload to Hostinger `public_html` |
| Project Configurator (`build.html`) | Complete | Submits to `send.php`; falls back truthfully if PHP/mail unavailable |
| Detaillz Studio (`studio.html`) | Interactive Demo | Uses clearly labelled sample data; production app is in development |
| `detaillz-studio-simulator.html` | Not supplied | Missing from uploaded archives; replaced with expanded Studio demo |
| Email sending (`send.php`) | Requires config | Needs real `hello@detaillz.com` mailbox on live PHP host |
| Payments / Checkout | Not enabled | Deliberately deferred until merchant account & currency confirmed |
| Varien display font | Pending licence | Uses licensed `Days One` (OFL) fallback until Varien commercial licence is purchased |
| Legal pages (`privacy.html`, `terms.html`) | Template text | Requires legal review before live launch |
| Reviews / testimonials | Honest empty state | Zero fabricated reviews or client stats |

## Directory Structure
- `css/tokens.css` — Single source of truth for Brand Kit v3.0 design tokens
- `css/site.css` — Core layout, typography, header/mega-menu, mobile drawer, footer
- `css/features.css` — Hero ecosystem, bento showcase, Studio demo, configurator, pricing, blog
- `js/` — Modular vanilla JS + `three.min.js`
- `services/` — All seven areas of expertise with 15 service pages
- `img/brand/` — Official supplied Detaillz logo & Open Graph assets (never redrawn or modified)
- `config/config.example.php` & `.env.example` — Server configuration templates
- `storage/` — Protected folder for `enquiries.jsonl` and `ratelimit.json` (blocked via `.htaccess`)
- `docs/BRAND-AUDIT.md` — Audit of original site, Brand Kit v3.0 decisions & proposed items
- `docs/DEPLOYMENT.md` — Hostinger/Apache deployment checklist & configuration guide
- `scripts/` — Single-source-of-truth generator (`build.mjs`) and QA validator (`verify.mjs`)
