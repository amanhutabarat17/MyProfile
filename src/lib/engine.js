// Satu loop requestAnimationFrame untuk seluruh situs: kursor, cahaya, dan kecepatan scroll.
const hasWindow = typeof window !== "undefined";
export const reduced = hasWindow && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const fine = hasWindow && window.matchMedia("(pointer: fine)").matches;

export const state = {
  x: 0, y: 0,        // posisi kursor mentah
  lx: 0, ly: 0,      // posisi cahaya (lerp)
  nx: 0, ny: 0,      // parallax -1..1 (pegas)
  vx: 0, vy: 0,
  velocity: 0,       // kecepatan scroll (dihaluskan)
  moved: 0,
};

const subs = new Set();
let started = false;

const lerp = (a, b, t) => a + (b - a) * t;

function start() {
  if (started || !hasWindow) return;
  started = true;
  state.x = state.lx = window.innerWidth * 0.68;
  state.y = state.ly = window.innerHeight * 0.28;
  let tx = state.x, ty = state.y;
  let lastScroll = window.scrollY;
  let prev = performance.now();

  const move = (x, y) => { tx = x; ty = y; state.x = x; state.y = y; state.moved = performance.now(); };
  window.addEventListener("pointermove", (e) => move(e.clientX, e.clientY), { passive: true });
  window.addEventListener("pointerdown", (e) => move(e.clientX, e.clientY), { passive: true });
  window.addEventListener("touchmove", (e) => move(e.touches[0].clientX, e.touches[0].clientY), { passive: true });

  const tick = (now) => {
    const k = Math.min((now - prev) / 16.67, 3); // bebas dari refresh rate
    prev = now;
    const w = window.innerWidth, h = window.innerHeight;

    // Layar sentuh yang diam: matahari berputar sendiri
    if (!fine && !reduced && now - state.moved > 2500) {
      tx = w * (0.5 + Math.cos(now / 2600) * 0.38);
      ty = h * (0.36 + Math.sin(now / 1900) * 0.2);
    }

    state.lx = lerp(state.lx, tx, 1 - Math.pow(0.88, k));
    state.ly = lerp(state.ly, ty, 1 - Math.pow(0.88, k));

    // Pegas kurang-teredam: masih ada momentum setelah kursor berhenti
    const gx = reduced ? 0 : (tx / w) * 2 - 1;
    const gy = reduced ? 0 : (ty / h) * 2 - 1;
    state.vx = (state.vx + (gx - state.nx) * 0.018 * k) * Math.pow(0.86, k);
    state.vy = (state.vy + (gy - state.ny) * 0.018 * k) * Math.pow(0.86, k);
    state.nx += state.vx * k;
    state.ny += state.vy * k;

    const sy = window.scrollY;
    state.velocity = lerp(state.velocity, reduced ? 0 : (sy - lastScroll) / k, 0.12);
    lastScroll = sy;

    subs.forEach((fn) => fn(now, k));
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

export function subscribe(fn) {
  start();
  subs.add(fn);
  return () => subs.delete(fn);
}
