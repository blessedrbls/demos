(function () {
  const grid = document.getElementById("grid");
  const empty = document.getElementById("empty");
  const note = document.getElementById("filterNote");
  const modal = document.getElementById("modal");
  const form = document.getElementById("orderForm");
  const thanks = document.getElementById("thanks");
  const select = document.getElementById("fBouquet");
  const errorBox = document.getElementById("formError");
  let filter = "all";

  // Дата оновлення
  const d = new Date(UPDATED_AT + "T00:00:00");
  document.getElementById("updated").textContent =
    "Оновлено: " + d.toLocaleDateString("uk-UA", { day: "numeric", month: "long", year: "numeric" });

  const inStock = BOUQUETS.filter(b => b.inStock);

  const matches = (b) => {
    if (filter === "all") return true;
    if (b.price == null) return false;
    if (filter === "lt1000") return b.price < 1000;
    if (filter === "1000-2000") return b.price >= 1000 && b.price <= 2000;
    return b.price > 2000;
  };

  const money = (n) => n.toLocaleString("uk-UA") + " грн";

  function render() {
    const list = inStock.filter(matches);
    grid.innerHTML = list.map((b, i) => `
      <article class="card card--${i % 4}">
        <div class="card__photo">
          <img class="card__img" src="${b.image}" alt="${b.name}" loading="lazy">
          ${b.price != null ? `<span class="tag">${money(b.price)}</span>` : `<span class="tag tag--ask">ціна за запитом</span>`}
        </div>
        <div class="card__body">
          <span class="card__cat">${b.category}</span>
          <h3>${b.name}</h3>
          <p class="card__note">${b.note || ""}</p>
          <div class="card__foot">
            <button class="btn btn--primary btn--block" type="button" data-order="${b.id}">Замовити</button>
          </div>
        </div>
      </article>`).join("");
    empty.hidden = list.length > 0;
    note.hidden = filter === "all";
  }

  // Фільтри
  document.querySelectorAll(".chip").forEach(chip => {
    chip.addEventListener("click", () => {
      document.querySelectorAll(".chip").forEach(c => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      filter = chip.dataset.filter;
      render();
    });
  });

  // Список букетів у формі
  select.innerHTML =
    `<option value="">Свій букет / підберіть мені</option>` +
    inStock.map(b => `<option value="${b.id}">${b.name}, ${b.price != null ? money(b.price) : "ціна за запитом"}</option>`).join("");

  // Мінімальна дата: сьогодні
  const dateInput = document.getElementById("fDate");
  dateInput.min = new Date().toISOString().slice(0, 10);

  // Адреса залежить від способу отримання
  const addrWrap = document.getElementById("addrWrap");
  form.addEventListener("change", (e) => {
    if (e.target.name === "delivery") addrWrap.hidden = e.target.value === "pickup";
  });

  function openModal(id) {
    form.hidden = false; thanks.hidden = true; errorBox.hidden = true;
    select.value = id || "";
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
    form.reset(); addrWrap.hidden = false;
  }

  document.addEventListener("click", (e) => {
    const o = e.target.closest("[data-order]");
    if (o) { openModal(o.dataset.order); return; }
    if (e.target.closest("[data-close]")) closeModal();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) closeModal(); });

  // Відправка (демо, нікуди не надсилається)
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = new FormData(form);
    const phone = (f.get("phone") || "").replace(/[^\d+]/g, "");
    let err = "";
    if (!f.get("name").trim()) err = "Вкажіть ваше ім'я.";
    else if (phone.replace(/\D/g, "").length < 10) err = "Вкажіть коректний номер телефону.";
    else if (f.get("delivery") === "delivery" && !f.get("address").trim()) err = "Вкажіть адресу доставки або оберіть самовивіз.";
    else if (!f.get("date") || !f.get("time")) err = "Оберіть дату і час.";
    if (err) { errorBox.textContent = err; errorBox.hidden = false; return; }
    errorBox.hidden = true;
    form.hidden = true;
    thanks.hidden = false;
  });

  render();
})();
