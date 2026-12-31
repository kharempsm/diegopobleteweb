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
      if (guide.open) return;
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

  // Keep the guide in the portfolio integration, outside the exported presentation.
  const choose = (es, en) => spanish() ? es : en;
  const compass = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="m16.5 7.5-2.8 6.2-6.2 2.8 2.8-6.2Z"/><circle cx="12" cy="12" r=".8" fill="currentColor"/></svg>';
  const launch = document.createElement('button');
  launch.type = 'button';
  launch.id = 'tour-start';
  launch.className = 'tool';
  launch.setAttribute('aria-haspopup', 'dialog');
  launch.setAttribute('aria-controls', 'map-tour');
  launch.innerHTML = compass + '<span></span>';
  document.querySelector('#shell .tools').prepend(launch);
  function labelTour() {
    launch.lastChild.textContent = choose('Tour guiado', 'Take a tour');
    launch.title = choose('Recorre el mapa paso a paso', 'Explore the map step by step');
  }
  language.addEventListener('click', labelTour);
  labelTour();

  function tourSteps() {
    const t = choose;
    return [
      {
        target: '#gov', color: '#ffc16b', name: t('Gobierno de datos', 'Data governance'),
        title: t('¿Qué cuenta como una venta?', 'What counts as a sale?'),
        text: t('Imagina que alguien ve un anuncio y compra. Antes de lanzar la campaña, acuerdo con el equipo qué confirma la venta, dónde se guarda y qué datos podemos usar.',
                'Imagine someone sees an ad and buys something. Before launch, I agree with the team on what confirms the sale, where we record it and what data we can use.'),
        hint: t('«Ver reglas» reúne esos acuerdos. Puedes saltar a cualquier paso desde el menú de arriba.', '“View rules” shows those standards. Jump to any step using the menu above.')
      },
      {
        column: 1, name: t('Canales', 'Channels'),
        title: t('¿Dónde empezó la compra?', 'Where did the purchase start?'),
        text: t('La persona puede llegar por un anuncio, un correo o un mensaje. Identifico el canal y la campaña para saber qué la trajo hasta aquí.',
                'A person might arrive through an ad, an email or a message. I identify the channel and campaign so I can trace the visit back to its source.'),
        hint: t('Fuera del tour, pasa el cursor por una tarjeta para seguir sus flechas o ábrela para ver un ejemplo.', 'When exploring on your own, hover over a card to follow its arrows or open it for an example.')
      },
      {
        target: '#linkPolicy', color: '#8acaff', name: t('Enlaces de campaña', 'Campaign links'),
        title: t('Un enlace, dos destinos', 'One link, two destinations'),
        text: t('Un clic puede abrir la oferta en la app instalada o en la web. Compruebo que en ambos destinos se conserve el origen de la visita.',
                'A click can open the offer in the installed app or on the website. I check that both destinations retain the campaign that brought the visitor there.'),
        hint: t('«Ver ejemplo» permite probar el enlace en web, iOS y Android.', 'Use “View example” to try the link on the web, iOS and Android.')
      },
      {
        column: 2, name: t('Experiencia', 'Experience'),
        title: t('Del primer clic a la compra', 'From first click to purchase'),
        text: t('Los embudos muestran el camino en la web y la app. Si muchas personas agregan un producto al carrito y pocas pagan, sé dónde investigar.',
                'The funnels show the steps on the website and in the app. If many people add a product to the cart but few pay, I know where to investigate.'),
        hint: t('El consentimiento indica qué podemos medir en cada entorno.', 'Consent determines what we can measure in each setting.')
      },
      {
        column: 3, name: t('Medición', 'Measurement'),
        title: t('Una compra se cuenta una vez', 'Count each purchase once'),
        text: t('El navegador y el servidor pueden informar la misma compra. Comparo sus identificadores para evitar duplicados. En la app también reviso qué campaña llevó a la instalación.',
                'The browser and server can both report the same purchase. I compare their IDs to prevent double counting. In the app, I also check which campaign led to the install.'),
        hint: t('Las flechas muestran cómo viaja cada dato.', 'The arrows show where each piece of information goes.')
      },
      {
        column: 4, name: t('Resultados', 'Outcomes'),
        title: t('¿Y si la venta ocurre en tienda?', 'What if the sale happens in a store?'),
        text: t('Una persona puede descubrir la oferta en internet y pagar en caja. También puede cerrar la compra con un vendedor. Recupero el registro de esa venta y la hora en que ocurrió.',
                'Someone might find an offer online and pay in a store, or close a deal with a salesperson. I use the sales record to capture what actually sold and when.'),
        hint: t('El filtro «Offline» muestra ambos orígenes.', 'The “Offline” filter lets you explore both sources.')
      },
      {
        column: 5, name: t('Datos y analítica', 'Data & analytics'),
        title: t('¿Coinciden los datos con las ventas?', 'Do the numbers match actual sales?'),
        text: t('Comparo lo que registró la web o la app con los pedidos confirmados. Así detecto compras duplicadas, ventas que faltan y diferencias de importe.',
                'I compare website and app events with confirmed orders. That helps me spot duplicates, missing sales and differences in order value.'),
        hint: t('«Monitoreo» muestra cómo reviso un envío a una plataforma de anuncios.', '“Monitoring” shows how I check a signal sent to an ad platform.')
      },
      {
        column: 6, name: t('Activación', 'Activation'),
        title: t('¿Qué cambia después de comprar?', 'What changes after a purchase?'),
        text: t('Con la venta confirmada, puedo ajustar la inversión en anuncios, detener un recordatorio de carrito y mostrar al equipo qué parte del recorrido conviene mejorar.',
                'Once the sale is confirmed, I can adjust ad spend, stop a cart reminder and show the team where to improve the buying experience.'),
        hint: t('Cada tarjeta representa una decisión diferente.', 'Each card represents a different decision.')
      },
      {
        target: '#loop', name: t('Optimización continua', 'Continuous optimization'),
        title: t('Por eso las flechas vuelven al inicio', 'Why the arrows loop back'),
        text: t('Uso lo aprendido para cambiar el anuncio, ajustar un mensaje o simplificar el pago. Después vuelvo a medir para saber si la experiencia mejoró.',
                'I use what we learned to change an ad, adjust a message or simplify checkout. Then I measure again to see whether the experience improved.'),
        hint: t('Abre esta barra para ver quién toma cada decisión.', 'Open this bar to see who acts on each finding.')
      },
      {
        target: '.controls', also: ['#destinations'], preview: 'email', name: t('Filtros y búsqueda', 'Filters and search'),
        title: t('Sigue un solo recorrido', 'Follow one journey'),
        text: t('Aquí elegí Email. Las flechas muestran cómo un mensaje puede llevar a la web o la app. Prueba otros filtros y usa «Vista completa» para volver a ver todo.',
                'Here I selected Email. The arrows show how a message can lead to the website or app. Try another filter or choose “Full view” to bring everything back.'),
        hint: t('Puedes elegir el destino o buscar una tarjeta por nombre en «Buscar nodos».', 'Choose a destination or search for a card by name in “Find nodes”.'),
        action: t('Solo app', 'App only'), undo: t('Ambos destinos', 'Both destinations'),
        change: active => { destination = active ? 'mobile' : 'both'; }
      },
      {
        target: '#play', also: ['#language', '#full', '.zoom'], name: t('Controles del mapa', 'Map controls'),
        title: t('Explora a tu ritmo', 'Explore at your own pace'),
        text: t('Puedes pausar las flechas, cambiar de idioma o usar la pantalla completa. Los botones + y − acercan y alejan el mapa. «Ajustar» recupera el tamaño inicial.',
                'Pause the flow, switch languages or go full screen. Use + and − to zoom in and out. “Fit” returns the map to its original size.'),
        hint: t('Las flechas del teclado también te permiten avanzar y retroceder en el tour.', 'You can also use the left and right arrow keys to move through this tour.')
      },
      {
        target: '#qa', also: ['#mode'], preview: 'qa', name: t('Validaciones', 'Validation'),
        title: t('Cómo detecto un error', 'How I spot a tracking error'),
        text: t('En esta simulación, la misma compra llega con dos identificadores. Si no lo detectamos, una campaña podría recibir crédito por dos ventas.',
                'In this simulation, one purchase arrives with two different IDs. If we miss the mismatch, a campaign could get credit for two sales.'),
        hint: t('Compara los identificadores en los pasos 3 y 4 del ejemplo.', 'Compare the IDs in steps 3 and 4 of the example.'),
        action: t('Corregir error', 'Fix error'), undo: t('Simular error', 'Simulate error'),
        change: active => { fail = !active; },
        result: t('El navegador y el servidor ya comparten el identificador E-317. Ahora puedo comprobar que el destino cuente una sola compra.',
                  'The browser and server now share the ID E-317. I can check that the destination counts just one purchase.')
      },
      {
        target: '#lab', also: ['#labBar', '#mode'], preview: 'lab', color: '#c6a7ff', name: t('Laboratorio', 'Lab'),
        title: t('¿Un paso menos ayuda a comprar?', 'Would one fewer step help?'),
        text: t('Aquí comparo el formulario de pago con una versión más corta. Miro cuántas personas compran y si aumentan los errores antes de decidir qué versión usar.',
                'Here I compare the checkout form with a shorter version. I look at how many people buy and whether errors increase before choosing a version.'),
        hint: t('El laboratorio simula pruebas en campañas, web y app.', 'The lab simulates campaign, website and app experiments.'),
        action: t('Ver resultado', 'See result'), undo: t('Ver prueba', 'See test'),
        change: active => { phase = active ? 2 : 0; },
        result: t('En esta simulación, la compra sube del 8 % al 9 % con el formulario corto. Los errores se mantienen en el 1 %. Revisaría si la mejora se sostiene antes de extender el cambio.',
                  'In this simulation, the shorter form lifts purchases from 8% to 9%. Errors stay at 1%. I would check that the improvement holds before rolling it out.')
      },
      {
        target: '#career', also: ['#careerBar', '#mode'], preview: 'career', color: '#93cdff', name: t('Trayectoria', 'Career'),
        title: t('Dónde lo he aplicado', 'Where I’ve done this'),
        text: t('En LATAM Airlines y LATAM Pass automaticé la creación de etiquetas. El plazo de entrega por etiqueta pasó de dos días hábiles a unos 20–30 minutos.',
                'At LATAM Airlines and LATAM Pass, I automated tag creation. Delivery time per tag went from two business days to about 20–30 minutes.'),
        hint: t('La trayectoria se puede filtrar por empresa, área o caso.', 'Filter my experience by company, area or case.'),
        action: t('Ver Cardif', 'See Cardif'), undo: t('Ver LATAM', 'See LATAM'),
        change: active => { jobIndex = active ? 1 : 0; },
        result: t('En BNP Paribas Cardif lideré a cuatro especialistas de medios y conversión. Al incorporar una nueva opción de pago, la conversión del checkout aumentó cerca del 12 %.',
                  'At BNP Paribas Cardif I led four media and conversion specialists. Checkout conversion rose by about 12% after we introduced a new payment option.')
      },
      {
        name: t('Mi forma de trabajar', 'How I work'),
        title: t('Qué hago con lo que medimos', 'How I use what we measure'),
        text: t('Primero compruebo que los datos reflejen ventas reales. Después trabajo con marketing, producto y tecnología para decidir dónde invertir, qué automatizar y qué hacer más fácil para el cliente.',
                'I start by checking that the data reflects real sales. Then I work with marketing, product and engineering to decide where to invest, what to automate and how to make buying easier.'),
        hint: t('Puedes volver a abrir el tour cuando quieras.', 'You can take this tour again at any time.')
      }
    ];
  }

  const guide = document.createElement('dialog');
  guide.id = 'map-tour';
  guide.setAttribute('aria-labelledby', 'tour-title');
  guide.setAttribute('aria-describedby', 'tour-copy');
  guide.innerHTML = `
    <svg class="tour-shade" aria-hidden="true">
      <defs><mask id="tour-cutouts"><rect width="100%" height="100%" fill="white"/><g fill="black"></g></mask></defs>
      <rect width="100%" height="100%" fill="#020713" opacity=".76" mask="url(#tour-cutouts)"/>
      <g class="tour-outlines" fill="none" stroke-width="1.5"></g>
    </svg>
    <section class="tour-card">
      <div class="tour-head">
        ${compass}
        <label class="tour-picker"><span></span><select></select></label>
        <button type="button" class="tour-close">×</button>
      </div>
      <div class="tour-progress"><i></i></div>
      <div aria-live="polite" aria-atomic="true">
        <h2 id="tour-title"></h2>
        <p id="tour-copy"></p>
        <p class="tour-hint"></p>
      </div>
      <div class="tour-actions">
        <button type="button" class="tour-prev"></button>
        <button type="button" class="tour-try" hidden></button>
        <button type="button" class="tour-next" autofocus></button>
      </div>
    </section>`;
  document.body.append(guide);
  const card = guide.querySelector('.tour-card');
  const picker = card.querySelector('select');
  const previous = card.querySelector('.tour-prev');
  const tryIt = card.querySelector('.tour-try');
  const forward = card.querySelector('.tour-next');
  const close = card.querySelector('.tour-close');
  const controls = document.querySelector('#shell .controls');
  const search = document.getElementById('find');
  let steps, index, saved, scene, frameId;

  // These are the presentation's own controls. Preview them without firing user
  // clicks or rewriting a shared URL, then restore the visitor's exact example.
  function rememberView() {
    return {
      mode, route, destination, zoom, qaCase, step, fail, test, phase, jobIndex, discipline, project,
      query: search.value, left: viewport.scrollLeft, top: viewport.scrollTop,
      filters: controls.scrollLeft, pageX: window.scrollX, pageY: window.scrollY
    };
  }

  function setScene(preview = 'map') {
    if (scene === preview) return;
    scene = preview;
    focusId = '';
    mode = 'base';
    route = 'all';
    destination = 'both';
    if (preview === 'email') route = 'email';
    if (preview === 'qa') {
      mode = 'qa';
      qaCase = traces.findIndex(item => item.mediaSignal);
      route = traces[qaCase].route;
      step = traces[qaCase].bad;
      fail = true;
    }
    if (preview === 'lab') {
      mode = 'lab';
      test = labTargets.indexOf('site');
      phase = 0;
    }
    if (preview === 'career') {
      mode = 'career';
      jobIndex = 0;
      discipline = 'all';
      project = -1;
    }
    current();
    controls.scrollLeft = 0;
  }

  function finish() {
    if (!guide.open) return;
    cancelAnimationFrame(frameId);
    guide.close();
    scene = null;
    const state = saved;
    ({ mode, route, destination, qaCase, step, fail, test, phase, jobIndex, discipline, project } = state);
    adjustZoom(state.zoom);
    current();
    search.value = state.query;
    if (!mobile.matches) launch.focus({ preventScroll: true });
    window.scrollTo(state.pageX, state.pageY);
    requestAnimationFrame(() => {
      if (guide.open) return;
      viewport.scrollTo(state.left, state.top);
      controls.scrollLeft = state.filters;
    });
  }

  function showStep(number) {
    index = number;
    const item = steps[index];
    setScene(item.preview);
    guide.dataset.focus = item.column ? 'column' : item.preview || 'map';
    picker.value = String(index);
    card.querySelector('.tour-picker span').textContent =
      String(index + 1).padStart(2, '0') + ' / ' + steps.length + '   ·   ' + item.name;
    card.querySelector('.tour-progress i').style.width = (index + 1) / steps.length * 100 + '%';
    card.querySelector('h2').textContent = item.title;
    card.querySelector('#tour-copy').textContent = item.text;
    card.querySelector('.tour-hint').textContent = item.hint;
    tryIt.hidden = !item.action;
    tryIt.textContent = item.action || '';
    tryIt.setAttribute('aria-pressed', 'false');
    previous.disabled = index === 0;
    forward.textContent = index === steps.length - 1 ? choose('Finalizar', 'Finish') : choose('Siguiente →', 'Next →');
    if ((previous.disabled && document.activeElement === previous) || document.activeElement === tryIt) forward.focus({ preventScroll: true });
    card.scrollTop = 0;
    // A compact layout changes the map height. Draw it before measuring the last card.
    if (item.column || item.target === '#loop') schedule();
    positionSoon();
  }

  function positionSoon() {
    cancelAnimationFrame(frameId);
    frameId = requestAnimationFrame(() => {
      if (!guide.open) return;
      if (mobile.matches) return finish();
      const item = steps[index];
      if (scene === 'email') {
        card.querySelector('.tour-hint').textContent = search.getClientRects().length ? item.hint :
          choose('Desliza el mapa para recorrer las columnas.', 'Swipe across the map to explore its columns.');
      }
      const column = item.column && document.querySelector('#columns .col:nth-child(' + item.column + ')');
      const target = column || (item.target && document.querySelector(item.target));
      const color = column ? getComputedStyle(column).getPropertyValue('--c') : item.color || '#66e5d3';
      guide.style.setProperty('--tour-color', color);
      // Scroll the real diagram so that the same column is visible on narrow laptops.
      if (column || item.target === '#loop') {
        const view = viewport.getBoundingClientRect();
        const rect = target.getBoundingClientRect();
        const offset = column ? (item.column <= 3 ? 18 : view.width - rect.width - 18) : (view.width - rect.width) / 2;
        if (view.width < viewport.scrollWidth) viewport.scrollLeft += rect.left - view.left - offset;
        viewport.scrollTop = column ? 0 : viewport.scrollHeight;
      } else if (scene === 'map' || scene === 'email') {
        viewport.scrollTo(0, 0);
      }
      if (target && guide.clientHeight < document.body.scrollHeight) {
        const bottom = item.target === '#loop' || item.preview && item.preview !== 'email';
        window.scrollTo(0, bottom ? document.body.scrollHeight : column ? viewport.offsetTop - 12 : 0);
      }
      const bounds = [];
      if (target) {
        const box = target.getBoundingClientRect();
        if (column) {
          const clip = viewport.getBoundingClientRect();
          const last = Math.max(...Array.from(column.querySelectorAll('.node'), n => n.getBoundingClientRect().bottom));
          bounds.push({ left: box.left - 10, right: box.right + 10,
            top: Math.max(clip.top + 1, box.top), bottom: Math.min(clip.bottom - 1, last + 10) });
        } else {
          bounds.push(box);
        }
      }
      for (const selector of item.also || []) {
        const el = document.querySelector(selector);
        if (el?.getClientRects().length) bounds.push(el.getBoundingClientRect());
      }
      placeCard(bounds, column);
    });
  }

  function placeCard(bounds, column) {
    const w = guide.clientWidth, h = guide.clientHeight;
    const gap = 22, margin = 14;
    const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
    let boxes = bounds.map(rect => ({
      l: Math.max(3, rect.left - 4), r: Math.min(w - 3, rect.right + 4),
      t: Math.max(3, rect.top - 4), b: Math.min(h - 3, rect.bottom + 4)
    })).filter(box => box.r > box.l && box.b > box.t);
    const cw = card.offsetWidth, ch = card.offsetHeight;
    if (scene === 'email' && boxes.length > 1) {
      boxes[0].b = boxes[1].b;
      boxes.length = 1;
    }
    if (boxes.length > 1 && boxes.at(-1).t - boxes[boxes.length - 2].b < ch + 12) {
      // On short displays, prioritize the live result over the toolbar.
      boxes = [boxes.at(-1)];
    }
    // Keep the email arrow and its two possible destinations visible during the demo.
    const outlines = boxes.slice();
    if (scene === 'email') {
      const source = document.getElementById('email').getBoundingClientRect();
      const site = document.getElementById('site').getBoundingClientRect();
      const app = document.getElementById('mobile').getBoundingClientRect();
      const view = viewport.getBoundingClientRect();
      if (app.right + cw + gap + margin < w) {
        outlines.push({ l: source.left - 7, r: app.right + 7, t: (destination === 'mobile' ? source : site).top - 5, b: Math.min(view.bottom, app.bottom + 5) });
      }
    }
    const holes = outlines.map(({ l, r, t, b }) =>
      `<rect x="${l}" y="${t}" width="${r - l}" height="${b - t}" rx="11"/>`).join('');
    guide.querySelector('mask g').innerHTML = holes;
    guide.querySelector('.tour-outlines').innerHTML = holes;
    let x = (w - cw) / 2, y = (h - ch) / 2;
    const a = boxes[0];
    let side = '';
    if (a) {
      const midX = (a.l + a.r) / 2, midY = (a.t + a.b) / 2;
      if (column) {
        const right = midX < w / 2;
        side = right ? 'left' : 'right';
        x = right ? a.r + gap : a.l - gap - cw;
        y = midY - ch / 2;
      } else {
        const below = h - a.b >= a.t;
        side = below ? 'top' : 'bottom';
        x = midX - cw / 2;
        if (scene === 'email') x = Math.max(w * .66 - cw / 2, (outlines[1]?.r ?? 0) + gap);
        y = below ? a.b + gap : a.t - ch - gap;
        if (boxes.length > 1) {
          // A preview may highlight both the active tool and its result panel.
          const bottom = boxes.at(-1).t;
          const top = Math.max(...boxes.slice(0, -1).map(box => box.b));
          if (bottom - top >= ch + 2 * gap) y = top + gap;
          else { x = (w - cw) / 2; y = (top + bottom - ch) / 2; side = ''; }
        }
      }
      x = clamp(x, margin, w - cw - margin);
      y = clamp(y, margin, h - ch - margin);
      card.style.setProperty('--tip-x', clamp(midX - x, 24, cw - 24) + 'px');
      card.style.setProperty('--tip-y', clamp(midY - y, 24, ch - 24) + 'px');
    }
    card.dataset.side = side;
    card.style.left = x + 'px';
    card.style.top = y + 'px';
    guide.classList.add('is-ready');
  }

  launch.onclick = () => {
    if (mobile.matches || guide.open) return;
    setOpen(false);
    saved = rememberView();
    steps = tourSteps();
    guide.classList.remove('is-ready');
    picker.replaceChildren(...steps.map((item, i) => new Option((i + 1) + '. ' + item.name, i)));
    picker.setAttribute('aria-label', choose('Ir a un paso del tour', 'Jump to a tour step'));
    close.title = choose('Cerrar tour (Esc)', 'Close tour (Esc)');
    close.setAttribute('aria-label', close.title);
    previous.textContent = choose('← Atrás', '← Back');
    guide.showModal();
    adjustZoom(1);
    showStep(0);
  };
  picker.onchange = () => showStep(picker.selectedIndex);
  tryIt.onclick = () => {
    const item = steps[index];
    const active = tryIt.getAttribute('aria-pressed') !== 'true';
    item.change(active);
    current();
    tryIt.setAttribute('aria-pressed', String(active));
    tryIt.textContent = active ? item.undo : item.action;
    card.querySelector('#tour-copy').textContent = active && item.result ? item.result : item.text;
    positionSoon();
  };
  previous.onclick = () => showStep(index - 1);
  forward.onclick = () => index === steps.length - 1 ? finish() : showStep(index + 1);
  close.onclick = finish;
  guide.addEventListener('cancel', event => { event.preventDefault(); finish(); });
  guide.addEventListener('click', event => {
    if (event.target === guide) finish();
  });
  // Capture before the presentation handles the same keys for QA or the lab.
  window.addEventListener('keydown', event => {
    if (!guide.open || event.metaKey || event.altKey || event.ctrlKey) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      finish();
    } else if (event.target !== picker && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
      event.preventDefault();
      event.stopPropagation();
      const nextIndex = index + (event.key === 'ArrowLeft' ? -1 : 1);
      if (nextIndex >= 0 && nextIndex < steps.length) showStep(nextIndex);
    }
  }, true);
  const tourResize = new ResizeObserver(() => { if (guide.open) positionSoon(); });
  tourResize.observe(guide);
  tourResize.observe(viewport);
  mobile.addEventListener('change', () => { if (mobile.matches) finish(); });
})();
