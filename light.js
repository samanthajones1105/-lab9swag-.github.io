// ===== Освещение комнаты: тёмный слой с «окнами» света от свечи и курсора =====
(() => {
  const cv = document.getElementById('room'), btn = document.getElementById('lights');
  if (!cv) return;
  const ctx = cv.getContext('2d'), K = .5;                                   // холст в половину размера экрана: быстрее
  const MODES = [{ n: 'вечер', a: 172 }, { n: 'свечи', a: 104 }, { n: 'день', a: 255 }];   // a — яркость «темноты»
  let mode = +localStorage.getItem('lightMode'); if (!(mode >= 0 && mode < 3)) mode = 0;
  let W, H, mx = innerWidth * .62, my = innerHeight * .4, seen = false, dimOut = 0;

  const size = () => { W = cv.width = Math.ceil(innerWidth * K); H = cv.height = Math.ceil(innerHeight * K); };
  size(); addEventListener('resize', size);
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; seen = true; }, { passive: true });

  const setLabel = () => { if (btn) btn.textContent = 'Свет: ' + MODES[mode].n; cv.style.display = MODES[mode].a >= 255 ? 'none' : 'block'; };
  if (btn) btn.addEventListener('click', e => { e.stopPropagation(); mode = (mode + 1) % 3; localStorage.setItem('lightMode', mode); setLabel(); });
  setLabel();

  // Цвет «темноты» чуть тёплый, а свет свечи янтарный
  const amb = a => `rgb(${a | 0},${a * .86 | 0},${a * .84 | 0})`;
  function light(x, y, r, k, a) {
    const g = ctx.createRadialGradient(x * K, y * K, 0, x * K, y * K, r * K), mix = (c, i) => c * k + a * [1, .86, .84][i] * (1 - k);
    g.addColorStop(0, `rgb(${mix(255, 0) | 0},${mix(238, 1) | 0},${mix(208, 2) | 0})`);
    g.addColorStop(.4, `rgb(${mix(236, 0) * .8 + a * .2 | 0},${mix(198, 1) * .8 + a * .17 | 0},${mix(160, 2) * .8 + a * .17 | 0})`);
    g.addColorStop(1, amb(a));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function frame() {
    if (MODES[mode].a < 255) {
      const st = window.CandleState || { i: 1, out: false };
      dimOut += ((st.out ? 1 : 0) - dimOut) * .04;                             // свечу задули: комната темнеет
      const a = MODES[mode].a * (1 - .5 * dimOut);
      ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = amb(a); ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighten';                                // свет разных источников складывается
      const el = document.querySelector('.candle');
      if (el && !st.out) { const r = el.getBoundingClientRect(); light(r.left + r.width / 2, r.top + r.height * .2, 420 * st.i, .95, a); }
      if (seen) light(mx, my, 240, st.out ? .95 : .78, a);                     // курсор — вторая свеча в руке
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
