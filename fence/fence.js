/* QUERRA Fence roadmap · vanilla JS, no trackers. */
(function () {
  'use strict';
  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---- language ---- */
  function setLang(l) {
    doc.lang = l;
    $$('[data-set-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.setLang === l)); });
    try { localStorage.setItem('querra-lang', l); } catch (e) {}
    document.title = {ro: 'QUERRA Fence · Analiză tehnică și roadmap 2026–2027', pl: 'QUERRA Fence · Przegląd techniczny i roadmapa 2026–2027'}[l] || 'QUERRA Fence · Technical Review & Roadmap 2026–2027';
    onScroll();
  }
  $$('[data-set-lang]').forEach(function (b) { b.addEventListener('click', function () { setLang(b.dataset.setLang); }); });

  /* ---- reveal + counters ---- */
  function count(el) {
    var end = +el.dataset.count;
    if (reduce.matches) { el.textContent = end; return; }
    var t0 = null, dur = 1400;
    el.textContent = '0';
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * e);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target;
      el.classList.add('in');
      $$('[data-count]', el).forEach(count);
      io.unobserve(el);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  $$('.rv, .stat, #trl, #ms').forEach(function (el) { io.observe(el); });

  /* ---- header nav highlight ---- */
  var links = $$('#fnav a');
  var navIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id); });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(function (a) { var s = document.getElementById(a.getAttribute('href').slice(1)); if (s) navIO.observe(s); });

  /* ---- scroll-driven: page progress + timeline fill ---- */
  var bar = $('.progress'), tl = $('#tl'), fill = $('.tl-fill'), head = $('.tl-head'), phases = $$('.phase');
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var h = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? scrollY / h : 0) + ')';
      if (tl) {
        var r = tl.getBoundingClientRect(), mid = innerHeight * 0.6;
        var p = Math.max(0, Math.min(1, (mid - r.top) / r.height));
        fill.style.transform = 'scaleY(' + p + ')';
        head.style.top = (p * r.height) + 'px';
        phases.forEach(function (ph) {
          var k = ph.querySelector('.knot').getBoundingClientRect();
          ph.classList.toggle('lit', k.top < mid);
        });
      }
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---- hero patrol ---- */
  var svg = $('#patrol');
  if (svg) {
    var fence = $('#fence', svg), route = $('#route', svg), drone = $('#drone', svg), postsG = $('#posts', svg);
    var NS = 'http://www.w3.org/2000/svg';
    var fl = fence.getTotalLength();
    for (var d = 0; d < fl; d += 22) {
      var pt = fence.getPointAtLength(d), c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', pt.x.toFixed(1)); c.setAttribute('cy', pt.y.toFixed(1)); c.setAttribute('r', '2.1');
      postsG.appendChild(c);
    }
    var rl = route.getTotalLength(), fault = { x: 541, y: 200 }, ev = $('#ev'), dist = $('#dist');
    var LOOP = 22000, start = null, playing = true;
    function place(p) {
      var q = route.getPointAtLength(p * rl);
      drone.setAttribute('transform', 'translate(' + q.x.toFixed(1) + ' ' + q.y.toFixed(1) + ')');
      var near = Math.hypot(q.x - fault.x, q.y - fault.y) < 70;
      ev.classList.toggle('show', near);
      dist.textContent = Math.round(p * 414) + ' / 414 m';
    }
    function frame(t) {
      if (!playing) return;
      if (start === null) start = t;
      place(((t - start) % LOOP) / LOOP);
      requestAnimationFrame(frame);
    }
    function sync() {
      if (reduce.matches) { playing = false; place(0.36); }
      else if (!playing || start === null) { playing = true; start = null; requestAnimationFrame(frame); }
    }
    // pause when off-screen
    new IntersectionObserver(function (e) {
      if (reduce.matches) return;
      if (e[0].isIntersecting) { if (!playing) { playing = true; start = null; requestAnimationFrame(frame); } }
      else playing = false;
    }).observe(svg);
    if (reduce.addEventListener) reduce.addEventListener('change', sync);
    sync();
  }

  /* ---- v0.2 pipeline stepper ---- */
  var pipe = $('#pipe');
  if (pipe) {
    var steps = $$('.step', pipe), pbar = $('.bar', pipe), i = -1, timer = null;
    function show(n) {
      steps.forEach(function (s, k) { s.classList.toggle('on', k === n); s.classList.toggle('done', k < n); });
      var frac = n <= 0 ? 0 : n / (steps.length - 1);
      var vertical = matchMedia('(max-width: 900px)').matches;
      if (vertical) { pbar.style.width = ''; pbar.style.height = 'calc((100% - 40px) * ' + frac + ')'; }
      else { pbar.style.height = ''; pbar.style.width = 'calc(92% * ' + frac + ')'; }
    }
    function tick() { i = (i + 1) % (steps.length + 1); show(i === steps.length ? steps.length - 1 : i); if (i === steps.length) { steps.forEach(function (s) { s.classList.add('done'); s.classList.remove('on'); }); } }
    new IntersectionObserver(function (e) {
      if (reduce.matches) { steps.forEach(function (s) { s.classList.add('done'); }); show(steps.length - 1); steps[steps.length - 1].classList.remove('on'); return; }
      if (e[0].isIntersecting) { if (!timer) { tick(); timer = setInterval(tick, 1500); } }
      else { clearInterval(timer); timer = null; }
    }, { threshold: 0.3 }).observe(pipe);
  }

  /* ---- how the parts talk: mission focus, plain/engineer words, linked highlights ---- */
  var talk = $('#talk');
  if (talk) {
    ['mode', 'view'].forEach(function (key) {
      var btns = $$('button[data-' + key + ']', talk);
      btns.forEach(function (b) {
        b.addEventListener('click', function () {
          talk.dataset[key] = b.dataset[key];
          btns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        });
      });
    });
    var hot = function (k) { if (k) talk.setAttribute('data-hot', k); else talk.removeAttribute('data-hot'); };
    $$('.hl', talk).forEach(function (h) {
      h.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hot(h.dataset.k); });
      h.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hot(null); });
      h.addEventListener('pointerup', function (e) {
        if (e.pointerType !== 'mouse') hot(talk.getAttribute('data-hot') === h.dataset.k ? null : h.dataset.k);
      });
    });
  }

  setLang(doc.lang === 'ro' || doc.lang === 'pl' ? doc.lang : 'en');
})();
