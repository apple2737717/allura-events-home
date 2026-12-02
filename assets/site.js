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

  // hero slideshow + numbered strip + feature panel (6 s per slide; hover a strip item to preview it)
  const slides = $$('.hero-slide'), strip = $$('.hero-strip li'), fp = $('#fp'), HOME = !!fp; let i = 0, timer, FEAT = null;
  const NAMES = ['Explore events', 'Trade show calendar', 'Personal alerts', 'Compare shows', 'For organisers'];
  const GO = [['', 'Open Explore'], ['tradeshows.html?view=calendar', 'Open the calendar'], ['alerts.html', 'Set up an alert'], ['compare.html', 'Compare two shows'], ['create.html', 'Create an event']];
  const paint = (k) => {
    $('#fpN').textContent = '0' + (k + 1); $('#fpTitle').textContent = NAMES[k];
    const go = $('#fpGo'); go.href = APP + GO[k][0]; go.firstChild.textContent = GO[k][1] + ' ';
    if (!FEAT) return;
    $('#fpBody').innerHTML = FEAT[k].body; $('#fpHow').textContent = FEAT[k].how;
    $('#fpStats').innerHTML = FEAT[k].stats.map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('');
  };
  const show = (k, restart) => {
    i = k;
    slides.forEach((s, j) => s.classList.toggle('is-active', j === k % slides.length));
    strip.forEach((s, j) => { s.classList.remove('is-active'); void s.offsetWidth; s.classList.toggle('is-active', j === k); });
    fp.classList.add('swap'); setTimeout(() => { paint(k); fp.classList.remove('swap'); }, 220);
    if (restart) tick();
  };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tick = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => show((i + 1) % strip.length), 6000); };
  strip.forEach((li, k) => li.addEventListener('mouseenter', () => { if (k !== i) show(k, true); }));
  if (HOME) tick();

  // live data from the daily scan
  fetch('data/home-data.json', { cache: 'no-cache' }).then((r) => r.json()).then((d) => {
    const set = (k, v) => $$(`[data-stat="${k}"]`).forEach((el) => (el.textContent = v));
    set('shows', fmt(d.shows)); set('countries', fmt(d.countries)); set('cities', fmt(d.cities)); set('merged', fmt(d.merged));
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

    {
    // feature panel content, one view per strip item
    const dlen = (e) => Math.round((new Date(e.end + 'T00:00:00') - new Date(e.start + 'T00:00:00')) / 864e5) + 1;
    const row = (e) => { const t = new Date(e.start + 'T00:00:00');
      return `<div class="fv-row"><span class="fv-date"><small>${MON[t.getMonth()]}</small><b>${t.getDate()}</b></span><span class="fv-m"><b>${esc(nice(e.name))}</b><small>${esc([e.city, e.country].filter(Boolean).join(', '))}</small></span><span class="fv-len">${dlen(e)} day${dlen(e) > 1 ? 's' : ''}</span></div>`; };
    const [cy, cm] = d.month.ym.split('-').map(Number), per = d.month.perDay, cdays = new Date(cy, cm, 0).getDate(), cfirst = new Date(cy, cm - 1, 1).getDay();
    const vals = Object.values(per), cmax = Math.max(1, ...vals), ctotal = vals.reduce((x, y) => x + y, 0);
    const topDay = +Object.keys(per).reduce((x, y) => (per[y] > per[x] ? y : x), Object.keys(per)[0] || '1');
    const mname = new Date(cy, cm - 1, 1).toLocaleString('en-US', { month: 'long' });
    const cal = `<div class="fv-cal-h"><b>${mname} ${cy}</b><span>shows starting per day</span></div><div class="fv-cal">${['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((x) => `<i>${x}</i>`).join('')}${'<em></em>'.repeat(cfirst)}${Array.from({ length: cdays }, (_, k) => { const n = per[k + 1] || 0; return `<span class="${k + 1 === topDay ? 'top' : ''}" style="--h:${n ? (0.18 + 0.8 * n / cmax).toFixed(2) : 0.03}" title="${mname} ${k + 1}: ${n} shows">${n || ''}</span>`; }).join('')}</div>`;
    const c = d.compare.length === 2 ? d.compare : d.next.slice(0, 2);
    const cmpRow = (label, f) => `<tr><td>${label}</td>${c.map((e) => `<td title="${esc(f(e))}">${esc(f(e))}</td>`).join('')}</tr>`;
    const fd = (s) => { const t = new Date(s + 'T00:00:00'); return `${MON[t.getMonth()]} ${t.getDate()}`; };
    FEAT = [
      { body: d.next.slice(0, 4).map(row).join(''),
        how: 'Every upcoming show in one list, sorted by date. Filter by city, country, industry or month, and save the ones you plan to visit.',
        stats: [[fmt(d.shows), 'upcoming shows'], [fmt(d.countries), 'countries'], [fmt(d.cities), 'cities']] },
      { body: cal,
        how: 'Darker days have more shows starting. Click a day to see them, or subscribe to the calendar feed.',
        stats: [[fmt(ctotal), `starting in ${MON[cm - 1]}`], [`${MON[cm - 1]} ${topDay}`, `busiest day (${per[topDay] || 0})`], ['.ics', 'calendar feed']] },
      { body: `<div class="fv-rule"><span>Industry: <b>${esc(d.alert.label)}</b></span><span>Where: <b>Anywhere</b></span><span>Notify: <b>Each morning</b></span></div>
          <div class="fv-note"><i class="fa fa-bell"></i><div><b>${fmt(d.alert.matches)} upcoming shows match this alert</b><small>New matches appear in your bell, and as browser notifications if you turn them on.</small></div></div>
          <ol class="fv-flow"><li><b>Pick</b>industries, places, keywords</li><li><b>Scan</b>every morning</li><li><b>Notify</b>bell + browser</li></ol>`,
        how: 'Save the industries, places and keywords you care about. Each morning\'s scan checks new listings against your alerts.',
        stats: [[fmt(d.alert.matches), `${esc(d.alert.label)} matches`], ['Daily', 'scan, every morning'], [fmt(d.shows), 'shows checked']] },
      { body: `<table class="fv-cmp"><tr><th></th>${c.map((e) => `<th title="${esc(nice(e.name))}">${esc(nice(e.name))}</th>`).join('')}</tr>
          ${cmpRow('Dates', (e) => `${fd(e.start)} – ${fd(e.end)}`)}${cmpRow('Length', (e) => dlen(e) + (dlen(e) > 1 ? ' days' : ' day'))}${cmpRow('City', (e) => e.city || '')}${cmpRow('Country', (e) => e.country || '')}${cmpRow('Venue', (e) => e.venue || '')}</table>`,
        how: 'Pick two shows and line them up: dates, length, venue, industries, organiser, and every site that lists them.',
        stats: [['2', 'shows side by side'], [fmt(d.merged), 'duplicates merged'], ['3', 'listing sources']] },
      { body: `<ol class="fv-steps"><li>List your event<small>Free</small></li><li>Sell tickets<small>$1 per attendee</small></li><li>Boost to the front page<small>Business plan</small></li><li>See views and sales<small>Organiser analytics</small></li></ol>`,
        how: 'Hosting a show? Publish it free, sell tickets, and reach people already browsing events in your city.',
        stats: [['$0', 'to list an event'], ['$1', 'flat attendee fee'], [fmt(d.cities), 'cities covered']] },
    ];
    paint(i);
    }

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
    $('#fdCats').innerHTML = '<span class="muted">Live data appears after the first scan.</span>';
    $('#fpBody').innerHTML = '<div class="muted">Live data appears after the first scan.</div>';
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
