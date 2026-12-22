# Brand Audit, Design Decisions & Original Site Findings

## 1. Existing Project Audit (Baseline Backup: Git commit `1ef60f0`)
- **Original stack:** Static HTML, CSS, vanilla JS, Three.js (`three.min.js`), PHP (`send.php`), Apache `.htaccess`.
- **Architecture decision:** Preserved the zero-build static + PHP stack because it guarantees full Hostinger/cPanel compatibility, preserves existing URLs and SEO value, keeps JS light for fast LCP, and avoids unnecessary framework migration solely for visual effects.
- **Original issues identified & fixed:**
  1. Missing dedicated pages for each of the 12 services (previously anchored on a single page).
  2. `.htaccess` had `RedirectMatch 301 ^/services/.+$ /services.html`, which would break individual service pages — replaced with `RewriteCond %{REQUEST_FILENAME} !-f` so real pages serve and only unknown legacy paths redirect.
  3. Header nav lacked a grouped Services mega-menu (*Build it / Get found / Run smoother*).
  4. Mobile drawer close breakpoint in JS (`981px`) did not match CSS (`1024px`).
  5. Inline `style="font-size:..."` heading overrides across cards — replaced with clean token classes.
  6. Missing interactive Project Configurator (`build.html`).
  7. `work.html` lacked industry/service filters and full briefs for 3 of the 6 concept projects.
  8. `pricing.html` lacked a side-by-side comparison table and explicit exclusion notes.
  9. `studio.html` was a static tilted mock card rather than an interactive demonstration.
  10. `send.php` lacked rate limiting, duplicate guards, reference IDs, confirmation email, origin checks, and protected persistent enquiry logging.
  11. Missing `BreadcrumbList`, `Service`, and `WebSite` structured data across pages.
  12. `detaillz-studio-simulator.html` referenced in the brief was **not included** in the uploaded archives (`Detaillz-Website.zip`, `brand.zip`, `logo.zip`).

## 2. Brand Kit v3.0 — Proposed Items Flagged for Owner Approval
Per prompt §2, items marked **"Proposed"** in `Detaillz-Brand-Kit-v3.pdf` are implemented for consistency and flagged here rather than treated as formally approved:
1. **Mission, Vision, Values & Message Map (Kit p4):** Included on `about.html` and homepage positioning, explicitly badged `(proposed)` on `about.html`.
2. **Tint Ramps, Signature Gradient & Dark Roles (Kit p9):** Centralised in `css/tokens.css`.
3. **Icons, Photography & Motion Rules (Kit p13):** Lucide-style 24px 1.75px stroke outline icons, `150ms / 250ms / 400ms` transitions with `cubic-bezier(.19, 1, .22, 1)`, no endless loops on mobile, `prefers-reduced-motion` honoured.
4. **UI Kit Styling (Kit p15–p17):** Implemented in pure CSS tokens (16px cards, 10px controls, pill badges, word+shape statuses, 44px min touch targets).

## 3. Logo & Typography Compliance
- **Official logo files only:** Using supplied `img/brand/detaillz-horizontal-reversed.png` and `img/brand/detaillz-symbol-reversed.png` / `brand/detaillz-symbol.svg`. Zero redrawing, rotation, stretching, gradients, shadows or 3D transforms applied to the logo.
- **Heading font:** `Varien` requires a commercial licence from Sensatype before public use. Kept licensed **Days One (SIL OFL)** (`fonts/heading.woff2`) as the fallback alias `--font-head`. Weight 400 only (never fake-bolded).
- **Reading font:** Self-hosted `Inter` (`fonts/inter.woff2`, OFL).
- **Tagline consistency:** Standardised everywhere to **`Every detail, handled.`** (with comma, matching Brand Kit v3.0).

## 4. Honesty & Compliance
- **No fabricated reviews, ratings, client logos, staff names, offices, awards, revenue or conversion statistics.**
- **All 6 portfolio items clearly badged `Concept`.**
- **Studio workspace clearly badged `In development · Interactive demo` with `Sample data`.**
- **Published commercial terms preserved verbatim:** Starter `$500/mo`, Growth `$1,200/mo` (featured), Scale `$2,500/mo`, yearly `15% off`, one-off packages `$1,500 / $3,500 / $800 / $900 / $1,200 / $1,800`.
