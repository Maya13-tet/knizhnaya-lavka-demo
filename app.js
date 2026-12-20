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

  /* ---------- Cards & books ---------- */

  const bookCards = $$('.book-card');
  const cards = new Map(bookCards.map((c) => [c.dataset.id, c]));
  const totalBooks = bookCards.length;

  const priceOf = (id) => Number(cards.get(id).dataset.price);
  const titleOf = (id) => cards.get(id).dataset.title;

  /* ---------- Filters ---------- */

  const chips = $$('.chip');
  const shelfNote = $('#shelfNote');
  const genreNames = {
    classic: 'классика',
    scifi: 'фантастика',
    detective: 'детектив',
    kids: 'детям',
  };

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      chips.forEach((c) => {
        const active = c === chip;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-pressed', String(active));
      });
      const filter = chip.dataset.filter;
      let shown = 0;
      bookCards.forEach((card) => {
        const ok = filter === 'all' || card.dataset.genre === filter;
        card.hidden = !ok;
        if (ok) shown += 1;
      });
      shelfNote.textContent = filter === 'all'
        ? `${totalBooks} книг в наличии · твёрдая обложка`
        : `Показано ${shown} из ${totalBooks} · ${genreNames[filter]}`;
    });
  });

  /* ---------- Cart state ---------- */

  const STORAGE_KEY = 'pereplet-cart';
  const cart = new Map(); // id -> quantity
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]');
    if (Array.isArray(saved)) {
      saved.forEach(([id, q]) => {
        if (cards.has(id) && Number(q) > 0) cart.set(id, Number(q));
      });
    }
  } catch (e) { /* localStorage недоступен — работаем без сохранения */ }

  function persist() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries()));
    } catch (e) { /* ignore */ }
  }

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

  let lastFocus = null;
  let currentStep = 'cart'; // cart | form | success

  const entries = () => Array.from(cart.entries());
  const countOf = () => entries().reduce((sum, [, q]) => sum + q, 0);
  const totalOf = () => entries().reduce((sum, [id, q]) => sum + priceOf(id) * q, 0);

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
    cartPanel.classList.toggle('cart--form', step === 'form');
  }

  function syncHeader() {
    const n = countOf();
    cartCount.hidden = n === 0;
    cartCount.textContent = String(n);
    cartOpenBtn.setAttribute('aria-label', n === 0 ? 'Открыть стопку' : `Открыть стопку, книг: ${n}`);

    bookCards.forEach((card) => {
      const btn = $('[data-add]', card);
      const q = cart.get(card.dataset.id) || 0;
      btn.classList.toggle('is-added', q > 0);
      btn.textContent = q > 0 ? `В стопке · ${q}` : 'В стопку';
      btn.setAttribute('aria-label', q > 0
        ? `Добавить ещё: ${card.dataset.title}. В стопке ${q}`
        : `В стопку: ${card.dataset.title}`);
    });

    updateMoodAdd();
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
      const card = cards.get(id);
      const li = document.createElement('li');
      li.className = 'cart-item';
      li.dataset.id = id;

      const cover = $('.cover', card).cloneNode(true);
      cover.setAttribute('aria-hidden', 'true');
      cover.removeAttribute('role');

      const info = document.createElement('div');
      info.className = 'cart-item__info';
      const h3 = document.createElement('h3');
      h3.textContent = card.dataset.title;
      const author = document.createElement('p');
      author.textContent = card.dataset.author;

      const qty = document.createElement('div');
      qty.className = 'qty';
      const minus = document.createElement('button');
      minus.type = 'button';
      minus.dataset.q = '-1';
      minus.setAttribute('aria-label', `Убрать одну: ${card.dataset.title}`);
      minus.textContent = '−';
      const num = document.createElement('span');
      num.textContent = String(q);
      num.setAttribute('aria-label', `Количество: ${q}`);
      const plus = document.createElement('button');
      plus.type = 'button';
      plus.dataset.q = '1';
      plus.setAttribute('aria-label', `Добавить ещё: ${card.dataset.title}`);
      plus.textContent = '+';
      qty.append(minus, num, plus);

      info.append(h3, author, qty);

      const side = document.createElement('div');
      side.className = 'cart-item__side';
      const price = document.createElement('span');
      price.className = 'cart-item__price';
      price.textContent = money(priceOf(id) * q);
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'cart-item__remove';
      remove.dataset.remove = '';
      remove.textContent = 'Убрать';
      remove.setAttribute('aria-label', `Убрать из стопки: ${card.dataset.title}`);
      side.append(price, remove);

      li.append(cover, info, side);
      cartList.appendChild(li);
    });

    if (!orderForm.hidden) {
      // на шаге формы пересчитываем итог
      cartTotalForm.textContent = total;
    }
    setStep(currentStep);
  }

  function syncUI() {
    syncHeader();
    renderCart();
    persist();
  }

  function addToCart(id) {
    cart.set(id, (cart.get(id) || 0) + 1);
    syncUI();
    const n = countOf();
    announce(`«${titleOf(id)}» в стопке. Всего ${n} ${plural(n, ['книга', 'книги', 'книг'])}.`);
  }

  function changeQty(id, delta) {
    const next = (cart.get(id) || 0) + delta;
    if (next <= 0) cart.delete(id);
    else cart.set(id, next);
    syncUI();
  }

  function removeFromCart(id) {
    cart.delete(id);
    syncUI();
    announce(`«${titleOf(id)}» убрана из стопки.`);
  }

  /* ---------- Подбор по настроению ---------- */

  const MOODS = {
    laughter: { id: 'chairs', reason: 'Авантюра, погоня за бриллиантами и цитаты, которые знают наизусть.' },
    think: { id: 'orwell', reason: 'Антиутопия, после которой хочется спорить о свободе и о том, что такое правда.' },
    adventure: { id: 'picnic', reason: 'Зона, артефакты и золотой шар, исполняющий желания - буквально.' },
    cozy: { id: 'prince', reason: 'Тёплая история про розу, лиса и то, что зорко одно лишь сердце.' },
    mystery: { id: 'express', reason: 'Застрявший поезд, двенадцать пассажиров и ни одного алиби.' },
  };

  const moodButtons = $$('.mood-btn');
  const moodResult = $('#moodResult');
  let moodCurrent = null;

  function updateMoodAdd() {
    const btn = $('#moodAdd');
    if (!btn || !moodCurrent) return;
    const id = MOODS[moodCurrent].id;
    const q = cart.get(id) || 0;
    btn.classList.toggle('is-added', q > 0);
    btn.textContent = q > 0 ? `В стопке · ${q}` : 'В стопку';
    btn.setAttribute('aria-label', q > 0
      ? `Добавить ещё: ${cards.get(id).dataset.title}. В стопке ${q}`
      : `В стопку: ${cards.get(id).dataset.title}`);
  }

  function renderMood() {
    if (!moodCurrent) return;
    const card = cards.get(MOODS[moodCurrent].id);
    moodResult.innerHTML = '';

    const cover = $('.cover', card).cloneNode(true);
    cover.setAttribute('aria-hidden', 'true');

    const info = document.createElement('div');
    info.className = 'mood-result__info';
    const kicker = document.createElement('p');
    kicker.className = 'mood-result__kicker';
    kicker.textContent = 'Ваша книга';
    const h3 = document.createElement('h3');
    h3.className = 'mood-result__title';
    const link = document.createElement('a');
    link.href = `book.html?id=${card.dataset.id}`;
    link.textContent = card.dataset.title;
    h3.appendChild(link);
    const author = document.createElement('p');
    author.className = 'mood-result__author';
    author.textContent = card.dataset.author;
    const reason = document.createElement('p');
    reason.className = 'mood-result__reason';
    reason.textContent = MOODS[moodCurrent].reason;
    info.append(kicker, h3, author, reason);

    const actions = document.createElement('div');
    actions.className = 'mood-result__actions';
    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'add-btn';
    addBtn.id = 'moodAdd';
    addBtn.textContent = 'В стопку';
    const open = document.createElement('a');
    open.className = 'link-arrow';
    open.href = `book.html?id=${card.dataset.id}`;
    open.textContent = 'Открыть книгу';
    actions.append(addBtn, open);

    moodResult.append(cover, info, actions);
    moodResult.hidden = false;
    updateMoodAdd();
    announce(`Подобрана книга: ${card.dataset.title}.`);
  }

  moodButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      moodButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      moodCurrent = btn.dataset.mood;
      renderMood();
    });
  });

  moodResult.addEventListener('click', (e) => {
    if (e.target.closest('#moodAdd') && moodCurrent) addToCart(MOODS[moodCurrent].id);
  });

  /* ---------- Open / close drawer ---------- */

  function openCart() {
    lastFocus = document.activeElement;
    layer.hidden = false;
    document.body.style.overflow = 'hidden';
    setStep(cart.size === 0 ? 'cart' : (currentStep === 'success' ? 'cart' : currentStep));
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
    if (e.key === 'Escape' && !layer.hidden) {
      e.preventDefault();
      closeCart();
    }
  });

  /* ---------- Book grid & cart list clicks ---------- */

  $('#bookGrid').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-add]');
    if (!btn) return;
    const card = btn.closest('.book-card');
    if (card) addToCart(card.dataset.id);
  });

  cartList.addEventListener('click', (e) => {
    const item = e.target.closest('.cart-item');
    if (!item) return;
    const id = item.dataset.id;
    const qBtn = e.target.closest('[data-q]');
    if (qBtn) {
      changeQty(id, Number(qBtn.dataset.q));
      return;
    }
    if (e.target.closest('[data-remove]')) removeFromCart(id);
  });

  cartEmpty.querySelector('.btn').addEventListener('click', () => {
    closeCart();
    const catalog = document.getElementById('catalog');
    if (catalog) catalog.scrollIntoView({ behavior: 'smooth' });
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
    const catalog = document.getElementById('catalog');
    if (catalog) catalog.scrollIntoView({ behavior: 'smooth' });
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

  /* ---------- Header on scroll ---------- */

  const header = $('.site-header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Init ---------- */

  renderCart();
  syncHeader();
})();
