// app.js
"use strict";

const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
const clamp = (n,a,b) => Math.min(b, Math.max(a,n));

function esc(str){
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"
  }[c]));
}

const STORE = {
  cart: "kintsugi_cart"
};

const BEANS = [
  {
    id:"ethiopia",
    title:"Ethiopia Yirgacheffe",
    origin:"Эфиопия",
    process:"washed",
    roast:"medium",
    method:["filter"],
    notes:["жасмин","цитрус","чай"],
    price: 14.5,
    desc:"Чистая чашка, аромат цветов, мягкая кислотность.",
    season:true
  },
  {
    id:"colombia",
    title:"Colombia Huila",
    origin:"Колумбия",
    process:"washed",
    roast:"medium",
    method:["filter","espresso"],
    notes:["карамель","красные ягоды","какао"],
    price: 13.0,
    desc:"Сбалансированно: сладость и ясная структура.",
    season:false
  },
  {
    id:"brazil",
    title:"Brazil Cerrado",
    origin:"Бразилия",
    process:"natural",
    roast:"medium-dark",
    method:["milk","espresso"],
    notes:["орех","шоколад","печенье"],
    price: 12.0,
    desc:"Плотно и сладко. Отлично в молоке.",
    season:false
  },
  {
    id:"kenya",
    title:"Kenya Nyeri",
    origin:"Кения",
    process:"washed",
    roast:"light",
    method:["filter"],
    notes:["смородина","цитрус","сахар"],
    price: 15.5,
    desc:"Яркая кислотность, ягодная сладость, чистый финал.",
    season:true
  },
  {
    id:"blend",
    title:"House Espresso Blend",
    origin:"Смесь",
    process:"blend",
    roast:"medium-dark",
    method:["espresso","milk"],
    notes:["какао","орех","ирис"],
    price: 11.5,
    desc:"Стабильный эспрессо для каждый день.",
    season:false
  },
  {
    id:"decaf",
    title:"Decaf Colombia",
    origin:"Колумбия",
    process:"decaf",
    roast:"medium",
    method:["filter","espresso","milk"],
    notes:["карамель","какао","сухофрукты"],
    price: 14.0,
    desc:"Без кофеина, но с нормальным вкусом и телом.",
    season:false
  }
];

const MENU = {
  drinks: [
    { name:"Эспрессо", desc:"чистый, короткий", price:"2.5" },
    { name:"Американо", desc:"мягкий, прозрачный", price:"3.0" },
    { name:"Капучино", desc:"плотная пена, 180 мл", price:"3.6" },
    { name:"Латте", desc:"молоко, 250 мл", price:"4.0" },
    { name:"Фильтр", desc:"дневной выбор зерна", price:"3.2" }
  ],
  food: [
    { name:"Тост с авокадо", desc:"лимон, семечки", price:"7.0" },
    { name:"Сэндвич", desc:"индейка, сыр, салат", price:"6.5" },
    { name:"Гранола", desc:"йогурт, ягоды", price:"5.5" }
  ],
  dessert: [
    { name:"Брауни", desc:"какао, орех", price:"3.8" },
    { name:"Чизкейк", desc:"ваниль, цитрус", price:"4.2" },
    { name:"Круассан", desc:"сливочное тесто", price:"2.9" }
  ]
};

const EVENTS = [
  { date:"Сб 18:00", title:"Каппинг недели", text:"Дегустация трёх профилей. Обсуждаем, что меняется при обжарке." },
  { date:"Вт 19:30", title:"Brew class", text:"V60, Aeropress, дозировки и вода. Практика на месте." },
  { date:"Пт 17:00", title:"Открытый сет", text:"Музыка без громкости. Можно работать и пить фильтр." }
];

let state = {
  method: "all",
  q: "",
  sort: "season"
};

let cart = loadCart();

/* ---------- init ---------- */
initNav();
initProgress();
renderBeans();
initBeanControls();
renderMenu("drinks");
initTabs();
renderEvents();
initActions();
initDrawer();
initModal();
initLightbox();
$("#year").textContent = String(new Date().getFullYear());
updateCartBadge();

