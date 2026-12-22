// Work / Concept Portfolio Filters (Industry & Service)
{
  const items = [...document.querySelectorAll('[data-project]')];
  const live = document.querySelector('#work-count');
  let industry = 'all';
  let service = 'all';

  const apply = () => {
    let shown = 0;
    items.forEach(el => {
      const okInd = industry === 'all' || (el.dataset.industry || '').split(',').includes(industry);
      const okSvc = service === 'all' || (el.dataset.service || '').split(',').includes(service);
      const match = okInd && okSvc;
      el.hidden = !match;
      if (match) shown++;
    });
    if (live) {
      live.textContent = shown === items.length
        ? `Showing all ${shown} concept projects`
        : `Showing ${shown} of ${items.length} concept projects`;
    }
    const empty = document.querySelector('#work-empty');
    if (empty) empty.hidden = shown > 0;
  };

  document.querySelectorAll('[data-filter-industry]').forEach(btn => {
    btn.addEventListener('click', () => {
      industry = btn.dataset.filterIndustry;
      document.querySelectorAll('[data-filter-industry]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      apply();
    });
  });

  document.querySelectorAll('[data-filter-service]').forEach(btn => {
    btn.addEventListener('click', () => {
      service = btn.dataset.filterService;
      document.querySelectorAll('[data-filter-service]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      apply();
    });
  });

  const reset = document.querySelector('#work-reset');
  if (reset) {
    reset.addEventListener('click', () => {
      industry = 'all';
      service = 'all';
      document.querySelectorAll('[data-filter-industry],[data-filter-service]').forEach(b => {
        b.setAttribute('aria-pressed', String(b.dataset.filterIndustry === 'all' || b.dataset.filterService === 'all'));
      });
      apply();
    });
  }
}
