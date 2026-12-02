/* Astral theme behaviour. Progressive enhancement only: every page reads without this file. */
(function () {
  document.documentElement.classList.remove('no-js');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Header condenses once on scroll and holds (section 10) */
  var header = document.querySelector('.site-header');
  if (header) {
    var condensed = false;
    window.addEventListener('scroll', function () {
      var should = window.scrollY > 80;
      if (should !== condensed) { condensed = should; header.classList.toggle('condensed', should); }
    }, { passive: true });
  }

  /* Mobile nav toggle */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.primary-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.textContent = open ? 'Close' : 'Menu';
    });
  }

  /* Mega menu: opens on click or Enter, never on hover alone (section 7) */
  document.querySelectorAll('.primary-nav .has-children > button').forEach(function (btn) {
    var li = btn.parentElement;
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', function () {
      var open = li.classList.contains('open');
      document.querySelectorAll('.primary-nav .has-children.open').forEach(function (o) { o.classList.remove('open'); o.querySelector('button').setAttribute('aria-expanded', 'false'); });
      if (!open) { li.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') document.querySelectorAll('.primary-nav .has-children.open').forEach(function (o) { o.classList.remove('open'); o.querySelector('button').setAttribute('aria-expanded', 'false'); o.querySelector('button').focus(); });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.primary-nav')) document.querySelectorAll('.primary-nav .has-children.open').forEach(function (o) { o.classList.remove('open'); o.querySelector('button').setAttribute('aria-expanded', 'false'); });
  });

  /* Audience switcher in the hero */
  document.querySelectorAll('[data-audience-tabs]').forEach(function (tabs) {
    var buttons = tabs.querySelectorAll('[role="tab"]');
    var panels = document.querySelectorAll('[data-audience-panel]');
    function select(id) {
      buttons.forEach(function (b) { b.setAttribute('aria-selected', b.dataset.audience === id ? 'true' : 'false'); b.tabIndex = b.dataset.audience === id ? 0 : -1; });
      panels.forEach(function (p) { p.hidden = p.dataset.audiencePanel !== id; });
      try { localStorage.setItem('astral-audience', id); } catch (e) {}
    }
    buttons.forEach(function (b) {
      b.addEventListener('click', function () { select(b.dataset.audience); });
      b.addEventListener('keydown', function (e) {
        var i = Array.prototype.indexOf.call(buttons, b);
        if (e.key === 'ArrowRight') { buttons[(i + 1) % buttons.length].focus(); buttons[(i + 1) % buttons.length].click(); }
        if (e.key === 'ArrowLeft') { buttons[(i - 1 + buttons.length) % buttons.length].focus(); buttons[(i - 1 + buttons.length) % buttons.length].click(); }
      });
    });
    var saved = null;
    try { saved = localStorage.getItem('astral-audience'); } catch (e) {}
    if (saved && tabs.querySelector('[data-audience="' + saved + '"]')) select(saved);
  });

  /* Ask Astral teaser: curated questions only, synthetic data, clearly marked */
  document.querySelectorAll('[data-ask]').forEach(function (panel) {
    var chips = panel.querySelectorAll('.chip');
    var answer = panel.querySelector('[data-ask-answer]');
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        chips.forEach(function (x) { x.classList.remove('active'); });
        c.classList.add('active');
        answer.querySelector('[data-ask-q]').textContent = c.textContent;
        answer.querySelector('[data-ask-a]').textContent = c.dataset.answer;
        answer.querySelector('[data-ask-cite]').textContent = c.dataset.cite;
        answer.hidden = false;
      });
    });
  });

  /* Reveal on scroll: one reveal per viewport group, 500ms, plays once (section 10) */
  if (!reduced && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-reveal');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -15% 0px' });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  }

  /* Stat counters: count up once, 900ms, final value already in the DOM */
  if (!reduced) {
    document.querySelectorAll('[data-count]').forEach(function (el) {
      var final = el.textContent;
      var num = parseFloat(el.dataset.count);
      var prefix = el.dataset.prefix || '', suffix = el.dataset.suffix || '';
      var decimals = (String(el.dataset.count).split('.')[1] || '').length;
      var done = false;
      var obs = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting || done) return;
        done = true; obs.disconnect();
        var start = performance.now();
        (function tick(now) {
          var t = Math.min(1, (now - start) / 900);
          var eased = 1 - Math.pow(1 - t, 3);
          el.textContent = prefix + (num * eased).toFixed(decimals) + suffix;
          if (t < 1) requestAnimationFrame(tick); else el.textContent = final;
        })(start);
      }, { threshold: 0.4 });
      obs.observe(el);
    });
  }

  /* Discovery call form: inline validation and a placeholder endpoint ready for Salesforce Web-to-Lead */
  var form = document.querySelector('[data-lead-form]');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      form.querySelectorAll('[required]').forEach(function (f) {
        var field = f.closest('.field');
        var err = field.querySelector('.error');
        var valid = f.type === 'checkbox' ? f.checked : (f.value.trim() !== '' && (f.type !== 'email' || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.value)));
        field.classList.toggle('invalid', !valid);
        if (err) err.hidden = valid;
        if (!valid) ok = false;
      });
      if (!ok) { form.querySelector('.invalid [required]').focus(); return; }
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = v; });
      var endpoint = form.dataset.endpoint;
      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true; btn.textContent = 'Sending';
      var finish = function () {
        var s = document.querySelector('[data-lead-success]');
        form.hidden = true; s.hidden = false; s.focus();
      };
      if (endpoint) {
        fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
          .then(finish).catch(function () { btn.disabled = false; btn.textContent = 'Book a discovery call'; alert('That did not send. Email astral@imserv.com and we will book it by hand.'); });
      } else { setTimeout(finish, 400); }
    });
  }
})();