/* ---------- nav + progress ---------- */
function initNav(){
  const btn = $("#navBtn");
  const menu = $("#navMenu");
  btn.addEventListener("click", () => {
    const open = menu.classList.toggle("is-on");
    btn.setAttribute("aria-expanded", String(open));
  });
  $$(".nav__link", menu).forEach(a => a.addEventListener("click", () => {
    menu.classList.remove("is-on");
    btn.setAttribute("aria-expanded","false");
  }));
  document.addEventListener("click", (e) => {
    if(!menu.contains(e.target) && !btn.contains(e.target)){
      menu.classList.remove("is-on");
      btn.setAttribute("aria-expanded","false");
    }
  });
}

function initProgress(){
  const bar = $("#progressBar");
  window.addEventListener("scroll", () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const p = h > 0 ? (window.scrollY / h) * 100 : 0;
    bar.style.width = `${clamp(p,0,100)}%`;
  }, { passive:true });
}

/* ---------- beans ---------- */
function initBeanControls(){
  $$(".seg__b").forEach(b => b.addEventListener("click", () => {
    $$(".seg__b").forEach(x => x.classList.remove("is-on"));
    b.classList.add("is-on");
    state.method = b.dataset.method;
    renderBeans();
  }));
  $("#beanSearch").addEventListener("input", (e) => {
    state.q = e.target.value.trim().toLowerCase();
    renderBeans();
  });
  $("#beanSort").addEventListener("change", (e) => {
    state.sort = e.target.value;
    renderBeans();
  });
}

function filterBeans(){
  let arr = BEANS.filter(b => {
    const okMethod = state.method === "all" ? true : b.method.includes(state.method);
    const hay = (b.title + " " + b.origin + " " + b.process + " " + b.notes.join(" ") + " " + b.roast).toLowerCase();
    const okQ = !state.q ? true : hay.includes(state.q);
    return okMethod && okQ;
  });

  if(state.sort === "priceAsc") arr.sort((a,b) => a.price - b.price);
  else if(state.sort === "priceDesc") arr.sort((a,b) => b.price - a.price);
  else arr.sort((a,b) => (b.season?1:0) - (a.season?1:0) || b.price - a.price);

  return arr;
}

function renderBeans(){
  const grid = $("#beanGrid");
  const items = filterBeans();

  if(items.length === 0){
    grid.innerHTML = `<div class="bean" style="grid-column:1 / -1">
      <h3 class="bean__title">Ничего не найдено</h3>
      <p class="bean__desc">Попробуй другой запрос или метод.</p>
    </div>`;
    return;
  }

  grid.innerHTML = items.map(b => {
    const notes = b.notes.slice(0,3).map(n => `<span class="note">${esc(n)}</span>`).join("");
    const tag = b.season ? `<div class="bean__tag">сезон</div>` : "";
    return `<article class="bean">
      ${tag}
      <div class="bean__top">
        <div>
          <h3 class="bean__title">${esc(b.title)}</h3>
          <div class="bean__meta">${esc(b.origin)} • ${esc(b.process)} • ${esc(b.roast)}</div>
        </div>
        <div class="bean__meta">${formatPrice(b.price)}</div>
      </div>
      <p class="bean__desc">${esc(b.desc)}</p>
      <div class="bean__notes">${notes}</div>
      <div class="bean__actions">
        <button class="btn btn--primary add" data-id="${esc(b.id)}" type="button">В корзину</button>
        <button class="btn btn--ghost details" data-id="${esc(b.id)}" type="button">Подробнее</button>
      </div>
    </article>`;
  }).join("");

  $$(".add", grid).forEach(btn => btn.addEventListener("click", () => addToCart(btn.dataset.id)));
  $$(".details", grid).forEach(btn => btn.addEventListener("click", () => openBeanModal(btn.dataset.id)));
}

function formatPrice(n){
  return `€${n.toFixed(2)}`;
}

/* ---------- menu tabs ---------- */
function initTabs(){
  $$(".tab").forEach(t => t.addEventListener("click", () => {
    $$(".tab").forEach(x => {
      x.classList.remove("is-on");
      x.setAttribute("aria-selected","false");
    });
    t.classList.add("is-on");
    t.setAttribute("aria-selected","true");
    renderMenu(t.dataset.tab);
  }));
}

