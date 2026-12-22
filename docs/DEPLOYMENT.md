# Production Deployment Guide & Launch Checklist

## 1. Hostinger / Apache Deployment (Recommended)
1. **Back up the current live site** before uploading.
2. Upload the public website files to `public_html/`:
   - All `*.html` pages, `services/`, `css/`, `js/`, `img/`, `fonts/`, `brand/`, `favicon.ico`, `robots.txt`, `sitemap.xml`, `.htaccess`, `send.php`, `storage/` (keep `storage/.htaccess`!).
   - Do **not** upload `.git/`, `scripts/`, `docs/` or `config/config.example.php` (if you create `config/config.php`, keep it outside public access via `.htaccess` rule already included).
3. Verify external portal/catalogue/booking links still resolve:
   - `https://detaillz.com/portal/`
   - `https://detaillz.com/catalogue/`
   - `https://detaillz.com/book/`
4. Configure email delivery:
   - Create/verify the real mailbox `hello@detaillz.com` in Hostinger Email.
   - Ensure SPF, DKIM and DMARC DNS records are active for `detaillz.com`.
   - Copy `config/config.example.php` to `config/config.php` and set `to_email` and `from_email`.
   - Test both `contact.html` and `build.html` end-to-end and verify:
     - JSON returns `{ "ok": true, "ref": "DTZ-..." }`
     - Agency notification arrives at `hello@detaillz.com`
     - Customer confirmation arrives in inbox (not spam)
     - `storage/enquiries.jsonl` logs the entry and returns `403` if visited directly in a browser!

## 2. Optional Future Upgrades
- **Transactional SMTP / API Email (Resend / Postmark / Brevo):** Recommended if PHP `mail()` deliverability varies.
- **Database / Supabase / n8n Webhook:** Add credentials strictly server-side using `.env.example` variable names.
- **Online Payments (Stripe):** Only enable after confirming merchant account, supported country, currency and commercial terms. Start in sandbox (`sk_test_...`).

## 3. Pre-Launch Owner Checklist
- [ ] Purchase commercial licence for **Varien** from Sensatype (or formally keep **Days One** OFL).
- [ ] Approve or adjust Brand Kit v3.0 **Proposed** items (mission, vision, values, motion, UI kit).
- [ ] Review `privacy.html` and `terms.html` with legal counsel (especially after adding analytics or payments).
- [ ] Confirm one-business-day response SLA wording.
- [ ] Supply real phone number / WhatsApp Business number if desired (currently omitted to avoid placeholders).
- [ ] Verify `https://www.detaillz.com/brand/detaillz-symbol.svg` returns HTTP 200 (referenced in JSON-LD).
- [ ] Run Google Lighthouse on live HTTPS URL (targets: Performance 90+, Accessibility 95+, SEO 95+, LCP < 2.5s mobile / 0.8s stretch goal, CLS < 0.1, INP < 200ms).
- [ ] Submit `https://www.detaillz.com/sitemap.xml` in Google Search Console.
- [ ] Replace concept portfolio projects and "no reviews yet" state only with authorised real client work/testimonials.
