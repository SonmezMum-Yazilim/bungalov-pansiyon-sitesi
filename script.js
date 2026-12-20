/* =========================================================
   Ihlamur Vadi Evleri — ayarlar
   Müşteriye uyarlarken yalnızca bu bölümü değiştirmeniz yeterli.
   ========================================================= */
const WHATSAPP_NUMBER = "905324445566";       // başında + ve 0 olmadan
const PHONE_DISPLAY   = "0532 444 55 66";
const PHONE_TEL       = "+905324445566";
const ADDRESS         = "Kırkpınar Soğuksu Mah., Sapanca / Sakarya";

/* Gecelik fiyatlar (2 kişi, kahvaltı dahil). base = fiyata dahil kişi, max = kapasite */
const ROOMS = {
  orman:  { name: "Orman Evi",        weekday: 4900, weekend: 6700,  base: 2, max: 2 },
  aframe: { name: "Şömineli A-Frame", weekday: 6200, weekend: 8500,  base: 2, max: 2 },
  teras:  { name: "Teraslı Vadi Evi", weekday: 7200, weekend: 9600,  base: 2, max: 3 },
  aile:   { name: "Aile Evi",         weekday: 9800, weekend: 12900, base: 4, max: 5 },
};
const EXTRA_ADULT = 1250;        // fiyata dahil kişinin üstündeki her yetişkin, gecelik
const LONG_STAY_NIGHTS = 2;      // bu kadar gece ve üzeri indirimli
const LONG_STAY_DISCOUNT = 0.10;

/* ========================================================= */

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const tl = (n) => n.toLocaleString("tr-TR") + " ₺";
const waLink = (text) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
const DEFAULT_MSG = "Merhaba, bungalovlarınız için müsaitlik sormak istiyorum.";

/* Ortak linkler */
$$(".js-wa").forEach((a) => (a.href = waLink(DEFAULT_MSG)));
$$(".js-tel").forEach((a) => (a.href = "tel:" + PHONE_TEL));
$$(".js-phone").forEach((el) => (el.textContent = PHONE_DISPLAY));
$$(".js-address").forEach((el) => (el.textContent = ADDRESS));
$$(".js-dir").forEach((a) => (a.href = "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent("Kırkpınar, Sapanca, Sakarya")));
$("#year").textContent = new Date().getFullYear();

/* Header */
const header = $("#header");
const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 40);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

/* Mobil menü */
const burger = $("#burger");
const nav = $("#nav");
const setMenu = (open) => {
  nav.classList.toggle("is-open", open);
  header.classList.toggle("menu-open", open);
  burger.setAttribute("aria-expanded", open);
  burger.setAttribute("aria-label", open ? "Menüyü kapat" : "Menüyü aç");
  document.body.style.overflow = open ? "hidden" : "";
};
burger.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
$$("a", nav).forEach((a) => a.addEventListener("click", () => setMenu(false)));

/* Belirme animasyonu */
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target;
    const siblings = $$(":scope > .reveal", el.parentElement);
    el.style.transitionDelay = Math.min(siblings.indexOf(el), 6) * 80 + "ms";
    el.classList.add("is-in");
    setTimeout(() => (el.style.transitionDelay = ""), 1300);
    io.unobserve(el);
  });
}, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
$$(".reveal").forEach((el) => io.observe(el));

/* ---------- Tarih yardımcıları ---------- */
const iso = (d) => {
  const z = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
};
const parse = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const human = (d) => d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "short" });

const today = new Date(); today.setHours(0, 0, 0, 0);

function wireDates(form) {
  const inEl = form.elements.in;
  const outEl = form.elements.out;
  inEl.min = iso(today);
  outEl.min = iso(addDays(today, 1));
  inEl.addEventListener("change", () => {
    if (!inEl.value) return;
    const next = iso(addDays(parse(inEl.value), 1));
    outEl.min = next;
    if (!outEl.value || outEl.value <= inEl.value) outEl.value = next;
    form.dispatchEvent(new Event("datechange"));
  });
  outEl.addEventListener("change", () => form.dispatchEvent(new Event("datechange")));
}

function readDates(form) {
  const a = form.elements.in.value, b = form.elements.out.value;
  if (!a || !b) return { error: "Lütfen giriş ve çıkış tarihlerini seçin." };
  const din = parse(a), dout = parse(b);
  if (din < today) return { error: "Giriş tarihi geçmiş bir gün olamaz." };
  if (dout <= din) return { error: "Çıkış tarihi girişten sonra olmalı." };
  const nights = Math.round((dout - din) / 86400000);
  return { din, dout, nights };
}

