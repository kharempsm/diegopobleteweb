(() => {
  const nav = document.querySelector('.portfolio-nav');
  const toggle = nav.querySelector('button');
  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';
  const setOpen = open => toggle.setAttribute('aria-expanded', String(open));
  toggle.addEventListener('click', () => setOpen(!isOpen()));
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target)) setOpen(false);
  });
  nav.addEventListener('focusout', event => {
    if (!nav.contains(event.relatedTarget)) setOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && isOpen()) {
      event.stopPropagation();
      setOpen(false);
      toggle.focus();
    }
  }, true);

  // The presentation already has human-written translations. Use the same
  // language preference as menu.js without translating the diagram twice.
  const language = document.getElementById('language');
  const spanish = () => document.documentElement.lang === 'es';
  const labels = document.querySelectorAll('.portfolio-nav [data-es], .desktop-notice [data-es]');
  for (const label of labels) label.dataset.en = label.textContent;
  function syncLabels() {
    const lang = spanish() ? 'es' : 'en';
    for (const label of labels) label.textContent = label.dataset[lang];
    nav.setAttribute('aria-label', spanish() ? 'Portafolio' : 'Portfolio');
  }
  const preferSpanish = /(?:^|;\s*)googtrans=\/en\/es(?:;|$)/.test(document.cookie);
  if (spanish() !== preferSpanish) language.click();
  syncLabels();
  language.addEventListener('click', () => {
    syncLabels();
    if (spanish()) {
      document.cookie = 'googtrans=/en/es; path=/; SameSite=Lax';
    } else {
      document.cookie = 'googtrans=; Max-Age=0; path=/; SameSite=Lax';
      document.cookie = 'googtrans=; Max-Age=0; path=/; domain=' + location.hostname;
    }
  });

  const mobile = matchMedia('screen and (max-width: 760px), screen and (max-height: 500px) and (pointer: coarse)');
  function syncAvailability() {
    const shell = document.getElementById('shell');
    const detail = document.getElementById('detail');
    if (mobile.matches && detail.open) detail.close();
    shell.inert = mobile.matches;
    detail.inert = mobile.matches;
  }
  mobile.addEventListener('change', syncAvailability);
  syncAvailability();

  // A query parameter avoids jumping to a button with the same ID on mobile.
  const view = new URLSearchParams(location.search).get('view');
  const modes = { career: 'career', validation: 'qa', lab: 'lab' };
  if (Object.hasOwn(modes, view)) {
    document.getElementById(modes[view]).click();
  } else if (view) {
    const routes = document.querySelectorAll('#routes [data-route]');
    Array.from(routes).find(button => button.dataset.route === view)?.click();
  }

  // Keep a copyable URL without adding a browser history entry per interaction.
  if (location.protocol.startsWith('http')) {
    new MutationObserver(() => {
      const url = new URL(location.href);
      const { mode, view } = document.body.dataset;
      const selected = mode === 'base' ? view : (mode === 'qa' ? 'validation' : mode);
      if (selected && selected !== 'all') url.searchParams.set('view', selected);
      else url.searchParams.delete('view');
      if (url.href !== location.href) history.replaceState(history.state, '', url);
    }).observe(document.body, { attributeFilter: ['data-mode', 'data-view'] });
  }

  // Keep touch scrolling and add explicit controls for the wide diagram.
  const viewport = document.getElementById('viewport');
  const pager = document.createElement('div');
  pager.className = 'map-pager';
  pager.innerHTML = '<button type="button" aria-controls="viewport">←</button><span></span><button type="button" aria-controls="viewport">→</button>';
  viewport.before(pager);
  const [back, hint, next] = pager.children;
  function updatePager() {
    const max = viewport.scrollWidth - viewport.clientWidth;
    pager.hidden = max < 2;
    back.disabled = viewport.scrollLeft < 1;
    next.disabled = viewport.scrollLeft >= max - 1;
  }
  function labelPager() {
    hint.textContent = spanish() ? 'Desliza para explorar el mapa' : 'Swipe to explore the map';
    back.setAttribute('aria-label', spanish() ? 'Mover mapa a la izquierda' : 'Scroll map left');
    next.setAttribute('aria-label', spanish() ? 'Mover mapa a la derecha' : 'Scroll map right');
  }
  function pan(direction) {
    const columns = document.querySelectorAll('#columns .col');
    const spacing = columns[1]?.getBoundingClientRect().left - columns[0]?.getBoundingClientRect().left
      || viewport.clientWidth * 0.8;
    const step = Math.max(1, Math.floor(viewport.clientWidth / spacing)) * spacing;
    viewport.scrollBy({
      left: direction * step,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    });
  }
  back.onclick = () => pan(-1);
  next.onclick = () => pan(1);
  viewport.addEventListener('scroll', updatePager, { passive: true });
  const resize = new ResizeObserver(updatePager);
  resize.observe(viewport);
  resize.observe(document.getElementById('map'));
  language.addEventListener('click', labelPager);
  labelPager();
  updatePager();
})();
