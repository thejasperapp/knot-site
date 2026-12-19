/* Knot site â motion and small interactions. No libraries, no tracking. */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- scroll progress + sticky nav ---------------- */
  var nav = document.querySelector('.nav');
  var bar = document.querySelector('.progress');
  function onScroll() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    var p = max > 0 ? h.scrollTop / max : 0;
    if (bar) bar.style.transform = 'scaleX(' + p + ')';
    if (nav) nav.classList.toggle('stuck', h.scrollTop > 24);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------------- reveal on scroll ---------------- */
  var els = [].slice.call(document.querySelectorAll('.reveal'));
  if (reduce || !('IntersectionObserver' in window)) {
    els.forEach(function (e) { e.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------------- cursor spotlight ---------------- */
  var spot = document.querySelector('.spotlight');
  if (spot && !reduce) {
    var sx = innerWidth / 2, sy = innerHeight / 3, tx = sx, ty = sy;
    window.addEventListener('pointermove', function (e) {
      tx = e.clientX; ty = e.clientY;
    }, { passive: true });
    (function loop() {
      sx += (tx - sx) * 0.08; sy += (ty - sy) * 0.08;
      spot.style.transform = 'translate3d(' + sx + 'px,' + sy + 'px,0)';
      requestAnimationFrame(loop);
    })();
  }

  /* ---------------- hero parallax ---------------- */
  var hero = document.querySelector('.hero, .phero');
  var glows = [].slice.call(document.querySelectorAll('.hero-glow i'));
  var fig = document.querySelector('.figure');
  if (hero && fig && !reduce) {
    var mx = 0, my = 0, cx = 0, cy = 0;
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      mx = (e.clientX - r.left) / r.width - 0.5;
      my = (e.clientY - r.top) / r.height - 0.5;
    });
    hero.addEventListener('pointerleave', function () { mx = 0; my = 0; });
    (function loop() {
      cx += (mx - cx) * 0.06; cy += (my - cy) * 0.06;
      if (glows.length) {
        glows[0].style.transform = 'translate3d(' + (cx * -26) + 'px,' + (cy * -18) + 'px,0)';
        glows[1].style.transform = 'translate3d(' + (cx * 22) + 'px,' + (cy * 16) + 'px,0)';
        glows[2].style.transform = 'translate3d(' + (cx * 14) + 'px,' + (cy * -10) + 'px,0)';
      }
      fig.style.transform = 'perspective(900px) rotateY(' + (cx * 10) + 'deg) rotateX(' + (cy * -8) + 'deg)';
      requestAnimationFrame(loop);
    })();
  }

  /* ---------------- card cursor light ---------------- */
  [].forEach.call(document.querySelectorAll('.card'), function (c) {
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
      c.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
    });
  });

  /* ---------------- count up ---------------- */
  function countUp(el) {
    var to = parseFloat(el.getAttribute('data-to'));
    var suf = el.getAttribute('data-suffix') || '';
    var dec = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var t0 = null, dur = 1200;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = (to * e).toFixed(dec) + suf;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var nums = [].slice.call(document.querySelectorAll('[data-to]'));
  if (nums.length) {
    if (reduce || !('IntersectionObserver' in window)) {
      nums.forEach(function (n) { n.textContent = n.getAttribute('data-to') + (n.getAttribute('data-suffix') || ''); });
    } else {
      var nio = new IntersectionObserver(function (en) {
        en.forEach(function (x) {
          if (x.isIntersecting) { countUp(x.target); nio.unobserve(x.target); }
        });
      }, { threshold: 0.6 });
      nums.forEach(function (n) { n.textContent = '0' + (n.getAttribute('data-suffix') || ''); nio.observe(n); });
    }
  }

  /* ---------------- sticky story ---------------- */
  var story = document.querySelector('.story');
  if (story) {
    var steps = [].slice.call(story.querySelectorAll('.step'));
    var panes = [].slice.call(story.querySelectorAll('.pane'));
    var cur = -1;
    function setStep(i) {
      if (i === cur) return;
      cur = i;
      steps.forEach(function (s, k) { s.classList.toggle('on', k === i); });
      panes.forEach(function (p, k) { p.classList.toggle('on', k === i); });
    }
    function storyScroll() {
      var r = story.getBoundingClientRect();
      var total = story.offsetHeight - innerHeight;
      var p = total > 0 ? (-r.top) / total : 0;
      p = Math.max(0, Math.min(0.999, p));
      setStep(Math.min(steps.length - 1, Math.floor(p * steps.length)));
    }
    window.addEventListener('scroll', storyScroll, { passive: true });
    window.addEventListener('resize', storyScroll);
    setStep(0);
    storyScroll();
  }

  /* ---------------- the âK palette ---------------- */
  var palette = document.getElementById('palette');
  if (palette) {
    var input = palette.querySelector('.palette-input');
    var list = palette.querySelector('.palette-list');
    var items = [].slice.call(list.querySelectorAll('.palette-item'));
    var sel = 0;

    function openPalette() {
      palette.classList.add('open');
      palette.setAttribute('aria-hidden', 'false');
      setTimeout(function () { input.focus(); }, 40);
    }
    function closePalette() {
      palette.classList.remove('open');
      palette.setAttribute('aria-hidden', 'true');
      input.value = '';
      filter('');
    }
    function filter(q) {
      q = q.trim().toLowerCase();
      var shown = 0;
      items.forEach(function (it) {
        var txt = (it.textContent + ' ' + (it.getAttribute('data-kw') || '')).toLowerCase();
        var ok = !q || txt.indexOf(q) > -1;
        it.style.display = ok ? '' : 'none';
        if (ok) shown++;
      });
      items = items.filter(function (it) { return it.style.display !== 'none'; });
      sel = 0; items.forEach(function (it, i) { it.classList.toggle('sel', i === 0); });
      var empty = palette.querySelector('.palette-empty');
      if (empty) empty.style.display = shown ? 'none' : '';
    }
    [].forEach.call(document.querySelectorAll('[data-open-palette]'), function (b) {
      b.addEventListener('click', openPalette);
    });
    palette.addEventListener('click', function (e) { if (e.target === palette) closePalette(); });
    input.addEventListener('input', function () { filter(input.value); });
    window.addEventListener('keydown', function (e) {
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && document.activeElement === document.body)) {
        e.preventDefault(); palette.classList.contains('open') ? closePalette() : openPalette();
      }
      if (e.key === 'Escape') closePalette();
      if (!palette.classList.contains('open')) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        sel = (sel + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % Math.max(1, items.length);
        items.forEach(function (it, i) { it.classList.toggle('sel', i === sel); });
      }
      if (e.key === 'Enter' && items[sel]) { e.preventDefault(); items[sel].click(); }
    });
    items.forEach(function (it) {
      it.addEventListener('click', function () {
        var out = document.getElementById('palette-answer');
        if (out) { out.textContent = it.getAttribute('data-answer') || ''; out.hidden = false; }
        closePalette();
      });
    });
  }

  /* ---------------- the room toggle (trust page) ---------------- */
  var sw = document.querySelector('.switch');
  if (sw) {
    var scope = document.querySelector('.scope');
    [].forEach.call(sw.querySelectorAll('button'), function (b) {
      b.addEventListener('click', function () {
        [].forEach.call(sw.querySelectorAll('button'), function (x) { x.classList.toggle('on', x === b); });
        var on = b.getAttribute('data-scope') === 'on';
        scope.classList.remove('in');
        setTimeout(function () {
          [].forEach.call(scope.querySelectorAll('.row'), function (r, i) {
            var keep = on || r.getAttribute('data-keep') === '1';
            r.style.display = keep ? '' : 'none';
          });
          scope.classList.add('in');
        }, 220);
      });
    });
  }

  /* ---------------- soft page fade + smooth anchor ---------------- */
  [].forEach.call(document.querySelectorAll('a[href$=".html"]'), function (a) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || a.target === '_blank' || reduce) return;
      var url = a.getAttribute('href');
      if (url.indexOf('#') > -1) return;
      e.preventDefault();
      document.body.classList.add('page-leave');
      setTimeout(function () { location.href = url; }, 190);
    });
  });
  window.addEventListener('pageshow', function () { document.body.classList.remove('page-leave'); });
  [].forEach.call(document.querySelectorAll('a[href^="#"]'), function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href').slice(1);
      var t = id && document.getElementById(id);
      if (!t) return;
      e.preventDefault();
      var y = t.getBoundingClientRect().top + window.scrollY - 84;
      window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    });
  });
})();
