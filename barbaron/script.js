(function () {
  const S = window.SHOP, LEVELS = window.LEVELS, SERVICES = window.SERVICES, MASTERS = window.MASTERS;
  const $ = (s, r = document) => r.querySelector(s);
  const lvName = id => LEVELS.find(l => l.id === id).name;
  const money = v => typeof v === "number" ? v + " грн" : v + " грн";
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  /* ---------- static fill ---------- */
  $("#cAddr").textContent = S.address;
  $("#cHours").textContent = S.hours;
  const ph = $("#cPhone"); ph.textContent = S.phoneView; ph.href = "tel:" + S.phone;
  $("#cIg").href = S.instagram;
  $("#bViber").href = S.viber;
  $("#bTg").href = S.telegram;
  $("#gift").innerHTML = `${S.gift.title} на стрижку: <b>${S.gift.price} грн</b>`;

  /* ---------- price tabs ---------- */
  const tabs = $("#levelTabs"), list = $("#priceList");
  let curLevel = LEVELS[1].id;
  function renderPrices() {
    list.innerHTML = "";
    SERVICES.forEach(s => {
      const v = s.prices[curLevel];
      if (v == null) return;
      list.append(el("li", "", `<span>${s.name}</span><span class="p">${money(v)}</span>`));
    });
    tabs.querySelectorAll(".tab").forEach(t => t.setAttribute("aria-selected", t.dataset.id === curLevel));
  }
  LEVELS.forEach(l => {
    const b = el("button", "tab", l.name);
    b.type = "button"; b.role = "tab"; b.dataset.id = l.id;
    b.onclick = () => { curLevel = l.id; renderPrices(); };
    tabs.append(b);
  });
  renderPrices();

  /* ---------- masters ---------- */
  function minPrice(levelId) {
    const nums = SERVICES.map(s => s.prices[levelId]).filter(v => v != null).map(v => typeof v === "number" ? v : parseInt(v));
    return Math.min(...nums);
  }
  const grid = $("#mastersGrid");
  MASTERS.filter(m => m.photo).forEach(m => {
    const card = el("article", "m");
    const photo = el("div", "m-ph");
    if (m.photo) { const i = new Image(); i.src = m.photo; i.alt = "Робота майстра: " + m.note; i.loading = "lazy"; photo.append(i); }
    else photo.append(el("span", "", "?"));
    const body = el("div", "m-in", `<span class="m-lv">Майстер</span><span class="m-name">${m.note}</span><span class="m-from">стрижка від ${SERVICES[0].prices[m.level]} грн</span>`);
    const b = el("button", "btn", "Записатися до майстра"); b.type = "button";
    b.onclick = () => openBooking({ master: m.id });
    body.append(b); card.append(photo, body); grid.append(card);
  });

  /* ---------- gallery ---------- */
  const gal = $("#galleryGrid");
  window.GALLERY.forEach(g => { const i = new Image(); i.src = g.src; i.alt = g.alt; i.loading = "lazy"; gal.append(i); });

  /* ---------- booking ---------- */
  const dlg = $("#bookDlg"), form = $("#bookForm");
  const st = { service: null, master: null, day: null, time: null };

  const DAY = ["нд", "пн", "вт", "ср", "чт", "пт", "сб"];
  const MON = ["січ", "лют", "бер", "кві", "тра", "чер", "лип", "сер", "вер", "жов", "лис", "гру"];
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i + 1); return d; });
  const dkey = d => d.toISOString().slice(0, 10) + d.getDate();
  const slots = (() => {
    const [h1, m1] = S.slotStart.split(":").map(Number), [h2, m2] = S.slotEnd.split(":").map(Number);
    const out = []; for (let t = h1 * 60 + m1; t < h2 * 60 + m2; t += S.slotStepMin) out.push(String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0"));
    return out;
  })();
  // умовна "зайнятість" для демо, стабільна для пари день+майстер
  function busy(day, masterId, time) {
    let h = 7; const s = day.getDate() + masterId + time;
    for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return h % 5 === 0;
  }

  function price() {
    if (!st.service || !st.master) return null;
    const m = MASTERS.find(x => x.id === st.master);
    return SERVICES.find(s => s.id === st.service).prices[m.level];
  }

  function radio(name, id, html, checked, disabled, cls) {
    const l = el("label", cls);
    l.innerHTML = `<input type="radio" name="${name}" value="${id}"${checked ? " checked" : ""}${disabled ? " disabled" : ""}>${html}`;
    return l;
  }

  function renderService() {
    const box = $("#stService"); box.innerHTML = "";
    SERVICES.forEach(s => {
      const vals = Object.values(s.prices).filter(v => v != null).map(v => typeof v === "number" ? v : parseInt(v));
      box.append(radio("service", s.id, `<span>${s.name}</span><span class="p">від ${Math.min(...vals)} грн</span>`, st.service === s.id, false, "opt"));
    });
  }
  function renderMaster() {
    const box = $("#stMaster"); box.innerHTML = "";
    if (!st.service) { box.append(el("p", "hint", "Спочатку оберіть послугу.")); return; }
    const svc = SERVICES.find(s => s.id === st.service);
    MASTERS.forEach(m => {
      const v = svc.prices[m.level], off = v == null;
      box.append(radio("master", m.id,
        `<span>${m.note}${off ? "<small>цієї послуги немає в прайсі</small>" : ""}</span><span class="p">${off ? "" : money(v)}</span>`,
        st.master === m.id && !off, off, "opt" + (off ? " off" : "")));
    });
  }
  function renderDays() {
    const box = $("#stDay"); box.innerHTML = "";
    days.forEach(d => box.append(radio("day", d.toISOString(), `${d.getDate()}<small>${DAY[d.getDay()]}, ${MON[d.getMonth()]}</small>`, st.day && st.day.getTime() === d.getTime(), false, "chip")));
  }
  function renderTimes() {
    const box = $("#stTime"); box.innerHTML = "";
    if (!st.day || !st.master) { box.append(el("p", "hint", "Оберіть майстра і день.")); box.classList.remove("times"); return; }
    box.classList.add("times");
    if (st.time && busy(st.day, st.master, st.time)) st.time = null;
    slots.forEach(t => box.append(radio("time", t, t, st.time === t, busy(st.day, st.master, t), "chip")));
  }
  function summary() {
    const p = price(), sum = $("#bookSum");
    if (!st.service) { sum.textContent = "Оберіть послугу"; return; }
    const s = SERVICES.find(x => x.id === st.service).name;
    sum.innerHTML = p == null ? s : `${s}<br><b>${money(p)}</b>`;
  }
  function refresh() { renderService(); renderMaster(); renderDays(); renderTimes(); summary(); }

  form.addEventListener("change", e => {
    const t = e.target; if (t.type !== "radio") return;
    if (t.name === "service") {
      st.service = t.value;
      const m = MASTERS.find(x => x.id === st.master);
      if (m && SERVICES.find(s => s.id === st.service).prices[m.level] == null) { st.master = null; st.time = null; }
      renderMaster(); renderTimes();
    } else if (t.name === "master") { st.master = t.value; renderTimes(); }
    else if (t.name === "day") { st.day = new Date(t.value); renderTimes(); }
    else if (t.name === "time") st.time = t.value;
    summary(); $("#bookErr").textContent = "";
  });

  function openBooking(pre = {}) {
    Object.assign(st, { service: null, master: null, day: null, time: null }, pre);
    form.reset(); $("#bookDone").hidden = true; $("#bookErr").textContent = "";
    refresh();
    if (!dlg.open) dlg.showModal();
    $("#bookBody").scrollTop = 0;
  }
  document.querySelectorAll("[data-book]").forEach(b => b.addEventListener("click", () => openBooking()));
  $("#bookClose").onclick = () => dlg.close();
  $("#doneClose").onclick = () => dlg.close();
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });

  form.addEventListener("submit", e => {
    e.preventDefault();
    const name = $("#fName").value.trim(), phone = $("#fPhone").value.trim();
    const err = $("#bookErr");
    if (!st.service) return err.textContent = "Оберіть послугу.";
    if (!st.master) return err.textContent = "Оберіть майстра.";
    if (!st.day) return err.textContent = "Оберіть день.";
    if (!st.time) return err.textContent = "Оберіть час.";
    if (name.length < 2) return err.textContent = "Вкажіть ім'я.";
    if (phone.replace(/\D/g, "").length < 10) return err.textContent = "Вкажіть телефон повністю.";
    // ДЕМО: нічого нікуди не відправляється
    const m = MASTERS.find(x => x.id === st.master);
    $("#doneSum").textContent = `${SERVICES.find(s => s.id === st.service).name}, ${m.note}, ${st.day.getDate()} ${MON[st.day.getMonth()]}, ${st.time}. Це демо: заявку не збережено.`;
    $("#bookDone").hidden = false;
  });
})();