/* ---------- Fiyat hesabı ---------- */
function quote(roomKey, din, nights, adults) {
  const r = ROOMS[roomKey];
  let weekdayN = 0, weekendN = 0;
  for (let i = 0; i < nights; i++) {
    const day = addDays(din, i).getDay(); // gecenin başladığı gün
    if (day === 5 || day === 6) weekendN++; else weekdayN++;
  }
  const extra = Math.max(0, adults - r.base);
  const rooms = weekdayN * r.weekday + weekendN * r.weekend;
  const extras = extra * EXTRA_ADULT * nights;
  const subtotal = rooms + extras;
  const discount = nights >= LONG_STAY_NIGHTS ? Math.round(subtotal * LONG_STAY_DISCOUNT) : 0;
  return { r, weekdayN, weekendN, extra, extras, subtotal, discount, total: subtotal - discount };
}

/* "Fark etmez" seçilirse kişi sayısına uyan en uygun ev */
function bestRoom(people) {
  return Object.keys(ROOMS)
    .filter((k) => ROOMS[k].max >= people)
    .sort((a, b) => ROOMS[a].weekday - ROOMS[b].weekday)[0];
}

/* ---------- Giriş bölümündeki hızlı form ---------- */
const heroForm = $("#heroForm");
const heroErr = $(".booking__error", heroForm);
wireDates(heroForm);
heroForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const d = readDates(heroForm);
  if (d.error) { heroErr.textContent = d.error; heroErr.hidden = false; return; }
  heroErr.hidden = true;
  const guests = heroForm.elements.guests.value;
  const msg = [
    "Merhaba, müsaitlik sormak istiyorum.",
    `Giriş: ${human(d.din)}`,
    `Çıkış: ${human(d.dout)} (${d.nights} gece)`,
    `Kişi: ${guests}`,
  ].join("\n");
  window.open(waLink(msg), "_blank", "noopener");
});

/* ---------- Ayrıntılı müsaitlik formu ---------- */
const form = $("#availForm");
const est = $("#estimate");
const formErr = $(".aform__error", form);
wireDates(form);

function currentSelection() {
  const adults = Number(form.elements.adults.value);
  const kids = Number(form.elements.kids.value);
  const chosen = form.elements.room.value;
  const people = adults + kids;
  const roomKey = chosen === "farketmez" ? bestRoom(people) : chosen;
  return { adults, kids, people, chosen, roomKey };
}

function renderEstimate() {
  const d = readDates(form);
  const s = currentSelection();
  if (d.error) {
    est.innerHTML = `<p class="estimate__empty">Tarih seçtiğinizde tahmini tutarı burada göreceksiniz.</p>`;
    return;
  }
  if (!s.roomKey) {
    est.innerHTML = `<p class="estimate__warn">${s.people} kişi tek bir eve sığmıyor. İki ev ayırabiliriz; mesajınızda belirtin.</p>`;
    return;
  }
  const r = ROOMS[s.roomKey];
  if (s.people > r.max) {
    est.innerHTML = `<p class="estimate__warn">${r.name} en fazla ${r.max} kişilik. ${s.people} kişi için Aile Evi'ni seçebilirsiniz.</p>`;
    return;
  }
  const q = quote(s.roomKey, d.din, d.nights, s.adults);
  const rows = [];
  rows.push(`<div class="estimate__row"><span>${s.chosen === "farketmez" ? "Önerilen ev" : "Ev"}</span><b>${r.name}</b></div>`);
  rows.push(`<div class="estimate__row"><span>${human(d.din)} → ${human(d.dout)}</span><b>${d.nights} gece</b></div>`);
  if (q.weekdayN) rows.push(`<div class="estimate__row"><span>${q.weekdayN} gece hafta içi × ${tl(r.weekday)}</span><b>${tl(q.weekdayN * r.weekday)}</b></div>`);
  if (q.weekendN) rows.push(`<div class="estimate__row"><span>${q.weekendN} gece hafta sonu × ${tl(r.weekend)}</span><b>${tl(q.weekendN * r.weekend)}</b></div>`);
  if (q.extra) rows.push(`<div class="estimate__row"><span>Ek ${q.extra} yetişkin</span><b>${tl(q.extras)}</b></div>`);
  if (q.discount) rows.push(`<div class="estimate__row"><span>${LONG_STAY_NIGHTS}+ gece indirimi (%${LONG_STAY_DISCOUNT * 100})</span><b>−${tl(q.discount)}</b></div>`);
  est.innerHTML = rows.join("") +
    `<div class="estimate__total"><span>Tahmini toplam</span><b>${tl(q.total)}</b></div>` +
    `<p class="estimate__note">Kahvaltı dahildir. Kesin fiyat müsaitlik teyidiyle birlikte bildirilir.</p>`;
}

