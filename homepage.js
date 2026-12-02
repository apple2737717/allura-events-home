(() => {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.getElementById('primaryNav');
  const closeMenu = () => {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  };
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  });
  nav.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      closeMenu(); toggle.focus();
    }
  });
  document.addEventListener('click', e => { if (!e.target.closest('header')) closeMenu(); });
  document.querySelector('header').addEventListener('focusout', e => {
    if (!e.currentTarget.contains(e.relatedTarget)) closeMenu();
  });
  matchMedia('(max-width: 720px)').addEventListener('change', closeMenu);
  document.getElementById('scrollCue').addEventListener('click', () => {
    document.getElementById('intro').scrollIntoView();
  });

  const groups = window.ALLURA?.services || [];
  document.getElementById('svcIndex').innerHTML = groups.map(g => `
    <li class="svc-group"><div><h3><a href="services/${g.page}.html">${g.title}</a></h3><p class="summary">${g.intro}</p></div>
      <ul class="svc-tags" aria-label="${g.title} services">${g.items.map(i => `<li><a href="services.html#${i.slug}">${i.name}</a></li>`).join('')}</ul></li>`).join('');

  document.getElementById('contactForm').addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = [`Name: ${f.get('name')}`, `Email: ${f.get('email')}`, `Company: ${f.get('company') || '-'}`, `Interested in: ${f.get('interest') || '-'}`, '', f.get('message') || ''].join('\n');
    const draft = `mailto:hello@alluramedia.com?subject=${encodeURIComponent('New enquiry from ' + f.get('name'))}&body=${encodeURIComponent(body)}`;
    location.href = draft;
    document.querySelector('.form-status').textContent = 'Your email draft is ready to open. If your email app doesn’t launch, email hello@alluramedia.com directly. Your message is still here.';
  });

  const links = [...nav.querySelectorAll('[data-scroll]')];
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      links.forEach(link => {
        const active = link.hash === '#' + entry.target.id;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }
  }, {rootMargin: '-10% 0px -60% 0px'});
  links.forEach(link => { const section = document.getElementById(link.hash.slice(1)); if (section) observer.observe(section); });
})();
