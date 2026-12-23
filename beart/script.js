"use strict";
/* BeArt demo. All prices, times and texts of the workshops come from data.json. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const uah = n => String(n).replace(/\B(?=(\d{3})+$)/g, "\u00a0") + "\u00a0грн";
const people = n => {
  const a = n % 10, b = n % 100;
  return `${n}\u00a0${a === 1 && b !== 11 ? "людина" : a > 1 && a < 5 && (b < 12 || b > 14) ? "людини" : "людей"}`;
};

/* ---------- headings: every letter is pressed separately, like the stamps on the cups ---------- */
function stamp(el) {
  let n = 7;
  const text = el.textContent;
  const rnd = () => (n = (n * 16807 + text.length) % 2147483647) / 2147483647 - .5;
  const box = document.createElement("span");
  box.setAttribute("aria-hidden", "true");
  box.innerHTML = text.split(" ").map(w => `<span class="w">${[...w].map(c => `<span class="l" style="--y:${(rnd() * .07).toFixed(3)}em;--r:${(rnd() * 7).toFixed(1)}deg">${esc(c)}</span>`).join("")}</span>`).join(" ");
  const h = el.closest("h1,h2");
  if (!h.hasAttribute("aria-label")) h.setAttribute("aria-label", h.textContent.trim());
  el.replaceChildren(box);
}

