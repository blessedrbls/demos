"use strict";
/* Lucky Day demo. All prices, programs, heroes and services come from data.json. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const uah = n => String(n).replace(/\B(?=(\d{3})+$)/g, "\u00a0") + "\u00a0грн";
const icon = id => `<svg class="ic" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const plural = (n, one, few, many) => {
  const a = n % 10, b = n % 100;
  return a === 1 && b !== 11 ? one : a > 1 && a < 5 && (b < 12 || b > 14) ? few : many;
};
const COLORS = ["#7443b0", "#e5483d", "#f6cf3b", "#3f7fd9"];
const LIGHT = ["#9468c6", "#ee7565", "#fbe382", "#6da2ea"];
const DARK = ["#5e2f9b", "#c23329", "#eea337", "#2f63b8"];

/* ---------- confetti ---------- */
function confetti(x, y, count, power) {
  if (calm) return;
  const box = $("#confetti"), pieces = [];
  for (let i = 0; i < count; i++) {
    const p = document.createElement("i"), w = 6 + Math.random() * 7, round = Math.random() < .3;
    p.style.cssText = `width:${w}px;height:${round ? w : w * 1.7}px;border-radius:${round ? "50%" : "2px"};background:${COLORS[i % 4]}`;
    pieces.push(p);
  }
  box.append(...pieces);
  pieces.forEach(p => {
    const a = Math.random() * Math.PI * 2, d = power * (.35 + Math.random() * .65);
    const dx = Math.cos(a) * d, dy = Math.sin(a) * d - power * .35, spin = Math.random() * 900 - 450;
    const at = (X, Y, r, s) => `translate3d(${x + X}px,${y + Y}px,0) rotate(${r}deg) rotateX(${r * 1.3}deg) scale(${s})`;
    p.animate([
      { transform: at(0, 0, 0, .3), opacity: 1, easing: "cubic-bezier(.1,.8,.3,1)" },
      { transform: at(dx, dy, spin * .5, 1), opacity: 1, offset: .35, easing: "cubic-bezier(.5,0,.9,.6)" },
      { transform: at(dx * 1.25, dy + 260 + Math.random() * 160, spin, .9), opacity: 0 }
    ], { duration: 1300 + Math.random() * 900, fill: "forwards" }).onfinish = () => p.remove();
  });
}

