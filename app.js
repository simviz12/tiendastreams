/* ==========================================================================
   Plataformas saya — Lógica de catálogo, filtros, carrito y WhatsApp
   ========================================================================== */
(function () {
  'use strict';

  const WA_PHONE = '573158948875';
  const STORAGE_CART_KEY = 'saya_cart_v1';
  const STORAGE_META_KEY = 'saya_order_meta_v1';

  const PLATFORMS = {
    netflix: ['Netflix', 'N'],
    disney: ['Disney+', 'D+'],
    prime: ['Prime Video', 'prime'],
    hbo: ['HBO Max', 'max'],
    paramount: ['Paramount+', 'P+'],
    vix: ['ViX', 'ViX'],
    crunchyroll: ['Crunchyroll', 'cr'],
    apple: ['Apple TV', 'tv'],
    espn: ['ESPN', 'ESPN'],
    plex: ['Plex', 'plex'],
    canva: ['Canva Edu', 'Ca'],
    iptv: ['IPTV', 'IPTV'],
    youtube: ['YouTube', 'YT'],
    viki: ['Viki', 'viki'],
  };

  const RAW_COMBOS = [
    [['netflix', 'disney'], 17000],
    [['netflix', 'prime'], 17000],
    [['netflix', 'hbo'], 17000],
    [['netflix', 'paramount'], 20000],
    [['netflix', 'crunchyroll'], 18000],
    [['netflix', 'vix'], 17000],
    [['netflix', 'apple'], 20000],
    [['disney', 'prime'], 12000],
    [['disney', 'hbo'], 12000],
    [['disney', 'paramount'], 16000],
    [['disney', 'crunchyroll'], 16000],
    [['disney', 'vix'], 12000],
    [['prime', 'hbo'], 12000],
    [['prime', 'paramount'], 16000],
    [['hbo', 'vix'], 12000],
    [['crunchyroll', 'disney'], 16000],
    [['netflix', 'disney', 'prime'], 25000],
    [['netflix', 'disney', 'hbo'], 25000],
    [['netflix', 'prime', 'paramount'], 27000],
    [['netflix', 'hbo', 'vix'], 25000],
    [['netflix', 'crunchyroll', 'disney'], 25000],
    [['netflix', 'paramount', 'prime'], 26000],
    [['disney', 'hbo', 'prime'], 16000],
    [['disney', 'prime', 'paramount'], 22000],
    [['disney', 'vix', 'prime'], 14000],
    [['hbo', 'crunchyroll', 'apple'], 19000],
    [['netflix', 'disney', 'espn', 'prime'], 30000],
    [['netflix', 'disney', 'hbo', 'prime'], 30000],
    [['netflix', 'paramount', 'prime', 'disney'], 32000],
    [['netflix', 'crunchyroll', 'disney', 'hbo'], 30000],
    [['netflix', 'hbo', 'vix', 'prime'], 30000],
    [['disney', 'prime', 'hbo', 'crunchyroll'], 20000],
  ];

  const RAW_SINGLES = [
    ['netflix', 'Netflix Genérico', 'Puede presentar fallas que serán solucionadas de 24 a 48 h reponiendo el tiempo.', 12000],
    ['netflix', 'Netflix Original', 'Sin caídas y si llega a presentar por circunstancias ajenas a nosotros, se soluciona de inmediato.', 15000],
    ['prime', 'Prime Genérico', 'Disfruta de películas y series en streaming.', 6000],
    ['prime', 'Prime Original', 'Todo el contenido de Prime con la mejor calidad.', 8000],
    ['hbo', 'HBO Max', 'Series y películas icónicas y exclusivas.', 6000],
    ['disney', 'Disney Estándar', 'Solo Disney, sin Star ni ESPN.', 6000],
    ['disney', 'Disney Premium', 'Todo el catálogo de Disney, Star y Hulu y algunos contenidos de ESPN.', 10000],
    ['disney', 'Disney Original Premium', 'Todo el catálogo de Disney, Star, Hulu, eventos en vivo y todo el contenido de ESPN.', 16000, true],
    ['vix', 'ViX', 'Series, películas y canales en español.', 5000],
    ['crunchyroll', 'Crunchyroll', 'El mejor anime en streaming.', 7000],
    ['plex', 'Plex', 'Películas, series y TV en un solo lugar.', 8000],
    ['apple', 'Apple TV', 'Series y películas de Apple en alta calidad.', 8000],
    ['canva', 'Canva Edu', 'Herramientas de diseño premium para estudiantes y educadores.', 9000],
    ['canva', 'Canva Edu por un año', 'Diseño ilimitado por 12 meses.', 45000],
    ['iptv', 'IPTV', 'Canales en vivo, deportes, películas y más.', 9000],
    ['paramount', 'Paramount+', 'Series, películas y contenido exclusivo.', 12000],
    ['youtube', 'YouTube 1 mes', 'Disfruta de videos sin anuncios y con más beneficios.', 15000],
    ['viki', 'Viki', 'Dramas y contenido asiático en un solo lugar.', 10000],
  ];

  const CHIP_KEYS = ['netflix', 'disney', 'prime', 'hbo', 'vix', 'crunchyroll', 'paramount', 'apple'];

  const COMBOS = RAW_COMBOS.map(function (entry, idx) {
    const keys = entry[0];
    const price = entry[1];
    const num = idx + 1;
    const names = keys.map(function (k) { return PLATFORMS[k][0]; });
    return {
      id: 'c' + num,
      num: num,
      keys: keys,
      size: keys.length,
      price: price,
      namesTxt: names.join(' + '),
      countTxt: keys.length + ' plataformas',
      label: 'Combo ' + num + ' (' + names.join(' + ') + ')',
      sub: 'Combo Nº ' + num,
      searchHaystack: normalizeText('combo ' + num + ' ' + names.join(' ')),
      tiles: keys.map(function (k) { return { k: k, mark: PLATFORMS[k][1] }; }),
    };
  });

  const SINGLES = RAW_SINGLES.map(function (entry, idx) {
    const k = entry[0];
    const name = entry[1];
    const desc = entry[2];
    const price = entry[3];
    const rec = !!entry[4];
    return {
      id: 's' + (idx + 1),
      k: k,
      mark: PLATFORMS[k][1],
      name: name,
      desc: desc,
      price: price,
      rec: rec,
      label: name,
      sub: 'Plataforma individual',
      searchHaystack: normalizeText(name + ' ' + PLATFORMS[k][0] + ' ' + desc),
    };
  });

  const ALL_ITEMS = COMBOS.concat(SINGLES);
  const ITEMS_BY_ID = Object.create(null);
  ALL_ITEMS.forEach(function (item) {
    ITEMS_BY_ID[item.id] = item;
  });

  const state = {
    cart: loadCart(),
    filterPlatform: 'todos',
    filterSize: 0,
    comboQuery: '',
    singleQuery: '',
    name: '',
    note: '',
    drawerOpen: false,
    menuOpen: false,
    sent: false,
    toastTimer: null,
    lastFocusedEl: null,
  };

  // Cargar nombre y nota guardados si existen
  const savedMeta = loadMeta();
  state.name = savedMeta.name;
  state.note = savedMeta.note;

  // Referencias del DOM
  const el = {
    comboChips: document.getElementById('comboChips'),
    comboCount: document.getElementById('comboCount'),
    comboSizePills: document.getElementById('comboSizePills'),
    comboSearch: document.getElementById('comboSearch'),
    comboSearchClear: document.getElementById('comboSearchClear'),
    combosGrid: document.getElementById('combosGrid'),
    combosEmpty: document.getElementById('combosEmpty'),
    resetComboFilterBtn: document.getElementById('resetComboFilterBtn'),

    singlesCount: document.getElementById('singlesCount'),
    singleSearch: document.getElementById('singleSearch'),
    singleSearchClear: document.getElementById('singleSearchClear'),
    singlesGrid: document.getElementById('singlesGrid'),
    singlesEmpty: document.getElementById('singlesEmpty'),
    resetSingleFilterBtn: document.getElementById('resetSingleFilterBtn'),

    navCartBadge: document.getElementById('navCartBadge'),
    openCartBtn: document.getElementById('openCartBtn'),
    fabCartBtn: document.getElementById('fabCartBtn'),
    fabText: document.getElementById('fabText'),

    menuToggleBtn: document.getElementById('menuToggleBtn'),
    menuIconOpen: document.getElementById('menuIconOpen'),
    menuIconClose: document.getElementById('menuIconClose'),
    mobileMenu: document.getElementById('mobileMenu'),

    cartOverlay: document.getElementById('cartOverlay'),
    cartDrawer: document.getElementById('cartDrawer'),
    closeCartBtn: document.getElementById('closeCartBtn'),
    cartEmptyState: document.getElementById('cartEmptyState'),
    emptyGoCombos: document.getElementById('emptyGoCombos'),
    cartBody: document.getElementById('cartBody'),
    cartFoot: document.getElementById('cartFoot'),
    drawerItemSummary: document.getElementById('drawerItemSummary'),
    clearCartBtn: document.getElementById('clearCartBtn'),
    cartLines: document.getElementById('cartLines'),

    cname: document.getElementById('cname'),
    cnote: document.getElementById('cnote'),
    cartTotalValue: document.getElementById('cartTotalValue'),
    waSendLink: document.getElementById('waSendLink'),
    waSendDisabled: document.getElementById('waSendDisabled'),
    nameHint: document.getElementById('nameHint'),
    copyOrderBtn: document.getElementById('copyOrderBtn'),
    sentBanner: document.getElementById('sentBanner'),
    newOrderBtn: document.getElementById('newOrderBtn'),

    toastEl: document.getElementById('toastEl'),
  };

  /**
   * Normaliza texto para búsqueda insensible a tildes y mayúsculas.
   */
  function normalizeText(value) {
    return String(value || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }

  /**
   * Formatea precios en pesos colombianos (COP).
   */
  function formatMoney(amount) {
    return '$' + String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function loadCart() {
    try {
      const raw = window.localStorage.getItem(STORAGE_CART_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return {};
      const clean = {};
      Object.keys(parsed).forEach(function (id) {
        const qty = Number(parsed[id]);
        if (ITEMS_BY_ID[id] && Number.isInteger(qty) && qty > 0) {
          clean[id] = qty;
        }
      });
      return clean;
    } catch (e) {
      return {};
    }
  }

  function saveCart() {
    try {
      window.localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(state.cart));
    } catch (e) {
      // Ignorar si el almacenamiento está bloqueado
    }
  }

  function loadMeta() {
    try {
      const raw = window.localStorage.getItem(STORAGE_META_KEY);
      if (!raw) return { name: '', note: '' };
      const parsed = JSON.parse(raw);
      return {
        name: typeof parsed.name === 'string' ? parsed.name : '',
        note: typeof parsed.note === 'string' ? parsed.note : '',
      };
    } catch (e) {
      return { name: '', note: '' };
    }
  }

  function saveMeta() {
    try {
      window.localStorage.setItem(
        STORAGE_META_KEY,
        JSON.stringify({ name: state.name, note: state.note })
      );
    } catch (e) {
      // Ignorar si el almacenamiento está bloqueado
    }
  }

  function getQty(id) {
    return state.cart[id] || 0;
  }

  function showToast(message) {
    clearTimeout(state.toastTimer);
    el.toastEl.textContent = message;
    el.toastEl.classList.add('on');
    state.toastTimer = setTimeout(function () {
      el.toastEl.classList.remove('on');
    }, 2400);
  }

  function addItem(id) {
    const item = ITEMS_BY_ID[id];
    if (!item) return;
    state.cart[id] = getQty(id) + 1;
    state.sent = false;
    saveCart();
    renderAll();
    showToast((item.name || ('Combo ' + item.num)) + ' agregado al carrito');
  }

  function stepItem(id, delta) {
    const item = ITEMS_BY_ID[id];
    if (!item) return;
    const nextQty = getQty(id) + delta;
    if (nextQty <= 0) {
      delete state.cart[id];
    } else {
      state.cart[id] = nextQty;
    }
    state.sent = false;
    saveCart();
    renderAll();
  }

  function clearCart(closeAfter) {
    state.cart = {};
    state.sent = false;
    saveCart();
    if (closeAfter) {
      closeDrawer();
    }
    renderAll();
  }

  /**
   * Crea un nodo SVG de forma segura.
   */
  function createCrownIcon() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '18');
    svg.setAttribute('height', '15');
    svg.setAttribute('viewBox', '0 0 34 28');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M3 24 L1.5 7 L10 13 L17 2 L24 13 L32.5 7 L31 24 Z');
    path.setAttribute('fill', '#fff');
    path.setAttribute('stroke', '#2b0b3f');
    path.setAttribute('stroke-width', '2.5');
    path.setAttribute('stroke-linejoin', 'round');
    svg.appendChild(path);
    return svg;
  }

  /**
   * Crea una ficha visual de plataforma (.tb).
   */
  function createPlatformTile(key, mark) {
    const tile = document.createElement('span');
    tile.className = 'tb p-' + key;
    const label = document.createElement('span');
    label.className = 'tm';
    label.textContent = mark;
    tile.appendChild(label);
    return tile;
  }

  /**
   * Crea un control de acción compartido: botón "Agregar" o stepper − / qty / +.
   */
  function createActionControl(item, qty, scope) {
    if (qty === 0) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-sm';
      btn.textContent = 'Agregar';
      btn.setAttribute('data-item-id', item.id);
      btn.setAttribute('data-action', 'add');
      btn.setAttribute('data-scope', scope);
      btn.setAttribute('aria-label', 'Agregar ' + item.label + ' al carrito');
      btn.addEventListener('click', function () {
        addItem(item.id);
      });
      return btn;
    }

    const stepper = document.createElement('div');
    stepper.className = 'stepper';

    const decBtn = document.createElement('button');
    decBtn.type = 'button';
    decBtn.textContent = '−';
    decBtn.setAttribute('data-item-id', item.id);
    decBtn.setAttribute('data-action', 'dec');
    decBtn.setAttribute('data-scope', scope);
    decBtn.setAttribute('aria-label', 'Quitar uno de ' + item.label);
    decBtn.addEventListener('click', function () {
      stepItem(item.id, -1);
    });

    const qtySpan = document.createElement('span');
    qtySpan.textContent = String(qty);

    const incBtn = document.createElement('button');
    incBtn.type = 'button';
    incBtn.textContent = '+';
    incBtn.setAttribute('data-item-id', item.id);
    incBtn.setAttribute('data-action', 'inc');
    incBtn.setAttribute('data-scope', scope);
    incBtn.setAttribute('aria-label', 'Agregar uno más de ' + item.label);
    incBtn.addEventListener('click', function () {
      stepItem(item.id, 1);
    });

    stepper.appendChild(decBtn);
    stepper.appendChild(qtySpan);
    stepper.appendChild(incBtn);
    return stepper;
  }

  function renderChips() {
    const items = [{ k: 'todos', label: 'Todos' }].concat(
      CHIP_KEYS.map(function (k) {
        return { k: k, label: PLATFORMS[k][0] };
      })
    );

    const frag = document.createDocumentFragment();
    items.forEach(function (chip) {
      const btn = document.createElement('button');
      btn.type = 'button';
      const active = state.filterPlatform === chip.k;
      btn.className = 'chip' + (active ? ' on' : '');
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.textContent = chip.label;
      btn.addEventListener('click', function () {
        state.filterPlatform = chip.k;
        renderChips();
        renderCombos();
      });
      frag.appendChild(btn);
    });
    el.comboChips.replaceChildren(frag);
  }

  function renderSizePills() {
    const buttons = el.comboSizePills.querySelectorAll('.size-pill');
    buttons.forEach(function (btn) {
      const size = Number(btn.getAttribute('data-size'));
      const active = size === state.filterSize;
      btn.classList.toggle('on', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function renderCombos() {
    const q = normalizeText(state.comboQuery);
    el.comboSearchClear.hidden = state.comboQuery.length === 0;

    const filtered = COMBOS.filter(function (combo) {
      if (state.filterPlatform !== 'todos' && combo.keys.indexOf(state.filterPlatform) < 0) {
        return false;
      }
      if (state.filterSize > 0 && combo.size !== state.filterSize) {
        return false;
      }
      if (q && combo.searchHaystack.indexOf(q) < 0) {
        return false;
      }
      return true;
    });

    el.comboCount.textContent = filtered.length === 1 ? '1 combo' : filtered.length + ' combos';
    el.combosEmpty.hidden = filtered.length > 0;

    const frag = document.createDocumentFragment();
    filtered.forEach(function (combo) {
      const qty = getQty(combo.id);
      const article = document.createElement('article');
      article.className = 'ticket' + (qty > 0 ? ' in' : '');

      const top = document.createElement('div');
      top.className = 'tk-top';
      const numSpan = document.createElement('span');
      numSpan.textContent = 'Combo Nº ' + combo.num;
      const countSpan = document.createElement('span');
      countSpan.textContent = combo.countTxt;
      top.appendChild(numSpan);
      top.appendChild(countSpan);

      const tiles = document.createElement('div');
      tiles.className = 'tiles';
      tiles.setAttribute('aria-hidden', 'true');
      combo.tiles.forEach(function (t) {
        tiles.appendChild(createPlatformTile(t.k, t.mark));
      });

      const title = document.createElement('h3');
      title.className = 'tk-name';
      title.textContent = combo.namesTxt;

      const perf = document.createElement('div');
      perf.className = 'perf';

      const bottom = document.createElement('div');
      bottom.className = 'tk-bottom';
      const priceSpan = document.createElement('span');
      priceSpan.className = 'tk-price';
      priceSpan.textContent = formatMoney(combo.price);
      bottom.appendChild(priceSpan);
      bottom.appendChild(createActionControl(combo, qty, 'combo'));

      article.appendChild(top);
      article.appendChild(tiles);
      article.appendChild(title);
      article.appendChild(perf);
      article.appendChild(bottom);

      frag.appendChild(article);
    });

    el.combosGrid.replaceChildren(frag);
  }

  function renderSingles() {
    const q = normalizeText(state.singleQuery);
    el.singleSearchClear.hidden = state.singleQuery.length === 0;

    const filtered = SINGLES.filter(function (single) {
      if (q && single.searchHaystack.indexOf(q) < 0) {
        return false;
      }
      return true;
    });

    el.singlesCount.textContent =
      filtered.length === 1 ? '1 plataforma' : filtered.length + ' plataformas';
    el.singlesEmpty.hidden = filtered.length > 0;

    const frag = document.createDocumentFragment();
    filtered.forEach(function (single) {
      const qty = getQty(single.id);
      const article = document.createElement('article');
      article.className = 'card' + (qty > 0 ? ' in' : '');

      if (single.rec) {
        const badge = document.createElement('span');
        badge.className = 'rec';
        badge.appendChild(createCrownIcon());
        badge.appendChild(document.createTextNode('Recomendado'));
        article.appendChild(badge);
      }

      const head = document.createElement('div');
      head.className = 'card-head';
      const tile = createPlatformTile(single.k, single.mark);
      tile.setAttribute('aria-hidden', 'true');
      const title = document.createElement('h3');
      title.className = 'card-title';
      title.textContent = single.name;
      head.appendChild(tile);
      head.appendChild(title);

      const desc = document.createElement('p');
      desc.className = 'card-desc';
      desc.textContent = single.desc;

      const foot = document.createElement('div');
      foot.className = 'card-foot';
      const priceSpan = document.createElement('span');
      priceSpan.className = 'price';
      priceSpan.textContent = formatMoney(single.price);
      foot.appendChild(priceSpan);
      foot.appendChild(createActionControl(single, qty, 'single'));

      article.appendChild(head);
      article.appendChild(desc);
      article.appendChild(foot);

      frag.appendChild(article);
    });

    el.singlesGrid.replaceChildren(frag);
  }

  function getCartMetrics() {
    const items = [];
    let count = 0;
    let total = 0;

    ALL_ITEMS.forEach(function (item) {
      const qty = getQty(item.id);
      if (qty > 0) {
        count += qty;
        total += qty * item.price;
        items.push({ item: item, qty: qty, lineTotal: qty * item.price });
      }
    });

    return { items: items, count: count, total: total };
  }

  function buildWhatsAppMessage(metrics) {
    const cleanName = state.name.trim();
    const cleanNote = state.note.trim();

    const detail = metrics.items
      .map(function (entry, index) {
        return (
          (index + 1) +
          '. ' +
          entry.item.label +
          '\n    ' +
          entry.qty +
          ' x ' +
          formatMoney(entry.item.price) +
          ' = ' +
          formatMoney(entry.lineTotal)
        );
      })
      .join('\n');

    return (
      '*Nuevo pedido · Plataformas saya*\n\n' +
      '*Cliente:* ' +
      cleanName +
      '\n\n' +
      '*Detalle del pedido*\n' +
      detail +
      '\n\n' +
      '*Total a pagar: ' +
      formatMoney(metrics.total) +
      '*' +
      (cleanNote ? '\n\n*Nota:* ' + cleanNote : '') +
      '\n\nQuedo atento(a) para coordinar el pago y la activación. ¡Gracias!'
    );
  }

  function updateDrawerCheckout(metrics) {
    const hasItems = metrics.count > 0;
    const cleanName = state.name.trim();
    const canSend = hasItems && cleanName.length >= 2;

    el.cartTotalValue.textContent = formatMoney(metrics.total);

    if (canSend) {
      const msg = buildWhatsAppMessage(metrics);
      el.waSendLink.href = 'https://wa.me/' + WA_PHONE + '?text=' + encodeURIComponent(msg);
      el.waSendLink.hidden = false;
      el.waSendDisabled.hidden = true;
      el.nameHint.hidden = true;
      el.copyOrderBtn.hidden = false;
    } else {
      el.waSendLink.hidden = true;
      el.waSendDisabled.hidden = false;
      el.nameHint.hidden = false;
      el.copyOrderBtn.hidden = true;
    }

    el.sentBanner.hidden = !(state.sent && hasItems);
  }

  function renderCart() {
    const metrics = getCartMetrics();
    const hasItems = metrics.count > 0;

    // Indicadores de barra superior y FAB móvil
    el.navCartBadge.textContent = String(metrics.count);
    el.navCartBadge.hidden = !hasItems;
    el.openCartBtn.setAttribute(
      'aria-label',
      hasItems
        ? 'Abrir carrito: ' + metrics.count + ' productos, total ' + formatMoney(metrics.total)
        : 'Abrir carrito de compras'
    );

    el.fabText.textContent = metrics.count + ' · ' + formatMoney(metrics.total);
    el.fabCartBtn.classList.toggle('show', hasItems && !state.drawerOpen && !state.menuOpen);
    el.fabCartBtn.setAttribute(
      'aria-label',
      'Ver carrito: ' + metrics.count + ' productos, total ' + formatMoney(metrics.total)
    );
    document.body.classList.toggle('has-cart', hasItems);

    // Visibilidad vacío vs contenido
    el.cartEmptyState.hidden = hasItems;
    el.cartBody.hidden = !hasItems;
    el.cartFoot.hidden = !hasItems;

    if (!hasItems) {
      el.cartLines.replaceChildren();
      return;
    }

    el.drawerItemSummary.textContent =
      metrics.count === 1 ? '1 producto' : metrics.count + ' productos';

    const frag = document.createDocumentFragment();
    metrics.items.forEach(function (entry) {
      const item = entry.item;
      const qty = entry.qty;

      const li = document.createElement('li');
      li.className = 'line';

      const info = document.createElement('div');
      const nameDiv = document.createElement('div');
      nameDiv.className = 'line-name';
      nameDiv.textContent = item.label;
      const subDiv = document.createElement('div');
      subDiv.className = 'line-sub';
      subDiv.textContent = item.sub + ' · ' + formatMoney(item.price) + ' c/u';
      info.appendChild(nameDiv);
      info.appendChild(subDiv);

      const lineTotal = document.createElement('div');
      lineTotal.className = 'line-total';
      lineTotal.textContent = formatMoney(entry.lineTotal);

      const ctl = document.createElement('div');
      ctl.className = 'line-ctl';
      ctl.appendChild(createActionControl(item, qty, 'drawer'));

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'rm';
      removeBtn.textContent = 'Eliminar';
      removeBtn.setAttribute('aria-label', 'Eliminar ' + item.label + ' del carrito');
      removeBtn.addEventListener('click', function () {
        stepItem(item.id, -qty);
      });
      ctl.appendChild(removeBtn);

      li.appendChild(info);
      li.appendChild(lineTotal);
      li.appendChild(ctl);
      frag.appendChild(li);
    });

    el.cartLines.replaceChildren(frag);
    updateDrawerCheckout(metrics);
  }

  function renderAll() {
    const active = document.activeElement;
    const focusItemId = active && active.getAttribute ? active.getAttribute('data-item-id') : null;
    const focusAction = active && active.getAttribute ? active.getAttribute('data-action') : null;
    const focusScope = active && active.getAttribute ? active.getAttribute('data-scope') : null;

    renderCombos();
    renderSingles();
    renderCart();

    if (focusItemId && focusScope) {
      let target = document.querySelector(
        '[data-item-id="' + focusItemId + '"][data-scope="' + focusScope + '"][data-action="' + focusAction + '"]'
      );
      if (!target) {
        target = document.querySelector(
          '[data-item-id="' + focusItemId + '"][data-scope="' + focusScope + '"]'
        );
      }
      if (!target && focusScope === 'drawer' && state.drawerOpen) {
        target = el.closeCartBtn;
      }
      if (target && typeof target.focus === 'function') {
        target.focus({ preventScroll: true });
      }
    }
  }

  function openDrawer() {
    if (state.menuOpen) {
      closeMobileMenu();
    }
    state.lastFocusedEl = document.activeElement;
    state.drawerOpen = true;
    el.cartOverlay.classList.add('on');
    el.cartDrawer.classList.add('on');
    el.cartDrawer.setAttribute('aria-hidden', 'false');
    el.cartOverlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('drawer-open');
    renderCart();
    setTimeout(function () {
      el.closeCartBtn.focus();
    }, 60);
  }

  function closeDrawer() {
    if (!state.drawerOpen) return;
    state.drawerOpen = false;
    el.cartOverlay.classList.remove('on');
    el.cartDrawer.classList.remove('on');
    el.cartDrawer.setAttribute('aria-hidden', 'true');
    el.cartOverlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('drawer-open');
    renderCart();
    if (state.lastFocusedEl && typeof state.lastFocusedEl.focus === 'function') {
      state.lastFocusedEl.focus();
    }
  }

  function toggleMobileMenu() {
    if (state.menuOpen) {
      closeMobileMenu();
    } else {
      state.menuOpen = true;
      el.mobileMenu.hidden = false;
      el.mobileMenu.classList.add('open');
      el.menuToggleBtn.setAttribute('aria-expanded', 'true');
      el.menuToggleBtn.setAttribute('aria-label', 'Cerrar menú de navegación');
      el.menuIconOpen.hidden = true;
      el.menuIconClose.hidden = false;
      renderCart();
    }
  }

  function closeMobileMenu() {
    if (!state.menuOpen) return;
    state.menuOpen = false;
    el.mobileMenu.classList.remove('open');
    el.mobileMenu.hidden = true;
    el.menuToggleBtn.setAttribute('aria-expanded', 'false');
    el.menuToggleBtn.setAttribute('aria-label', 'Abrir menú de navegación');
    el.menuIconOpen.hidden = false;
    el.menuIconClose.hidden = true;
    renderCart();
  }

  function copyOrderSummary() {
    const metrics = getCartMetrics();
    if (metrics.count === 0 || state.name.trim().length < 2) return;
    const text = buildWhatsAppMessage(metrics);

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(
        function () {
          showToast('Resumen del pedido copiado');
        },
        function () {
          fallbackCopy(text);
        }
      );
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const temp = document.createElement('textarea');
    temp.value = text;
    temp.style.position = 'fixed';
    temp.style.opacity = '0';
    document.body.appendChild(temp);
    temp.select();
    try {
      document.execCommand('copy');
      showToast('Resumen del pedido copiado');
    } catch (e) {
      showToast('No se pudo copiar automáticamente');
    }
    document.body.removeChild(temp);
  }

  function bindEvents() {
    // Restaurar valores iniciales de los campos del formulario
    el.cname.value = state.name;
    el.cnote.value = state.note;

    el.openCartBtn.addEventListener('click', openDrawer);
    el.fabCartBtn.addEventListener('click', openDrawer);
    el.closeCartBtn.addEventListener('click', closeDrawer);
    el.cartOverlay.addEventListener('click', closeDrawer);
    el.emptyGoCombos.addEventListener('click', closeDrawer);

    el.menuToggleBtn.addEventListener('click', toggleMobileMenu);
    el.mobileMenu.querySelectorAll('[data-mobile-link]').forEach(function (link) {
      link.addEventListener('click', closeMobileMenu);
    });

    // Filtro por tamaño de combo
    el.comboSizePills.addEventListener('click', function (evt) {
      const btn = evt.target.closest('.size-pill');
      if (!btn) return;
      state.filterSize = Number(btn.getAttribute('data-size')) || 0;
      renderSizePills();
      renderCombos();
    });

    // Búsqueda de combos
    el.comboSearch.addEventListener('input', function (evt) {
      state.comboQuery = evt.target.value;
      renderCombos();
    });

    el.comboSearchClear.addEventListener('click', function () {
      state.comboQuery = '';
      el.comboSearch.value = '';
      renderCombos();
      el.comboSearch.focus();
    });

    el.resetComboFilterBtn.addEventListener('click', function () {
      state.filterPlatform = 'todos';
      state.filterSize = 0;
      state.comboQuery = '';
      el.comboSearch.value = '';
      renderChips();
      renderSizePills();
      renderCombos();
    });

    // Búsqueda de plataformas individuales
    el.singleSearch.addEventListener('input', function (evt) {
      state.singleQuery = evt.target.value;
      renderSingles();
    });

    el.singleSearchClear.addEventListener('click', function () {
      state.singleQuery = '';
      el.singleSearch.value = '';
      renderSingles();
      el.singleSearch.focus();
    });

    el.resetSingleFilterBtn.addEventListener('click', function () {
      state.singleQuery = '';
      el.singleSearch.value = '';
      renderSingles();
    });

    // Inputs de pedido (solo actualizan footer del drawer sin destruir foco)
    el.cname.addEventListener('input', function (evt) {
      state.name = evt.target.value;
      saveMeta();
      updateDrawerCheckout(getCartMetrics());
    });

    el.cnote.addEventListener('input', function (evt) {
      state.note = evt.target.value;
      saveMeta();
      updateDrawerCheckout(getCartMetrics());
    });

    el.waSendLink.addEventListener('click', function () {
      state.sent = true;
      updateDrawerCheckout(getCartMetrics());
    });

    el.copyOrderBtn.addEventListener('click', copyOrderSummary);

    el.clearCartBtn.addEventListener('click', function () {
      clearCart(false);
      showToast('Carrito vaciado');
    });

    el.newOrderBtn.addEventListener('click', function () {
      clearCart(true);
    });

    // Tecla Escape cierra drawer o menú móvil
    document.addEventListener('keydown', function (evt) {
      if (evt.key === 'Escape') {
        if (state.drawerOpen) closeDrawer();
        if (state.menuOpen) closeMobileMenu();
      }
    });

    // Cerrar menú móvil automáticamente si pasa a ancho escritorio
    window.addEventListener('resize', function () {
      if (window.innerWidth > 820 && state.menuOpen) {
        closeMobileMenu();
      }
    });
  }

  // Inicialización
  renderChips();
  renderSizePills();
  bindEvents();
  renderAll();
})();
