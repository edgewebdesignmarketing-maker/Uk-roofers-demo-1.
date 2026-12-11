(() => {
  // Year in footer
  document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  // Services: slow, seamless drift (duplicated set). Off for reduced motion → swipeable row.
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-marquee]').forEach(m => {
    if (reduce) return;
    const track = m.querySelector('.marquee__track');
    [...track.children].forEach(li => {
      const clone = li.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      clone.querySelectorAll('a').forEach(a => a.setAttribute('tabindex', '-1'));
      track.appendChild(clone);
    });
    m.classList.add('is-running');
  });

  // Mobile sticky CTA bar: only appears once the hero buttons have scrolled out of view
  const mbar = document.querySelector('.mbar');
  const heroCtas = document.querySelector('.hero__ctas');
  if (mbar && heroCtas && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {
      mbar.classList.toggle('is-visible', !e.isIntersecting && e.boundingClientRect.top < 0);
    }).observe(heroCtas);
  } else if (mbar) { mbar.classList.add('is-visible'); }

  // Service card → preselect job type in the form
  const job = document.getElementById('f-job');
  document.querySelectorAll('[data-job]').forEach(a => {
    a.addEventListener('click', () => {
      const v = a.getAttribute('data-job');
      const opt = [...job.options].find(o => o.text === v);
      if (opt) job.value = opt.value || opt.text;
    });
  });

  // Quote form: visual validation only (demo)
  const form = document.getElementById('quote-form');
  const ok = form.querySelector('.form__ok');
  const rules = {
    'f-name': v => v.trim().length >= 2 || 'Please tell us your name.',
    'f-phone': v => v.replace(/[^\d+]/g, '').length >= 10 || 'Please enter a UK phone number we can call.',
    'f-postcode': v => /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i.test(v.trim()) || 'Please enter a full postcode, e.g. M20 2AB.',
    'f-job': v => !!v || 'Please choose the type of job.'
  };
  const check = id => {
    const input = document.getElementById(id);
    const res = rules[id](input.value);
    const err = document.getElementById(id + '-err');
    const bad = res !== true;
    input.closest('.field').classList.toggle('is-invalid', bad);
    input.setAttribute('aria-invalid', bad);
    if (bad) input.setAttribute('aria-describedby', id + '-err'); else input.removeAttribute('aria-describedby');
    err.textContent = bad ? res : '';
    return !bad;
  };
  Object.keys(rules).forEach(id => {
    const el = document.getElementById(id);
    el.addEventListener('blur', () => { if (el.value) check(id); });
    el.addEventListener('input', () => { if (el.closest('.field').classList.contains('is-invalid')) check(id); });
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const results = Object.keys(rules).map(check);
    if (results.every(Boolean)) {
      ok.textContent = 'Thanks — we’ll call you back within one working hour. (Demo form: nothing was sent.)';
      form.reset();
    } else {
      ok.textContent = '';
      form.querySelector('[aria-invalid="true"]').focus();
    }
  });
})();
