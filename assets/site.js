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

  // hero: 5 story slides; photo, copy, proof card and dock tab move together
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, DUR = 7000;
  const photos = $$('.hx-photo'), copies = $$('.hx-copy'), tabs = $$('#hxDock li'), dock = $('#hxDock'), card = $('#hxCard');
  let cur = 0, timer, CARDS = [];
  const go = (k, user) => {
    cur = k;
    photos.forEach((el, j) => el.classList.toggle('is-active', j === k));
    copies.forEach((el, j) => { el.classList.toggle('is-active', j === k); el.toggleAttribute('aria-hidden', j !== k); });
    tabs.forEach((li, j) => { li.classList.remove('is-active'); li.classList.toggle('done', j < k); });
    void dock.offsetWidth; tabs[k].classList.add('is-active');
    if (dock.scrollWidth > dock.clientWidth) dock.scrollTo({ left: tabs[k].offsetLeft - 8, behavior: user ? 'smooth' : 'auto' });
    if (CARDS[k]) { card.classList.add('swap'); setTimeout(() => { card.innerHTML = CARDS[k]; card.classList.remove('swap'); }, 260); }
    clearTimeout(timer); if (!reduce) timer = setTimeout(() => go((cur + 1) % tabs.length), DUR);
  };
  dock.style.setProperty('--dur', DUR / 1000 + 's');
  tabs.forEach((li, k) => $('button', li).addEventListener('click', () => go(k, true)));
  if (reduce) tabs[0].classList.add('is-active'); else go(0);

  // live data from the daily scan
  fetch('data/home-data.json', { cache: 'no-cache' }).then((r) => r.json()).then((d) => {
    const set = (k, v) => $$(`[data-stat="${k}"]`).forEach((el) => (el.textContent = v));
    set('shows', fmt(d.shows)); set('countries', fmt(d.countries)); set('cities', fmt(d.cities)); set('merged', fmt(d.merged));
    set('updated', new Date(d.updated).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }));

    // proof cards for the hero, one per slide
    const nx = d.next.slice(0, 3).map((e) => { const t = new Date(e.start + 'T00:00:00');
      return `<div class="hc-row"><span class="hc-d"><small>${MON[t.getMonth()]}</small><b>${t.getDate()}</b></span><span class="hc-m"><b>${esc(nice(e.name))}</b><small>${esc([e.city, e.country].filter(Boolean).join(', '))}</small></span></div>`; }).join('');
    const [cy, cm] = d.month.ym.split('-').map(Number), cdays = new Date(cy, cm, 0).getDate(), cmax = Math.max(1, ...Object.values(d.month.perDay));
    const ctotal = Object.values(d.month.perDay).reduce((x, y) => x + y, 0), mname = new Date(cy, cm - 1, 1).toLocaleString('en-US', { month: 'long' });
    const heat = Array.from({ length: cdays }, (_, k) => { const n = d.month.perDay[k + 1] || 0; return `<span style="--h:${n ? (0.2 + 0.8 * n / cmax).toFixed(2) : 0.04}" title="${mname} ${k + 1}: ${n}"></span>`; }).join('');
    const c2 = d.compare.length === 2 ? d.compare : d.next.slice(0, 2);
    CARDS = [
      `<div class="hc-k"><i class="dot"></i>Coming up next</div>${nx}`,
      `<div class="hc-k">${mname} · ${fmt(ctotal)} shows starting</div><div class="hc-heat">${heat}</div>`,
      `<div class="hc-k"><i class="fa fa-bell"></i> Alert · ${esc(d.alert.label)}</div><div class="hc-big">${fmt(d.alert.matches)}</div><small>upcoming shows match this alert today</small>`,
      `<div class="hc-k">Side by side</div><div class="hc-vs">${c2.map((e) => `<div><b>${esc(nice(e.name))}</b><small>${esc(e.city || '')} · ${e.start.slice(5).replace('-', '/')}</small></div>`).join('<em>vs</em>')}</div>`,
      `<div class="hc-k">For organisers</div><ul class="hc-list"><li>Listing<b>Free</b></li><li>Ticket fee<b>$1 flat</b></li><li>Front-page boost<b>Business</b></li></ul>`,
    ];
    card.innerHTML = CARDS[cur];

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
    $('#nextList').innerHTML = '<div class="muted">Live data appears after the first scan.</div>';
    $('#miniCal').innerHTML = '<div class="muted">Live data appears after the first scan.</div>';
  });
})();
