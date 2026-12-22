// Detaillz website behaviour. No libraries. Each block below is one component
// and only runs when its markup is on the page.
{
  const all = (sel, root = document) => [...root.querySelectorAll(sel)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const smooth = calm ? 'auto' : 'smooth';

  // ---- Header: border once scrolled, and the phone menu ----
  const top = document.querySelector('.top');
  if (top) {
    const menu = top.querySelector('.menu');
    const nav = top.querySelector('nav');
    // Over the dark home hero the bar stays clear until the hero has scrolled away.
    const onScroll = () => {
      const hero = top.classList.contains('over') && document.querySelector('.hero');
      const at = hero && hero.offsetParent ? hero.offsetHeight - top.offsetHeight - 8 : 8;
      top.classList.toggle('stuck', scrollY > at);
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    addEventListener('hashchange', () => requestAnimationFrame(onScroll));
    const setMenu = open => {
      top.classList.toggle('open', open);
      document.documentElement.classList.toggle('lock', open);
      menu.setAttribute('aria-expanded', open);
      menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (open) nav.querySelector('a').focus();
    };
    menu.addEventListener('click', () => setMenu(!top.classList.contains('open')));
    nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
    addEventListener('keydown', e => {
      if (!top.classList.contains('open')) return;
      if (e.key === 'Escape') { setMenu(false); menu.focus(); }
      // Keep keyboard focus inside the open menu.
      if (e.key === 'Tab') {
        const items = [menu, ...all('a', nav)];
        const i = items.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); items.at(-1).focus(); }
        else if (!e.shiftKey && i === items.length - 1) { e.preventDefault(); items[0].focus(); }
      }
    });
    matchMedia('(min-width: 981px)').addEventListener('change', e => { if (e.matches) setMenu(false); });
  }

  // ---- Scroll reveal: each marked block shows once as it enters the screen ----
  const marked = all('[data-r]');
  if (!calm && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: .12 });
    marked.forEach(el => io.observe(el));
    // Content reached by a link or a find-in-page is never left hidden.
    addEventListener('hashchange', () => marked.forEach(el => el.classList.add('in')));
  } else marked.forEach(el => el.classList.add('in'));

  // ---- 3D tilt: cards lean towards the pointer, at most 6 degrees ----
  if (!calm && matchMedia('(hover: hover)').matches) {
    const lean = (el, x, y, base = [0, 0], k = 12) => {
      el.style.setProperty('--ry', (base[1] + x * k).toFixed(2) + 'deg');
      el.style.setProperty('--rx', (base[0] - y * k * .75).toFixed(2) + 'deg');
    };
    for (const el of all('.tilt')) {
      el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); lean(el, (e.clientX - r.left) / r.width - .5, (e.clientY - r.top) / r.height - .5); });
      el.addEventListener('pointerleave', () => { el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); });
    }
    // The Studio interface turns with the pointer across its whole section.
    for (const d of all('.dash')) {
      const area = d.closest('section, header');
      area.addEventListener('pointermove', e => { const r = area.getBoundingClientRect(); lean(d, (e.clientX - r.left) / r.width - .5, (e.clientY - r.top) / r.height - .5, [10, -16], 16); });
      area.addEventListener('pointerleave', () => { d.style.removeProperty('--rx'); d.style.removeProperty('--ry'); });
    }
  }

  // ---- Plan prices: monthly or yearly (yearly saves 15%) ----
  for (const seg of all('.seg')) {
    const scope = seg.closest('section');
    seg.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      const yearly = b.dataset.bill === 'year';
      all('button', seg).forEach(x => x.setAttribute('aria-pressed', x === b));
      all('.amt', scope).forEach(a => {
        a.textContent = '$' + Math.round(a.dataset.month * (yearly ? .85 : 1)).toLocaleString('en-US');
        a.nextElementSibling.textContent = yearly ? 'per month, billed yearly' : 'per month';
      });
    });
  }

  // ---- Free estimate form, in two steps ----
  const form = document.querySelector('#estimate-form');
  if (form) {
    const [one, two] = all('fieldset', form);
    const err = all('.err', form);
    const bars = all('.progress i', form);
    const done = document.querySelector('#estimate-done');
    const show = step => {
      one.hidden = step !== 1; two.hidden = step !== 2;
      bars[1].classList.toggle('on', step === 2);
      (step === 1 ? one : two).querySelector('input').focus({ preventScroll: true });
      form.scrollIntoView({ block: 'start', behavior: smooth });
    };
    const picked = () => all('.opts input:checked', form).map(i => i.value);
    const preset = () => {
      const t = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
      if (t && t.matches('.opts input')) t.checked = true;
    };
    preset();
    addEventListener('hashchange', preset);

    form.querySelector('[data-next]').addEventListener('click', () => {
      if (!picked().length) { err[0].textContent = 'Pick at least one option so we know where to start.'; return; }
      err[0].textContent = '';
      show(2);
    });
    form.querySelector('.opts').addEventListener('change', () => { if (picked().length) err[0].textContent = ''; });
    two.addEventListener('input', e => { if (e.target.checkValidity()) { e.target.removeAttribute('aria-invalid'); err[1].textContent = ''; } });
    form.querySelector('[data-back]').addEventListener('click', () => show(1));

    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (!one.hidden) { form.querySelector('[data-next]').click(); return; }
      const bad = all('[required]', two).filter(i => {
        const no = !i.value.trim() || !i.checkValidity();
        i.setAttribute('aria-invalid', no);
        return no;
      });
      if (bad.length) {
        err[1].textContent = bad[0].type === 'email' && bad[0].value.trim() ? 'Check the email address. It should look like name@example.com.' : 'Add your name and email so we can reply.';
        bad[0].focus();
        return;
      }
      err[1].textContent = '';
      const btn = form.querySelector('[type=submit]');
      const label = btn.querySelector('span');
      btn.disabled = true; label.textContent = 'Sending…';
      const data = new FormData(form);
      const text = ['I need: ' + picked().join(', '), 'Name: ' + data.get('name'), 'Email: ' + data.get('email'),
        data.get('phone') && 'Phone: ' + data.get('phone'), data.get('business') && 'Business: ' + data.get('business'),
        data.get('message') && '\n' + data.get('message')].filter(Boolean).join('\n');
      let sent = false;
      try {
        const res = await fetch('send.php', { method: 'POST', body: data });
        sent = res.ok && (await res.json()).ok === true;
      } catch { /* no mail server here: fall through to the copy-and-email route */ }
      btn.disabled = false; label.textContent = 'Send my request';
      form.hidden = true; done.hidden = false;
      done.querySelector('[data-sent]').hidden = !sent;
      done.querySelector('[data-unsent]').hidden = sent;
      done.querySelector('.msg').textContent = text;
      done.querySelector('[data-mail]').href = 'mailto:hello@detaillz.com?subject=' + encodeURIComponent('Free estimate request') + '&body=' + encodeURIComponent(text);
      if (sent) form.reset();
      done.focus();
      done.scrollIntoView({ block: 'center', behavior: smooth });
    });
    done.querySelector('[data-copy]').addEventListener('click', async e => {
      const pre = done.querySelector('.msg');
      try { await navigator.clipboard.writeText(pre.textContent); e.currentTarget.textContent = 'Copied'; }
      catch { getSelection().selectAllChildren(pre); e.currentTarget.textContent = 'Selected, now copy it'; }
    });
    done.querySelector('[data-edit]').addEventListener('click', () => { done.hidden = true; form.hidden = false; show(2); });
  }
}
