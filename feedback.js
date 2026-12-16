// ===== Обратная связь: проверка формы, отправка, история сообщений =====
(() => {
  // Чтобы письма приходили на почту, вставьте сюда адрес формы сервиса Formspree
  // (https://formspree.io): например 'https://formspree.io/f/xxxxxxxx'.
  // Пока строка пустая, сайт работает в демо-режиме: сообщение сохраняется в браузере.
  const ENDPOINT = '';
  const STORE = 'feedback_v1';

  const form = document.getElementById('fb');
  if (!form) return;
  const $ = id => document.getElementById(id);
  const btn = form.querySelector('.send');

  // ----- Правила проверки: возвращают true или текст ошибки -----
  const rules = {
    name: el => el.value.trim().length >= 2 || 'Введите имя (минимум 2 символа)',
    email: el => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim()) || 'Введите корректный email, например anna@example.com',
    message: el => el.value.trim().length >= 10 || 'Сообщение должно быть не короче 10 символов',
    consent: el => el.checked || 'Подтвердите согласие на обработку данных'
  };

  function check(name) {
    const el = form.elements[name];
    const res = rules[name](el);
    const ok = res === true;
    form.querySelector(`[data-for="${name}"]`).textContent = ok ? '' : res;
    el.classList.toggle('invalid', !ok);
    el.setAttribute('aria-invalid', String(!ok));
    return ok;
  }

  Object.keys(rules).forEach(name => {
    const el = form.elements[name];
    el.addEventListener('blur', () => check(name));                       // проверка при уходе из поля
    el.addEventListener(el.type === 'checkbox' ? 'change' : 'input', () => {
      if (el.classList.contains('invalid')) check(name);                  // после ошибки — проверяем на лету
    });
  });

  // ----- Счётчик символов -----
  const msg = form.elements.message;
  msg.addEventListener('input', () => {
    $('fb-count').textContent = msg.value.length + ' / 500';
    $('fb-count').classList.toggle('warn', msg.value.length > 450);
  });

  // ----- История сообщений (localStorage) -----
  const load = () => { try { return JSON.parse(localStorage.getItem(STORE)) || []; } catch (e) { return []; } };
  const save = list => localStorage.setItem(STORE, JSON.stringify(list));
  const esc = s => s.replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));

  function renderHistory() {
    const list = load();
    $('fb-history').hidden = !list.length;
    $('fb-list').innerHTML = list.slice().reverse().slice(0, 5).map(m =>
      `<li><div><b>${esc(m.name)}</b><span>${esc(m.topic)} · ${m.date}${m.rating ? ' · ' + '★'.repeat(m.rating) : ''}</span></div><p>${esc(m.message)}</p></li>`).join('');
  }

  // ----- Отправка -----
  async function send(data) {
    if (ENDPOINT) {
      const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
      if (!r.ok) throw new Error('bad response');
    } else {
      await new Promise(res => setTimeout(res, 900));    // демо: имитируем задержку сети
    }
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const ok = Object.keys(rules).map(check).every(Boolean);
    if (!ok) {
      $('fb-status').textContent = 'Исправьте отмеченные поля';
      $('fb-status').className = 'status bad';
      form.querySelector('.invalid').focus();
      return;
    }
    const data = {
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      topic: form.elements.topic.value,
      message: form.elements.message.value.trim(),
      rating: +(form.querySelector('input[name=rating]:checked') || {}).value || 0,
      date: new Date().toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
    };
    btn.classList.add('loading'); btn.disabled = true;
    $('fb-status').textContent = ''; $('fb-status').className = 'status';
    try {
      if (!form.elements.website.value) await send(data);          // скрытое поле-«ловушка» для ботов
      save(load().concat(data));
      $('fb-done-text').textContent = ENDPOINT
        ? 'Я получил(а) ваше письмо и скоро отвечу на ' + data.email + '.'
        : 'Демо-режим: сообщение сохранено в вашем браузере (см. список ниже). Чтобы письма приходили на почту, укажите адрес формы в feedback.js.';
      form.hidden = true; $('fb-done').hidden = false;
      form.reset(); $('fb-count').textContent = '0 / 500';
      renderHistory();
    } catch (err) {
      $('fb-status').textContent = 'Не удалось отправить. Попробуйте позже или напишите на почту.';
      $('fb-status').className = 'status bad';
    }
    btn.classList.remove('loading'); btn.disabled = false;
  });

  $('fb-again').addEventListener('click', () => { $('fb-done').hidden = true; form.hidden = false; form.elements.name.focus(); });
  $('fb-clear').addEventListener('click', () => { localStorage.removeItem(STORE); renderHistory(); });
  renderHistory();
})();
