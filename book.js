(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const money = (n) => new Intl.NumberFormat('ru-RU').format(n) + ' ₽';
  const plural = (n, forms) => {
    const a = Math.abs(n) % 100;
    const b = a % 10;
    if (a > 10 && a < 20) return forms[2];
    if (b > 1 && b < 5) return forms[1];
    if (b === 1) return forms[0];
    return forms[2];
  };

  /* ---------- Каталог ---------- */

  const BOOKS = {
    master: {
      title: 'Мастер и Маргарита',
      coverAuthor: 'Михаил Булгаков',
      author: 'Михаил Булгаков',
      price: 890, genre: 'classic', genreLabel: 'Классика', pages: 480, year: 2025,
      desc: 'Роман о дьяволе, который приезжает в Москву 1930-х, и о любви, которая сильнее приговора. Воланд, кот Бегемот и свита устраивают в городе весёлый хаос, а где-то рядом Понтий Пилат пишет свою вечную историю. Издание в твёрдой обложке с типографской иллюстрацией на переплёте.',
    },
    orwell: {
      title: '1984',
      coverAuthor: 'Джордж Оруэлл',
      author: 'Джордж Оруэлл',
      price: 640, genre: 'scifi', genreLabel: 'Фантастика', pages: 352, year: 2025,
      desc: 'Уинстон Смит служит в Министерстве правды и каждый день переписывает прошлое. Антиутопия о слежке, языке и цене свободы - с классическим «убитым глазом» на обложке.',
    },
    crime: {
      title: 'Преступление и наказание',
      coverAuthor: 'Фёдор Достоевский',
      author: 'Фёдор Достоевский',
      price: 780, genre: 'classic', genreLabel: 'Классика', pages: 608, year: 2025,
      desc: 'Бывший студент Раскольников идёт на преступление ради идеи, а получает суд собственной совести. Петербург, нищета, Соня и Порфирий Петрович в одном из главных романов русской литературы.',
    },
    chairs: {
      title: 'Двенадцать стульев',
      coverAuthor: 'И. Ильф, Е. Петров',
      author: 'Илья Ильф, Евгений Петров',
      price: 720, genre: 'classic', genreLabel: 'Классика', pages: 416, year: 2025,
      desc: 'Остап Бендер и Киса Воробьянинов ищут бриллианты в стульях гарнитура мадам Петуховой. Дорожная авантюра, полная бессмертных цитат, в яркой обложке.',
    },
    prince: {
      title: 'Маленький принц',
      coverAuthor: 'Антуан де Сент-Экзюпери',
      author: 'Антуан де Сент-Экзюпери',
      price: 590, genre: 'kids', genreLabel: 'Детям', pages: 96, year: 2025,
      desc: 'Лётчик знакомится в пустыне с мальчиком с другой планеты, который рассказывает о розе, лисе и о том, что зорко одно лишь сердце. История для детей и взрослых.',
    },
    express: {
      title: 'Убийство в «Восточном экспрессе»',
      coverAuthor: 'Агата Кристи',
      author: 'Агата Кристи',
      price: 610, genre: 'detective', genreLabel: 'Детектив', pages: 320, year: 2025,
      desc: 'Эркюль Пуаро оказывается в застрявшем в снегу поезде, где утром находят убитого пассажира. Двенадцать пассажиров, ни одного алиби и фирменная развязка Агаты Кристи.',
    },
    comrades: {
      title: 'Три товарища',
      coverAuthor: 'Эрих Мария Ремарк',
      author: 'Эрих Мария Ремарк',
      price: 830, genre: 'classic', genreLabel: 'Классика', pages: 544, year: 2025,
      desc: 'Германия конца 1920-х: Роберт, Отто и Готтфрид держат автосервис, проходят через безденежье и находят дружбу, которая выдерживает всё. История о послевоенном поколении и любви к Пат.',
    },
    picnic: {
      title: 'Пикник на обочине',
      coverAuthor: 'А. и Б. Стругацкие',
      author: 'Аркадий и Борис Стругацкие',
      price: 690, genre: 'scifi', genreLabel: 'Фантастика', pages: 256, year: 2025,
      desc: 'Сталкер Рэдрик ходит в Зону за артефактами и ищет золотой шар, исполняющий желания. Главная фантастика Стругацких о том, что желания сбываются буквально.',
    },
  };
  const ORDER = Object.keys(BOOKS);

  /* Демо-фрагменты для кнопки «Полистать» (не оригинальные тексты книг) */
  const PAGES = {
    master: [
      'В час жаркого весеннего заката в Москве появился человек в сером костюме. Он не спешил и поглядывал на витрины так, будто знал: сегодня город приготовил ему встречу.',
      'На Патриарших прудах пахло пылью и липовым цветом. Разговор о вере в Бога зашёл сам собой - и закончился странно: собеседник улыбнулся и сказал, что всё это можно проверить.',
      'Маргарита несла в руках жёлтые цветы, и прохожие оборачивались ей вслед. Она ещё не знала, что этот вечер разделит её жизнь на «до» и «после».',
    ],
    orwell: [
      'День был холодный, точно по календарю. Уинстон стоял в подъезде, прячась от ветра, который тащил клубы пыли с улицы. Он всегда старался держать спину к камерам.',
      'В Министерстве правды пахло пылью и варёным кофе. Его работа заключалась в том, чтобы исправлять старые газеты: то, что было правдой вчера, сегодня должно было стать неправдой.',
      'Он купил у старика из лавки старую тетрадь и чернильницу. Это была маленькая, почти детская радость - и уже от неё по спине пробегал холодок.',
    ],
    crime: [
      'В начале июля, в чрезвычайно жаркое время, к старухе-процентщице поднимался молодой человек с топором под пальто. Сердце его билось так громко, что он слышал его в ушах.',
      'Лестница была тёмной и узкой, каждая ступень скрипела. За дверью прозвучал звонок - короткий и злой, как будто старуха ждала именно его.',
      'После всё смешалось: лестница, кровь на рукаве, шаги на улице. Он шёл, стараясь не бежать, и думал только о том, что теперь никогда уже не будет прежним.',
    ],
    chairs: [
      'Умирающая мадам Петухова открыла страшную тайну: бриллианты она спрятала в одном из стульев гостиного гарнитура. Ильф и Петров не оставили никому шанса уйти от этой новости просто так.',
      'В город приехал Остап Бендер - и сразу понял: дело пахнет большими деньгами и большими приключениями. Оставалось найти отца Фёдора и двенадцать стульев.',
      'Стулья разъезжали по всей стране: один служил кафедрой, другой - просто мебелью, третий давно уехал на юг. Герои шли по следу, теряя то одно, то другое.',
    ],
    prince: [
      'В шесть лет мальчик нарисовал удава, который проглотил слона. Взрослые сказали, что это шляпа, и посоветовали больше не рисовать.',
      'В пустыне Сахара лётчик встретил маленького мальчика, который попросил нарисовать ему барашка. У мальчика были золотые волосы и очень серьёзный взгляд.',
      'На его планете было три вулкана и одна роза. Каждое утро он чистил вулканы и поливал цветок, а вечером смотрел на закат - и однажды увидел сорок четыре заката.',
    ],
    express: [
      'Поезд застрял в снегу на Балканах. Утром пассажира из первого класса нашли мёртвым в запертом купе, а поезд так и стоял посреди белого поля.',
      'Пуаро выслушал всех. Американский торговец, русская княгиня, гувернантка, шведка, полковник из Индии - у каждого была своя история и своё алиби.',
      'В вагоне-ресторане он разложил перед собой ювелирные украшения, платок и тросточку. Оставалось сделать один вывод - и он был невероятным.',
    ],
    comrades: [
      'Работа не приносила богатства: механик Роберт чинил машины в небольшом автосервисе и вечерами возвращался в холодную комнату. Зато его ждали Отто и Готтфрид - друзья, которых он знал много лет.',
      'Год был трудный, но они были молоды, и в их жизни ещё оставалась надежда. А потом в дверь постучала Пат - и всё стало иначе.',
      'Они сидели за столиком в баре и говорили о том, что будет дальше. За окном был конец двадцатых, и никто не знал, что готовит следующий год.',
    ],
    picnic: [
      'В Зоне лежит золотой шар, который исполняет желания. Сталкер Рэдрик Шухарт ходит туда годами, выносит артефакты и теряет самое дорогое.',
      'Каждый рейд - шаг по минному полю: Зона меняет правила, путает направления и возвращает не всех. Рэдрик знает её как свои пять пальцев - и всё равно ошибается.',
      'Когда впереди замаячил золотой шар, стало по-настоящему страшно: самое заветное желание может оказаться не тем, чего ты ждёшь.',
    ],
  };

  const params = new URLSearchParams(window.location.search);
  const activeId = BOOKS[params.get('id')] ? params.get('id') : 'master';
  const book = BOOKS[activeId];

  function coverEl(id) {
    const b = BOOKS[id];
    const d = document.createElement('div');
    d.className = `cover cover--${id}`;
    d.setAttribute('aria-hidden', 'true');
    [['cover__author', b.coverAuthor], ['cover__title', b.title], ['cover__mark', 'Переплёт']].forEach(([cls, text]) => {
      const s = document.createElement('span');
      s.className = cls;
      s.textContent = text;
      d.appendChild(s);
    });
    return d;
  }

  /* ---------- Рендер страницы книги ---------- */

  function renderBook() {
    document.title = `${book.title} – Переплёт`;
    $('#crumbTitle').textContent = `«${book.title}»`;
    $('#readerTitle').textContent = book.title;
    $('#bookCover').appendChild(coverEl(activeId));
    $('#bookAuthor').textContent = book.author;
    $('#bookTitle').textContent = book.title;
    $('#bookGenre').textContent = book.genreLabel;
    $('#bookDesc').textContent = book.desc;
    $('#bookPrice').textContent = money(book.price);

    const specs = [
      ['Автор', book.author],
      ['Издательство', '«Переплёт»'],
      ['Обложка', 'Твёрдая'],
      ['Страниц', String(book.pages)],
      ['Год издания', String(book.year)],
      ['Язык', 'Русский'],
    ];
    const specsEl = $('#bookSpecs');
    specs.forEach(([k, v]) => {
      const row = document.createElement('div');
      const dt = document.createElement('dt');
      dt.textContent = k;
      const dd = document.createElement('dd');
      dd.textContent = v;
      row.append(dt, dd);
      specsEl.appendChild(row);
    });
  }

  function renderSimilar() {
    const same = ORDER.filter((id) => id !== activeId && BOOKS[id].genre === book.genre);
    const other = ORDER.filter((id) => id !== activeId && BOOKS[id].genre !== book.genre);
    const ids = same.concat(other).slice(0, 4);
    const grid = $('#similarGrid');
    grid.innerHTML = '';
    ids.forEach((id) => {
      const b = BOOKS[id];
      const card = document.createElement('article');
      card.className = 'book-card';
      card.dataset.id = id;

      const link = document.createElement('a');
      link.className = 'book-link';
      link.href = `book.html?id=${id}`;
      link.setAttribute('aria-label', `Открыть страницу книги: ${b.title}`);
      link.appendChild(coverEl(id));

      const info = document.createElement('div');
      info.className = 'book-info';
      const author = document.createElement('p');
      author.className = 'book-author';
      author.textContent = b.author;
      const h3 = document.createElement('h3');
      h3.className = 'book-title';
      const a = document.createElement('a');
      a.href = `book.html?id=${id}`;
      a.textContent = b.title;
      h3.appendChild(a);
      const buy = document.createElement('div');
      buy.className = 'book-buy';
      const price = document.createElement('span');
      price.className = 'book-price';
      price.textContent = money(b.price);
      const btn = document.createElement('button');
      btn.className = 'add-btn';
      btn.type = 'button';
      btn.dataset.add = '';
      btn.textContent = 'В стопку';
      buy.append(price, btn);
      info.append(author, h3, buy);

      card.append(link, info);
      grid.appendChild(card);
    });
  }

  /* ---------- Cart state ---------- */

  const STORAGE_KEY = 'pereplet-cart';
  const cart = new Map();
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]');
    if (Array.isArray(saved)) {
      saved.forEach(([id, q]) => {
        if (BOOKS[id] && Number(q) > 0) cart.set(id, Number(q));
      });
    }
  } catch (e) { /* ignore */ }

  function persist() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries()));
    } catch (e) { /* ignore */ }
  }

  const entries = () => Array.from(cart.entries());
  const countOf = () => entries().reduce((sum, [, q]) => sum + q, 0);
  const totalOf = () => entries().reduce((sum, [id, q]) => sum + BOOKS[id].price * q, 0);

  const layer = $('#cartLayer');
  const cartPanel = $('.cart', layer);
  const cartOpenBtn = $('#cartOpen');
  const cartCount = $('#cartCount');
  const liveRegion = $('#liveRegion');
  const cartList = $('#cartList');
  const cartEmpty = $('#cartEmpty');
  const cartBody = $('#cartBody');
  const cartFoot = $('#cartFoot');
  const cartTotal = $('#cartTotal');
  const cartTotalForm = $('#cartTotalForm');
  const orderForm = $('#orderForm');
  const cartSuccess = $('#cartSuccess');
  const successText = $('#successText');
  const formError = $('#formError');
  const orderName = $('#orderName');
  const orderPhone = $('#orderPhone');
  const bookAdd = $('#bookAdd');
  let qty = 1;
  let lastFocus = null;
  let currentStep = 'cart';

  function announce(text) {
    liveRegion.textContent = '';
    window.setTimeout(() => { liveRegion.textContent = text; }, 30);
  }

  function setStep(step) {
    currentStep = step;
    const isEmpty = cart.size === 0;
    cartBody.hidden = step !== 'cart';
    cartFoot.hidden = step !== 'cart' || isEmpty;
    orderForm.hidden = step !== 'form';
    cartSuccess.hidden = step !== 'success';
  }

  function syncHeader() {
    const n = countOf();
    cartCount.hidden = n === 0;
    cartCount.textContent = String(n);
    cartOpenBtn.setAttribute('aria-label', n === 0 ? 'Открыть стопку' : `Открыть стопку, книг: ${n}`);

    const activeQty = cart.get(activeId) || 0;
    bookAdd.classList.toggle('is-added', activeQty > 0);
    bookAdd.textContent = activeQty > 0 ? `В стопке · ${activeQty}` : 'В стопку';

    $$('.book-card').forEach((card) => {
      const id = card.dataset.id;
      const btn = $('[data-add]', card);
      if (!btn) return;
      const q = cart.get(id) || 0;
      btn.classList.toggle('is-added', q > 0);
      btn.textContent = q > 0 ? `В стопке · ${q}` : 'В стопку';
      btn.setAttribute('aria-label', q > 0
        ? `Добавить ещё: ${BOOKS[id].title}. В стопке ${q}`
        : `В стопку: ${BOOKS[id].title}`);
    });
  }

  function renderCart() {
    const list = entries();
    const isEmpty = list.length === 0;
    cartEmpty.hidden = !isEmpty;
    cartList.hidden = isEmpty;

    const total = money(totalOf());
    cartTotal.textContent = total;
    cartTotalForm.textContent = total;

    cartList.innerHTML = '';
    list.forEach(([id, q]) => {
      const b = BOOKS[id];
      const li = document.createElement('li');
      li.className = 'cart-item';
      li.dataset.id = id;

      const info = document.createElement('div');
      info.className = 'cart-item__info';
      const h3 = document.createElement('h3');
      h3.textContent = b.title;
      const author = document.createElement('p');
      author.textContent = b.author;

      const qtyBox = document.createElement('div');
      qtyBox.className = 'qty';
      const minus = document.createElement('button');
      minus.type = 'button';
      minus.dataset.q = '-1';
      minus.setAttribute('aria-label', `Убрать одну: ${b.title}`);
      minus.textContent = '−';
      const num = document.createElement('span');
      num.textContent = String(q);
      num.setAttribute('aria-label', `Количество: ${q}`);
      const plus = document.createElement('button');
      plus.type = 'button';
      plus.dataset.q = '1';
      plus.setAttribute('aria-label', `Добавить ещё: ${b.title}`);
      plus.textContent = '+';
      qtyBox.append(minus, num, plus);
      info.append(h3, author, qtyBox);

      const side = document.createElement('div');
      side.className = 'cart-item__side';
      const price = document.createElement('span');
      price.className = 'cart-item__price';
      price.textContent = money(b.price * q);
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'cart-item__remove';
      remove.dataset.remove = '';
      remove.textContent = 'Убрать';
      remove.setAttribute('aria-label', `Убрать из стопки: ${b.title}`);
      side.append(price, remove);

      li.append(coverEl(id), info, side);
      cartList.appendChild(li);
    });

    setStep(currentStep);
  }

  function syncUI() {
    syncHeader();
    renderCart();
    persist();
  }

  function addToCart(id, count = 1) {
    cart.set(id, (cart.get(id) || 0) + count);
    syncUI();
    const n = countOf();
    announce(`«${BOOKS[id].title}» в стопке. Всего ${n} ${plural(n, ['книга', 'книги', 'книг'])}.`);
  }

  /* ---------- Page controls ---------- */

  const qtyValue = $('#qtyValue');
  $('#qtyMinus').addEventListener('click', () => { qty = Math.max(1, qty - 1); qtyValue.textContent = String(qty); });
  $('#qtyPlus').addEventListener('click', () => { qty = Math.min(9, qty + 1); qtyValue.textContent = String(qty); });
  bookAdd.addEventListener('click', () => addToCart(activeId, qty));

  $('#similarGrid').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-add]');
    if (!btn) return;
    const card = btn.closest('.book-card');
    if (card) addToCart(card.dataset.id, 1);
  });

  /* ---------- «Полистать» ---------- */

  const readerLayer = $('#readerLayer');
  const readerPanel = $('.reader', readerLayer);
  const readerPageEl = $('#readerPage');
  const readerCounter = $('#readerCount');
  const readerPrev = $('#readerPrev');
  const readerNext = $('#readerNext');
  const readerPages = PAGES[activeId] || [];
  let readerIdx = 0;
  let lastFocusReader = null;

  function renderReader() {
    readerPageEl.innerHTML = '';
    const p = document.createElement('p');
    p.textContent = readerPages[readerIdx] || '';
    readerPageEl.appendChild(p);
    readerPageEl.dataset.page = String(readerIdx + 1);
    readerCounter.textContent = `${readerIdx + 1} из ${readerPages.length}`;
    readerPrev.disabled = readerIdx === 0;
    readerNext.disabled = readerIdx === readerPages.length - 1;
  }

  function openReader() {
    lastFocusReader = document.activeElement;
    readerLayer.hidden = false;
    document.body.style.overflow = 'hidden';
    readerIdx = 0;
    renderReader();
    readerPanel.focus();
  }

  function closeReader() {
    readerLayer.hidden = true;
    document.body.style.overflow = layer.hidden ? '' : 'hidden';
    if (lastFocusReader && typeof lastFocusReader.focus === 'function') lastFocusReader.focus();
  }

  $('#bookLook').addEventListener('click', openReader);
  $$('[data-close-reader]', readerLayer).forEach((el) => el.addEventListener('click', closeReader));
  readerPrev.addEventListener('click', () => {
    if (readerIdx > 0) { readerIdx -= 1; renderReader(); }
  });
  readerNext.addEventListener('click', () => {
    if (readerIdx < readerPages.length - 1) { readerIdx += 1; renderReader(); }
  });

  /* ---------- Drawer ---------- */

  function openCart() {
    lastFocus = document.activeElement;
    layer.hidden = false;
    document.body.style.overflow = 'hidden';
    setStep(currentStep === 'success' ? 'cart' : currentStep);
    renderCart();
    const closeBtn = $('.cart__close', cartPanel);
    if (closeBtn) closeBtn.focus();
  }

  function closeCart() {
    if (currentStep === 'success') {
      cart.clear();
      currentStep = 'cart';
      orderForm.reset();
      clearError();
      syncHeader();
      persist();
      renderCart();
    }
    layer.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  cartOpenBtn.addEventListener('click', openCart);
  $$('[data-close-cart]', layer).forEach((el) => el.addEventListener('click', closeCart));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!readerLayer.hidden) {
      e.preventDefault();
      closeReader();
      return;
    }
    if (!layer.hidden) {
      e.preventDefault();
      closeCart();
    }
  });

  cartList.addEventListener('click', (e) => {
    const item = e.target.closest('.cart-item');
    if (!item) return;
    const id = item.dataset.id;
    const qBtn = e.target.closest('[data-q]');
    if (qBtn) {
      const next = (cart.get(id) || 0) + Number(qBtn.dataset.q);
      if (next <= 0) cart.delete(id);
      else cart.set(id, next);
      syncUI();
      return;
    }
    if (e.target.closest('[data-remove]')) {
      cart.delete(id);
      syncUI();
      announce(`«${BOOKS[id].title}» убрана из стопки.`);
    }
  });

  /* ---------- Checkout ---------- */

  const toCheckout = $('#toCheckout');
  const backToCart = $('#backToCart');
  const successClose = $('#successClose');

  toCheckout.addEventListener('click', () => {
    setStep('form');
    renderCart();
    orderName.focus();
  });

  backToCart.addEventListener('click', () => {
    clearError();
    setStep('cart');
  });

  successClose.addEventListener('click', () => {
    closeCart();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  function clearError() {
    formError.hidden = true;
    formError.textContent = '';
    orderName.removeAttribute('aria-invalid');
    orderPhone.removeAttribute('aria-invalid');
  }

  function showError(message, field) {
    formError.textContent = message;
    formError.hidden = false;
    if (field) {
      field.setAttribute('aria-invalid', 'true');
      field.focus();
    }
  }

  [orderName, orderPhone].forEach((field) => {
    field.addEventListener('input', () => {
      field.removeAttribute('aria-invalid');
      if (!formError.hidden) {
        formError.hidden = true;
        formError.textContent = '';
      }
    });
  });

  orderForm.addEventListener('submit', (e) => {
    e.preventDefault();
    clearError();
    const name = orderName.value.trim();
    const digits = orderPhone.value.replace(/\D/g, '');
    if (name.length < 2) {
      showError('Напишите, пожалуйста, как к вам обращаться.', orderName);
      return;
    }
    if (digits.length < 10) {
      showError('Проверьте номер телефона – нужно не меньше 10 цифр.', orderPhone);
      return;
    }
    const n = countOf();
    const total = totalOf();
    successText.textContent = `Спасибо, ${name}! Заказ на ${n} ${plural(n, ['книгу', 'книги', 'книг'])} на сумму ${money(total)} принят. Мы перезвоним в течение 15 минут и подтвердим детали.`;
    setStep('success');
  });

  /* ---------- Header & init ---------- */

  const header = $('.site-header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  renderBook();
  renderSimilar();
  renderCart();
  syncHeader();
})();
