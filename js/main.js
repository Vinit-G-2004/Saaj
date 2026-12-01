/* ============================================================
   SAAJ RESORT — EDIT YOUR DETAILS HERE
   whatsapp / phone: digits only with country code, e.g. "919876543210"
   ============================================================ */
const CONFIG = {
  whatsapp: '',                       // e.g. '919876543210'
  whatsappDisplay: '+91 XXXXX XXXXX',
  phone: '',                          // e.g. '919876543210'
  phoneDisplay: '+91 XXXXX XXXXX',
  email: 'hello@saajresort.in'        // placeholder, replace with the real address
};

const ROOMS = [
  { id: 'standard', name: 'Standard room', tag: 'Cosy', cap: 'Up to 2 guests', price: '₹1,200', per: 'per person',
    feats: ['Double bed', 'Hot & cold water', 'Free Wi-Fi', 'Short walk to the beach'],
    imgs: ['std-teal', 'std-brown', 'std-pink', 'std-bunk'] },
  { id: 'premium', name: 'Premium room', tag: 'Poolside family room', cap: 'Up to 4 guests', price: '₹1,500', per: 'per person',
    feats: ['Four beds, including a bunk', 'Poolside, beside the lawn', 'Laterite verandah', 'Attached bathroom'],
    imgs: ['fam-room', 'fam-window', 'fam-block'] },
  { id: 'beach', name: 'Beach room', tag: 'Most loved', cap: 'Up to 2 guests', price: '₹2,000', per: 'per person',
    feats: ['Air-conditioned', 'Sit-out with balcony access', 'Tea & coffee kettle', 'Steps from the beach'],
    imgs: ['beach-led', 'beach-ac1', 'beach-room', 'beach-teal'] },
  { id: 'villa', name: '3BHK villa', tag: 'Groups & teams', cap: '3 bedrooms · living hall · balcony', price: 'On request', per: 'whole villa',
    feats: ['Living hall with spiral staircase', 'Three bedrooms', 'Balcony with a beach view', 'Great for families and teams'],
    imgs: ['villa-living', 'villa-twin', 'villa-bed', 'exterior'], tour: 'https://maps.app.goo.gl/vfFecpcpBy7v3m6WA' }
];

const TOUR_RESORT = [
  ['Entrance', 'https://maps.app.goo.gl/8Raj467i7rPiNxcA7', 'entrance'],
  ['Parking', 'https://maps.app.goo.gl/aUggucvAUdoTWqQa7', 'garden'],
  ['Reception', 'https://maps.app.goo.gl/jqU639ZtnZW2MAQb7', 'exterior'],
  ['Restaurant', 'https://maps.app.goo.gl/RkbwuVzaRJuYnDVf7', 'sitout2'],
  ['Swimming pool', 'https://maps.app.goo.gl/TpmofQqt4Ymz6vH29', ''],
  ['Dining area', 'https://maps.app.goo.gl/71MGyGCAoNWjwNHi7', 'sitout']
];
const TOUR_VILLA = [
  ['Living hall', 'https://maps.app.goo.gl/vfFecpcpBy7v3m6WA', 'villa-living'],
  ['Bedroom 1', 'https://maps.app.goo.gl/1pjrFgbmEAuPK6oR9', 'villa-twin'],
  ['Bedroom 2', 'https://maps.app.goo.gl/ogX99NbrWPfU7eNH7', 'villa-bed'],
  ['Bedroom 3', 'https://maps.app.goo.gl/cJMHJWFyvoLLbTeR6', ''],
  ['Balcony', 'https://maps.app.goo.gl/GEyiX3Pe3UT6DWX8A', ''],
  ['Beach view', 'https://maps.app.goo.gl/WQGvLLfG4UfeS9XQ8', 'beach-grill']
];

const DISHES = [
  { name: 'Fish thali', note: 'Fresh surmai or pomfret, served as a full thali', amt: '₹500', bowls: ['#e07a2f', '#f4e9d0', '#c9516b'], main: 'fish' },
  { name: 'Chicken thali', note: 'Chicken curry, served as a full thali', amt: '₹350', bowls: ['#b8401f', '#f4e9d0', '#e6b04a'], main: 'roti' },
  { name: 'Veg thali', note: 'Seasonal vegetables, served as a full thali', amt: '₹250', bowls: ['#e8b931', '#6b9a3a', '#f4e9d0'], main: 'roti' }
];

