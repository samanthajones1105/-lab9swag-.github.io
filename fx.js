// ===== Эффекты: лепестки, появление, наклон карточек, печать текста, счётчики, пасхалка =====
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // ----- Полоса прогресса прокрутки -----
  const bar = $('#progress');
  const onScroll = () => { const h = document.documentElement; bar.style.transform = `scaleX(${scrollY / ((h.scrollHeight - innerHeight) || 1)})`; };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // ----- Плавное появление блоков при прокрутке -----
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
    if (e.target.classList.contains('numbers')) count(e.target);
  }), { threshold: .15 });
  $$('.achievements__head,.achievement,.tech__head,.numbers,.tech-card,.contact__head,.info,.fbwrap,.history').forEach((el, i) => {
    el.classList.add('reveal'); el.style.setProperty('--ri', (i % 4) * 90 + 'ms'); io.observe(el);
  });

  // ----- Анимированные счётчики -----
  function count(box) {
    $$('[data-to]').filter(el => box.contains(el)).forEach(el => {
      const to = +el.dataset.to, t0 = performance.now();
      (function step(t) { const p = Math.min((t - t0) / 1500, 1); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); })(t0);
    });
  }

  // ----- Печатающийся подзаголовок -----
  const typed = $('#typed'), words = ['яркие и современные сайты', 'адаптивные интерфейсы на HTML и CSS', 'живые страницы на JavaScript', 'аккуратную вёрстку по макету'];
  let wi = 0, ci = words[0].length, del = true;
  (function tick() {
    if (reduce) return;
    const w = words[wi]; ci += del ? -1 : 1; typed.textContent = w.slice(0, ci);
    let d = del ? 35 : 75;
    if (!del && ci === w.length) { del = true; d = 1700; } else if (del && ci === 0) { del = false; wi = (wi + 1) % words.length; d = 350; }
    setTimeout(tick, d);
  })();

  // ----- Лепестки и искорки на фоне главного экрана -----
  const cv = $('#bg');
  if (cv) {
    const ctx = cv.getContext('2d'), m = { x: -999, y: -999 }, cols = ['#7d1a2e', '#4a0e1a', '#a63247', '#b58a4c'];
    let W, H, P = [], S = [], run = true;
    const mk = top => ({ x: Math.random() * W, y: top ? Math.random() * H : -20, s: 8 + Math.random() * 11, v: .25 + Math.random() * .5, a: Math.random() * 6.28, w: .005 + Math.random() * .02, r: Math.random() * 6.28, c: cols[Math.floor(Math.random() * 4)], o: .35 + Math.random() * .4 });
    function size() {
      const d = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      P = Array.from({ length: Math.max(12, Math.min(32, Math.round(W / 48))) }, () => mk(true));
      S = Array.from({ length: Math.round(W / 70) }, () => ({ x: Math.random() * W, y: Math.random() * H, s: 3 + Math.random() * 5, p: Math.random() * 6.28 }));
    }
    function petal(p) {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.globalAlpha = p.o; ctx.fillStyle = p.c; ctx.beginPath();
      ctx.moveTo(0, -p.s); ctx.bezierCurveTo(p.s * .8, -p.s * .4, p.s * .6, p.s * .7, 0, p.s); ctx.bezierCurveTo(-p.s * .6, p.s * .7, -p.s * .8, -p.s * .4, 0, -p.s); ctx.fill(); ctx.restore();
    }
    function sparkle(s, t) {
      const a = .25 + .5 * Math.abs(Math.sin(t / 900 + s.p)); ctx.save(); ctx.translate(s.x, s.y); ctx.globalAlpha = a; ctx.fillStyle = '#d9b676'; ctx.beginPath();
      for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.lineTo(0, -s.s); ctx.lineTo(s.s * .22, -s.s * .22); } ctx.fill(); ctx.restore();
    }
    function draw(t) {
      if (!run) return; ctx.clearRect(0, 0, W, H); S.forEach(s => sparkle(s, t));
      P.forEach(p => {
        if (!reduce) { p.a += p.w; p.y += p.v; p.x += Math.sin(p.a) * .5; p.r += .01; }
        const dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy);
        if (d < 120) { p.x += dx / d * (120 - d) * .04; p.y += dy / d * (120 - d) * .02; }    // мышка «сдувает» лепестки
        if (p.y > H + 20) { Object.assign(p, mk(false)); }
        petal(p);
      });
      if (!reduce) requestAnimationFrame(draw);
    }
    size(); addEventListener('resize', size); requestAnimationFrame(draw);
    const hero = $('#top');
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top;
      hero.style.setProperty('--px', ((e.clientX / innerWidth) - .5).toFixed(3)); hero.style.setProperty('--py', ((e.clientY / innerHeight) - .5).toFixed(3));
    });
    hero.addEventListener('pointerleave', () => { m.x = m.y = -999; });
    new IntersectionObserver(es => { const v = es[0].isIntersecting; if (v && !run && !reduce) { run = true; requestAnimationFrame(draw); } run = v; }).observe(hero);   // не рисуем, пока героя не видно
  }

  // ----- Тёплое свечение за курсором -----
  if (fine) { const g = $('#glow'); addEventListener('pointermove', e => { g.style.transform = `translate(${e.clientX - 250}px,${e.clientY - 250}px)`; g.style.opacity = 1; }, { passive: true }); }

  // ----- 3D-наклон карточек и «магнитные» кнопки -----
  if (fine && !reduce) {
    $$('.achievement,.tech-card').forEach(c => {
      c.classList.add('tilt');
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty('--ry', ((x - .5) * 12) + 'deg'); c.style.setProperty('--rx', ((.5 - y) * 10) + 'deg');
        c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%');
      });
      c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    });
    $$('.btn--primary,.btn--ghost,.send').forEach(b => {
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.translate = `${(e.clientX - r.left - r.width / 2) * .18}px ${(e.clientY - r.top - r.height / 2) * .28}px`; });
      b.addEventListener('pointerleave', () => { b.style.translate = ''; });
    });
  }

  // ----- Пасхалка: ↑ ↑ ↓ ↓ ← → ← → B A = дождь из лепестков -----
  window.petalRain = n => { for (let i = 0; i < n; i++) { const s = document.createElement('span'); s.className = 'petal'; s.style.cssText = `left:${Math.random() * 100}vw;--sx:${(Math.random() - .5) * 200}px;--rot:${360 + Math.random() * 360}deg;animation-duration:${3 + Math.random() * 3}s;animation-delay:${Math.random() * 1.2}s;transform:scale(${.7 + Math.random() * .8})`; document.body.appendChild(s); setTimeout(() => s.remove(), 7500); } };
  const seq = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']; let k = 0;
  addEventListener('keydown', e => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key; k = key === seq[k] ? k + 1 : (key === seq[0] ? 1 : 0);
    if (k === seq.length) { k = 0; document.documentElement.classList.add('party'); petalRain(70); document.dispatchEvent(new Event('party')); setTimeout(() => document.documentElement.classList.remove('party'), 6000); }
  });
})();
