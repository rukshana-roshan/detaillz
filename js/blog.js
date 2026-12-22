// Blog Category Filter & Search
{
  const cards = [...document.querySelectorAll('[data-article-cat]')];
  const search = document.querySelector('#blog-search');
  const live = document.querySelector('#blog-count');
  let cat = 'all';

  if (cards.length) {
    const apply = () => {
      const q = (search?.value || '').trim().toLowerCase();
      let shown = 0;
      cards.forEach(card => {
        const okCat = cat === 'all' || card.dataset.articleCat === cat;
        const okQ = !q || card.textContent.toLowerCase().includes(q);
        const show = okCat && okQ;
        card.hidden = !show;
        if (show) shown++;
      });
      if (live) live.textContent = `Showing ${shown} article${shown === 1 ? '' : 's'}`;
      const empty = document.querySelector('#blog-empty');
      if (empty) empty.hidden = shown > 0;
    };

    document.querySelectorAll('[data-blog-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        cat = btn.dataset.blogFilter;
        document.querySelectorAll('[data-blog-filter]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        apply();
      });
    });

    if (search) search.addEventListener('input', apply);
  }
}
