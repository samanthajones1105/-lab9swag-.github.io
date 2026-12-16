// ===== Интерфейс сайта-визитки: меню, бургер, подсветка раздела, окно «Подробнее», кнопка «Наверх» =====
(() => {
  const $ = id => document.getElementById(id);
  const nav = $('nav'), burger = $('burger'), menu = $('menu');

  // ----- Бургер-меню: открыть / закрыть -----
  function setMenu(open) {
    nav.classList.toggle('open', open);                   // CSS показывает или прячет выпадающее меню
    burger.setAttribute('aria-expanded', String(open));   // состояние для программ чтения с экрана
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  }
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });      // клик по пункту закрывает меню
  document.addEventListener('click', e => { if (!nav.contains(e.target)) setMenu(false); }); // клик мимо меню закрывает его
  window.addEventListener('resize', () => { if (innerWidth > 860) setMenu(false); });        // на большом экране меню всегда раскрыто

  // ----- Подсветка пункта меню текущего раздела (IntersectionObserver) -----
  const links = [...menu.querySelectorAll('a')];
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {                            // раздел занимает середину экрана
        links.forEach(a => a.classList.toggle('on', a.dataset.s === en.target.id));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['top', 'about', 'tech', 'contact'].forEach(id => $(id) && io.observe($(id)));

  // ----- Фон меню и кнопка «Наверх» при прокрутке -----
  const totop = $('totop');
  function onScroll() {
    nav.classList.toggle('scrolled', scrollY > 20);       // стеклянный фон после небольшой прокрутки
    totop.classList.toggle('show', scrollY > 600);        // кнопка появляется ниже первого экрана
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  totop.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

  // ----- Окно «Подробнее» для карточек достижений -----
  const modal = $('modal');
  let lastBtn = null;                                     // кнопка, с которой открыли окно (вернём ей фокус)
  function openModal(btn) {
    lastBtn = btn;
    $('modal-title').textContent = btn.dataset.title;     // данные берём из атрибутов data-* кнопки
    $('modal-text').textContent = btn.dataset.text;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';              // запрещаем прокрутку страницы под окном
    $('modal-ok').focus();
  }
  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastBtn) lastBtn.focus();
  }
  document.querySelectorAll('.more').forEach(b => b.addEventListener('click', () => openModal(b)));
  $('modal-x').addEventListener('click', closeModal);
  $('modal-ok').addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });   // клик по затемнению
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (!modal.hidden) closeModal(); setMenu(false); }     // Esc закрывает окно и меню
  });
})();
