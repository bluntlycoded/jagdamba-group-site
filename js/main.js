/* Jagdamba Group of Industries — quiet, purposeful motion (GSAP + Lenis, same stack as Synapse) */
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
  var map = { about: 0, businesses: 1, construction: 1, 'rice-mill': 1, 'stone-crusher': 1, 'kailash-kumar': 1, values: 2, contacts: 3 };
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
    var slides = hero.querySelectorAll('.slide'), caps = hero.querySelectorAll('.cap'), dots = hero.querySelectorAll('.dot');
    var pauseBtn = hero.querySelector('.hero-pause');
    var MS = 6000, cur = 0, timer = null;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    hero.style.setProperty('--slide-ms', MS + 'ms');
    function show(n) {
      cur = (n + slides.length) % slides.length;
      [slides, caps, dots].forEach(function (list) { list.forEach(function (el, i) { el.classList.toggle('is-on', i === cur); }); });
      caps.forEach(function (c, i) { c.tabIndex = i === cur ? 0 : -1; });
      dots.forEach(function (d, i) { d.setAttribute('aria-current', i === cur ? 'true' : 'false'); });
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
    pauseBtn.addEventListener('click', function () { setPaused(!hero.classList.contains('is-paused')); });
    // warm the other slides once the page has settled
    window.addEventListener('load', function () { slides.forEach(function (s) { var im = s.querySelector('img'); im.loading = 'eager'; }); });
    if (reduce) setPaused(true);
    else if (document.querySelector('.loader') && !window.__jgLoaderDone) window.addEventListener('jg:loaderdone', schedule, { once: true });
    else schedule();
    document.addEventListener('visibilitychange', function () { if (document.hidden) clearTimeout(timer); else schedule(); });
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
    gsap.set('.hero-card', { opacity: 1 });
    gsap.from('.hero-card', { y: 30, opacity: 0, duration: .9, ease: 'power3.out', delay: .15 });
    gsap.from('.hero-card > *', { y: 14, opacity: 0, duration: .7, stagger: .08, ease: 'power3.out', delay: .3 });
    gsap.from('.strip-item', { y: 16, opacity: 0, duration: .6, stagger: .07, ease: 'power2.out', delay: .55 });
  };
  if (document.querySelector('.loader') && !window.__jgLoaderDone) {
    gsap.set('.hero-card', { opacity: 0 });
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
  document.querySelectorAll('.biz-sketch, .foot-sketch').forEach(function (svg) {
    svg.querySelectorAll('.dk').forEach(function (p) { var l = p.getTotalLength(); p.style.strokeDasharray = l + ' ' + l; p.style.strokeDashoffset = l; });
    sketchIO.observe(svg);
  });

  // photo band drifts slower than the page
  if (window.ScrollTrigger) {
    gsap.fromTo('.band-media', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.band', start: 'top bottom', end: 'bottom top', scrub: true } });
  }
})();
