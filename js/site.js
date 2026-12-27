// Menus, search window, films of the app, small helpers. No libraries.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // ---- Lists that open: main menu, language menu, developer menu on phones
  const drops = $$('[data-drop]');
  const wide = () => matchMedia('(min-width: 1101px)').matches;
  const setOpen = (d, on) => {
    d.classList.toggle('is-open', on);
    $('.drop-title', d).setAttribute('aria-expanded', on);
  };
  const closeAll = (except) => drops.forEach((d) => d !== except && setOpen(d, false));
  drops.forEach((d) => {
    const hover = d.dataset.drop === 'hover';
    let touched = false; // opened by the mouse: the click that follows must not close it
    $('.drop-title', d).addEventListener('click', () => {
      const on = touched || !d.classList.contains('is-open');
      closeAll(d);
      setOpen(d, on);
      touched = false;
    });
    if (hover) {
      d.addEventListener('pointerenter', (e) => { if (wide() && e.pointerType === 'mouse') { closeAll(d); setOpen(d, true); touched = true; } });
      d.addEventListener('pointerleave', (e) => { if (wide() && e.pointerType === 'mouse') { setOpen(d, false); touched = false; } });
    }
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('[data-drop]')) closeAll(); });

  // ---- Menu button on phones and tablets
  const menuButton = $('.menu-open');
  const setMenu = (on) => {
    if (!menuButton) return;
    document.documentElement.classList.toggle('is-menu-open', on);
    document.body.style.overflow = on ? 'hidden' : '';
    menuButton.setAttribute('aria-expanded', on);
  };
  menuButton?.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
  addEventListener('resize', () => { if (wide()) setMenu(false); });

  // ---- Search window
  const search = $('.search-window');
  $$('.search-open').forEach((b) => b.addEventListener('click', () => { setMenu(false); search.showModal(); $('input', search).focus(); }));
  $('.search-close')?.addEventListener('click', () => search.close());
  search?.addEventListener('click', (e) => { if (e.target === search) search.close(); });

  // ---- "Get Blink" on the homepage closes with a click beside it
  const get = $('.get-blink');
  if (get) document.addEventListener('click', (e) => { if (!get.contains(e.target)) get.open = false; });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { setMenu(false); closeAll(); if (get) get.open = false; } });

  // ---- Mark the link of the current page
  $$('.menu a, .jump-tabs a').forEach((a) => {
    if (a.origin === location.origin && a.pathname === location.pathname && !a.getAttribute('href').includes('#')) a.setAttribute('aria-current', 'page');
  });

  // ---- Films of the app run only while they can be seen, and not for people who switched off motion
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const play = (v) => v.play().catch(() => {});
  const films = new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting }) => {
    v.dataset.seen = isIntersecting ? '1' : '';
    if (!isIntersecting) v.pause();
    else if (!v.dataset.stopped && !still.matches) play(v);
  }), { threshold: 0.25 });
  $$('video[data-flow]').forEach((v) => {
    films.observe(v);
    const box = v.closest('.pic, .snap');
    const show = () => box?.classList.toggle('is-paused', v.paused);
    v.addEventListener('play', show);
    v.addEventListener('pause', show);
    if (still.matches) show();
    box?.querySelector('[data-pause]')?.addEventListener('click', () => {
      if (v.paused) { delete v.dataset.stopped; play(v); } else { v.dataset.stopped = '1'; v.pause(); }
    });
  });

  // ---- The circle of the logo has the color of the section under the menu
  const logo = $('.top .logo');
  if (logo) {
    const own = logo.className.match(/w-\w+/)[0];
    const parts = $$('main > *, main ~ section, .foot');
    const paint = () => {
      const { top, bottom } = logo.getBoundingClientRect(), middle = (top + bottom) / 2;
      const under = parts.findLast((el) => { const r = el.getBoundingClientRect(); return r.height && r.top <= middle && r.bottom >= middle && !el.matches('.jump'); });
      const world = under?.dataset.world ? `w-${under.dataset.world}` : under?.matches('.foot') ? 'w-black' : under?.className.match?.(/\bw-(yellow|orange|blue|purple|sky|green|lime|black|white)\b/)?.[0] ?? own;
      if (!logo.classList.contains(world)) logo.className = `logo ${world}`;
    };
    let soon = 0;
    addEventListener('scroll', () => { soon ||= requestAnimationFrame(() => { soon = 0; paint(); }); }, { passive: true });
    paint();
  }

  // ---- The walk on the homepage can stand still
  $('[data-walk]')?.addEventListener('click', (e) => e.currentTarget.closest('.walk').classList.toggle('is-paused'));

  // ---- Share buttons
  $$('[data-share]').forEach((b) => b.addEventListener('click', () => window.open(b.dataset.share + encodeURIComponent(location.href), '_blank', 'noopener')));

  // ---- Links to other sites open in a new tab, except the app stores
  const SAME_TAB = ['apps.apple.com', 'itunes.apple.com', 'apple.co', 'play.google.com'];
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href]');
    if (!a || !/^https?:$/.test(a.protocol)) return;
    const own = a.hostname === location.hostname || a.hostname === 'blink.sv' || a.hostname.endsWith('.blink.sv');
    if (own || SAME_TAB.some((h) => a.hostname === h || a.hostname.endsWith('.' + h))) return;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  }, true);
})();
