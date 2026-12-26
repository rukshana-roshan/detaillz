// Quick 2-Step Estimate Form (contact.html)
// Integrates cleanly with send.php and distinguishes genuine acceptance from unconfigured mail/offline mode.
{
  const form = document.querySelector('#estimate-form');
  if (form) {
    const all = (s, r = document) => [...r.querySelectorAll(s)];
    const [one, two] = all('fieldset', form);
    const err = all('.err', form);
    const bars = all('.progress i', form);
    const done = document.querySelector('#estimate-done');
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const smooth = calm ? 'auto' : 'smooth';
    let submitting = false;

    const show = step => {
      one.hidden = step !== 1;
      two.hidden = step !== 2;
      bars[1].classList.toggle('on', step === 2);
      const target = (step === 1 ? one : two).querySelector('input');
      if (target) target.focus({ preventScroll: true });
      form.scrollIntoView({ block: 'start', behavior: smooth });
    };

    const picked = () => all('.opts input:checked', form).map(i => i.value);

    // Preselect from URL hash (#need-website) or query string (?service=websites&plan=growth)
    const preset = () => {
      const hashId = location.hash.length > 1 ? location.hash.slice(1) : '';
      if (hashId) {
        const el = document.getElementById(hashId);
        if (el && el.matches('.opts input')) el.checked = true;
      }
      const sp = new URLSearchParams(location.search);
      const map = {
        branding: 'need-branding', 'media-production': 'need-branding', 'social-media': 'need-social',
        'digital-marketing': 'need-marketing', seo: 'need-marketing', strategy: 'need-marketing',
        websites: 'need-website', ecommerce: 'need-website', 'mobile-apps': 'need-website',
        'web-hosting': 'need-technology', domains: 'need-technology', automation: 'need-technology',
        'artificial-intelligence': 'need-technology', 'tech-consulting': 'need-technology', 'technology-support': 'need-technology'
      };
      const svc = sp.get('service');
      if (svc && map[svc]) {
        const el = document.getElementById(map[svc]);
        if (el) el.checked = true;
      }
      const pack = { launch: 'Launch', growth: 'Growth', elevate: 'Elevate' }[sp.get('package')];
      const msg = form.querySelector('#est-message');
      if (pack && msg && !msg.value) msg.value = `I’m interested in the ${pack} package.\n`;
    };
    preset();
    addEventListener('hashchange', preset);

    form.querySelector('[data-next]').addEventListener('click', () => {
      if (!picked().length) {
        err[0].textContent = 'Pick at least one option so we know where to start.';
        return;
      }
      err[0].textContent = '';
      show(2);
    });
    form.querySelector('.opts').addEventListener('change', () => {
      if (picked().length) err[0].textContent = '';
    });
    two.addEventListener('input', e => {
      if (e.target.checkValidity()) {
        e.target.removeAttribute('aria-invalid');
        err[1].textContent = '';
      }
    });
    form.querySelector('[data-back]').addEventListener('click', () => show(1));

    const sendBtn = form.querySelector('[type="submit"]');
    const sendLabel = sendBtn.querySelector('span');
    let lastData = null;

    const doSubmit = async () => {
      if (submitting) return;
      submitting = true;
      sendBtn.disabled = true;
      sendLabel.textContent = 'Sending…';
      err[1].textContent = '';

      const data = new FormData(form);
      data.append('source', 'contact_quick');
      // The server keeps name, contact details, needs and message, so the budget travels in the message
      const note = (data.get('message') || '').trim();
      data.set('message', 'Estimated budget (USD): ' + data.get('budget') + (note ? '\n\n' + note : ''));
      data.delete('budget');
      lastData = data;
      const summary = [
        'I need: ' + picked().join(', '),
        'Name: ' + data.get('name'),
        'Email: ' + data.get('email'),
        data.get('phone') && 'Phone / WhatsApp: ' + data.get('phone'),
        data.get('business') && 'Business: ' + data.get('business'),
        data.get('message') && '\n' + data.get('message')
      ].filter(Boolean).join('\n');

      let accepted = false;
      let ref = '';
      let serverMsg = '';
      try {
        const res = await fetch('send.php', { method: 'POST', body: data, headers: { 'Accept': 'application/json' } });
        const json = await res.json().catch(() => ({}));
        if (res.ok && json.ok === true) {
          accepted = true;
          ref = json.ref || '';
          serverMsg = json.message || '';
        } else {
          serverMsg = json.message || 'We could not send your request automatically right now.';
        }
      } catch {
        serverMsg = 'Our request server is not reachable from this preview environment.';
      }

      submitting = false;
      sendBtn.disabled = false;
      sendLabel.textContent = 'Send enquiry';

      form.hidden = true;
      done.hidden = false;
      done.querySelector('[data-sent]').hidden = !accepted;
      done.querySelector('[data-unsent]').hidden = accepted;
      if (accepted) {
        const refEl = done.querySelector('[data-ref]');
        if (refEl) {
          refEl.textContent = ref ? 'Reference: ' + ref : 'Request received';
          refEl.hidden = !ref;
        }
        form.reset();
      } else {
        const reason = done.querySelector('[data-reason]');
        if (reason) reason.textContent = serverMsg;
      }
      done.querySelector('.msg').textContent = summary;
      done.querySelector('[data-mail]').href = 'mailto:hello@detaillz.com?subject=' + encodeURIComponent('Project enquiry') + '&body=' + encodeURIComponent(summary);
      done.focus();
      done.scrollIntoView({ block: 'center', behavior: smooth });
    };

    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!one.hidden) { form.querySelector('[data-next]').click(); return; }
      const bad = all('[required]', two).filter(i => {
        const invalid = !i.value.trim() || !i.checkValidity();
        i.setAttribute('aria-invalid', String(invalid));
        return invalid;
      });
      if (bad.length) {
        err[1].textContent = bad[0].type === 'email' && bad[0].value.trim()
          ? 'Check the email address. It should look like name@example.com.'
          : 'Add your name and email so we can reply.';
        bad[0].focus();
        return;
      }
      doSubmit();
    });

    done.querySelector('[data-copy]').addEventListener('click', async e => {
      const pre = done.querySelector('.msg');
      try {
        await navigator.clipboard.writeText(pre.textContent);
        e.currentTarget.textContent = 'Copied';
      } catch {
        getSelection().selectAllChildren(pre);
        e.currentTarget.textContent = 'Selected — press Ctrl+C';
      }
    });
    done.querySelector('[data-retry]')?.addEventListener('click', () => {
      done.hidden = true;
      form.hidden = false;
      if (lastData) doSubmit();
    });
    done.querySelector('[data-edit]').addEventListener('click', () => {
      done.hidden = true;
      form.hidden = false;
      show(2);
    });
  }
}