form.addEventListener("datechange", renderEstimate);
form.addEventListener("change", renderEstimate);

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const d = readDates(form);
  if (d.error) { formErr.textContent = d.error; formErr.hidden = false; return; }
  formErr.hidden = true;
  const s = currentSelection();
  const name = form.elements.name.value.trim();
  const note = form.elements.note.value.trim();
  const roomText = s.chosen === "farketmez" ? "Fark etmez" : ROOMS[s.chosen].name;
  const lines = [
    "Merhaba, müsaitlik sormak istiyorum.",
    `Giriş: ${human(d.din)}`,
    `Çıkış: ${human(d.dout)} (${d.nights} gece)`,
    `Kişi: ${s.adults} yetişkin${s.kids ? `, ${s.kids} çocuk` : ""}`,
    `Ev tipi: ${roomText}`,
  ];
  if (note) lines.push(`Not: ${note}`);
  if (name) lines.push(`Ad: ${name}`);
  window.open(waLink(lines.join("\n")), "_blank", "noopener");
});

/* Oda kartlarındaki "Müsaitlik sor" → formda o evi seç */
$$(".js-room").forEach((btn) =>
  btn.addEventListener("click", () => {
    const radio = form.querySelector(`input[name="room"][value="${btn.dataset.room}"]`);
    if (radio) { radio.checked = true; renderEstimate(); }
    setTimeout(() => form.elements.in.focus({ preventScroll: true }), 600);
  })
);

/* Bir form ekrandayken sabit butonu gizle */
const fab = $(".fab");
const visibleForms = new Set();
const fabIo = new IntersectionObserver((entries) => {
  entries.forEach((e) => (e.isIntersecting ? visibleForms.add(e.target) : visibleForms.delete(e.target)));
  fab.classList.toggle("is-hidden", visibleForms.size > 0);
}, { threshold: 0.15 });
fabIo.observe($("#heroForm"));
fabIo.observe($("#availForm"));

/* ---------- Galeri lightbox ---------- */
const items = $$("#gallery .g");
const lb = $("#lightbox");
const lbImg = $("#lbImg");
const lbCount = $("#lbCount");
let idx = 0;
let lastFocus = null;

function show(i) {
  idx = (i + items.length) % items.length;
  const it = items[idx];
  lbImg.src = `https://images.unsplash.com/${it.dataset.src}?auto=format&fit=max&w=1800&q=82`;
  lbImg.alt = $("img", it).alt;
  lbCount.textContent = `${idx + 1} / ${items.length}`;
}
function openLb(i) {
  lastFocus = document.activeElement;
  show(i);
  lb.hidden = false;
  document.body.style.overflow = "hidden";
  $("#lbClose").focus();
}
function closeLb() {
  lb.hidden = true;
  document.body.style.overflow = "";
  if (lastFocus) lastFocus.focus();
}
items.forEach((it, i) => it.addEventListener("click", () => openLb(i)));
$("#lbClose").addEventListener("click", closeLb);
$("#lbPrev").addEventListener("click", () => show(idx - 1));
$("#lbNext").addEventListener("click", () => show(idx + 1));
lb.addEventListener("click", (e) => { if (e.target === lb) closeLb(); });
document.addEventListener("keydown", (e) => {
  if (lb.hidden) { if (e.key === "Escape" && nav.classList.contains("is-open")) setMenu(false); return; }
  if (e.key === "Escape") closeLb();
  if (e.key === "ArrowLeft") show(idx - 1);
  if (e.key === "ArrowRight") show(idx + 1);
});
let touchX = null;
lb.addEventListener("touchstart", (e) => (touchX = e.touches[0].clientX), { passive: true });
lb.addEventListener("touchend", (e) => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
  touchX = null;
});
