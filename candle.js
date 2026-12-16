// ===== Свеча: живое пламя, тяга к курсору, записки с цитатами, задувание свечи =====
(() => {
  const SVG = `<svg viewBox="0 0 100 200" aria-hidden="true"><defs>
    <linearGradient id="wax" x1="0" x2="1"><stop offset="0" stop-color="#c9b394"/><stop offset=".45" stop-color="#f1e6d2"/><stop offset="1" stop-color="#b39b7c"/></linearGradient>
    <linearGradient id="brass" x1="0" x2="1"><stop offset="0" stop-color="#5e3f17"/><stop offset=".35" stop-color="#e6cd96"/><stop offset=".7" stop-color="#9c7332"/><stop offset="1" stop-color="#4a3011"/></linearGradient>
    <radialGradient id="fo" cx=".5" cy=".75" r=".6"><stop offset="0" stop-color="#fff7d6"/><stop offset=".35" stop-color="#ffc766"/><stop offset=".75" stop-color="#e8782a"/><stop offset="1" stop-color="#b8431a" stop-opacity="0"/></radialGradient>
    <radialGradient id="hal"><stop offset="0" stop-color="#ffb35a" stop-opacity=".6"/><stop offset="1" stop-color="#ffb35a" stop-opacity="0"/></radialGradient>
    <filter id="b1"><feGaussianBlur stdDeviation="1.1"/></filter><filter id="b2"><feGaussianBlur stdDeviation="6"/></filter></defs>
    <circle class="halo" cx="50" cy="36" r="46" fill="url(#hal)" filter="url(#b2)"/>
    <g class="flame"><g filter="url(#b1)"><path d="M50 7C58 22 63 34 61 44C59 53 41 53 39 44C37 34 42 22 50 7Z" fill="url(#fo)"/>
      <path d="M50 26C55 34 57 41 55 47C53 52 47 52 45 47C43 41 45 34 50 26Z" fill="#fff4cf"/>
      <path d="M50 43c3 0 5 3 4 6c-1 3-7 3-8 0c-1-3 1-6 4-6z" fill="#7aa8ff" opacity=".5"/></g></g>
    <path class="smoke" d="M50 42c-8-8 8-14 0-22s6-12 4-18" stroke="#9c8a80" stroke-width="3" fill="none" stroke-linecap="round" opacity="0"/>
    <line x1="50" y1="48" x2="50" y2="62" stroke="#2a1710" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M36 62h28l-2 82H38z" fill="url(#wax)"/><ellipse cx="50" cy="62" rx="14" ry="3.5" fill="#f6edde"/><ellipse cx="50" cy="62.5" rx="10" ry="2.2" fill="#fff8e8"/>
    <path d="M37 64q-2 14 1 22q3-8 2-22z" fill="#efe3cf"/><path d="M60 64q3 10 0 17q-3-6-1-17z" fill="#efe3cf"/>
    <rect x="30" y="142" width="40" height="7" rx="3" fill="url(#brass)"/><path d="M34 149h32l-4 10H38z" fill="url(#brass)"/><rect x="46" y="159" width="8" height="18" rx="3" fill="url(#brass)"/>
    <ellipse cx="50" cy="184" rx="26" ry="7" fill="url(#brass)"/><ellipse cx="50" cy="182" rx="22" ry="4.5" fill="#d9b676" opacity=".45"/></svg>`;
  const MSGS = window.CANDLE_MSGS || ['Хорошая вёрстка, как кружево: каждая деталь на своём месте.', 'Свет создаёт настроение, а CSS создаёт свет.', 'Flexbox для линии, Grid для узора.',
    'Семантика тоже красота: header, nav, main, footer.', 'JavaScript оживляет страницу, как огонь оживляет свечу.', 'Адаптивность — когда красиво на любом экране.',
    'Не забудь сохранить изменения в git.', 'Нажми ↑ ↑ ↓ ↓ ← → ← → B A и увидишь сюрприз.'];
  const SECT = window.CANDLE_SECT || { about: 'Здесь мои достижения: нажми «Подробнее».', tech: 'Мои инструменты: HTML, CSS, JavaScript.', contact: 'Напиши мне, я отвечу.' };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const box = document.createElement('div'); box.className = 'candle';
  box.innerHTML = `<div class="cnote" role="status" aria-live="polite"></div><button class="candle__btn" aria-label="Свеча-помощник: нажми, чтобы получить совет">${SVG}</button>`;
  document.body.appendChild(box);
  const btn = box.querySelector('button'), note = box.querySelector('.cnote'), flame = box.querySelector('.flame');
  const state = window.CandleState = { i: 1, out: false };
  let timer, idle, mi = 0, clicks = [], target = 0, ang = 0, flare = 0, sleepy = false;

  const say = (t, ms = 5000) => { note.textContent = t; note.classList.add('show'); clearTimeout(timer); timer = setTimeout(() => note.classList.remove('show'), ms); };
  const embers = () => { for (let i = 0; i < 8; i++) { const e = document.createElement('span'); e.className = 'ember'; e.style.cssText = `--dx:${(Math.random() - .5) * 70}px;--dy:${-50 - Math.random() * 70}px;animation-delay:${i * 40}ms`; box.appendChild(e); setTimeout(() => e.remove(), 1700); } };
  const wake = () => { clearTimeout(idle); if (sleepy) { sleepy = false; say('Я не спала, я перечитывала код.'); } idle = setTimeout(() => { sleepy = true; }, 25000); };

  // Живое пламя: шум из нескольких синусоид + наклон к курсору (как от сквозняка)
  (function loop(t) {
    const n = Math.sin(t / 110) * .5 + Math.sin(t / 47 + 2) * .3 + Math.sin(t / 23) * .2;
    ang += (target - ang) * .08; flare *= .94;
    const base = (sleepy ? .65 : 1) * (1 + flare * .7);
    state.i = base * (1 + n * .09) + flare * .25; state.out = box.classList.contains('out');
    if (!reduce) flame.style.transform = `rotate(${ang + n * 2.2}deg) scale(${base * (1 + n * .03)},${base * (1 + n * .1)}) skewX(${n * 3}deg)`;
    requestAnimationFrame(loop);
  })(0);
  addEventListener('pointermove', e => { const r = flame.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2); target = Math.max(-1, Math.min(1, dx / 280)) * 24; wake(); }, { passive: true });

  btn.addEventListener('click', () => {
    wake(); const now = Date.now(); clicks = clicks.filter(t => now - t < 2500); clicks.push(now);
    if (clicks.length >= 6) {                                    // слишком резко: свечу задуло, комната темнеет
      clicks = []; box.classList.add('out'); box.querySelector('.smoke').style.animation = 'smoke 2.4s ease-out';
      say('Ой, задуло. Подожди, зажгу снова.', 3000);
      setTimeout(() => { box.classList.remove('out'); say('Вот так лучше.'); }, 3200); return;
    }
    flare = 1; embers(); if (!reduce && window.petalRain) petalRain(8);
    say(MSGS[mi++ % MSGS.length]);
  });
  document.addEventListener('party', () => { say('Лепестки для вас.'); flare = 1; });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && SECT[e.target.id]) { say(SECT[e.target.id]); io.unobserve(e.target); } }), { threshold: .5 });
  Object.keys(SECT).forEach(id => document.getElementById(id) && io.observe(document.getElementById(id)));
  setTimeout(() => say('Добрый вечер. Нажми на свечу.'), 2200); wake();
})();