/* ---------- balloons and parallax on the first screen ---------- */
(function sky() {
  const hero = $("#top"), back = $("#sky"), front = $("#sky-front");
  const crew = $$(".crew").map(el => ({ el, d: +el.dataset.depth }));
  const small = innerWidth < 700, total = small ? 11 : 18, near = small ? 3 : 5;
  let W = 0, H = 0, last = 0, raf = 0, seen = true;
  const ptr = { x: -999, y: -999, px: 0, py: 0, tx: 0, ty: 0 };
  const list = Array.from({ length: total }, (_, i) => {
    const el = document.createElement("div"), c = i % 4, isFront = i < near;
    el.className = "bal";
    el.innerHTML = `<svg viewBox="0 0 120 250" style="--b:${COLORS[c]};--bl:${LIGHT[c]};--bd:${DARK[c]}"><use href="#${c === 2 ? "star" : "balloon"}"/></svg><i></i>`;
    const w = isFront ? (small ? 50 : 84) + i * 7 : (small ? 58 : 96) + (i * 37 % 5) * (small ? 9 : 15);
    el.style.width = w + "px"; el.style.height = w * 250 / 120 + "px";
    (isFront ? front : back).append(el);
    const b = { el, w, h: w * 250 / 120, lane: (i * .618 + .13) % 1, y0: (i * .381 + .1) % 1, sp: (isFront ? 30 : 17) + (i * 13 % 7) * 2.2, ph: i * 1.7, ox: 0, oy: 0, vx: 0, vy: 0, gone: false, near: isFront };
    el.lastChild.addEventListener("pointerdown", () => pop(b));
    return b;
  });
  const place = b => {
    const sway = calm ? 0 : Math.sin(b.t * .7 + b.ph) * 14;
    b.x = b.lane * (W + b.w * .4) - b.w * .7 + b.w * .5 + sway + b.ox + ptr.px * (b.near ? 26 : -12);
    b.el.style.transform = `translate3d(${b.x.toFixed(1)}px,${(b.y + b.oy).toFixed(1)}px,0) rotate(${(Math.sin(b.t * .7 + b.ph + 1) * 5 + b.vx * .05).toFixed(2)}deg)`;
  };
  function pop(b) {
    if (b.gone) return;
    b.gone = true;
    const r = b.el.getBoundingClientRect();
    b.el.classList.add("pop");
    if (calm) b.el.style.visibility = "hidden";
    confetti(r.left + r.width / 2, r.top + r.height * .27, 26, 60 + b.w * .7);
    setTimeout(() => {
      b.lane = Math.random(); b.y = H + 20; b.ox = b.oy = b.vx = b.vy = 0; b.gone = false;
      b.el.classList.remove("pop"); b.el.style.visibility = "";
      if (calm) b.y = b.y0 * H * .7;
      place(b);
    }, 1400);
  }
  function size() {
    W = hero.clientWidth;
    const was = H; H = hero.clientHeight;
    list.forEach(b => { b.t ??= 0; b.y = was ? b.y / was * H : b.y0 * (H + b.h) - b.h * .8; place(b); });
  }
  function tick(now) {
    const dt = Math.min((now - last) / 1000, .05); last = now;
    ptr.px += (ptr.tx - ptr.px) * .06; ptr.py += (ptr.ty - ptr.py) * .06;
    for (const b of list) {
      b.t += dt;
      if (b.gone) continue;
      b.y -= b.sp * dt;
      const cx = b.x + b.w / 2 - ptr.x, cy = b.y + b.oy + b.h * .27 - ptr.y, dist = Math.hypot(cx, cy) || 1, reach = b.w * .6 + 90;
      if (dist < reach && dist > b.w * .4) { const f = (1 - dist / reach) * 900 * dt; b.vx += cx / dist * f; b.vy += cy / dist * f; }
      b.vx += -b.ox * 1.6 * dt; b.vy += -b.oy * 1.6 * dt;
      b.vx *= 1 - 1.5 * dt; b.vy *= 1 - 1.5 * dt;
      b.ox += b.vx * dt; b.oy += b.vy * dt;
      if (b.y + b.oy < -b.h * .75) { b.y = H + 10; b.ox = b.oy = b.vx = b.vy = 0; b.lane = (b.lane + .37) % 1; }
      place(b);
    }
    const s = Math.max(0, scrollY);
    for (const c of crew) c.el.style.transform = `translate3d(${(ptr.px * 16 * c.d).toFixed(1)}px,${(s * .1 * c.d + ptr.py * 7 * c.d).toFixed(1)}px,0)`;
    raf = requestAnimationFrame(tick);
  }
  const run = () => { cancelAnimationFrame(raf); if (!calm && seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  size();
  new ResizeObserver(size).observe(hero);
  if (calm) return;
  hero.addEventListener("pointermove", e => {
    const r = hero.getBoundingClientRect();
    ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top;
    ptr.tx = ptr.x / W * 2 - 1; ptr.ty = ptr.y / H * 2 - 1;
  }, { passive: true });
  const off = () => { ptr.x = ptr.y = -999; ptr.tx = ptr.ty = 0; };
  hero.addEventListener("pointerleave", off); hero.addEventListener("pointercancel", off);
  new IntersectionObserver(e => { seen = e[0].isIntersecting; run(); }).observe(hero);
  document.addEventListener("visibilitychange", run);
  // one balloon pops by itself, to show that they can be popped
  setTimeout(() => { if (seen && !document.hidden) { const b = list.find(b => b.near && b.y > 0 && b.y < H * .7) || list.find(b => b.y > 0 && b.y < H * .5); if (b) pop(b); } }, 3200);
})();

/* ---------- menu ---------- */
(function menu() {
  const btn = $(".top__menu"), nav = $("#nav");
  const set = v => { btn.setAttribute("aria-expanded", v); nav.classList.toggle("open", v); };
  btn.addEventListener("click", () => set(btn.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", e => e.target.closest("a") && set(false));
  addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("open")) { set(false); btn.focus(); } });
  addEventListener("scroll", () => nav.classList.contains("open") && set(false), { passive: true });
})();

fetch("data.json").then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(start).catch(e => {
  console.error("data.json", e);
  $("#step").innerHTML = `<p class="loading">Не вдалося завантажити програми. Оновіть сторінку або подзвоніть: <a href="tel:+380955653126">+380 95 565 31 26</a></p>`;
  $("#step-nav").hidden = true;
});

function start(D) {
  const by = (list, id) => D[list].find(x => x.id === id);
  const S = { place: "", program: "", hero: "", choice: "glitter", mcFree: "", sv: {}, mc: [], kids: 10, kidsSet: false, date: "", time: "", child: "", age: "", name: "", phone: "+380 ", note: "", step: "place", sent: false };
  const mins = t => { const [h, m] = t.split(":"); return h * 60 + +m; };
  const hhmm = m => `${String(m / 60 | 0).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  const program = () => by("programs", S.program);
  const grad = () => S.place === "grad";

  /* ---------- sums ---------- */
  const included = () => {
    const p = program(); if (!p) return [];
    return p.choice.length ? [...p.includes, S.choice] : p.includes;
  };
  const freeMc = () => program()?.masterclass ? S.mcFree : "";
  function total() {
    const p = program(), lines = [], inc = included();
    if (p) {
      lines.push([(p.group === "Пакети" ? "Пакет " : "") + p.name, p.price]);
      if (p.kidsIncluded && S.kids > p.kidsIncluded) lines.push([`Понад ${p.kidsIncluded} дітей: ${S.kids - p.kidsIncluded} × ${p.extraKid}`, (S.kids - p.kidsIncluded) * p.extraKid]);
      if (p.table) lines.push(["Оплата стола", p.table]);
    }
    for (const s of D.services) {
      const n = S.sv[s.id] || 0;
      if (n && !inc.includes(s.kind)) lines.push([s.name + (s.countable ? `, ${n} × ${s.price}` : ""), n * s.price]);
    }
    for (const m of D.masterclasses) if (S.mc.includes(m.id) && m.id !== freeMc()) lines.push([`${m.name}, ${S.kids} × ${m.price}`, S.kids * m.price]);
    return { lines, sum: lines.reduce((a, l) => a + l[1], 0) };
  }

  /* ---------- dates ---------- */
  const MONTHS = ["Січень", "Лютий", "Березень", "Квітень", "Травень", "Червень", "Липень", "Серпень", "Вересень", "Жовтень", "Листопад", "Грудень"];
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const nice = s => new Date(s + "T12:00").toLocaleDateString("uk-UA", { weekday: "long", day: "numeric", month: "long" });
  let month = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  function slots(date) {
    const end = mins(D.contacts.close) - (program()?.minutes || 30), now = new Date(), out = [];
    for (let m = mins(D.contacts.open); m <= end; m += 30)
      if (date !== iso(now) || m > now.getHours() * 60 + now.getMinutes()) out.push(hhmm(m));
    return out;
  }
  const when = () => {
    if (!S.date) return "";
    const p = program();
    return nice(S.date) + (S.time ? `, ${S.time}${p?.minutes ? "\u2060-\u2060" + hhmm(mins(S.time) + p.minutes) : ""}` : "");
  };

  /* ---------- steps ---------- */
  const NAMES = { place: "Де святкуємо?", program: "Яка програма?", hero: "Хто прийде?", extra: "Що додамо?", when: "Коли і для кого?", contact: "Кому передзвонити?" };
  const steps = () => ["place", "program", ...(program()?.heroes === false ? [] : ["hero"]), "extra", "when", "contact"];
  const phoneOk = () => /^380[1-9]\d{8}$/.test(S.phone.replace(/\D/g, ""));
  const problems = {
    place: () => S.place ? {} : { _: "Оберіть, де святкуємо." },
    program: () => S.program ? {} : { _: "Оберіть програму." },
    hero: () => S.hero ? {} : { _: "Оберіть героїв або залиште вибір на потім." },
    extra: () => ({}),
    when: () => ({ ...(!S.date && { date: "Оберіть дату." }), ...(S.date && !S.time && { time: "Оберіть час." }), ...(!grad() && !S.child.trim() && { child: "Впишіть ім'я іменинника." }), ...(S.age && !(+S.age >= 1 && +S.age <= 18) && { age: "Від 1 до 18." }) }),
    contact: () => ({ ...(!S.name.trim() && { name: "Впишіть ваше ім'я." }), ...(!phoneOk() && { phone: "Потрібно 9 цифр після +380." }) })
  };
  const ok = s => !Object.keys(problems[s]()).length;
  const reachable = s => { const l = steps(); return l.slice(0, l.indexOf(s)).every(ok); };
  let errors = {};
  const err = k => `<p class="err" data-err="${k}" id="err-${k}">${errors[k] ? esc(errors[k]) : ""}</p>`;
  const on = v => `aria-pressed="${!!v}"`;
  const kidsBox = label => `<div class="kids"><span>${label}</span><div class="count"><button class="sq" type="button" data-kids="-1" aria-label="Менше дітей" ${S.kids <= 1 ? "disabled" : ""}>${icon("minus")}</button><b>${S.kids}</b><button class="sq" type="button" data-kids="1" aria-label="Більше дітей" ${S.kids >= 99 ? "disabled" : ""}>${icon("plus")}</button></div></div>`;

  const view = {
    place: () => `<div class="opts">${D.places.map(p => `<button type="button" class="opt" data-place="${p.id}" ${on(S.place === p.id)}>${icon(p.icon)}<span><b>${p.name}</b><small>${p.note}</small></span></button>`).join("")}</div>`,
    program: () => {
      const list = D.programs.filter(p => p.place === S.place), groups = [...new Set(list.map(p => p.group))];
      return groups.map(g => `${g ? `<h4>${g}</h4>` : ""}<div class="opts">${list.filter(p => p.group === g).map(p => `<button type="button" class="opt" data-program="${p.id}" ${on(S.program === p.id)}><span><b>${p.name}</b><small>${p.features.join(", ")}</small></span><em>${uah(p.price)}</em></button>`).join("")}</div>`).join("")
        + (grad() ? `<p class="tiny">До 20 дітей. Кожна додаткова дитина 200 грн. Оплата стола 250 грн, вона вже додана до суми.</p>` : "");
    },
    hero: () => `${program()?.animators === 1 ? `<p class="step__hint">У цій програмі один аніматор. Оберіть пару, а кого саме з неї чекаєте, напишіть у коментарі.</p>` : ""}
      <div class="pick">${D.heroes.map(h => `<button type="button" data-hero="${h.id}" ${on(S.hero === h.id)}><img src="${h.thumb}" width="300" height="300" alt="" style="--c:${h.color}"><span>${h.name}</span></button>`).join("")}
      <button type="button" class="any" data-hero="any" ${on(S.hero === "any")}><span>Ще не вирішили, оберемо з адміністратором</span></button></div>`,
    extra: () => {
      const p = program(), inc = included(), kinds = [...new Set(p.includes)];
      const kindName = k => D.services.find(s => s.kind === k).kindName;
      let h = "";
      if (p.choice.length) h += `<div class="inc"><p>У програму входить на вибір</p><div class="chips">${p.choice.map(k => `<button type="button" class="chip" data-choice="${k}" ${on(S.choice === k)}>${kindName(k)}</button>`).join("")}</div></div>`;
      if (p.masterclass) h += `<div class="inc"><p>Майстер-клас уже входить. Який оберете?</p><p>Без доплати.</p><div class="chips">${D.masterclasses.map(m => `<button type="button" class="chip" data-mcfree="${m.id}" ${on(S.mcFree === m.id)}>${m.name}</button>`).join("")}</div></div>`;
      const done = new Set();
      h += `<h4>Послуги</h4><ul class="rows">${D.services.map(s => {
        if (inc.includes(s.kind)) {
          if (done.has(s.kind)) return ""; done.add(s.kind);
          return `<li>${icon(s.icon)}<div>${s.kindName}</div><span class="tag">вже входить</span></li>`;
        }
        const n = S.sv[s.id] || 0;
        const ctl = s.countable
          ? `<div class="count">${n ? `<button class="sq" type="button" data-sv="${s.id}" data-d="-1" aria-label="Менше: ${s.name}">${icon("minus")}</button><b>${n}</b>` : ""}<button class="sq" type="button" data-sv="${s.id}" data-d="1" aria-label="Додати: ${s.name}">${icon("plus")}</button></div>`
          : `<button class="sq" type="button" data-sv="${s.id}" ${on(n)} aria-label="${s.name}">${icon(n ? "check" : "plus")}</button>`;
        return `<li>${icon(s.icon)}<div>${s.name}<small>${uah(s.price)}${s.note ? ", " + s.note : ""}</small></div>${ctl}</li>`;
      }).join("")}</ul>
      <h4>${p.masterclass ? "Ще один майстер-клас" : "Майстер-класи"}<small>Ціна за дитину, рахуємо на всіх</small></h4>${kidsBox("Скільки дітей")}
      <ul class="rows">${D.masterclasses.map(m => {
        if (m.id === freeMc()) return `<li>${icon(m.icon)}<div>${m.name}</div><span class="tag">вже входить</span></li>`;
        const v = S.mc.includes(m.id);
        return `<li>${icon(m.icon)}<div>${m.name}<small>${m.price} × ${S.kids} = ${uah(m.price * S.kids)}</small></div><button class="sq" type="button" data-mc="${m.id}" ${on(v)} aria-label="${m.name}">${icon(v ? "check" : "plus")}</button></li>`;
      }).join("")}</ul>`;
      return h;
    },
    when: () => {
      const now = new Date(), today = iso(now), y = month.getFullYear(), m = month.getMonth(), lead = (month.getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
      const first = y === now.getFullYear() && m === now.getMonth(), lastM = (y - now.getFullYear()) * 12 + m - now.getMonth() >= 11;
      let g = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"].map(d => `<span>${d}</span>`).join("") + "<i></i>".repeat(lead);
      for (let d = 1; d <= days; d++) {
        const v = iso(new Date(y, m, d));
        g += `<button type="button" data-date="${v}" ${on(S.date === v)} aria-label="${nice(v)}" ${v < today || (v === today && !slots(v).length) ? "disabled" : ""}>${d}</button>`;
      }
      const t = S.date ? slots(S.date) : [];
      return `<div class="when"><div><h4>Дата</h4><div class="cal"><div class="cal__top"><button class="sq" type="button" data-month="-1" aria-label="Попередній місяць" ${first ? "disabled" : ""}>${icon("prev")}</button><b>${MONTHS[m]} ${y}</b><button class="sq" type="button" data-month="1" aria-label="Наступний місяць" ${lastM ? "disabled" : ""}>${icon("next")}</button></div><div class="cal__g">${g}</div></div>${err("date")}</div>
      <div><h4>Початок</h4>${S.date ? `<div class="slots">${t.map(x => `<button type="button" data-time="${x}" ${on(S.time === x)}>${x}</button>`).join("")}</div>` : `<p class="step__hint">Спершу оберіть дату. Працюємо щодня ${D.contacts.open}-${D.contacts.close}.</p>`}${err("time")}</div></div>
      <h4>Гості</h4>${kidsBox("Кількість дітей")}${program()?.kidsIncluded ? `<p class="tiny">Понад 20 дітей: 200 грн за кожну додаткову.</p>` : ""}
      ${grad() ? field("child", "Садочок або група, якщо хочете", "", 60)
        : `<div class="two">${field("child", "Ім'я іменинника", "", 30)}${field("age", "Скільки років", 'inputmode="numeric"', 2)}</div>`}`;
    },
    contact: () => `${field("name", "Ваше ім'я", 'autocomplete="name"', 50)}${field("phone", "Телефон", 'type="tel" inputmode="tel" autocomplete="tel"', 22)}
      <label class="f"><span>Коментар</span><textarea data-in="note" maxlength="400" placeholder="${S.place === "visit" ? "Адреса, куди приїхати, і побажання" : "Побажання до свята"}">${esc(S.note)}</textarea></label>
      <p class="tiny">Демо: дані нікуди не надсилаються.</p>`
  };
  function field(k, label, attrs, max) {
    return `<label class="f"><span>${label}</span><input data-in="${k}" id="in-${k}" maxlength="${max}" ${attrs} value="${esc(S[k])}" aria-describedby="err-${k}" ${errors[k] ? 'aria-invalid="true"' : ""}>${err(k)}</label>`;
  }

  const KEYS = ["place", "program", "hero", "choice", "mcfree", "sv", "mc", "kids", "month", "date", "time"];
  const keyOf = el => { const k = KEYS.find(k => k in el.dataset); return k && `[data-${k}="${el.dataset[k]}"]${el.dataset.d ? `[data-d="${el.dataset.d}"]` : ""}`; };
  function drawStep(move) {
    const l = steps(), i = l.indexOf(S.step), box = $("#step");
    const a = document.activeElement, key = !move && box.contains(a) && keyOf(a);
    box.innerHTML = `<p class="step__no">Крок ${i + 1} з ${l.length}</p><h3 tabindex="-1">${NAMES[S.step]}</h3>${view[S.step]()}${err("_")}`;
    if (key) (box.querySelector(key) || $("h3", box)).focus({ preventScroll: true });
    $("#prog").innerHTML = l.map((s, n) => {
      const c = n % 4, cls = n === i ? "on now" : n < i ? "on done" : "";
      return `<li><button type="button" data-go="${s}" aria-label="Крок ${n + 1}: ${NAMES[s]}" ${n === i ? 'aria-current="step"' : ""} ${n !== i && !reachable(s) ? "disabled" : ""}><svg class="${cls.replace("on ", "")}" viewBox="0 0 120 250" style="--c:${COLORS[c]};--cl:${LIGHT[c]}"><use href="#balloon"/></svg></button></li>`;
    }).join("");
    $$("#prog li").forEach((li, n) => n <= i && li.classList.add("on"));
    $("#back").hidden = i === 0;
    $("#next").textContent = S.step === "contact" ? "Залишити заявку" : "Далі";
    if (move) {
      if (!calm) box.animate([{ opacity: 0, transform: `translateX(${move * 28}px)` }, { opacity: 1, transform: "none" }], { duration: 320, easing: "cubic-bezier(.2,.8,.2,1)" });
      const y = $(".steps").getBoundingClientRect().top;
      if (y < 60 || y > innerHeight * .6) toBuilder();
      $("h3", box).focus({ preventScroll: true });
    }
  }
  function toBuilder() {
    const y = $("#builder-app").getBoundingClientRect().top + scrollY - (innerWidth < 1080 ? 84 : 110);
    scrollTo({ top: y, behavior: calm ? "auto" : "smooth" });
  }

  /* ---------- invitation ---------- */
  let shown = 0, picShown = null;
  function drawInvite() {
    const p = program(), h = by("heroes", S.hero), pl = by("places", S.place), t = total(), kid = S.child.trim(), age = +S.age;
    const title = grad() ? (kid ? `${kid} запрошує на випускний` : "Запрошуємо на випускний") : kid ? `${kid} запрошує на свято` : "Запрошуємо на свято";
    const row = (k, v) => `<div><dt>${k}</dt><dd ${v ? "" : 'class="no"'}>${v ? esc(v) : '<span class="vh">ще не обрано</span>'}</dd></div>`;
    const inc = program()?.masterclass ? by("masterclasses", S.mcFree) : null;
    const bal = (c, id) => `<svg viewBox="0 0 120 250" style="--b:${COLORS[c]};--bl:${LIGHT[c]};--bd:${DARK[c]}"><use href="#${id}"/></svg>`;
    if (!$(".invite__card")) $("#invite").innerHTML = `<div class="invite__card"><div class="invite__pic"><div class="invite__fig"></div></div><div id="inv-body"></div></div><div class="stub"></div>`;
    if (picShown !== (h?.id || "")) {
      picShown = h?.id || "";
      const pic = $(".invite__pic");
      pic.style.setProperty("--c", h ? h.color : "");
      pic.firstChild.innerHTML = h ? `<img src="${h.photo}" alt="${h.name}" style="--w:${h.width}%">` : bal(1, "balloon") + bal(2, "star") + bal(3, "balloon");
      if (h && !calm) $("img", pic).animate([{ transform: "translate(-50%,60%)" }, { transform: "translate(-50%,0)" }], { duration: 520, easing: "cubic-bezier(.2,.9,.2,1)" });
    }
    $("#inv-body").innerHTML = `<p class="invite__t">${esc(title)}</p><dl>${!grad() && age ? row("Іменинник", `${age} ${plural(age, "рік", "роки", "років")}`) : ""}${row("Де", pl?.invite)}${p?.heroes === false ? "" : row("Герої", h?.name || (S.hero ? "оберемо разом" : ""))}${row("Коли", when())}${row("Гості", S.kidsSet || S.date ? `${S.kids} ${plural(S.kids, "дитина", "дитини", "дітей")}` : "")}</dl>`;
    $(".stub").innerHTML = `<ul>${t.lines.map(([n, v]) => `<li><span>${esc(n)}</span><b>${uah(v)}</b></li>`).join("")}${inc ? `<li><span>${inc.name}</span><b>вже входить</b></li>` : ""}</ul><p class="stub__sum">${uah(t.sum)}</p><small>Орієнтовна сума, точну підтвердить адміністратор</small>`;
    $("#bar-sum").textContent = uah(t.sum);
    if (t.sum !== shown) {
      shown = t.sum; $(".stub__sum").classList.add("bump");
      const b = $("#bar-sum"); b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump");
    }
  }

  /* ---------- page lists ---------- */
  const art = {
    "mc-tape": `<svg viewBox="0 0 200 200"><path fill="#f3e9fe" d="M0 0h200v200H0z"/><path fill="#cfe2fa" stroke="#3f7fd9" stroke-width="5" stroke-linejoin="round" d="M46 74c0-26 24-32 54-32s54 6 54 32v52c0 26-24 34-54 34s-54-8-54-34z"/><path fill="none" stroke="#fffefb" stroke-width="7" stroke-linecap="round" d="M60 78c2-14 14-20 30-21M60 92v10"/><path fill="none" stroke="#8fb8ee" stroke-width="4" d="M47 128c30 12 76 12 106 0M128 44c12 30 12 80 2 112"/><path fill="#e5483d" d="M100 122c-26-16-15-34 0-21 15-13 26 5 0 21z"/><g fill="#2a1840"><circle cx="82" cy="84" r="6"/><circle cx="118" cy="84" r="6"/></g><g transform="rotate(-14 158 160)"><circle cx="158" cy="160" r="27" fill="#f6cf3b"/><circle cx="158" cy="160" r="12" fill="#f3e9fe"/><path fill="none" stroke="#eea337" stroke-width="4" d="M158 141a19 19 0 0 1 19 19"/></g></svg>`,
    "mc-slime": `<svg viewBox="0 0 200 200"><path fill="#f6cf3b" d="M0 0h200v200H0z"/><path fill="#7443b0" d="M34 58c0-46 132-46 132 0v64c0 18-16 14-18 34s-22 18-24 0-16-14-18 4 0 32-14 32-10-20-14-36-14-8-18 0-26 2-26-24z"/><path fill="#9468c6" d="M46 62c2-30 58-36 82-26-26 2-56 14-64 42-3 12-18 6-18-16z"/><ellipse cx="66" cy="52" rx="13" ry="8" fill="#fff" opacity=".6" transform="rotate(-28 66 52)"/><g fill="#fffefb"><circle cx="82" cy="92" r="13"/><circle cx="122" cy="92" r="13"/></g><g fill="#2a1840"><circle cx="85" cy="94" r="6"/><circle cx="119" cy="94" r="6"/></g><path fill="none" stroke="#2a1840" stroke-width="5" stroke-linecap="round" d="M90 118c6 7 18 7 24 0"/></svg>`
  };
  $("#cast").innerHTML = D.heroes.map(h => `<li data-id="${h.id}" style="--c:${h.color};--w:${h.width}%"><div class="fig"><span><img src="${h.photo}" loading="lazy" alt="Аніматори в образах: ${h.name}"></span></div><div class="cap"><h3>${h.name}</h3><button class="btn" type="button" data-want="${h.id}">Хочу цих героїв</button></div></li>`).join("");
  $("#menu-mc").insertAdjacentHTML("beforeend", D.masterclasses.map(m => {
    const img = (s, c) => `<img ${c} src="${s}" width="320" height="320" loading="lazy" alt="${m.name}">`;
    const pic = m.photoAfter ? `<button type="button" class="mc__pic" data-paint aria-pressed="false" aria-label="Розфарбувати: ${m.name}">${img(m.photo, "")}${img(m.photoAfter, 'class="after"')}<em>Розфарбувати</em></button>`
      : `<div class="mc__pic">${m.photo ? img(m.photo, "") : art[m.id] || ""}</div>`;
    return `<div class="mc__i">${pic}<div class="mc__b"><p>${m.name}<b>${uah(m.price)}</b></p><button class="sq" type="button" data-add-mc="${m.id}"></button></div></div>`;
  }).join(""));
  $("#menu-sv").innerHTML = D.services.map(s => `<li>${icon(s.icon)}<div>${s.name}${s.note ? `<small>${s.note}</small>` : ""}</div><span class="p">${uah(s.price)}</span><button class="sq" type="button" data-add-sv="${s.id}"></button></li>`).join("");
  const gl = D.programs.filter(p => p.place === "grad"), g0 = gl[0];
  $("#grad-lead").textContent = `До ${g0.kidsIncluded} дітей, ${g0.animators} аніматори. Кожна дитина понад ${g0.kidsIncluded}: ${g0.extraKid} грн. Оплата стола ${g0.table}\u00a0грн.`;
  $("#grad-list").innerHTML = gl.map(p => `<li><p class="grad__t">${p.name}</p><p>${p.features.join(", ").replace(/^./, c => c.toUpperCase())}</p><p class="grad__p">${uah(p.price)}</p><button class="btn" type="button" data-grad="${p.id}">Обрати</button></li>`).join("");
  $("#play-price").textContent = D.playZone.price;
  $("#play-note").textContent = `${D.playZone.unit}. ${D.playZone.days}.`;

  function syncLists() {
    $$("#cast li").forEach(li => { const v = li.dataset.id === S.hero; li.classList.toggle("is-on", v); $("button", li).textContent = v ? "Ці герої у вашому святі" : "Хочу цих героїв"; });
    const set = (b, v, name) => { b.setAttribute("aria-pressed", v); b.setAttribute("aria-label", (v ? "Прибрати зі свята: " : "Додати до свята: ") + name); b.innerHTML = icon(v ? "check" : "plus"); };
    $$("[data-add-mc]").forEach(b => set(b, S.mc.includes(b.dataset.addMc) || freeMc() === b.dataset.addMc, by("masterclasses", b.dataset.addMc).name));
    $$("[data-add-sv]").forEach(b => { const s = by("services", b.dataset.addSv); set(b, !!S.sv[s.id] || included().includes(s.kind), s.name); });
  }
  const update = () => { drawInvite(); syncLists(); };
  const say = t => { $("#say").textContent = ""; setTimeout(() => $("#say").textContent = t, 60); };

  /* ---------- actions ---------- */
  function setPlace(id) {
    if (S.place === id) return;
    S.place = id; S.program = ""; S.time = "";
    if (!S.kidsSet) S.kids = id === "grad" ? 20 : 10;
  }
  function setProgram(id) {
    S.program = id;
    if (S.time && !slots(S.date).includes(S.time)) S.time = "";
  }
  function go(step, dir) { errors = {}; S.step = step; drawStep(dir); update(); }
  function next() {
    const bad = problems[S.step]();
    if (Object.keys(bad).length) {
      errors = bad; drawStep();
      const f = Object.keys(bad)[0], t = $(`#in-${f}`) || $(`[data-err="${f}"]`);
      if (t.focus && t.id === `in-${f}`) t.focus(); else t.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
      return say(Object.values(bad).join(" "));
    }
    if (S.step === "contact") {
      const miss = steps().find(s => !ok(s));
      return miss ? (go(miss, -1), next()) : send();
    }
    const l = steps(); go(l[l.indexOf(S.step) + 1], 1);
  }
  $("#next").addEventListener("click", next);
  $("#back").addEventListener("click", () => { const l = steps(); go(l[l.indexOf(S.step) - 1], -1); });
  $("#prog").addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (b && b.dataset.go !== S.step) { const l = steps(); go(b.dataset.go, l.indexOf(b.dataset.go) > l.indexOf(S.step) ? 1 : -1); } });
  $("#bar-btn").addEventListener("click", () => {
    const r = $(".steps").getBoundingClientRect(), inside = r.top < innerHeight * .6 && r.bottom > 120;
    if (inside || (S.step === "contact" && steps().every(ok))) return next();
    const miss = steps().find(s => !ok(s)) || "contact";
    if (miss !== S.step && reachable(miss)) go(miss, 1);
    toBuilder();
  });

  $("#step").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    const d = b.dataset; let auto = false;
    if (d.place) { setPlace(d.place); auto = true; }
    else if (d.program) { setProgram(d.program); auto = true; }
    else if (d.hero) { S.hero = d.hero; auto = true; }
    else if (d.choice) S.choice = d.choice;
    else if (d.mcfree) S.mcFree = S.mcFree === d.mcfree ? "" : d.mcfree;
    else if (d.sv) S.sv[d.sv] = d.d ? Math.max(0, (S.sv[d.sv] || 0) + +d.d) : S.sv[d.sv] ? 0 : 1;
    else if (d.mc) S.mc = S.mc.includes(d.mc) ? S.mc.filter(x => x !== d.mc) : [...S.mc, d.mc];
    else if (d.kids) { S.kids = Math.min(99, Math.max(1, S.kids + +d.kids)); S.kidsSet = true; }
    else if (d.month) month = new Date(month.getFullYear(), month.getMonth() + +d.month, 1);
    else if (d.date) { S.date = d.date; if (!slots(S.date).includes(S.time)) S.time = ""; delete errors.date; }
    else if (d.time) { S.time = d.time; delete errors.time; }
    else return;
    delete errors._;
    drawStep(); update();
    if (auto) { const from = S.step; setTimeout(() => S.step === from && next(), calm ? 0 : 260); }
  });
  $("#step").addEventListener("input", e => {
    const t = e.target, k = t.dataset.in; if (!k) return;
    if (k === "phone") {
      const before = t.value.slice(0, t.selectionStart).replace(/\D/g, "").length, atEnd = t.selectionStart === t.value.length;
      let d = t.value.replace(/\D/g, "");
      d = d.startsWith("380") ? d.slice(3) : d.startsWith("80") && d.length > 9 ? d.slice(2) : "380".startsWith(d) ? "" : d;
      d = d.replace(/^0+/, "").slice(0, 9);
      t.value = "+380 " + [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(" ");
      if (!atEnd) { let n = 0, i = 0; while (i < t.value.length && n < before) if (/\d/.test(t.value[i++])) n++; i = Math.max(5, i); t.setSelectionRange(i, i); }
    }
    if (k === "age") t.value = t.value.replace(/\D/g, "");
    S[k] = t.value;
    if (errors[k]) { delete errors[k]; t.removeAttribute("aria-invalid"); $(`[data-err="${k}"]`).textContent = ""; }
    update();
  });
  $("#step").addEventListener("keydown", e => { if (e.key === "Enter" && e.target.matches("input")) { e.preventDefault(); next(); } });

  document.addEventListener("click", e => {
    const b = e.target.closest("[data-want],[data-add-mc],[data-add-sv],[data-grad],[data-paint]"); if (!b) return;
    const d = b.dataset;
    if ("paint" in d) { const v = b.getAttribute("aria-pressed") !== "true"; if (!b.dataset.hover) b.setAttribute("aria-pressed", v); return; }
    if (S.sent) reset();
    if (d.want) {
      S.hero = d.want;
      if (program()?.heroes === false) S.program = "";
      say(`Обрано героїв: ${by("heroes", d.want).name}`);
      go(steps().find(s => !ok(s)) || "extra", 1); toBuilder(); return;
    }
    if (d.grad) { setPlace("grad"); setProgram(d.grad); go(S.hero ? "extra" : "hero", 1); toBuilder(); return; }
    if (d.addMc && freeMc() !== d.addMc) S.mc = S.mc.includes(d.addMc) ? S.mc.filter(x => x !== d.addMc) : [...S.mc, d.addMc];
    if (d.addSv) S.sv[d.addSv] = S.sv[d.addSv] ? 0 : 1;
    say(`Орієнтовна сума: ${uah(total().sum)}`);
    drawStep(); update();
  });
  // the plaster figures and bags get painted on hover, and on tap where there is no mouse
  $$("[data-paint]").forEach(b => {
    b.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") { b.dataset.hover = 1; b.setAttribute("aria-pressed", true); } });
    b.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") { delete b.dataset.hover; b.setAttribute("aria-pressed", false); } });
  });

  /* ---------- heroes slider ---------- */
  const cast = $("#cast"), prev = $("#h-prev"), nxt = $("#h-next");
  const shift = n => cast.scrollBy({ left: n * ($("li", cast).offsetWidth + 20), behavior: calm ? "auto" : "smooth" });
  prev.addEventListener("click", () => shift(-1)); nxt.addEventListener("click", () => shift(1));
  const ends = () => { prev.disabled = cast.scrollLeft < 5; nxt.disabled = cast.scrollLeft > cast.scrollWidth - cast.clientWidth - 5; };
  cast.addEventListener("scroll", ends, { passive: true }); new ResizeObserver(ends).observe(cast);

  /* ---------- thank you ---------- */
  function send() {
    // Demo: nothing leaves the page. Replace this with a request to the Telegram bot.
    S.sent = true;
    const p = program(), h = by("heroes", S.hero), t = total(), now = new Date();
    const adds = [];
    if (p.choice.length) adds.push(D.services.find(s => s.kind === S.choice).kindName + " (входить)");
    if (p.masterclass) adds.push(`Майстер-клас: ${S.mcFree ? by("masterclasses", S.mcFree).name.toLowerCase() : "ще не обрано"} (входить)`);
    D.services.forEach(s => { const n = S.sv[s.id]; if (n && !included().includes(s.kind)) adds.push(s.name + (s.countable ? ` × ${n}` : "")); });
    D.masterclasses.forEach(m => { if (S.mc.includes(m.id) && m.id !== freeMc()) adds.push(`${m.name} × ${S.kids}`); });
    const rows = [["Де", by("places", S.place).name], ["Програма", `${p.name}, ${uah(p.price)}`], p.heroes !== false && ["Герої", h?.name || "обрати разом"], adds.length && ["Додатково", adds.join(", ")], ["Коли", when()], ["Дітей", S.kids],
      grad() ? S.child.trim() && ["Садочок", S.child.trim()] : ["Іменинник", S.child.trim() + (S.age ? `, ${S.age} ${plural(+S.age, "рік", "роки", "років")}` : "")], ["Замовник", S.name.trim()], ["Телефон", S.phone], S.note.trim() && ["Коментар", S.note.trim()], ["Орієнтовна сума", uah(t.sum)]].filter(Boolean);
    const time = hhmm(now.getHours() * 60 + now.getMinutes());
    $("#builder-app").hidden = true; $("#builder-h").hidden = true; $("#bar").hidden = true;
    const box = $("#done"); box.hidden = false;
    box.innerHTML = `<div class="done__grid"><div class="done__text"><h3 tabindex="-1">Дякуємо, ${esc(S.name.trim())}!</h3><p>Ваше свято зібрано на ${uah(t.sum)}. Це орієнтовна сума, точну підтвердить адміністратор.</p><p>Є питання? Телефонуйте: <a href="tel:${D.contacts.phone}">${D.contacts.phoneText}</a></p><button class="btn btn--line" type="button" id="again">Зібрати ще одне свято</button></div>
      <div><div class="phone"><div class="phone__top"><img src="img/icon.png" width="76" height="76" alt=""><span>Lucky Day, заявки<small>бот</small></span></div><div class="phone__chat"><div class="msg"><b>Нова заявка</b>${rows.map(([k, v]) => `<p><b>${k}:</b> ${esc(v)}</p>`).join("")}<time>${time}</time></div><div id="kb" aria-live="polite"></div></div></div>
      <p class="phone__cap">Так заявка приходитиме вам<small>Демо: дані нікуди не надсилаються</small></p></div></div>`;
    const kb = $("#kb");
    const ask = () => kb.innerHTML = `<div class="kb"><button type="button" data-a="Прийнято">Прийняти</button><button type="button" data-a="Відхилено">Відхилити</button></div>`;
    ask();
    kb.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      if (!b.dataset.a) return ask();
      kb.innerHTML = `<div class="msg msg--me"><b>${b.dataset.a === "Прийнято" ? "Заявку прийнято" : "Заявку відхилено"}</b><p>${esc(when())}</p><time>${time}</time></div><div class="kb"><button type="button" style="grid-column:1/-1">Змінити рішення</button></div>`;
      const r = b.dataset.a === "Прийнято" && kb.getBoundingClientRect(); if (r) confetti(r.left + r.width / 2, r.top, 30, 130);
    });
    $("#again").addEventListener("click", () => { reset(); go("place", -1); toBuilder(); });
    $("h3", box).focus({ preventScroll: true });
    scrollTo({ top: $("#builder").offsetTop - 60, behavior: "auto" });
    [.2, .5, .8].forEach((x, i) => setTimeout(() => confetti(innerWidth * x, innerHeight * .35, innerWidth < 700 ? 34 : 55, 230), i * 180));
  }
  function reset() {
    Object.assign(S, { place: "", program: "", hero: "", choice: "glitter", mcFree: "", sv: {}, mc: [], kids: 10, kidsSet: false, date: "", time: "", child: "", age: "", note: "", step: "place", sent: false });
    $("#done").hidden = true; $("#done").innerHTML = ""; $("#builder-app").hidden = false; $("#builder-h").hidden = false; $("#bar").hidden = false;
  }

  drawStep(); update();
}
