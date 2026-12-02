/* Allura Events — product homepage (standalone site). Links into the app, live numbers from data/home-data.json. */
(function () {
  const APP = (window.ALLURA_APP_URL || '/').replace(/\/?$/, '/');
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (n) => Number(n).toLocaleString('en-US');
  const nice = (s) => (/[a-z]/.test(s) ? s : String(s).toLowerCase().replace(/\b([a-z])/g, (m) => m.toUpperCase()));
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // every [data-app] link points into the app
  $$('[data-app]').forEach((a) => { a.href = APP + a.dataset.app; });
  $('#yr').textContent = new Date().getFullYear();

  // header: frosted once scrolled, burger menu on small screens
  const hdr = $('#hdr');
  const onScroll = () => hdr.classList.toggle('scrolled', scrollY > 40);
  onScroll(); addEventListener('scroll', onScroll, { passive: true });
  $('#burger').onclick = () => { const o = $('#hdrNav').classList.toggle('open'); $('#burger').setAttribute('aria-expanded', o); };
  $$('#hdrNav a').forEach((a) => a.addEventListener('click', () => $('#hdrNav').classList.remove('open')));

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // hero search -> trade show finder in the app
  const hm = $('#hMonth'), now = new Date();
  for (let k = 0; k < 12; k++) {
    const d = new Date(now.getFullYear(), now.getMonth() + k, 1);
    hm.insertAdjacentHTML('beforeend', `<option value="${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}">${MON[d.getMonth()]} ${d.getFullYear()}</option>`);
  }
  $('#hSearch').addEventListener('submit', (e) => {
    e.preventDefault();
    const p = new URLSearchParams();
    new FormData(e.target).forEach((v, k) => { v = String(v).trim(); if (v) p.set(k, v); });
    location.href = APP + 'tradeshows.html' + (p.toString() ? '?' + p : '');
  });

  // photo tour: 5 tabs over 3 photos, 6 s each, click to jump
  const TOUR = [['', 'Open Explore \u2197'], ['tradeshows.html?view=calendar', 'Open the calendar \u2197'], ['alerts.html', 'Set up an alert \u2197'], ['compare.html', 'Compare shows \u2197'], ['pricing.html', 'For organisers \u2197']];
  const tabs = $$('#tourTabs li'), photos = $$('.tour-slide'), bar = $('#tourBar'); let t = 0, timer;
  const show = (k) => {
    t = k;
    tabs.forEach((li, j) => li.classList.toggle('is-active', j === k));
    photos.forEach((p, j) => p.classList.toggle('is-active', j === k % photos.length));
    $('#tourNum').textContent = `0${k + 1} / 0${tabs.length}`;
    const go = $('#tourGo'); go.href = APP + TOUR[k][0]; go.textContent = TOUR[k][1];
    bar.classList.remove('run'); void bar.offsetWidth; if (!reduce) bar.classList.add('run');
    clearTimeout(timer); if (!reduce) timer = setTimeout(() => show((t + 1) % tabs.length), 6000);
  };
  tabs.forEach((li, k) => $('button', li).addEventListener('click', () => show(k)));
  new IntersectionObserver((en, o) => { if (en[0].isIntersecting) { show(0); o.disconnect(); } }, { threshold: 0.3 }).observe($('#tour'));

  // live data from the daily scan
  fetch('data/home-data.json', { cache: 'no-cache' }).then((r) => r.json()).then((d) => {
    const set = (k, v) => $$(`[data-stat="${k}"]`).forEach((el) => (el.textContent = v));
    set('shows', fmt(d.shows)); set('countries', fmt(d.countries)); set('cities', fmt(d.cities)); set('merged', fmt(d.merged));
    set('updated', new Date(d.updated).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }));

    // hero ticket stack + city ticker
    $('#tix').innerHTML = d.next.slice(0, 4).map((e) => {
      const s = new Date(e.start + 'T00:00:00'), en = new Date((e.end || e.start) + 'T00:00:00'), days = Math.round((en - s) / 864e5) + 1;
      return `<a class="tix-card" href="${APP}tradeshows.html?id=${e.id}"><span class="tix-stub"><small>${MON[s.getMonth()]}</small><b>${s.getDate()}</b></span>
        <span class="tix-body"><small>${days > 1 ? days + ' days' : '1 day'}${e.country ? ' \u00b7 ' + esc(e.country) : ''}</small><b>${esc(nice(e.name))}</b><span><i class="fa fa-map-marker"></i> ${esc([e.venue, e.city].filter(Boolean).join(', '))}</span></span></a>`;
    }).join('');
    const places = [...new Set(d.next.map((e) => e.city).filter(Boolean).concat(['Berlin', 'Dubai', 'Las Vegas', 'Paris', 'Shanghai', 'London', 'S\u00e3o Paulo', 'Singapore', 'Milan', 'Tokyo']))];
    const run = places.map((c) => `<span>${esc(c)}</span>`).join('');
    $('#ticker').innerHTML = run + run;

    // next shows (Explore preview)
    $('#nextList').innerHTML = d.next.map((e) => {
      const s = new Date(e.start + 'T00:00:00');
      return `<a class="nx" href="${APP}tradeshows.html?id=${e.id}"><span class="nx-date"><small>${MON[s.getMonth()]}</small><b>${s.getDate()}</b></span>
        <span class="nx-main"><b>${esc(nice(e.name))}</b><small><i class="fa fa-map-marker"></i> ${esc([e.city, e.country].filter(Boolean).join(', '))}${e.venue ? ' · ' + esc(e.venue) : ''}</small></span><i class="fa fa-angle-right"></i></a>`;
    }).join('');

    // this month's calendar heat-map
    const [y, m] = d.month.ym.split('-').map(Number), days = new Date(y, m, 0).getDate(), first = new Date(y, m - 1, 1).getDay();
    const per = d.month.perDay, max = Math.max(1, ...Object.values(per)), total = Object.values(per).reduce((a, b) => a + b, 0), today = new Date();
    $('#miniCal').innerHTML = `<div class="mc-head"><b>${new Date(y, m - 1, 1).toLocaleString(undefined, { month: 'long', year: 'numeric' })}</b><span>${fmt(total)} shows starting</span></div>
      <div class="mc-grid">${['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((x) => `<i>${x}</i>`).join('')}${'<span></span>'.repeat(first)}${Array.from({ length: days }, (_, k) => {
        const n = per[k + 1] || 0, isToday = today.getFullYear() === y && today.getMonth() === m - 1 && today.getDate() === k + 1;
        return `<a href="${APP}tradeshows.html?view=calendar" class="${isToday ? 'today' : ''}" style="--h:${n ? (0.25 + 0.75 * n / max).toFixed(2) : 0}"><em>${k + 1}</em>${n ? `<small>${n}</small>` : ''}</a>`;
      }).join('')}</div>`;

    // alert + compare demos
    $('#alertDemo').innerHTML = `<div class="ad-row"><b>${esc(d.alert.label)}</b><span class="tag">instant</span></div><div class="ad-n"><b>${fmt(d.alert.matches)}</b> upcoming shows match right now</div>`;
    if (d.compare.length === 2) {
      const row = (label, f) => `<tr><td>${label}</td>${d.compare.map((e) => `<td>${f(e)}</td>`).join('')}</tr>`;
      $('#cmpDemo').innerHTML = `<table class="cmp"><tr><th></th>${d.compare.map((e) => `<th>${esc(nice(e.name))}</th>`).join('')}</tr>
        ${row('Dates', (e) => `${e.start} → ${e.end}`)}${row('City', (e) => esc(e.city || ''))}${row('Venue', (e) => esc(e.venue || ''))}</table>`;
    }
  }).catch(() => {
    $('#tix').innerHTML = '';
    $('#nextList').innerHTML = '<div class="muted">Live data appears after the first scan.</div>';
    $('#miniCal').innerHTML = '<div class="muted">Live data appears after the first scan.</div>';
  });
})();
