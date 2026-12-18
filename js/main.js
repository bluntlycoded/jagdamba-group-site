/* Jagdamba Group of Industries — quiet, purposeful motion (GSAP + ScrollTrigger + Lenis) */
(function () {
  var doc = document.documentElement;

  /* ---------- year ---------- */
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  /* ---------- contact directory: render phone/email when filled ---------- */
  document.querySelectorAll('.dir-people li').forEach(function (li) {
    var reach = li.querySelector('.dir-reach');
    var phone = (li.dataset.phone || '').trim();
    var email = (li.dataset.email || '').trim();
    if (!phone && !email) { reach.innerHTML = '<span class="pending">Contact details coming soon</span>'; return; }
    var html = '';
    if (phone) html += '<a href="tel:' + phone.replace(/[^+\d]/g, '') + '">' + phone + '</a>';
    if (phone) html += '<a class="wa-link" href="https://wa.me/' + phone.replace(/\D/g, '').replace(/^0+/, '').replace(/^(\d{10})$/, '91$1') + '" target="_blank" rel="noopener">WhatsApp</a>';
    if (email) html += '<a href="mailto:' + email + '">' + email + '</a>';
    reach.innerHTML = html;
  });
  document.querySelectorAll('.dir-addr').forEach(function (p) {
    var a = (p.dataset.address || '').trim();
    if (a) p.textContent = a;
  });

  /* ---------- WhatsApp button ---------- */
  var wa = document.getElementById('wa-btn');
  if (wa) {
    var num = (wa.dataset.wa || '').replace(/\D/g, '');
    if (num) {
      wa.href = 'https://wa.me/' + num + '?text=' + encodeURIComponent(wa.dataset.msg || '');
      wa.target = '_blank'; wa.rel = 'noopener';
    }
    var showWa = function () { wa.classList.add('is-in'); };
    if (document.querySelector('.loader') && !window.__jgLoaderDone) window.addEventListener('jg:loaderdone', function () { setTimeout(showWa, 900); }, { once: true });
    else setTimeout(showWa, 900);
  }

  /* ---------- enquiry form (Web3Forms) ---------- */
  var form = document.getElementById('enquiry-form');
  if (form) {
    var T = function (m) { return window.jgT ? window.jgT(m) : m; };
    var status = form.querySelector('.form-status');
    var sel = form.querySelector('select[name="division"]');
    var def = form.dataset.default;
    if (def && sel) [].forEach.call(sel.options, function (o) { if (o.dataset.key === def) o.selected = true; });
    var say = function (msg, kind) { status.textContent = T(msg); status.className = 'form-status' + (kind ? ' is-' + kind : ''); };
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (form.botcheck && form.botcheck.checked) return;
      var bad = [].filter.call(form.querySelectorAll('[required]'), function (f) { return !f.checkValidity(); });
      form.querySelectorAll('.field').forEach(function (f) { f.classList.remove('is-bad'); });
      if (bad.length) {
        bad.forEach(function (f) { f.closest('.field').classList.add('is-bad'); });
        bad[0].focus();
        say('Please fill in your name, a valid phone number and your requirement.', 'error');
        return;
      }
      var key = (form.dataset.accessKey || '').trim();
      if (!key) { say('Online enquiries will be active shortly. Meanwhile, please reach the division through the contact directory or WhatsApp.', 'info'); return; }
      var data = new FormData(form); data.append('access_key', key);
      var btn = form.querySelector('button[type="submit"]'); btn.disabled = true;
      say('Sending…');
      fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (j && j.success) { form.reset(); if (def && sel) sel.value = sel.querySelector('[data-key="' + def + '"]').value; say('Thank you. Your enquiry has been sent and the team will contact you soon.', 'ok'); }
          else throw new Error();
        })
        .catch(function () { say('Sorry, the enquiry could not be sent. Please try again or use the contact directory.', 'error'); })
        .then(function () { btn.disabled = false; });
    });
  }

  /* ---------- header shadow + mobile menu ---------- */
  var header = document.querySelector('.site-header');
  var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  var btn = document.querySelector('.menu-btn');
  var mnav = document.getElementById('mobile-nav');
  btn.addEventListener('click', function () {
    var open = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!open));
    btn.setAttribute('aria-label', open ? 'Open menu' : 'Close menu');
    mnav.classList.toggle('is-open', !open);
  });
  mnav.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () { btn.setAttribute('aria-expanded', 'false'); mnav.classList.remove('is-open'); });
  });

  /* ---------- active nav link ---------- */
  var links = document.querySelectorAll('.nav a');
  var map = { about: 0, companies: 1, construction: 1, 'rice-mill': 1, 'stone-crusher': 1, 'kailash-kumar': 1, milestones: 2, process: 3, leadership: 4, values: 4, contact: 5 };
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      links.forEach(function (l) { l.classList.remove('is-active'); });
      var i = map[e.target.id]; if (i != null) links[i].classList.add('is-active');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) spy.observe(el); });

  /* ---------- hero slideshow (one slide per business) ---------- */
  (function () {
    var hero = document.querySelector('.hero');
    if (!hero) return; // division pages have a single-photo hero
    var slides = hero.querySelectorAll('.slide'), caps = hero.querySelectorAll('.cap'), dots = hero.querySelectorAll('.dot');
    var curEl = hero.querySelector('.hero-cur');
    var pauseBtn = hero.querySelector('.hero-pause');
    var MS = 6000, cur = 0, timer = null;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    hero.style.setProperty('--slide-ms', MS + 'ms');
    function show(n) {
      cur = (n + slides.length) % slides.length;
      [slides, caps, dots].forEach(function (list) { list.forEach(function (el, i) { el.classList.toggle('is-on', i === cur); }); });
      caps.forEach(function (c, i) { c.tabIndex = i === cur ? 0 : -1; });
      dots.forEach(function (d, i) { d.setAttribute('aria-current', i === cur ? 'true' : 'false'); });
      if (curEl) curEl.textContent = ('0' + (cur + 1)).slice(-2);
      // restart the progress bar animation
      var bar = dots[cur].querySelector('span'); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
      schedule();
    }
    function schedule() {
      clearTimeout(timer);
      if (!hero.classList.contains('is-paused')) timer = setTimeout(function () { show(cur + 1); }, MS);
    }
    function setPaused(p) {
      hero.classList.toggle('is-paused', p);
      pauseBtn.setAttribute('aria-pressed', String(p));
      pauseBtn.setAttribute('aria-label', p ? 'Play slideshow' : 'Pause slideshow');
      schedule();
    }
    dots.forEach(function (d, i) { d.addEventListener('click', function () { show(i); }); });
    hero.querySelectorAll('.hero-arrow').forEach(function (a) { a.addEventListener('click', function () { show(cur + (+a.dataset.dir)); }); });
    hero.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') show(cur + 1); else if (e.key === 'ArrowLeft') show(cur - 1); });
    pauseBtn.addEventListener('click', function () { setPaused(!hero.classList.contains('is-paused')); });
    // warm the other slides once the page has settled
    window.addEventListener('load', function () { slides.forEach(function (s) { var im = s.querySelector('img'); im.loading = 'eager'; }); });
    if (reduce) setPaused(true);
    else if (document.querySelector('.loader') && !window.__jgLoaderDone) window.addEventListener('jg:loaderdone', schedule, { once: true });
    else schedule();
    document.addEventListener('visibilitychange', function () { if (document.hidden) clearTimeout(timer); else schedule(); });
  })();


  /* ---------- our businesses: one full-bleed panel at a time (desktop) ---------- */
  (function () {
    var bx = document.querySelector('.bx');
    if (!bx) return;
    var panels = bx.querySelectorAll('.bx-panel'), tabs = bx.querySelectorAll('.bx-tab');
    var MS = 7000, cur = 0, timer = null, hold = false, inView = false;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var desktop = window.matchMedia('(min-width: 961px)');
    bx.style.setProperty('--bx-ms', MS + 'ms');
    function show(n, focus) {
      cur = (n + panels.length) % panels.length;
      panels.forEach(function (p, i) { p.classList.toggle('is-on', i === cur); p.setAttribute('aria-hidden', desktop.matches && i !== cur ? 'true' : 'false'); });
      tabs.forEach(function (t, i) {
        var on = i === cur; t.classList.toggle('is-on', on);
        t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
        if (on && focus) t.focus();
        var bar = t.querySelector('.bx-tab-bar'); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
      });
      run();
    }
    function run() {
      clearTimeout(timer);
      var auto = !reduce && !hold && inView && desktop.matches && !document.hidden;
      bx.classList.toggle('is-auto', auto);
      if (auto) timer = setTimeout(function () { show(cur + 1); }, MS);
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(i); });
      t.addEventListener('mouseenter', function () { if (i !== cur) show(i); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); show(cur + 1, true); }
        else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); show(cur - 1, true); }
      });
    });
    // pause while the visitor is pointing at or working inside the section
    bx.addEventListener('mouseenter', function () { hold = true; run(); });
    bx.addEventListener('mouseleave', function () { hold = false; run(); });
    bx.addEventListener('focusin', function () { hold = true; run(); });
    bx.addEventListener('focusout', function (e) { if (!bx.contains(e.relatedTarget)) { hold = false; run(); } });
    new IntersectionObserver(function (es) { inView = es[0].isIntersecting; run(); }, { threshold: .35 }).observe(bx);
    document.addEventListener('visibilitychange', run);
    if (desktop.addEventListener) desktop.addEventListener('change', function () { show(cur); });
    // links to #construction, #stone-crusher ... open that business
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      var id = a.getAttribute('href').slice(1);
      panels.forEach(function (p, i) { if (p.id === id) a.addEventListener('click', function () { show(i); }); });
    });
    var start = [].findIndex.call(panels, function (p) { return '#' + p.id === location.hash; });
    show(start > -1 ? start : 0);
  })();

  /* ---------- our numbers: count up once, when the strip comes into view ---------- */
  (function () {
    var counts = document.querySelectorAll('.count');
    if (!counts.length || !doc.classList.contains('motion')) return;
    counts.forEach(function (c) { c.textContent = c.dataset.from || '0'; });
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        cio.unobserve(e.target);
        var el = e.target, to = +el.dataset.to, from = +(el.dataset.from || 0), t0 = null, D = 1600;
        (function tick(t) {
          if (t0 === null) t0 = t;
          var k = Math.min((t - t0) / D, 1), eased = 1 - Math.pow(1 - k, 3);
          el.textContent = Math.round(from + (to - from) * eased);
          if (k < 1) requestAnimationFrame(tick);
        })(performance.now());
      });
    }, { threshold: .6 });
    counts.forEach(function (c) { cio.observe(c); });
  })();

  /* ---------- motion ---------- */
  if (!doc.classList.contains('motion') || !window.gsap) { doc.classList.remove('motion'); window.__jgReady = true; return; }
  window.__jgReady = true;
  var gsap = window.gsap;
  if (window.ScrollTrigger) gsap.registerPlugin(window.ScrollTrigger);

  var lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({ duration: 1.05, smoothWheel: true });
    if (window.ScrollTrigger) lenis.on('scroll', window.ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (ev) {
        var id = a.getAttribute('href');
        var target = id === '#top' ? 0 : document.querySelector(id);
        if (target === null) return;
        ev.preventDefault();
        lenis.scrollTo(target, { offset: id === '#top' ? 0 : -(header.offsetHeight + 12) });
      });
    });
  }

  // hero: card rises, photo settles from a slight zoom (after the preloader, if it's showing)
  var heroIntro = function () {
    gsap.set('.hero-copy', { opacity: 1 });
    gsap.from('.hero-copy > *', { y: 22, opacity: 0, duration: .9, stagger: .1, ease: 'power3.out', delay: .15 });
    gsap.from('.hero-nav', { y: 16, opacity: 0, duration: .7, ease: 'power2.out', delay: .6 });
  };
  if (document.querySelector('.loader') && !window.__jgLoaderDone) {
    gsap.set('.hero-copy', { opacity: 0 });
    if (lenis) lenis.stop();
    window.addEventListener('jg:loaderdone', function () { if (lenis) lenis.start(); heroIntro(); }, { once: true });
  } else heroIntro();

  // one-time reveals via IntersectionObserver (fast jumps can't skip them)
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target; io.unobserve(el);
      if (el.classList.contains('reveal-img')) {
        gsap.to(el, { clipPath: 'inset(0 0 0% 0)', duration: 1.1, ease: 'power3.inOut' });
        if (!el.classList.contains('biz-photo')) gsap.from(el.querySelector('img'), { scale: 1.12, duration: 1.4, ease: 'power3.out' });
      } else {
        gsap.to(el, { opacity: 1, y: 0, duration: .75, ease: 'power3.out', delay: (el.dataset.d || 0) });
      }
    });
  }, { rootMargin: '0px 0px -8% 0px' });

  // stagger siblings inside the same parent
  var groups = new Map();
  document.querySelectorAll('.reveal').forEach(function (el) {
    var p = el.parentElement; var n = groups.get(p) || 0;
    el.dataset.d = Math.min(n, 6) * 0.07; groups.set(p, n + 1);
    io.observe(el);
  });
  document.querySelectorAll('.reveal-img').forEach(function (el) { io.observe(el); });

  // gentle parallax on the business photos
  if (window.ScrollTrigger) {
    document.querySelectorAll('.biz-photo img').forEach(function (img) {
      gsap.fromTo(img, { yPercent: -4, scale: 1.1 }, { yPercent: 4, scale: 1.1, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  }
  // the preloader's pencil lines come back: each sketch draws itself once it scrolls into view
  var sketchIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      sketchIO.unobserve(e.target);
      gsap.to(e.target.querySelectorAll('.dk'), { strokeDashoffset: 0, duration: 1.1, stagger: .18, ease: 'power1.inOut' });
    });
  }, { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('.art').forEach(function (svg) {
    svg.querySelectorAll('.dk').forEach(function (p) { var l = p.getTotalLength(); p.style.strokeDasharray = l + ' ' + l; p.style.strokeDashoffset = l; });
    sketchIO.observe(svg);
  });

  // vision photo drifts; about illustration and flow diagram animate in
  if (window.ScrollTrigger) {
    gsap.fromTo('.vm-photo', { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.vm-sec', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from('.art-sun', { scale: .6, opacity: 0, transformOrigin: '290px 275px', duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: '.about-art', start: 'top 80%' } });
    // flow diagram nodes pop in left to right
    // milestone line fills as the visitor scrolls through the timeline
    if (document.querySelector('.ms')) gsap.to('.ms-fill', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.ms', start: 'top 65%', end: 'bottom 65%', scrub: true } });
    gsap.from('.fn', { opacity: 0, scale: .85, transformOrigin: 'center', duration: .6, stagger: .08, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.flow', start: 'top 75%' } });
  }
})();
