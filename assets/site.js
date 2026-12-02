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

  // hero: three highlight slides (background photo, heading and visual change together, 7 s each)
  const hero = $('#hero'), HOME = !!hero;
  const slides = $$('.hero-slide'), tabs = $$('.hs-tabs button'), items = $$('.hs-item'), cards = $$('.hv-card');
  let i = 0, timer;
  const show = (k) => {
    i = k;
    [slides, items, cards].forEach((set) => set.forEach((el, j) => el.classList.toggle('is-active', j === k)));
    tabs.forEach((t, j) => { t.classList.remove('is-active'); void t.offsetWidth; t.classList.toggle('is-active', j === k); t.setAttribute('aria-selected', j === k); });
  };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tick = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => show((i + 1) % tabs.length), 7000); };
  tabs.forEach((t, k) => t.addEventListener('click', () => { show(k); tick(); }));
  if (HOME) {
    tick();
    fetch('data/company.json', { cache: 'no-cache' }).then((r) => r.json()).then((c) => {
      if (c.logos && c.logos.length) $('#hvLogos').innerHTML = c.logos.map((l) => `<img src="${esc(l.src)}" alt="${esc(l.name)}" title="${esc(l.name)}">`).join('');
    }).catch(() => {});
  }

  // live data from the daily scan
  fetch('data/home-data.json', { cache: 'no-cache' }).then((r) => r.json()).then((d) => {
    const set = (k, v) => $$(`[data-stat="${k}"]`).forEach((el) => (el.textContent = v));
    set('shows', fmt(d.shows)); set('countries', fmt(d.countries)); set('cities', fmt(d.cities)); set('merged', fmt(d.merged)); if (d.industries) set('industries', fmt(d.industries));
    set('updated', new Date(d.updated).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }));
    if (!HOME) return;

    // find shows your way: every link opens the trade-show page with that filter applied
    if (d.browse) {
      const B = d.browse, ts = (k, v) => `${APP}tradeshows.html?${k}=${encodeURIComponent(v)}`;
      $('#fdCats').innerHTML = B.cats.map((c) => `<a class="fd-chip" href="${ts('q', c.q)}"><i class="fa fa-${esc(c.icon)}"></i>${esc(c.label)}<b>${fmt(c.n)}</b></a>`).join('');
      const list = (rows, key) => { const mx = Math.max(1, ...rows.map((r) => r.n));
        return rows.map((r, k) => `<li><a href="${ts(key, r[key])}"><span class="fd-k">${String(k + 1).padStart(2, '0')}</span><span class="fd-name">${esc(r[key])}</span><b>${fmt(r.n)}</b><i style="--w:${(r.n / mx * 100).toFixed(1)}%"></i></a></li>`).join(''); };
      $('#fdCities').innerHTML = list(B.cities, 'city');
      $('#fdCountries').innerHTML = list(B.countries, 'country');
      const mmx = Math.max(1, ...B.months.map((r) => r.n));
      $('#fdMonths').innerHTML = B.months.map((r) => { const [yy, mm] = r.month.split('-').map(Number);
        return `<a href="${ts('month', r.month)}" title="${fmt(r.n)} shows"><b>${fmt(r.n)}</b><span style="--h:${(r.n / mmx * 100).toFixed(1)}%"></span><small>${MON[mm - 1]}${mm === 1 ? `<em>${yy}</em>` : ''}</small></a>`; }).join('');
    }

    // hero "my calendar" preview: three upcoming shows with the kind of status a saved show gets
    const TAG = [['bookmark', 'Tracking'], ['bell', 'Alert on'], ['columns', 'Comparing']];
    $('#hvSaved').innerHTML = d.next.slice(0, 3).map((e, k) => { const t = new Date(e.start + 'T00:00:00');
      return `<a class="hv-row" href="${APP}tradeshows.html?id=${e.id}"><span class="hv-date"><small>${MON[t.getMonth()]}</small><b>${t.getDate()}</b></span><span class="hv-m"><b>${esc(nice(e.name))}</b><small>${esc([e.city, e.country].filter(Boolean).join(', '))}</small></span><span class="hv-tag"><i class="fa fa-${TAG[k][0]}"></i>${TAG[k][1]}</span></a>`; }).join('');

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
    if (!HOME) return;
    $('#hvSaved').innerHTML = '';
    $('#fdCats').innerHTML = '<span class="muted">Live data appears after the first scan.</span>';
    $('#nextList').innerHTML = '<div class="muted">Live data appears after the first scan.</div>';
    $('#miniCal').innerHTML = '<div class="muted">Live data appears after the first scan.</div>';
  });

  // testimonials: content lives in data/testimonials.json; the section stays hidden until it has quotes
  const qg = $('#qGrid');
  if (qg) fetch('data/testimonials.json', { cache: 'no-cache' }).then((r) => r.json()).then((t) => {
    const items = (t.items || []).filter((x) => x.quote);
    if (!items.length) return;
    qg.innerHTML = items.map((x) => `<figure class="q-card">${x.sample ? '<span class="q-tag">Example</span>' : ''}<i class="fa fa-quote-left"></i>
      <blockquote>${esc(x.quote)}</blockquote><figcaption><span class="q-av"><i class="fa fa-${esc(x.icon || 'user')}"></i></span><span><b>${esc(x.name)}</b><small>${esc(x.role)}</small></span></figcaption></figure>`).join('');
    $('#testimonials').hidden = false;
  }).catch(() => {});
})();