(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) document.documentElement.classList.add('reduced');

  /* ---------- contact wiring ---------- */
  const waBase = CONFIG.whatsapp ? `https://wa.me/${CONFIG.whatsapp}` : 'https://wa.me/';
  const waHello = waBase + '?text=' + encodeURIComponent("Hi Saaj Resort! I'd like to know more about a stay.");
  $$('[data-cfg]').forEach(el => { el.textContent = CONFIG[el.dataset.cfg] || ''; });
  $('#ct-wa').href = waHello; $('#wa-float').href = waHello;
  $('#ct-call').href = CONFIG.phone ? `tel:+${CONFIG.phone}` : '#enquire';
  $('#ct-mail').href = `mailto:${CONFIG.email}`;
  ['#ct-wa', '#wa-float'].forEach(s => { $(s).target = '_blank'; $(s).rel = 'noopener'; });
  $('#yr').textContent = new Date().getFullYear();

  /* ---------- rooms ---------- */
  $('#track').innerHTML = ROOMS.map(r => `
    <article class="room" id="room-${r.id}">
      <div class="room-media">
        <span class="room-tag">${esc(r.tag)}</span>
        ${r.imgs.map((im, i) => `<img src="img/${im}.webp" alt="${esc(r.name)} photo ${i + 1}" loading="lazy" class="${i ? '' : 'on'}">`).join('')}
        <div class="thumbs">${r.imgs.map((im, i) => `<button type="button" aria-label="Show photo ${i + 1}" aria-pressed="${i === 0}" data-i="${i}"><img src="img/${im}.webp" alt="" loading="lazy"></button>`).join('')}</div>
      </div>
      <div class="room-body">
        <h3>${esc(r.name)}</h3>
        <p class="cap">${esc(r.cap)}</p>
        <ul>${r.feats.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
        <div class="price"><b>${esc(r.price)}</b><span>${esc(r.per)}</span></div>
        <div class="room-cta">
          <a class="btn btn-sun" href="#enquire" data-room="${esc(r.name)}">Enquire</a>
          ${r.tour ? `<a class="btn btn-line" href="${r.tour}" target="_blank" rel="noopener">360° tour</a>` : ''}
        </div>
      </div>
    </article>`).join('');

  $$('.room').forEach(card => {
    const imgs = $$('.room-media > img', card), btns = $$('.thumbs button', card);
    let cur = 0, timer;
    const show = i => { cur = i; imgs.forEach((im, k) => im.classList.toggle('on', k === i)); btns.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); };
    btns.forEach(b => b.addEventListener('click', () => { show(+b.dataset.i); clearInterval(timer); }));
    if (!reduce) {
      card.addEventListener('mouseenter', () => { timer = setInterval(() => show((cur + 1) % imgs.length), 1800); });
      card.addEventListener('mouseleave', () => clearInterval(timer));
    }
  });

  /* ---------- 360 tiles ---------- */
  const tile = ([name, url, img]) => `<a class="tile" href="${url}" target="_blank" rel="noopener" aria-label="${esc(name)}, open the 360° view">
      ${img ? `<img src="img/${img}.webp" alt="" loading="lazy">` : ''}<span class="tile-360">360°</span><span class="tile-name">${esc(name)}</span></a>`;
  $('#tiles-resort').innerHTML = TOUR_RESORT.map(tile).join('');
  $('#tiles-villa').innerHTML = TOUR_VILLA.map(tile).join('');

  /* ---------- menu ---------- */
  const thali = d => {
    const [a, b, c] = d.bowls;
    const main = d.main === 'fish'
      ? `<ellipse cx="62" cy="64" rx="17" ry="8" fill="#b86a2c" transform="rotate(-25 62 64)"/><path d="M76 56l8-6v14z" fill="#9c5522"/><circle cx="55" cy="66" r="1.6" fill="#2a1a0d"/>`
      : `<circle cx="62" cy="64" r="15" fill="#e9cf98"/><circle cx="58" cy="60" r="2" fill="#c99d55"/><circle cx="67" cy="67" r="1.6" fill="#c99d55"/>`;
    return `<svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="48" fill="#c9cbcc"/><circle cx="50" cy="50" r="44" fill="#e4e6e6"/><circle cx="50" cy="50" r="40" fill="#d6d8d8" opacity=".4"/>
      <circle cx="30" cy="30" r="12" fill="#b9bbbc"/><circle cx="30" cy="30" r="10" fill="${a}"/>
      <circle cx="56" cy="24" r="11" fill="#b9bbbc"/><circle cx="56" cy="24" r="9" fill="${c}"/>
      <ellipse cx="32" cy="62" rx="14" ry="11" fill="${b}"/><circle cx="28" cy="60" r="1" fill="#e2d6b8"/><circle cx="35" cy="64" r="1" fill="#e2d6b8"/>
      ${main}
      <circle cx="78" cy="38" r="7" fill="#b9bbbc"/><circle cx="78" cy="38" r="5.5" fill="#7fae46"/>
    </svg>`;
  };
  $('#menu').innerHTML = DISHES.map(d => `<div class="dish" data-reveal>${thali(d)}<div><h3>${esc(d.name)}</h3><p>${esc(d.note)}</p></div><span class="amt">${esc(d.amt)}</span></div>`).join('');

  /* ---------- nav ---------- */
  const nav = $('.nav'), burger = $('.burger');
  const onScrollNav = () => nav.classList.toggle('solid', scrollY > 40);
  addEventListener('scroll', onScrollNav, { passive: true }); onScrollNav();
  burger.addEventListener('click', () => { const o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', o); });
  $$('.links a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }));
  const sectionObs = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) $$('.links a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  ['stays', 'tour', 'experiences', 'kitchen', 'corporate', 'visit'].forEach(id => sectionObs.observe(document.getElementById(id)));

  /* ---------- form ---------- */
  const form = $('#form');
  const setMode = m => {
    form.classList.toggle('corp', m === 'corporate');
    $$('.seg button').forEach(b => b.setAttribute('aria-selected', b.dataset.mode === m));
    $('#f-guests').closest('.f').querySelector('span').textContent = m === 'corporate' ? 'Group size' : 'Guests';
    if (m === 'corporate' && +$('#f-guests').value < 10) $('#f-guests').value = 20;
    if (m === 'getaway' && +$('#f-guests').value >= 20) $('#f-guests').value = 2;
  };
  $$('.seg button').forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
  $$('[data-open]').forEach(a => a.addEventListener('click', () => setMode(a.dataset.open)));
  document.addEventListener('click', e => {
    const r = e.target.closest('[data-room]'); if (!r) return;
    setMode('getaway'); $('#f-room').value = r.dataset.room;
  });
  const today = new Date().toISOString().slice(0, 10);
  $('#f-in').min = today; $('#f-out').min = today;
  $('#f-in').addEventListener('change', () => { $('#f-out').min = $('#f-in').value || today; });
  try { const d = JSON.parse(localStorage.getItem('saaj-form') || '{}'); Object.entries(d).forEach(([k, v]) => { const el = form.elements[k]; if (el && v) el.value = v; }); } catch (e) {}
  form.addEventListener('input', () => { try { localStorage.setItem('saaj-form', JSON.stringify(Object.fromEntries(new FormData(form)))); } catch (e) {} });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = id => $(id).value.trim(), err = $('#f-err');
    const corp = form.classList.contains('corp');
    if (!v('#f-name')) { err.textContent = 'Please add your name.'; $('#f-name').focus(); return; }
    if (corp && !v('#f-company')) { err.textContent = 'Please add your company name.'; $('#f-company').focus(); return; }
    if (v('#f-in') && v('#f-out') && v('#f-out') <= v('#f-in')) { err.textContent = 'Check-out should be after check-in.'; $('#f-out').focus(); return; }
    err.textContent = '';
    const fmt = d => d ? new Date(d + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'flexible';
    const lines = corp
      ? ['Hi Saaj Resort! Corporate enquiry:', `Name: ${v('#f-name')}`, `Company: ${v('#f-company')}`, `Type: ${v('#f-type')}`, `Group size: ${v('#f-guests')}`, `Dates: ${fmt(v('#f-in'))} to ${fmt(v('#f-out'))}`, `Meals: ${v('#f-meal')}`]
      : ["Hi Saaj Resort! I'd like to book a stay:", `Name: ${v('#f-name')}`, `Stay: ${v('#f-room')}`, `Guests: ${v('#f-guests')}`, `Check-in: ${fmt(v('#f-in'))}`, `Check-out: ${fmt(v('#f-out'))}`, `Meals: ${v('#f-meal')}`];
    if (v('#f-note')) lines.push(`Note: ${v('#f-note')}`);
    const url = waBase + '?text=' + encodeURIComponent(lines.join('\n'));
    let w = null; try { w = window.open(url, '_blank', 'noopener'); } catch (x) {}
    err.innerHTML = `Your message is ready. If WhatsApp didn't open, <a href="${url}" target="_blank" rel="noopener">tap here to send it</a>.`;
    err.style.color = 'var(--sea)';
  });

  /* ---------- scroll → time of day ---------- */
  const anchors = () => {
    const mid = el => el.getBoundingClientRect().top + scrollY + el.offsetHeight / 2 - innerHeight / 2;
    const ints = $$('.interlude');
    const max = document.documentElement.scrollHeight - innerHeight;
    return [[0, 0], [mid(ints[0]), 0.36], [mid(ints[1]), 0.70], [mid($('#enquire')), 0.97], [max, 1]];
  };
  let A = anchors();
  window.saajProgress = () => {
    const y = scrollY;
    for (let i = 0; i < A.length - 1; i++) {
      const [y0, p0] = A[i], [y1, p1] = A[i + 1];
      if (y <= y1) return p0 + (p1 - p0) * Math.max(0, Math.min(1, (y - y0) / Math.max(1, y1 - y0)));
    }
    return 1;
  };
  const refreshAnchors = () => { A = anchors(); window.saajRead && window.saajRead(); };
  addEventListener('resize', refreshAnchors);
  addEventListener('load', refreshAnchors);

  const dial = $('.dial'), dialT = $('.dial-t');
  const T = [[0, 390], [0.36, 750], [0.70, 1120], [1, 1320]];
  const timeAt = p => { for (let i = 0; i < T.length - 1; i++) if (p <= T[i + 1][0]) return T[i][1] + (T[i + 1][1] - T[i][1]) * ((p - T[i][0]) / (T[i + 1][0] - T[i][0])); return 1320; };
  let lastMin = -1;
  const tick = () => {
    const p = window.saajP ?? window.saajProgress();
    const m = Math.round(timeAt(p) / 10) * 10;
    if (m !== lastMin) {
      lastMin = m;
      const h = Math.floor(m / 60), mm = m % 60, ap = h >= 12 ? 'pm' : 'am', h12 = ((h + 11) % 12) + 1;
      dialT.textContent = `${h12}:${String(mm).padStart(2, '0')} ${ap}`;
      dial.classList.toggle('night', m >= 1170);
    }
    requestAnimationFrame(tick);
  };
  tick();

  /* ---------- loader ---------- */
  const loader = $('#loader');
  let gone = false;
  const hide = () => { if (gone) return; gone = true; loader.classList.add('done'); intro(); };
  addEventListener('scene-ready', () => setTimeout(hide, 500));
  addEventListener('load', () => setTimeout(hide, 300));
  setTimeout(hide, 3500);

  /* ---------- GSAP motion ---------- */
  const G = window.gsap, ST = window.ScrollTrigger;
  function intro() {
    if (!G || reduce) return;
    G.from('[data-hero]', { y: 50, opacity: 0, duration: 1.2, ease: 'power3.out', stagger: 0.12 });
  }
  if (!G || !ST || reduce) { document.documentElement.classList.add('no-anim'); return; }
  G.registerPlugin(ST);

  ST.batch('[data-reveal]', {
    start: 'top 88%',
    onEnter: b => G.to(b, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.1, overwrite: true })
  });

  G.to('.hero-in', { yPercent: -18, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 20%', scrub: true } });
  $$('.interlude .big-line').forEach(el => G.fromTo(el, { scale: .86, letterSpacing: '.04em' }, { scale: 1, letterSpacing: '0em', ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'center center', scrub: true } }));
  $$('.m img').forEach(im => G.fromTo(im, { yPercent: -6, scale: 1.12 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: im.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
  G.from('.tile', { y: 40, opacity: 0, rotateX: -25, transformPerspective: 800, stagger: 0.06, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: '#tiles-resort', start: 'top 85%' } });
  G.from('.dish svg', { rotate: -120, scale: .6, duration: 1.4, ease: 'power3.out', stagger: 0.15, scrollTrigger: { trigger: '#menu', start: 'top 80%' } });

  const mm = G.matchMedia();
  mm.add('(min-width: 901px)', () => {
    const track = $('#track');
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    G.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: '.stays', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1 }
    });
    G.from('.room', { y: 80, rotateX: 8, transformPerspective: 1200, opacity: 0, duration: 1.1, ease: 'power3.out', stagger: 0.12, scrollTrigger: { trigger: '.stays', start: 'top 70%' } });
  });
  ST.addEventListener('refresh', refreshAnchors);
  ST.refresh();
})();
