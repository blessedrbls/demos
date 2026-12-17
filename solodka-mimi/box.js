"use strict";

/* ---------- Box builder on the first screen ----------
   Draws the box from above with flowers and macarons cut out of Maria's photos,
   flowers and box in real proportion. Prices, sizes and macaron counts come from the catalogue:
   the four products below, one row per size ("Діаметр 25 см, 6 макарон"). */

const BOX_PRODUCTS = {
  tulips: { plain: "Коробка з тюльпанами", macaron: "Тюльпани + макарон" },
  mix: { plain: "Мікс квітів у коробці", macaron: "Мікс квітів + макарон" },
};
// [file, name for the order, size in cm]
const TULIPS = [
  ["tulip-rose", "рожевий тюльпан", 3.5], ["tulip-cream", "кремовий тюльпан", 3.5], ["tulip-red", "червоний тюльпан", 3.6],
  ["tulip-berry", "малиновий тюльпан", 3.4], ["tulip-pink", "бузковий тюльпан", 3.6], ["tulip-coral", "кораловий тюльпан", 3.5], ["tulip-red2", "червоний тюльпан", 3.6],
];
const FLOWERS = [
  ["peony", "рожева півонія", 6.6], ["ranunculus", "ранункулюс", 5.6], ["rose", "троянда", 5.6], ["chrysanthemum", "хризантема", 5.6],
  ["hydrangea", "гортензія", 6], ["ranunculus-cream", "кремовий ранункулюс", 5], ["peony-red", "бордова півонія", 6], ["ranunculus2", "ранункулюс", 5.8],
];
const MACARONS = ["macaron-pink", "macaron-cream", "macaron-pistachio"];
// How many cm fit across the stage: a bigger box looks bigger, a small one still fills the screen
const stageCm = (cm) => cm * 0.6 + 18;

function makeBox(stage) {
  const rim = stage.querySelector(".box__rim"), layer = stage.querySelector(".box__layer");
  let seed = 7, state = null, pieces = [];
  const random = () => { // small repeatable generator: the same choice gives the same picture
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  function pack({ kind, cm, macarons }, start) {
    seed = start;
    const R = cm / 2 - 0.7, list = [], solid = [];
    const put = (file, name, size, x, y, turn, z) => {
      const it = { file, name, size, x, y, turn, z };
      list.push(it);
      return it;
    };
    // Macarons stand along the edge, like in Maria's boxes
    const ring = R - 2.5, step = 2 * Math.asin(4.5 / 2 / ring);
    for (let i = 0; i < macarons; i++) {
      const a = Math.PI * 1.08 + (i - (macarons - 1) / 2) * step;
      const it = put(MACARONS[i % MACARONS.length], "", 4.9, ring * Math.cos(a), ring * Math.sin(a), (a * 180) / Math.PI + 90, 3);
      solid.push({ ...it, r: 2.3 });
    }
    // Enough flowers to fill the free area, then they push each other apart until they lie evenly
    const set = kind === "tulips" ? TULIPS : FLOWERS;
    const flowers = [];
    let free = 0.9 * (R * R - macarons * 2.75 * 2.75);
    for (let i = 0; free > 0; i++) {
      const [file, name, size] = set[i % set.length], r = size / 2;
      const a = random() * 2 * Math.PI, d = (R - r) * Math.sqrt(random());
      flowers.push({ file, name, size, r, x: d * Math.cos(a), y: d * Math.sin(a) });
      free -= r * r;
    }
    for (let round = 0; round < 260; round++) {
      flowers.forEach((f, i) => {
        for (const other of [...solid, ...flowers.slice(i + 1)]) {
          const dx = f.x - other.x, dy = f.y - other.y, dist = Math.hypot(dx, dy) || 0.01, gap = f.r + other.r - dist;
          if (gap <= 0) continue;
          const fixed = solid.includes(other), k = (gap / dist) * (fixed ? 0.9 : 0.45);
          f.x += dx * k; f.y += dy * k;
          if (!fixed) { other.x -= dx * k; other.y -= dy * k; }
        }
        const d = Math.hypot(f.x, f.y), max = R - f.r * 0.95;
        if (d > max) { f.x *= max / d; f.y *= max / d; }
      });
    }
    for (const f of flowers) solid.push({ ...put(f.file, f.name, f.size * 1.06, f.x, f.y, random() * 360, 2), r: f.r });
    const place = (r) => {
      for (let t = 0; t < 400; t++) {
        const a = random() * 2 * Math.PI, d = (R - r) * Math.sqrt(random()), x = d * Math.cos(a), y = d * Math.sin(a);
        if (solid.every((s) => Math.hypot(s.x - x, s.y - y) > (s.r + r) * 0.84)) return { x, y };
      }
      return null;
    };
    // Pearls and meringue drops in the gaps
    for (const size of [1.9, 1.6]) {
      for (let spot, n = 0; n < cm / 3 && (spot = place(size / 2)); n++) {
        solid.push({ ...put(random() < 0.6 ? "pearl" : "drop", "", size, spot.x, spot.y, 0, 1), r: size / 2 });
      }
    }
    // Leaves underneath
    for (let i = 0; i < (cm * cm) / 14; i++) {
      const a = random() * 2 * Math.PI, d = (R - 1.5) * Math.sqrt(random());
      put(i % 2 ? "leaf2" : "leaf", "", 3, d * Math.cos(a), d * Math.sin(a), random() * 360, 0);
    }
    return list;
  }

  function draw() {
    const stageWidth = stageCm(state.cm);
    rim.style.setProperty("--d", `${(state.cm / stageWidth) * 100}%`);
    const pct = (v) => `${(v / stageWidth) * 100}%`;
    layer.replaceChildren(...pieces.map((p, i) => {
      const img = new Image(200, 200);
      img.src = `img/box/${p.file}.webp`;
      img.alt = "";
      img.draggable = false;
      if (p.z === 1) img.className = "is-pearl";
      img.style.cssText = `left:${pct(stageWidth / 2 + p.x - p.size / 2)};top:${pct(stageWidth / 2 + p.y - p.size / 2)};width:${pct(p.size)};z-index:${p.z};--turn:${p.turn.toFixed(1)}deg;animation-delay:${p.z ? Math.min(i * 12, 700) : 0}ms`;
      if (p.name) img.dataset.i = i;
      return img;
    }));
  }

  // A tap swaps the flower for the next one of about the same size
  layer.addEventListener("click", (e) => {
    const p = pieces[e.target.dataset.i];
    if (!p) return;
    const set = state.kind === "tulips" ? TULIPS : FLOWERS;
    const next = set[(set.findIndex(([f]) => f === p.file) + 1) % set.length];
    [p.file, p.name] = next;
    state.touched = true;
    e.target.src = `img/box/${p.file}.webp`;
    e.target.style.animation = "none";
    void e.target.offsetWidth;
    e.target.style.animation = "";
    e.target.style.animationDelay = "0ms";
  });

  return {
    show(next) { state = { ...next, touched: false, start: 7 }; pieces = pack(state, state.start); draw(); },
    shuffle() { state.start += 13; state.touched = false; pieces = pack(state, state.start); draw(); },
    // Goes into the order only if the visitor changed the flowers
    wish() {
      if (!state?.touched) return "";
      const count = new Map();
      for (const p of pieces) if (p.name) count.set(p.name, (count.get(p.name) || 0) + 1);
      return [...count].sort((a, b) => b[1] - a[1]).map(([n, k]) => `${n} ${k}`).join(", ");
    },
  };
}