/* ---------- the potter's wheel ---------- */
const Wheel = (() => {
  const cv = $("#wheel"), g = cv.getContext("2d"), N = 150, TILT = .31;
  // radius from the foot to the rim
  const FORMS = {
    "Чашка": { h: 1.02, r: [.52, .68, .77, .81, .8, .77] },
    "Тарілка": { h: .2, r: [.55, .7, .92, 1.12, 1.27, 1.36] },
    "Вазочка": { h: 1.5, r: [.5, .7, .78, .66, .42, .29, .29, .39] },
    "Горщик": { h: 1.08, r: [.5, .84, 1.02, 1.04, .9, .72, .7, .79] }
  };
  const spline = (p, t) => {
    const x = t * (p.length - 1), i = Math.min(p.length - 2, x | 0), f = x - i;
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f);
  };
  const profile = f => Array.from({ length: N }, (_, i) => spline(f.r, i / (N - 1)));
  let want = profile(FORMS["Чашка"]), wantH = 1.02, cur = [...want], h = wantH, decor = false;
  let W = 0, H = 0, U = 1, cx = 0, cy = 0, spin = 0, last = 0, raf = 0, seen = false, clay, inner, metal;

  function size() {
    const d = Math.min(2, devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight;
    if (!W) return;
    cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    U = Math.min(W / 4, H / 3.05); cx = W / 2; cy = H - U * .72;
    const lin = stops => { const l = g.createLinearGradient(-1, 0, 1, 0); stops.forEach(([o, c]) => l.addColorStop(o, c)); return l; };
    clay = lin([[0, "#5f4a37"], [.14, "#8d7154"], [.34, "#c9ab86"], [.44, "#dcc3a0"], [.6, "#b4946f"], [.85, "#7a6048"], [1, "#544130"]]);
    inner = lin([[0, "#5b4735"], [.35, "#7b624a"], [.75, "#b99b77"], [1, "#94785a"]]);
    metal = lin([[0, "#4c4e53"], [.2, "#a5a8ad"], [.33, "#dfe1e2"], [.5, "#85888e"], [.72, "#b9bcc0"], [1, "#46484d"]]);
    draw();
  }
  function disc(x, y, r, fill) {
    g.save(); g.translate(x, y); g.scale(r, r * TILT);
    g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fillStyle = fill; g.fill(); g.restore();
  }
  function ring(y, r, color, w, a = 0, b = 7) {
    g.beginPath(); g.ellipse(cx, y, r, r * TILT, 0, a, b); g.strokeStyle = color; g.lineWidth = w; g.stroke();
  }
  function star(x, y, s, squash) {
    g.save(); g.translate(x, y); g.scale(Math.max(.12, squash), 1); g.beginPath();
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? s * .45 : s; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
    g.closePath(); g.fillStyle = "rgba(62,42,26,.72)"; g.fill(); g.restore();
  }
  function draw() {
    if (!W) return;
    g.clearRect(0, 0, W, H);
    // splash pan and the metal head
    disc(cx, cy + U * .16, U * 1.98, "#1c1c1f");
    ring(cy + U * .1, U * 1.94, "#77797f", 3);
    disc(cx, cy + U * .1, U * 1.9, "#2a2a2e");
    disc(cx, cy + U * .1, U * 1.56, "#3a3b3f");
    disc(cx, cy, U * 1.56, metal);
    [1.5, 1.32, 1.14, .96].forEach(r => ring(cy, U * r, "rgba(40,42,46,.38)", 1));
    // smears of slip travel with the wheel
    for (let i = 0; i < 9; i++) {
      const a = spin + i * 2.4, r = U * (1.02 + (i * 37 % 46) / 100);
      g.lineCap = "round"; ring(cy, r, "rgba(190,160,124,.75)", 2 + i % 3 * 2, a, a + .18 + (i % 4) * .1);
    }
    disc(cx, cy, U * (cur[0] + .13), "#7d644b");
    // the pot, slice by slice
    const step = h * U / N, y = i => cy - i * step;
    for (let i = 0; i < N; i++) {
      const r = cur[i] * U;
      disc(cx, y(i), r, clay);
      const lean = (cur[Math.min(N - 1, i + 2)] - cur[Math.max(0, i - 2)]) / (h * .03) * .11;
      const v = -lean + Math.sin(i * .62) * .045;
      disc(cx, y(i), r, v > 0 ? `rgba(255,238,210,${Math.min(.34, v)})` : `rgba(38,24,14,${Math.min(.4, -v)})`);
      const a = (i * .11 + spin) % (Math.PI * 2);
      if (Math.sin(a) > 0) ring(y(i), r, "rgba(60,40,24,.2)", 1.4, a, a + .3);
    }
    // inside
    const top = N - 1, R = Math.max(.08, cur[top] - .07) * U;
    disc(cx, y(top), cur[top] * U, "#d3b892");
    g.save(); g.beginPath(); g.ellipse(cx, y(top) + 1, R, R * TILT, 0, 0, 7); g.clip();
    let m = R;
    for (let i = top; i > 6; i -= 2) {
      m = Math.min(m, (cur[i] - .07) * U);
      disc(cx, y(i) + 1, m, inner);
      const deep = (top - i) * step / U;
      disc(cx, y(i) + 1, m, `rgba(24,15,9,${Math.min(.72, deep * .75 + (i % 12 < 2 ? .08 : 0))})`);
    }
    g.restore();
    if (decor) {
      const flat = h < .6, i = Math.round(N * (flat ? .86 : .62)), r = cur[i] * U - (flat ? U * .15 : 0);
      const count = flat ? 14 : 11, size = U * .085;
      for (let k = 0; k < count; k++) {
        const a = spin + k * Math.PI * 2 / count, front = Math.cos(a);
        if (flat || front > .08) star(cx + Math.sin(a) * r, y(i) + front * r * TILT, size, flat ? 1 : front);
      }
      if (!flat) {
        const j = Math.round(N * .13), q = cur[j] * U; g.beginPath();
        for (let k = 0; k <= 80; k++) { const a = -1.45 + k * 2.9 / 80; g.lineTo(cx + Math.sin(a) * q, y(j) + Math.cos(a) * q * TILT + Math.sin((a - spin) * 26) * U * .022); }
        g.strokeStyle = "rgba(62,42,26,.72)"; g.lineWidth = 2; g.stroke();
      }
    }
  }
  function tick(t) {
    raf = 0; if (!seen) return;
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    const k = 1 - Math.exp(-dt * 6);
    spin = (spin + dt * 2.1) % (Math.PI * 2);
    for (let i = 0; i < N; i++) cur[i] += (want[i] - cur[i]) * k;
    h += (wantH - h) * k;
    draw(); raf = requestAnimationFrame(tick);
  }
  const settle = () => { if (calm) { cur = [...want]; h = wantH; draw(); } };
  new ResizeObserver(size).observe(cv);
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting && !calm;
    if (seen && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }).observe(cv);

  let grab = null;
  cv.addEventListener("pointerdown", e => {
    const b = cv.getBoundingClientRect(), x = e.clientX - b.left - cx, i = Math.round((cy - (e.clientY - b.top)) / (h * U / N));
    if (i < -14 || i > N + 25 || Math.abs(x) > U * 1.6) return;
    grab = { i: Math.max(4, Math.min(N - 1, i)), x: e.clientX, side: x < 0 ? -1 : 1 };
    cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener("pointermove", e => {
    if (!grab) return;
    const d = (e.clientX - grab.x) / U * grab.side; grab.x = e.clientX;
    for (let i = 0; i < N; i++) want[i] = Math.max(.24, Math.min(1.42, want[i] + d * Math.exp(-(((i - grab.i) / (N * .17)) ** 2))));
    settle();
  });
  ["pointerup", "pointercancel"].forEach(n => cv.addEventListener(n, () => grab = null));

  return {
    form(name) { const f = FORMS[name] || FORMS["Чашка"]; want = profile(f); wantH = f.h; settle(); },
    decor(v) { decor = v; if (calm) draw(); }
  };
})();

fetch("data.json").then(r => { if (!r.ok) throw r.status; return r.json(); }).then(start).catch(e => {
  console.error(e);
  $("#shops").innerHTML = `<p>Не вдалося завантажити майстер-класи. Зателефонуй нам: <a href="tel:+380500350027">050 035 00 27</a></p>`;
});
$$("[data-stamp], .slabs>span").forEach(e => e.textContent && stamp(e));

function start(D) {
  const C = D.contacts;
  const list = D.workshops.filter(w => !w.newYear || D.newYear.enabled);
  const by = id => list.find(w => w.id === id);

  /* ---------- static blocks ---------- */
  $("#rate").innerHTML = `<b>${D.rating.value}</b><span>у Google,<br>${D.rating.count} відгуків</span>`;

  // wheel: fixed totals for 1 and 2 people, then a price per person. Others: one price per person.
  const rows = w => {
    const t = Object.entries(w.price.totals || {}), next = t.length + 1;
    return [...t.map(([n, v]) => [people(+n), uah(v)]), [t.length ? `Від\u00a0${next}\u00a0людей` : "Ціна", uah(w.price.perPerson) + (t.length || w.price.unit ? " <small>з\u00a0людини</small>" : "")]]
      .concat(w.decor ? [[`Декор, ${w.decor.minutes} хвилин`, "+" + uah(w.decor.price)]] : []);
  };
  $("#shops").innerHTML = list.filter(w => !w.newYear).map((w, i) => `<article class="shop${i ? "" : " shop--wide"}">
    <img class="cut" src="${w.img}" width="${w.w}" height="${w.h}" loading="lazy" alt="${esc(w.alt)}">
    <div><h3>${esc(w.name)}</h3><p class="shop__facts">${w.facts.join(". ")}</p>
    <ul class="price">${rows(w).map(([a, b]) => `<li><span>${a}</span><i></i><b>${b}</b></li>`).join("")}</ul>
    ${w.time.mode === "slots" ? `<p>На вибір: ${w.options.join(", ").toLowerCase()}.</p>` : ""}
    <p>${esc(w.note)}${w.decor ? ` Декор ${w.decor.note}.` : ""}</p>
    <a class="btn btn--ink" href="#calc" data-pick="${w.id}">Обрати<span class="vh">: ${esc(w.name)}</span></a></div></article>`).join("");

  if (D.newYear.enabled) {
    $("#new-year").hidden = false;
    $("#ny-title").textContent = D.newYear.title; stamp($("#ny-title"));
    $("#ny").innerHTML = list.filter(w => w.newYear).map(w => `<li><img class="ny__pic cut" src="${w.img}" width="${w.w}" height="${w.h}" loading="lazy" alt="${esc(w.alt)}">
      <div><h3>${esc(w.name)}</h3><p>${w.facts.join(". ")}</p><p class="ny__price">${uah(w.price.perPerson)}</p><a class="link" href="#calc" data-pick="${w.id}">Обрати<span class="vh">: ${esc(w.name)}</span></a></div></li>`).join("");
  }

  // photos keep their proportions, every row is filled edge to edge
  const share = sizes => {
    const out = []; let i = 0;
    for (const n of sizes) {
      const row = D.gallery.slice(i, i + n), sum = row.reduce((a, p) => a + p.w / p.h, 0);
      row.forEach(p => out.push([p.w / p.h / sum, row.length - 1])); i += n;
    }
    return out;
  };
  const m = share([2, 2, 3]), d = share([3, 4]);
  $("#wall").innerHTML = D.gallery.map((p, i) => `<img src="${p.img}" width="${p.w}" height="${p.h}" loading="lazy" alt="${esc(p.alt)}" style="aspect-ratio:${p.w}/${p.h};--m:${m[i][0].toFixed(4)};--mg:${m[i][1]};--d:${d[i][0].toFixed(4)};--dg:${d[i][1]}">`).join("");

  $("#says").innerHTML = D.reviews.map(r => `<figure><blockquote>«${esc(r.text)}»</blockquote><figcaption>${esc(r.name)}</figcaption></figure>`).join("");
  $("#rules").innerHTML = `<p>Перенести запис безкоштовно можна не пізніше ніж за <strong>${D.rules.moveHours} години</strong>.</p>
    <p>Якщо запізнитися більше ніж на <strong>${D.rules.lateMinutes} хвилин</strong>, студія може скасувати заняття.</p>
    <p><a href="${C.offer}" target="_blank" rel="noopener">Договір оферти</a></p>`;
  $("#where").innerHTML = `<p>${esc(C.address)}</p><p><a href="tel:${C.phone}">${C.phoneText}</a></p>
    <p>Instagram: <a href="https://www.instagram.com/${C.instagram}/" target="_blank" rel="noopener">${C.instagram}</a></p>
    <a class="btn" href="https://www.google.com/maps/dir/?api=1&amp;destination=${encodeURIComponent("BeArt, " + C.address)}" target="_blank" rel="noopener">Маршрут у Google Maps</a>`;

  /* ---------- state ---------- */
  const S = { id: list[0].id, n: 1, option: "", decor: false, date: "", time: "" };
  const W = () => by(S.id);
  const max = () => W().maxPeople || 99;
  const base = () => W().price.totals?.[S.n] ?? W().price.perPerson * S.n;
  const total = () => base() + (S.decor && W().decor ? W().decor.price : 0);

  /* ---------- calculator ---------- */
  $("#form").hidden = false;
  const radio = (name, value, label, on) => `<label class="opt"><input type="radio" name="${name}" value="${esc(value)}" ${on ? "checked" : ""}><span>${esc(label)}</span></label>`;
  function drawPick() {
    $("#pick").innerHTML = list.map(w => radio("workshop", w.id, w.name, w.id === S.id)).join("");
  }
  function drawWorkshop() {
    const w = W(), wheel = w.id === "wheel", o = $("#opts");
    o.hidden = !w.options;
    if (w.options) o.innerHTML = `<legend>${w.optionLabel}</legend><div>${w.options.map(x => radio("option", x, x, x === S.option)).join("")}</div>`;
    $("#wheel").hidden = $("#tip").hidden = !wheel;
    const img = $("#scene-img"); img.hidden = wheel;
    if (wheel) Wheel.form(S.option); else { img.src = w.img; img.alt = w.alt; img.width = w.w; img.height = w.h; }
    $("#decor").innerHTML = w.decor ? `<label class="decor"><input type="checkbox" id="decor-on" ${S.decor ? "checked" : ""}><span>Додати декор, +${uah(w.decor.price)}<small>${w.decor.minutes} хвилин, ${w.decor.note}</small></span></label>` : "";
    $("#date-h").textContent = w.twoVisits ? "Дата першого заняття" : "Дата";
  }
  function drawSum() {
    const w = W(), fixed = w.price.totals?.[S.n], box = $("#faces");
    $("#people").textContent = S.n; $("#less").disabled = S.n <= 1; $("#more").disabled = S.n >= max();
    const show = Math.min(S.n, 8);
    while ($$("img", box).length > show) $$("img", box).pop().remove();
    for (let i = $$("img", box).length; i < show; i++) {
      const f = new Image(); f.src = `img/face-${i % 5 + 1}.webp`; f.alt = "";
      const more = $("span", box); more ? more.before(f) : box.append(f);
    }
    $("span", box)?.remove();
    if (S.n > show) box.insertAdjacentHTML("beforeend", `<span>+${S.n - show}</span>`);
    $("#sum").textContent = uah(total());
    $("#sum-line").textContent = (fixed ? people(S.n) : `${people(S.n)} × ${uah(w.price.perPerson)}`) + (S.decor && w.decor ? `, декор ${uah(w.decor.price)}` : "");
    $("#sum-note").textContent = w.id === "wheel" ? "Випал і глазур оплачуються окремо." + (S.n > 2 ? " Тривалість залежить від кількості людей." : "") : w.facts.join(". ") + ".";
    $("#book-sum").innerHTML = `${esc(w.name)}, ${people(S.n)}<br><b>${uah(total())}</b>`;
    Wheel.decor(S.decor && !!w.decor);
  }
  function pick(id) {
    S.id = id; S.option = W().options?.[0] || ""; S.decor = false; S.n = Math.min(S.n, max());
    if (S.date && !open(S.date)) S.date = "";
    fixTime(); drawWorkshop(); drawSum(); drawCal(); drawTime();
  }

  /* ---------- dates: the studio's clock is Kyiv time ---------- */
  const MONTHS = ["Січень", "Лютий", "Березень", "Квітень", "Травень", "Червень", "Липень", "Серпень", "Вересень", "Жовтень", "Листопад", "Грудень"];
  const now = () => new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Kyiv" }));
  const two = n => String(n).padStart(2, "0");
  const iso = x => `${x.getFullYear()}-${two(x.getMonth() + 1)}-${two(x.getDate())}`;
  const clock = x => `${two(x.getHours())}:${two(x.getMinutes())}`;
  const nice = s => new Date(s + "T12:00").toLocaleDateString("uk-UA", { weekday: "long", day: "numeric", month: "long" });
  const slots = s => {
    const t = now();
    return (W().time.slots?.[new Date(s + "T12:00").getDay()] || []).filter(x => s !== iso(t) || x > clock(t));
  };
  const open = s => s >= iso(now()) && !D.closedDays.includes(new Date(s + "T12:00").getDay()) && (W().time.mode === "agree" || slots(s).length > 0);
  let month = new Date(now().getFullYear(), now().getMonth(), 1);
  function fixTime() {
    if (!S.date || W().time.mode === "agree") { S.time = ""; return; }
    const t = slots(S.date);
    if (t.length === 1) S.time = t[0]; else if (!t.includes(S.time)) S.time = "";
  }
  function drawCal() {
    const y = month.getFullYear(), mo = month.getMonth(), t = now(), off = (y - t.getFullYear()) * 12 + mo - t.getMonth();
    const arrow = (dir, label, path, dis) => `<button type="button" data-month="${dir}" aria-label="${label}" ${dis ? "disabled" : ""}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="${path}"/></svg></button>`;
    let h = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"].map(x => `<span>${x}</span>`).join("") + "<i></i>".repeat((month.getDay() + 6) % 7);
    for (let i = 1; i <= new Date(y, mo + 1, 0).getDate(); i++) {
      const v = iso(new Date(y, mo, i));
      h += `<button type="button" data-date="${v}" aria-pressed="${S.date === v}" aria-label="${nice(v)}" ${open(v) ? "" : "disabled"}>${i}</button>`;
    }
    $("#cal").innerHTML = `<div class="cal__top">${arrow(-1, "Попередній місяць", "M12.500 4 6 10l6.500 6", off <= 0)}<span aria-live="polite">${MONTHS[mo]} ${y}</span>${arrow(1, "Наступний місяць", "M7.500 4 14 10l-6.500 6", off >= 11)}</div><div class="cal__g">${h}</div>`;
  }
  function drawTime() {
    $("#time").innerHTML = W().time.mode === "agree" ? "<p>Час узгодимо в повідомленні</p>"
      : !S.date ? "<p>Спершу обери дату</p>"
      : `<div class="slots">${slots(S.date).map(x => `<button type="button" data-time="${x}" aria-pressed="${S.time === x}">${x}</button>`).join("")}</div>`;
  }

  /* ---------- events ---------- */
  const fail = (k, text) => { $(`#err-${k}`).textContent = text || ""; $(`#in-${k}`)?.setAttribute("aria-invalid", !!text); };
  const refocus = sel => $(sel)?.focus({ preventScroll: true });
  document.addEventListener("click", e => {
    const a = e.target.closest("[data-pick]"); if (!a) return;
    if (!$("#done").hidden) reset();
    pick(a.dataset.pick); drawPick();
  });
  $("#form").addEventListener("change", e => {
    const t = e.target;
    if (t.name === "workshop") { if (!$("#done").hidden) reset(); pick(t.value); }
    else if (t.name === "option") { S.option = t.value; if (S.id === "wheel") Wheel.form(S.option); }
    else if (t.id === "decor-on") { S.decor = t.checked; drawSum(); }
  });
  $("#less").addEventListener("click", () => { S.n = Math.max(1, S.n - 1); drawSum(); });
  $("#more").addEventListener("click", () => { S.n = Math.min(max(), S.n + 1); drawSum(); });
  $("#cal").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.month) { month = new Date(month.getFullYear(), month.getMonth() + +b.dataset.month, 1); drawCal(); refocus(`[data-month="${b.dataset.month}"]`); return; }
    S.date = b.dataset.date; fixTime(); fail("date"); if (S.time) fail("time");
    drawCal(); drawTime(); refocus(`[data-date="${S.date}"]`);
  });
  $("#time").addEventListener("click", e => {
    const b = e.target.closest("[data-time]"); if (!b) return;
    S.time = b.dataset.time; fail("time"); drawTime(); refocus(`[data-time="${S.time}"]`);
  });
  ["name", "phone"].forEach(k => $(`#in-${k}`).addEventListener("input", () => fail(k)));

  // 0501234567, 380501234567 and +380 50 123 45 67 are the same number
  const phone = () => {
    const x = $("#in-phone").value.replace(/\D/g, "").replace(/^(380|80|0)/, "");
    return /^[1-9]\d{8}$/.test(x) ? `+380 ${x.slice(0, 2)} ${x.slice(2, 5)} ${x.slice(5, 7)} ${x.slice(7)}` : "";
  };

  /* ---------- request ---------- */
  $("#form").addEventListener("submit", e => {
    e.preventDefault();
    if (!$("#done").hidden) return;
    const slotsMode = W().time.mode === "slots";
    if (S.date && !open(S.date)) { S.date = ""; S.time = ""; drawCal(); drawTime(); }
    if (S.time && !slots(S.date).includes(S.time)) { S.time = ""; drawTime(); }
    const bad = [["date", !S.date && "Обери дату"], ["time", slotsMode && S.date && !S.time && "Обери час"], ["name", !$("#in-name").value.trim() && "Впиши ім'я"], ["phone", !phone() && "Впиши номер повністю, наприклад 050 000 00 00"]];
    bad.forEach(([k, t]) => fail(k, t));
    const first = bad.find(x => x[1]);
    if (!first) return send();
    const el = { date: $("#cal"), time: $("#time") }[first[0]] || $(`#in-${first[0]}`);
    el.scrollIntoView({ block: "center" });
    (el.matches("input") ? el : $("button:not(:disabled)", el))?.focus({ preventScroll: true });
  });

  function send() {
    // Demo: nothing leaves the page, this only draws the message the owner would get.
    const w = W(), name = $("#in-name").value.trim(), note = $("#in-note").value.trim();
    const when = nice(S.date) + ", " + (S.time || "час узгодити");
    const lines = [["Майстер-клас", w.name], w.options && [w.optionLabel, S.option.toLowerCase()], ["Людей", S.n], w.decor && ["Декор", S.decor ? "так, " + w.decor.note : "ні"],
      [w.twoVisits ? "Перше заняття" : "Коли", when], ["Ім'я", name], ["Телефон", phone()], note && ["Коментар", note], ["Сума", uah(total())]].filter(Boolean);
    const box = $("#done"), at = clock(new Date());
    $("#book-app").hidden = true; box.hidden = false;
    box.innerHTML = `<div><h3>Дякуємо, ${esc(name)}!</h3><p>${esc(w.name)}: ${esc(when)}.</p><p>Це заявка. Майстриня підтвердить час і вільні місця</p><button class="link" type="button" id="again">Заповнити ще одну заявку</button></div>
      <div><p class="done__cap">Приклад: так заявка приходить вам</p>
      <div class="tg"><div class="tg__top"><img src="img/logo.webp" width="40" height="40" alt=""><span>BeArt, заявки<small>бот</small></span></div>
      <div class="tg__chat"><div class="tg__msg"><b>Нова заявка</b>${lines.map(([k, v]) => `<p><b>${k}:</b> ${esc(v)}</p>`).join("")}<time>${at}</time></div><div id="kb" aria-live="polite"></div></div></div></div>`;
    const kb = $("#kb"), ask = () => kb.innerHTML = `<div class="tg__kb"><button type="button" data-a="прийнято">Прийняти</button><button type="button" data-a="відхилено">Відхилити</button></div>`;
    ask();
    kb.addEventListener("click", ev => {
      const b = ev.target.closest("button"); if (!b) return;
      if (!b.dataset.a) { ask(); $("button", kb).focus(); return; }
      kb.innerHTML = `<div class="tg__ans"><b>Заявку ${b.dataset.a}</b><p>${esc(name)}, ${esc(when)}</p></div><button type="button" class="tg__undo">Змінити рішення</button>`;
      $("button", kb).focus();
    });
    $("#again").addEventListener("click", () => { reset(); $("#book").scrollIntoView(); });
    $("#book-h").focus({ preventScroll: true });
    $("#book").scrollIntoView();
  }
  function reset() {
    $("#done").hidden = true; $("#done").innerHTML = ""; $("#book-app").hidden = false;
    S.date = S.time = ""; $("#in-note").value = ""; drawCal(); drawTime();
  }

  drawPick(); pick(S.id);
  if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