function renderMenu(tab){
  const box = $("#menuWrap");
  const items = MENU[tab] || [];
  box.innerHTML = items.map(i => `
    <div class="menu__row">
      <div class="menu__name">${esc(i.name)}</div>
      <div class="menu__desc">${esc(i.desc)}</div>
      <div class="menu__price">€${esc(i.price)}</div>
    </div>
  `).join("");
}

/* ---------- events ---------- */
function renderEvents(){
  const el = $("#eventsList");
  el.innerHTML = EVENTS.map(e => `
    <article class="event">
      <div class="event__date">${esc(e.date)}</div>
      <h3 class="event__title">${esc(e.title)}</h3>
      <p class="event__text">${esc(e.text)}</p>
      <div class="event__cta">
        <button class="btn btn--ghost openReserve" type="button">Записаться</button>
      </div>
    </article>
  `).join("");
  $$(".openReserve", el).forEach(b => b.addEventListener("click", openReserve));
}

/* ---------- actions ---------- */
function initActions(){
  $("#openCart").addEventListener("click", openDrawer);
  $("#closeCart").addEventListener("click", closeDrawer);
  $("#drawer").addEventListener("click", (e) => {
    if(e.target && e.target.getAttribute && e.target.getAttribute("data-close") === "true") closeDrawer();
  });

  $("#openSub").addEventListener("click", openSubscription);
  $("#openReserve").addEventListener("click", openReserve);
  $("#openReserve2").addEventListener("click", openReserve);
  $("#copyEmail").addEventListener("click", copyEmail);

  $("#openChangelog").addEventListener("click", () => openModal("Что внутри сайта", `
    <ul style="margin:0; padding-left:18px; font-family: ui-sans-serif, system-ui; color: var(--muted)">
      <li>Фильтры/поиск/сортировка карточек зерна</li>
      <li>Корзина в drawer: количество, удаление, итог</li>
      <li>Модальные окна: детали, подписка, бронь</li>
      <li>Галерея lightbox без картинок: демонстрация UI</li>
      <li>Адаптив и аккуратная типографика</li>
    </ul>
  `, [{label:"Закрыть", primary:true, onClick: closeModal}]));

  $("#openLegal").addEventListener("click", () => openModal("Политика", `
    <p style="margin-top:0; font-family: ui-sans-serif, system-ui; color: var(--muted)">
      Текст-заглушка. Здесь обычно размещают политику обработки данных и условия доставки.
    </p>
  `, [{label:"Закрыть", primary:true, onClick: closeModal}]));

  $("#openLightbox").addEventListener("click", () => openLightbox(0));
}

/* ---------- cart ---------- */
function loadCart(){
  const raw = localStorage.getItem(STORE.cart);
  if(!raw) return {};
  try{
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  }catch(_){
    return {};
  }
}
function saveCart(){
  localStorage.setItem(STORE.cart, JSON.stringify(cart));
}

function addToCart(id){
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  updateCartBadge();
  renderCart();
}

function removeFromCart(id){
  delete cart[id];
  saveCart();
  updateCartBadge();
  renderCart();
}

function incQty(id){
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  updateCartBadge();
  renderCart();
}

function decQty(id){
  const n = cart[id] || 0;
  if(n <= 1) delete cart[id];
  else cart[id] = n - 1;
  saveCart();
  updateCartBadge();
  renderCart();
}

function updateCartBadge(){
  const count = Object.values(cart).reduce((a,b) => a + b, 0);
  $("#cartCount").textContent = String(count);
}

function getCartItems(){
  return Object.entries(cart).map(([id, qty]) => {
    const bean = BEANS.find(b => b.id === id);
    return bean ? { ...bean, qty } : null;
  }).filter(Boolean);
}

function cartTotal(items){
  return items.reduce((sum, it) => sum + it.price * it.qty, 0);
}

/* ---------- drawer ---------- */
let lastFocus = null;

