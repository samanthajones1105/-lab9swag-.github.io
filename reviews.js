// ===== Книга отзывов: форма, отправка в getform.io, статистика и стена отзывов =====
(() => {
  const $ = id => document.getElementById(id);
  const form = $('rv');
  if (!form) return;
  const STORE = 'reviews_local_v1', LAST = 'reviews_last_sent';
  const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const local = () => { try { return JSON.parse(localStorage.getItem(STORE)) || []; } catch (e) { return []; } };
  const stars = n => '★'.repeat(n) + '☆'.repeat(5 - n);

  // ----- Правила проверки: true или текст ошибки -----
  const val = {
    name: () => form.elements.name.value.trim().length >= 2 || 'Введите имя (минимум 2 символа)',
    rating: () => !!form.querySelector('input[name=rating]:checked') || 'Поставьте оценку от 1 до 5',
    liked: () => form.elements.liked.value.trim().length >= 5 || form.elements.improve.value.trim().length >= 5 || 'Напишите хотя бы пару слов: что понравилось или что улучшить'
  };
  function check(key) {
    const res = val[key](), ok = res === true;
    form.querySelector(`[data-for="${key}"]`).textContent = ok ? '' : res;
    const el = form.elements[key]; if (el && el.classList) el.classList.toggle('invalid', !ok);
    return ok;
  }
  ['name', 'liked'].forEach(k => { form.elements[k].addEventListener('blur', () => check(k)); form.elements[k].addEventListener('input', () => { if (form.elements[k].classList.contains('invalid')) check(k); }); });
  form.elements.improve.addEventListener('input', () => { if (form.elements.liked.classList.contains('invalid')) check('liked'); });
  form.querySelectorAll('input[name=rating]').forEach(r => r.addEventListener('change', () => check('rating')));
  [['liked', 'c-liked'], ['improve', 'c-improve']].forEach(([f, c]) => form.elements[f].addEventListener('input', () => { $(c).textContent = form.elements[f].value.length + ' / 300'; }));

  // ----- Отправка: настоящий запрос в getform.io или демо-режим -----
  async function send(data) {
    if (!GETFORM_ENDPOINT) { await new Promise(r => setTimeout(r, 800)); return { demo: true }; }

    // Forminit/Getform ждёт имена полей с префиксом fi-
    const fd = new FormData();
    fd.append('fi-sender-fullName', data.name);
    fd.append('fi-rating-satisfaction', data.rating);
    fd.append('fi-text-liked', data.liked);
    fd.append('fi-text-improve', data.improve);
    fd.append('fi-text-date', data.date);

    const res = await fetch(GETFORM_ENDPOINT, {
      method: 'POST',
      body: fd,
      headers: { Accept: 'application/json' }
    });

    const result = await res.json().catch(() => ({}));

    // Сервис может вернуть HTTP 200, но success: false (например, FORM_NOT_FOUND)
    if (!res.ok || result.success === false) {
      throw new Error(result.message || 'HTTP ' + res.status);
    }
    return result;
  }

  const status = (t, bad) => { $('rv-status').textContent = t; $('rv-status').className = 'status' + (bad ? ' bad' : ''); };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!['name', 'rating', 'liked'].map(check).every(Boolean)) { status('Исправьте отмеченные поля', true); return; }
    if (Date.now() - (+localStorage.getItem(LAST) || 0) < 20000) { status('Подождите немного перед следующей отправкой.', true); return; }

    const data = {
      name: form.elements.name.value.trim(),
      rating: +form.querySelector('input[name=rating]:checked').value,
      liked: form.elements.liked.value.trim(),
      improve: form.elements.improve.value.trim(),
      date: new Date().toLocaleString('ru-RU')
    };

    const btn = form.querySelector('.send');
    btn.classList.add('loading');
    btn.disabled = true;
    status('');

    try {
      // Заполненное скрытое поле — бот, ничего не отправляем
      if (!form.elements._gotcha.value) await send(data);

      localStorage.setItem(STORE, JSON.stringify(local().concat(data)));
      localStorage.setItem(LAST, Date.now());

      $('rv-done-text').textContent = GETFORM_ENDPOINT
        ? 'Ваш отзыв отправлен автору сайта.'
        : 'Демо-режим: отзыв сохранён только в вашем браузере. Чтобы отзывы приходили автору, укажите адрес формы getform.io в файле reviews-data.js.';

      form.hidden = true;
      $('rv-done').hidden = false;
      form.reset();
      $('c-liked').textContent = $('c-improve').textContent = '0 / 300';
      render();
    } catch (err) {
      status('Не удалось отправить отзыв. Проверьте интернет и попробуйте ещё раз.', true);
    } finally {
      btn.classList.remove('loading');
      btn.disabled = false;
    }
  });

  $('rv-again').addEventListener('click', () => { $('rv-done').hidden = true; form.hidden = false; form.elements.name.focus(); });

  // ----- Статистика и стена отзывов -----
  function count(el, to, dec) {
    const t0 = performance.now();
    (function step(t) {
      const p = Math.min((t - t0) / 900, 1);
      el.textContent = (to * (1 - Math.pow(1 - p, 3))).toFixed(dec);
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }

  function render() {
    const all = REVIEWS.map(r => ({ ...r })).concat(local().map(r => ({ ...r, mine: true })));
    const n = all.length, avg = n ? all.reduce((s, r) => s + r.rating, 0) / n : 0;
    count($('avg'), avg, 1);
    $('avg-stars').style.setProperty('--p', (avg / 5 * 100) + '%');
    $('cnt').textContent = n ? 'на основе ' + n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? 'отзыва' : 'отзывов') : 'Пока нет отзывов';
    $('bars').innerHTML = [5, 4, 3, 2, 1].map(k => {
      const c = all.filter(r => r.rating === k).length;
      return `<li><span>${k} ★</span><div class="rv-bar"><i style="width:${n ? c / n * 100 : 0}%"></i></div><em>${c}</em></li>`;
    }).join('');
    $('wall').innerHTML = n ? all.slice().reverse().map((r, i) => `<article class="rv-card${r.mine ? ' mine' : ''}" style="--i:${i}">
      <header><b>${esc(r.name)}</b><span title="${r.rating} из 5">${stars(r.rating)}</span></header>
      ${r.liked ? `<p><i>Понравилось</i>${esc(r.liked)}</p>` : ''}${r.improve ? `<p><i>Можно улучшить</i>${esc(r.improve)}</p>` : ''}
      ${r.mine ? '<small>Ваш отзыв · сохранён на этом устройстве</small>' : ''}</article>`).join('') : '<p class="rv-empty">Здесь появятся отзывы. Станьте первым.</p>';
  }

  render();
})();