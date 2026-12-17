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
  ["tulip-rose", "рожевий тюльпан", 4], ["tulip-cream", "кремовий тюльпан", 4], ["tulip-red", "червоний тюльпан", 4.1],
  ["tulip-berry", "рожевий тюльпан", 4], ["tulip-lilac", "бузковий тюльпан", 4.1], ["tulip-magenta", "малиновий тюльпан", 4],
  ["tulip-coral", "кораловий тюльпан", 4], ["tulip-white", "кремовий тюльпан", 4], ["tulip-candy", "смугастий тюльпан", 4.1], ["tulip-red2", "червоний тюльпан", 4.1],
];
const FLOWERS = [
  ["peony", "рожева півонія", 6.8], ["ranunculus", "ранункулюс", 5.8], ["rose", "троянда", 5.8], ["chrysanthemum", "хризантема", 5.8],
  ["hydrangea", "гортензія", 6.4], ["ranunculus-cream", "кремовий ранункулюс", 5.3], ["peony-red", "бордова півонія", 6.2], ["rose2", "троянда", 5], ["ranunculus2", "ранункулюс", 5.8],
];
const MACARONS = ["macaron-pink", "macaron-cream", "macaron-pistachio"];
const LEAVES = ["leaf", "leaf2", "leaf3", "leaf4", "leaf5"];
// Small things for the gaps: [file, size in cm]
const FILLERS = {
  tulips: [["leaf4", 2.5], ["pearl", 1.7], ["leaf5", 2.5], ["drop", 1.5], ["leaf3", 2.5]],
  mix: [["f1", 2.3], ["leaf5", 2.5], ["f2", 2.3], ["pearl", 1.7], ["f3", 2.2], ["leaf4", 2.5], ["drop", 1.5]],
};
// How many cm fit across the stage: a bigger box looks bigger, a small one still fills the screen
const stageCm = (cm) => cm * 0.6 + 18;

function makeBox(stage) {
  const layer = stage.querySelector(".box__layer");
  let seed = 7, state = null, pieces = [];
  const random = () => { // small repeatable generator: the same choice gives the same picture
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  function pack({ kind, cm, macarons }, start) {
    seed = start;
    const R = cm / 2, list = [], solid = [];
    const put = (file, name, size, x, y, turn, z) => {
      const it = { file, name, size, x, y, turn, z };
      list.push(it);
      return it;
    };
    // Macarons stand along the edge, like in Maria's boxes
    const ring = R - 2.7, step = 2 * Math.asin(4.7 / 2 / ring), middle = Math.PI * 1.08, half = (macarons * step) / 2;
    for (let i = 0; i < macarons; i++) {
      const a = middle + (i - (macarons - 1) / 2) * step;
      const it = put(MACARONS[i % MACARONS.length], "", 5, ring * Math.cos(a), ring * Math.sin(a), (a * 180) / Math.PI + 90, 4);
      solid.push({ ...it, r: 2.4 });
    }
    const behindMacarons = (x, y) => macarons && Math.abs(Math.atan2(Math.sin(Math.atan2(y, x) - middle), Math.cos(Math.atan2(y, x) - middle))) < half;
    // Slightly more flowers than would fit flat: they push each other apart, touch and overlap a little
    const set = kind === "tulips" ? TULIPS : FLOWERS;
    const flowers = [];
    let free = R * R - (macarons ? (half / Math.PI) * (R * R - (ring - 2.4) ** 2) : 0);
    for (let i = 0; ; i++) {
      const [file, name, size] = set[i % set.length], r = size * 0.44;
      if (free < r * r) break;
      const a = random() * 2 * Math.PI, d = (R - r) * Math.sqrt(random());
      flowers.push({ file, name, size, r, x: d * Math.cos(a), y: d * Math.sin(a) });
      free -= r * r * 1.06;
    }
    for (let round = 0; round < 320; round++) {
      flowers.forEach((f, i) => {
        for (const other of flowers.slice(i + 1)) {
          const dx = f.x - other.x, dy = f.y - other.y, dist = Math.hypot(dx, dy) || 0.01;
          // at first equal flowers keep away from each other, so the colours get mixed
          const gap = (f.r + other.r) * (round < 200 && f.file === other.file ? 1.7 : 1) - dist;
          if (gap <= 0) continue;
          const k = (gap / dist) * 0.45;
          f.x += dx * k; f.y += dy * k;
          other.x -= dx * k; other.y -= dy * k;
        }
        const d = Math.hypot(f.x, f.y), max = (behindMacarons(f.x, f.y) ? ring - 2.3 : R) - f.r;
        if (d > max) { f.x *= max / d; f.y *= max / d; }
      });
    }
    for (const f of flowers) solid.push({ ...put(f.file, f.name, f.size, f.x, f.y, random() * 360, 2), r: f.r });
    // Leaves, pearls and florets go where the gaps are widest
    const fillers = FILLERS[kind], gaps = [];
    for (let x = -R; x < R; x += 0.35) for (let y = -R; y < R; y += 0.35) {
      const edge = R - Math.hypot(x, y);
      if (edge > 0.5) gaps.push({ x, y });
    }
    const room = (g) => Math.min(...solid.map((s) => Math.hypot(s.x - g.x, s.y - g.y) - s.r));
    for (let i = 0; i < cm * 4; i++) {
      let best = null;
      for (const g of gaps) if ((g.room ??= room(g)) > (best ? best.room : 0.28)) best = g;
      if (!best) break;
      const [file, size] = fillers[i % fillers.length];
      const it = { ...put(file, "", size, best.x, best.y, random() * 360, LEAVES.includes(file) ? 1 : 3), r: size * 0.4 };
      solid.push(it);
      for (const g of gaps) g.room = Math.min(g.room, Math.hypot(it.x - g.x, it.y - g.y) - it.r);
    }
    return list;
  }

  function draw() {
    const stageWidth = stageCm(state.cm);
    stage.style.setProperty("--d", `${(state.cm / stageWidth) * 100}%`);
    stage.style.setProperty("--leaves", `${(24 / state.cm) * 100}%`);
    const pct = (v) => `${(v / stageWidth) * 100}%`;
    layer.replaceChildren(...pieces.map((p, i) => {
      const img = new Image(240, 240);
      img.src = `img/box/${p.file}.webp?v=3`;
      img.alt = "";
      img.draggable = false;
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
    e.target.src = `img/box/${p.file}.webp?v=3`;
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