function initDrawer(){
  renderCart();
  document.addEventListener("keydown", (e) => {
    if(e.key === "Escape"){
      if($("#drawer").classList.contains("is-on")) closeDrawer();
      if($("#modal").classList.contains("is-on")) closeModal();
      if($("#lightbox").classList.contains("is-on")) closeLightbox();
    }
  });
}

function openDrawer(){
  lastFocus = document.activeElement;
  const d = $("#drawer");
  d.classList.add("is-on");
  d.setAttribute("aria-hidden","false");
  renderCart();
  $("#closeCart").focus();
}

function closeDrawer(){
  const d = $("#drawer");
  d.classList.remove("is-on");
  d.setAttribute("aria-hidden","true");
  if(lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
}

function renderCart(){
  const body = $("#cartBody");
  const foot = $("#cartFoot");
  const items = getCartItems();

  if(items.length === 0){
    body.innerHTML = `<p style="margin-top:0; font-family: ui-sans-serif, system-ui; color: var(--muted)">Корзина пустая. Выбери зерно — и оно появится здесь.</p>`;
    foot.innerHTML = `<span class="muted">Итого: €0.00</span>
      <button class="btn btn--primary" type="button" disabled>Оформить</button>`;
    return;
  }

  body.innerHTML = items.map(it => `
    <div class="cartItem">
      <div>
        <div class="cartItem__t">${esc(it.title)}</div>
        <div class="cartItem__m">${esc(it.origin)} • ${formatPrice(it.price)} за 250г</div>
        <div class="qty" style="margin-top:8px">
          <button class="qbtn dec" type="button" data-id="${esc(it.id)}">−</button>
          <span>${it.qty}</span>
          <button class="qbtn inc" type="button" data-id="${esc(it.id)}">+</button>
          <button class="btn btn--ghost rm" type="button" data-id="${esc(it.id)}" style="margin-left:auto">Удалить</button>
        </div>
      </div>
      <div style="font-family: ui-sans-serif, system-ui; font-weight:700; align-self:start">
        ${formatPrice(it.price * it.qty)}
      </div>
    </div>
  `).join("");

  const total = cartTotal(items);
  foot.innerHTML = `<span class="muted">Итого: ${formatPrice(total)}</span>
    <button class="btn btn--primary" id="checkoutBtn" type="button">Оформить</button>`;

  $$(".inc", body).forEach(b => b.addEventListener("click", () => incQty(b.dataset.id)));
  $$(".dec", body).forEach(b => b.addEventListener("click", () => decQty(b.dataset.id)));
  $$(".rm", body).forEach(b => b.addEventListener("click", () => removeFromCart(b.dataset.id)));

  $("#checkoutBtn").addEventListener("click", openCheckout);
}

/* ---------- modal ---------- */
function initModal(){
  $("#closeModal").addEventListener("click", closeModal);
  $("#modal").addEventListener("click", (e) => {
    if(e.target && e.target.getAttribute && e.target.getAttribute("data-close") === "true") closeModal();
  });
}

function openModal(title, bodyHtml, actions=[]){
  lastFocus = document.activeElement;
  $("#modalTitle").textContent = title;
  $("#modalBody").innerHTML = bodyHtml;

  const foot = $("#modalFoot");
  foot.innerHTML = actions.map((a, i) => {
    const cls = a.primary ? "btn btn--primary" : "btn btn--ghost";
    return `<button class="${cls}" type="button" data-act="${i}">${esc(a.label)}</button>`;
  }).join("");

  $$(".btn", foot).forEach(btn => btn.addEventListener("click", () => {
    const i = Number(btn.dataset.act);
    const act = actions[i];
    if(act && typeof act.onClick === "function") act.onClick();
  }));

  const m = $("#modal");
  m.classList.add("is-on");
  m.setAttribute("aria-hidden","false");

  const focusables = getFocusable(m);
  (focusables[0] || $("#closeModal")).focus();

  m.addEventListener("keydown", trapTab);
}

function closeModal(){
  const m = $("#modal");
  m.classList.remove("is-on");
  m.setAttribute("aria-hidden","true");
  $("#modalBody").innerHTML = "";
  $("#modalFoot").innerHTML = "";
  m.removeEventListener("keydown", trapTab);
  if(lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
}

function getFocusable(root){
  return $$('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])', root)
    .filter(el => el.offsetParent !== null);
}
function trapTab(e){
  if(e.key !== "Tab") return;
  const root = e.currentTarget;
  const focusables = getFocusable(root);
  if(focusables.length === 0) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if(e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
  if(!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
}

/* ---------- modal content ---------- */
function openBeanModal(id){
  const b = BEANS.find(x => x.id === id);
  if(!b) return;

  const methods = b.method.map(m => m.toUpperCase()).join(", ");
  const notes = b.notes.map(n => `<span style="display:inline-block; margin:4px 6px 0 0; padding:6px 10px; border-radius:999px; border:1px solid rgba(31,26,20,.14); background: rgba(31,26,20,.03); font-family: ui-sans-serif, system-ui; color: var(--muted); font-size:12px">${esc(n)}</span>`).join("");

  openModal(b.title, `
    <div style="display:grid; gap:12px">
      <div style="border:1px solid rgba(31,26,20,.14); border-radius:18px; padding:12px 14px; background: rgba(31,26,20,.03)">
        <div style="font-family: ui-sans-serif, system-ui; color: var(--muted); font-size:13px">${esc(b.origin)} • ${esc(b.process)} • ${esc(b.roast)} • методы: ${esc(methods)}</div>
        <p style="margin:10px 0 0; font-family: ui-sans-serif, system-ui; color: var(--muted)">${esc(b.desc)}</p>
      </div>
      <div>
        <div style="font-family: ui-sans-serif, system-ui; font-weight:700; margin-bottom:8px">Ноты</div>
        <div>${notes}</div>
      </div>
      <div style="font-family: ui-sans-serif, system-ui; font-weight:800; font-size:18px">Цена: ${formatPrice(b.price)} / 250г</div>
    </div>
  `, [
    { label:"В корзину", primary:true, onClick: () => { addToCart(b.id); closeModal(); openDrawer(); } },
    { label:"Закрыть", primary:false, onClick: closeModal }
  ]);
}

function openSubscription(){
  openModal("Подписка", `
    <p style="margin-top:0; font-family: ui-sans-serif, system-ui; color: var(--muted)">
      Раз в 2 недели доставляем 2 пакета по 250г. Можно выбрать: фильтр или эспрессо.
    </p>
    <div style="display:grid; gap:10px; margin-top:12px">
      <label style="display:grid; gap:6px; font-family: ui-sans-serif, system-ui">
        <span style="color: var(--muted); font-size:13px">План</span>
        <select id="subPlan" style="border:1px solid rgba(31,26,20,.14); border-radius:16px; padding:11px 12px; background: rgba(251,246,238,.70)">
          <option value="filter">Фильтр</option>
          <option value="espresso">Эспрессо</option>
          <option value="mix">Микс</option>
        </select>
      </label>

      <label style="display:grid; gap:6px; font-family: ui-sans-serif, system-ui">
        <span style="color: var(--muted); font-size:13px">Email</span>
        <input id="subEmail" type="email" placeholder="name@mail.com"
          style="border:1px solid rgba(31,26,20,.14); border-radius:16px; padding:11px 12px; background: rgba(251,246,238,.70)" />
      </label>

      <div id="subMsg" style="min-height:18px; font-family: ui-sans-serif, system-ui; color: var(--muted); font-size:13px"></div>
    </div>
  `, [
    { label:"Оформить", primary:true, onClick: () => {
      const email = String($("#subEmail")?.value || "").trim();
      const plan = String($("#subPlan")?.value || "filter");
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      const msg = $("#subMsg");
      if(!ok){
        if(msg) msg.textContent = "Укажи корректный email";
        return;
      }
      localStorage.setItem("kintsugi_subscription", JSON.stringify({ email, plan, at: new Date().toISOString() }));
      closeModal();
      openModal("Готово", `
        <p style="margin-top:0; font-family: ui-sans-serif, system-ui; color: var(--muted)">
          Подписка сохранена локально (демо). Можно подключить реальную отправку через backend.
        </p>
      `, [{label:"Закрыть", primary:true, onClick: closeModal}]);
    }},
    { label:"Отмена", primary:false, onClick: closeModal }
  ]);
}

function openReserve(){
  openModal("Бронь стола", `
    <p style="margin-top:0; font-family: ui-sans-serif, system-ui; color: var(--muted)">
      Форма-демо: сохраняем бронь локально, чтобы показать сценарий настоящего сайта.
    </p>
    <div style="display:grid; gap:10px; margin-top:12px">
      <label style="display:grid; gap:6px; font-family: ui-sans-serif, system-ui">
        <span style="color: var(--muted); font-size:13px">Имя</span>
        <input id="rName" type="text" placeholder="Имя" minlength="2"
          style="border:1px solid rgba(31,26,20,.14); border-radius:16px; padding:11px 12px; background: rgba(251,246,238,.70)" />
      </label>
      <div style="display:grid; grid-template-columns: 1fr 1fr; gap:10px">
        <label style="display:grid; gap:6px; font-family: ui-sans-serif, system-ui">
          <span style="color: var(--muted); font-size:13px">Дата</span>
          <input id="rDate" type="date"
            style="border:1px solid rgba(31,26,20,.14); border-radius:16px; padding:11px 12px; background: rgba(251,246,238,.70)" />
        </label>
        <label style="display:grid; gap:6px; font-family: ui-sans-serif, system-ui">
          <span style="color: var(--muted); font-size:13px">Время</span>
          <input id="rTime" type="time"
            style="border:1px solid rgba(31,26,20,.14); border-radius:16px; padding:11px 12px; background: rgba(251,246,238,.70)" />
        </label>
      </div>
      <label style="display:grid; gap:6px; font-family: ui-sans-serif, system-ui">
        <span style="color: var(--muted); font-size:13px">Гостей</span>
        <select id="rGuests"
          style="border:1px solid rgba(31,26,20,.14); border-radius:16px; padding:11px 12px; background: rgba(251,246,238,.70)">
          <option>1</option><option>2</option><option>3</option><option>4</option><option>5</option><option>6</option>
        </select>
      </label>
      <div id="rMsg" style="min-height:18px; font-family: ui-sans-serif, system-ui; color: var(--muted); font-size:13px"></div>
    </div>
  `, [
    { label:"Сохранить", primary:true, onClick: () => {
      const name = String($("#rName")?.value || "").trim();
      const date = String($("#rDate")?.value || "").trim();
      const time = String($("#rTime")?.value || "").trim();
      const guests = String($("#rGuests")?.value || "2");
      const msg = $("#rMsg");
      if(name.length < 2){ if(msg) msg.textContent = "Имя: минимум 2 символа"; return; }
      if(!date || !time){ if(msg) msg.textContent = "Укажи дату и время"; return; }
      localStorage.setItem("kintsugi_reservation", JSON.stringify({ name, date, time, guests, at: new Date().toISOString() }));
      closeModal();
      openModal("Готово", `
        <p style="margin-top:0; font-family: ui-sans-serif, system-ui; color: var(--muted)">
          Бронь сохранена локально (демо).
        </p>
      `, [{label:"Закрыть", primary:true, onClick: closeModal}]);
    }},
    { label:"Отмена", primary:false, onClick: closeModal }
  ]);
}

function openCheckout(){
  const items = getCartItems();
  const total = cartTotal(items);
  openModal("Оформление", `
    <p style="margin-top:0; font-family: ui-sans-serif, system-ui; color: var(--muted)">
      Демо-оформление: очищаем корзину и сохраняем чек локально.
    </p>
    <div style="border:1px solid rgba(31,26,20,.14); border-radius:18px; padding:12px 14px; background: rgba(31,26,20,.03)">
      ${items.map(i => `<div style="display:flex; justify-content:space-between; gap:12px; font-family: ui-sans-serif, system-ui; margin:6px 0">
        <span>${esc(i.title)} × ${i.qty}</span>
        <span style="font-weight:700">${formatPrice(i.price * i.qty)}</span>
      </div>`).join("")}
      <div style="display:flex; justify-content:space-between; gap:12px; font-family: ui-sans-serif, system-ui; margin-top:10px; padding-top:10px; border-top:1px solid rgba(31,26,20,.10)">
        <span style="font-weight:800">Итого</span>
        <span style="font-weight:800">${formatPrice(total)}</span>
      </div>
    </div>
  `, [
    { label:"Подтвердить", primary:true, onClick: () => {
      localStorage.setItem("kintsugi_order", JSON.stringify({ items, total, at: new Date().toISOString() }));
      cart = {};
      saveCart();
      updateCartBadge();
      renderCart();
      closeModal();
      closeDrawer();
      openModal("Заказ принят", `
        <p style="margin-top:0; font-family: ui-sans-serif, system-ui; color: var(--muted)">
          Заказ сохранён локально (демо). Здесь обычно будет интеграция с оплатой.
        </p>
      `, [{label:"Закрыть", primary:true, onClick: closeModal}]);
    }},
    { label:"Отмена", primary:false, onClick: closeModal }
  ]);
}

/* ---------- lightbox ---------- */
const GALLERY = [
  { name:"Бар", colors:["#e9dfd2","#d9c3a1","#b8862b"] },
  { name:"Обжарка", colors:["#f2e7db","#b85b3b","#1f1a14"] },
  { name:"Зёрна", colors:["#efe3d6","#2f6b4f","#b8862b"] },
  { name:"Упаковка", colors:["#f6eddc","#1f1a14","#b85b3b"] }
];
let lbIndex = 0;

function initLightbox(){
  $("#lbClose").addEventListener("click", closeLightbox);
  $("#lightbox").addEventListener("click", (e) => {
    if(e.target && e.target.getAttribute && e.target.getAttribute("data-close") === "true") closeLightbox();
  });
  $("#lbPrev").addEventListener("click", () => openLightbox(lbIndex - 1));
  $("#lbNext").addEventListener("click", () => openLightbox(lbIndex + 1));

  const thumbs = $("#lbThumbs");
  thumbs.innerHTML = GALLERY.map((g, i) => `
    <button class="thumb" type="button" data-i="${i}" aria-label="${esc(g.name)}"
      style="background: linear-gradient(135deg, ${g.colors[0]}, ${g.colors[1]}, ${g.colors[2]});"></button>
  `).join("");

  $$(".thumb", thumbs).forEach(t => t.addEventListener("click", () => openLightbox(Number(t.dataset.i))));
}

function openLightbox(i){
  const lb = $("#lightbox");
  lbIndex = (i + GALLERY.length) % GALLERY.length;
  const g = GALLERY[lbIndex];
  $("#lbCaption").textContent = g.name;

  const img = $("#lbImg");
  img.style.background = `radial-gradient(700px 360px at 35% 25%, rgba(184,134,43,.18), transparent 60%),
    linear-gradient(135deg, ${g.colors[0]}, ${g.colors[1]}, ${g.colors[2]})`;

  $$(".thumb", $("#lbThumbs")).forEach((t, idx) => t.classList.toggle("is-on", idx === lbIndex));

  lastFocus = document.activeElement;
  lb.classList.add("is-on");
  lb.setAttribute("aria-hidden","false");
  $("#lbNext").focus();
}

function closeLightbox(){
  const lb = $("#lightbox");
  lb.classList.remove("is-on");
  lb.setAttribute("aria-hidden","true");
  if(lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
}

/* ---------- misc ---------- */
async function copyEmail(){
  const email = "hello@kintsugi.coffee";
  try{
    await navigator.clipboard.writeText(email);
    openModal("Скопировано", `
      <p style="margin-top:0; font-family: ui-sans-serif, system-ui; color: var(--muted)">
        Email скопирован: <b>${esc(email)}</b>
      </p>
    `, [{label:"Закрыть", primary:true, onClick: closeModal}]);
  }catch(_){
    openModal("Не удалось", `
      <p style="margin-top:0; font-family: ui-sans-serif, system-ui; color: var(--muted)">
        Скопируй вручную: <b>${esc(email)}</b>
      </p>
    `, [{label:"Закрыть", primary:true, onClick: closeModal}]);
  }
}
