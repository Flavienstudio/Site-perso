/* Batelier · petits comportements du site */
{
  // Menu mobile
  const burger = document.querySelector('.burger');
  const nav = document.getElementById('nav');
  if (burger && nav) {
    const close = () => { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Ouvrir le menu'); document.body.classList.remove('menu-open'); };
    burger.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
      document.body.classList.toggle('menu-open', open);
    });
    nav.addEventListener('click', e => { if (e.target.closest('a')) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    window.matchMedia('(min-width: 961px)').addEventListener('change', close);
  }

  // Ombre de l'en-tête au défilement
  const head = document.querySelector('.site-head');
  const onScroll = () => head && head.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Horaires : 0 = dimanche. Heures en minutes depuis minuit, heure de Paris.
  const HOURS = { 0: [540, 780], 1: null, 2: [480, 1080], 3: [480, 1080], 4: [480, 1080], 5: [480, 1080], 6: [480, 1080] };
  const DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  const fmt = m => { const h = Math.floor(m / 60), mn = m % 60; return h + ' h' + (mn ? ' ' + String(mn).padStart(2, '0') : ''); };
  let now;
  try {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).map(x => [x.type, x.value]));
    const wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
    now = { day: wd, min: (+p.hour) * 60 + (+p.minute) };
  } catch (e) {
    const d = new Date(); now = { day: d.getDay(), min: d.getHours() * 60 + d.getMinutes() };
  }
  const nextOpen = () => {
    for (let i = 0; i < 8; i++) {
      const d = (now.day + i) % 7, h = HOURS[d];
      if (!h) continue;
      if (i === 0 && now.min >= h[0]) continue;
      const when = i === 0 ? 'aujourd’hui' : i === 1 ? 'demain' : DAYS[d];
      return 'ouvre ' + when + ' à ' + fmt(h[0]);
    }
    return '';
  };
  const today = HOURS[now.day];
  const isOpen = today && now.min >= today[0] && now.min < today[1];
  const label = isOpen
    ? (today[1] - now.min <= 45 ? 'Ouvert, mais on ferme à ' + fmt(today[1]) : 'Ouvert jusqu’à ' + fmt(today[1]))
    : 'Fermé pour l’instant · ' + nextOpen();
  document.querySelectorAll('[data-status]').forEach(el => {
    el.classList.toggle('closed', !isOpen);
    const t = el.querySelector('span');
    if (t) t.textContent = label;
  });
  document.querySelectorAll('.hours li[data-day]').forEach(li => {
    if (+li.dataset.day === now.day) li.classList.add('today');
  });

  // Lettre du quai (site de démonstration : rien n'est envoyé)
  document.querySelectorAll('form.news').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const input = form.querySelector('input[type=email]');
      if (!input.checkValidity()) { input.reportValidity(); return; }
      const box = form.parentElement.querySelector('.thanks');
      form.hidden = true;
      if (box) { box.hidden = false; box.focus(); }
    });
  });

  // Apparition douce au défilement
  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(el => io.observe(el));
  } else {
    items.forEach(el => el.classList.add('in'));
  }
}
