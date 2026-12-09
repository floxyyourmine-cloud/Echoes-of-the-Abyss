(function () {
  var nav = document.getElementById('menu');
  var toggle = document.querySelector('.menu-btn');
  var links = Array.prototype.slice.call(nav.querySelectorAll('a'));
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Fallback gambar: kalau file gagal dimuat (404/path salah), pakai placeholder
  var INLINE_PH = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1200"><rect width="900" height="1200" fill="#12121a"/>' +
    '<circle cx="450" cy="470" r="150" fill="#2a2a3a"/><path d="M150 1200c0-260 130-400 300-400s300 140 300 400z" fill="#2a2a3a"/></svg>');
  Array.prototype.forEach.call(document.querySelectorAll('img[data-fallback]'), function (img) {
    var useFallback = function () {
      if (img.dataset.fbTried === '2') return;
      if (img.dataset.fbTried === '1') {
        img.dataset.fbTried = '2';
        img.src = INLINE_PH;
      } else {
        img.dataset.fbTried = '1';
        img.src = img.getAttribute('data-fallback');
      }
      img.classList.add('is-fallback');
    };
    img.addEventListener('error', useFallback);
    if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) useFallback();
  });

  // Mobile menu
  toggle.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });
  links.forEach(function (a) {
    a.addEventListener('click', function () {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Project details toggle
  var btn = document.getElementById('details-btn');
  var panel = document.getElementById('details');
  btn.addEventListener('click', function () {
    var show = panel.hidden;
    panel.hidden = !show;
    btn.setAttribute('aria-expanded', show);
    btn.textContent = show ? 'Hide details' : 'Project details';
    if (typeof ScrollTrigger !== 'undefined') {
      ScrollTrigger.refresh();
    }
  });

  // Active nav indicator
  if ('IntersectionObserver' in window) {
    var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (a) {
            var on = a.getAttribute('href') === '#' + en.target.id;
            a.classList.toggle('active', on);
            if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
          });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { if (s) spy.observe(s); });
  }

  // Foto: lingkaran di sekitar cursor berubah ke versi ilustrasi (khusus mouse/trackpad)
  var pWrap = document.getElementById('portrait-wrap');
  if (pWrap && window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var movePeek = function (e) {
      var r = pWrap.getBoundingClientRect();
      var sx = pWrap.offsetWidth / r.width, sy = pWrap.offsetHeight / r.height;
      pWrap.style.setProperty('--mx', ((e.clientX - r.left) * sx) + 'px');
      pWrap.style.setProperty('--my', ((e.clientY - r.top) * sy) + 'px');
    };
    pWrap.addEventListener('pointerenter', function (e) {
      if (e.pointerType === 'touch') return;
      movePeek(e);
      pWrap.classList.add('peek');
    });
    pWrap.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'touch') movePeek(e);
    });
    pWrap.addEventListener('pointerleave', function () { pWrap.classList.remove('peek'); });
  }

  // Skill bars: isi bar saat terlihat di layar
  var skillBars = document.querySelector('.skill-bars');
  if (skillBars && !reduceMotion && 'IntersectionObserver' in window) {
    skillBars.classList.add('armed');
    var barObs = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) {
        skillBars.classList.add('in');
        barObs.disconnect();
      }
    }, { threshold: 0.3 });
    barObs.observe(skillBars);
  }

  var preloader = document.getElementById('preloader');
  var heroReveal = null;
  var pendingHeadings = [];
  if (reduceMotion) {
    if (preloader) preloader.classList.add('done');
    return;
  }

  // Lenis smooth scroll
  var lenis = null;
  if (typeof Lenis !== 'undefined') {
    lenis = new Lenis({
      duration: 1.15,
      easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
      smoothWheel: true
    });

    // Smooth anchor navigation via Lenis
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener('click', function (e) {
        var id = anchor.getAttribute('href');
        if (!id || id === '#') return;
        var target = document.querySelector(id);
        if (target) {
          e.preventDefault();
          lenis.scrollTo(target, { offset: -64 });
        }
      });
    });
  }

  // GSAP + ScrollTrigger: word-by-word heading reveal
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);

    if (lenis) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (time) {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    }

    function splitHeadingWords(el) {
      var text = el.textContent.trim();
      el.setAttribute('aria-label', text);
      var words = text.split(/\s+/);
      el.textContent = '';
      words.forEach(function (word, idx) {
        var wrap = document.createElement('span');
        wrap.className = 'word-wrap';
        wrap.setAttribute('aria-hidden', 'true');

        var inner = document.createElement('span');
        inner.className = 'word';
        inner.textContent = word;

        wrap.appendChild(inner);
        el.appendChild(wrap);
        if (idx < words.length - 1) {
          el.appendChild(document.createTextNode(' '));
        }
      });
      return el.querySelectorAll('.word');
    }

    heroReveal = runHeroReveal;
    function runHeroReveal() {
      var h1Words = document.querySelectorAll('h1 .word');
      if (!h1Words.length) return;
      gsap.fromTo(h1Words,
        { yPercent: 110, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.06 }
      );
    }

    document.querySelectorAll('h1, h2, h3').forEach(function (heading) {
      var wordEls = splitHeadingWords(heading);
      if (!wordEls.length) return;
      // Kata disembunyikan dulu; animasinya baru dimulai setelah loading selesai
      if (preloader) gsap.set(wordEls, { yPercent: 110, opacity: 0 });
      if (heading.tagName === 'H1') {
        if (!preloader) runHeroReveal();
      } else {
        pendingHeadings.push(heading);
      }
    });
  } else if (lenis) {
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  // Pasang animasi heading (scroll reveal) - dipanggil setelah loading selesai
  function armHeadings() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    pendingHeadings.forEach(function (h) {
      var w = h.querySelectorAll('.word');
      if (!w.length) return;
      gsap.fromTo(w,
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0, opacity: 1, duration: 0.65, ease: 'power3.out', stagger: 0.055,
          scrollTrigger: { trigger: h, start: 'top 86%', once: true }
        }
      );
    });
    pendingHeadings = [];
  }

  // Preloader: cosmic loading (tetesan air & riak, scramble teks, hitung 1 -> 100%, lalu terbuka seperti riak)
  function runPreloader(root, done) {
    var CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&@$*+<>/';
    var layers = [].slice.call(root.querySelectorAll('.pl-title span'));
    var numEl = document.getElementById('preloader-count');
    var fillEl = document.getElementById('preloader-fill');
    var stEl = document.getElementById('pl-status');
    var kickEl = document.getElementById('pl-kicker');
    var cv = document.getElementById('pl-canvas');
    var ctx = cv && cv.getContext ? cv.getContext('2d') : null;
    var finished = false, running = true, prog = 0, spawning = true;
    var W = 0, H = 0, cx = 0, cy = 0, maxR = 1, stars = [], drops = [], ripples = [], nextDrop = 0;
    var TAU = Math.PI * 2;

    function rnd() { return CH.charAt(Math.floor(Math.random() * CH.length)); }
    function pad(n) { return String(n).padStart(3, '0'); }
    function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

    // Latar: tetesan air jatuh lalu membentuk riak lingkaran, makin sering seiring progres
    function sizeCanvas() {
      if (!ctx) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx = W / 2; cy = H / 2;
      maxR = Math.sqrt(cx * cx + cy * cy);
      var n = W < 700 ? 45 : 90;
      stars = [];
      for (var i = 0; i < n; i++) {
        stars.push({
          x: Math.random() * W, y: Math.random() * H,
          r: Math.random() * 1.1 + 0.3,
          p: Math.random() * TAU, sp: Math.random() * 0.002 + 0.0008
        });
      }
    }
    function addRipple(x, y, big, delay) {
      ripples.push({
        x: x, y: y, r: 0, big: !!big,
        max: big ? maxR * 1.05 : 70 + Math.random() * 100,
        sp: big ? 9 : 0.8 + Math.random() * 0.6,
        a: big ? 0.75 : 0.55,
        at: performance.now() + (delay || 0)
      });
    }
    function drawBg(now) {
      if (!running || !ctx) return;
      ctx.clearRect(0, 0, W, H);

      var glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR * 0.55);
      glow.addColorStop(0, 'rgba(200,215,255,' + (0.06 + prog * 0.1).toFixed(3) + ')');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      // debu bintang berkedip pelan
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var al = 0.12 + 0.35 * (0.5 + 0.5 * Math.sin(now * s.sp + s.p));
        ctx.fillStyle = 'rgba(255,255,255,' + al.toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill();
      }

      // tetesan baru
      if (spawning && now > nextDrop) {
        nextDrop = now + (900 - 650 * prog) * (0.7 + Math.random() * 0.6);
        drops.push({
          x: W * (0.1 + Math.random() * 0.8), y: -12, vy: 1,
          ty: H * (0.18 + Math.random() * 0.68)
        });
      }
      // tetesan jatuh
      for (var d = drops.length - 1; d >= 0; d--) {
        var dr = drops[d];
        dr.vy += 0.4; dr.y += dr.vy;
        if (dr.y >= dr.ty) {
          addRipple(dr.x, dr.ty, false);
          addRipple(dr.x, dr.ty, false, 160);
          drops.splice(d, 1);
          continue;
        }
        ctx.save();
        ctx.shadowColor = 'rgba(190,215,255,.9)'; ctx.shadowBlur = 10;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.ellipse(dr.x, dr.y, 2.4, 3.8, 0, 0, TAU); ctx.fill();
        ctx.restore();
      }
      // riak lingkaran
      for (var k = ripples.length - 1; k >= 0; k--) {
        var rp = ripples[k];
        if (now < rp.at) continue;
        rp.r += rp.sp;
        var p = rp.r / rp.max;
        if (p >= 1) { ripples.splice(k, 1); continue; }
        var alpha = rp.a * (1 - p) * (1 - p);
        for (var m = 0; m < 3; m++) {
          var rr = rp.r - m * (rp.big ? 26 : 9);
          if (rr <= 0) continue;
          ctx.strokeStyle = 'rgba(200,215,255,' + (alpha * (1 - m * 0.3)).toFixed(3) + ')';
          ctx.lineWidth = (rp.big ? 2 : 1.4) - m * 0.3;
          ctx.beginPath(); ctx.arc(rp.x, rp.y, rr, 0, TAU); ctx.stroke();
        }
      }
      requestAnimationFrame(drawBg);
    }

    function scramble(els, text, dur, cb) {
      els = [].concat(els);
      var t0 = performance.now(), last = 0;
      function step(now) {
        var p = Math.min(Math.max((now - t0) / dur, 0), 1);
        var reveal = Math.floor(p * text.length);
        if (now - last > 45 || p >= 1) {
          last = now;
          var out = '';
          for (var i = 0; i < text.length; i++) {
            var c = text.charAt(i);
            out += (c === ' ' || i < reveal) ? c : rnd();
          }
          els.forEach(function (e) { e.textContent = out; });
        }
        if (p < 1) requestAnimationFrame(step); else if (cb) cb();
      }
      requestAnimationFrame(step);
    }

    function finish() {
      if (finished) return;
      finished = true;
      spawning = false;
      root.classList.add('leave');
      done();
      setTimeout(function () {
        root.classList.add('done');
        running = false;
        window.removeEventListener('resize', sizeCanvas);
      }, 1000);
    }

    function complete() {
      root.classList.add('complete');
      spawning = false;
      addRipple(cx, cy, true, 0);
      addRipple(cx, cy, true, 260);
      addRipple(cx, cy, true, 520);
      scramble(layers, 'Complete', 800);
      scramble(stEl, 'Welcome to Portfolio Finza', 900);
      setTimeout(finish, 1500);
    }

    function count() {
      var DURATION = 2800, start = null, lastV = 0;
      function frame(ts) {
        if (start === null) start = ts;
        var t = Math.min((ts - start) / DURATION, 1);
        var v = Math.min(100, Math.max(1, Math.round(1 + ease(t) * 99)));
        prog = v / 100;
        if (v !== lastV) {
          lastV = v;
          if (numEl) numEl.textContent = pad(v);
          if (fillEl) fillEl.style.transform = 'scaleX(' + prog + ')';
        }
        if (t < 1) requestAnimationFrame(frame); else complete();
      }
      requestAnimationFrame(frame);
    }

    // Pengaman: apa pun yang terjadi, loading tidak menutupi halaman lebih dari 9 detik
    setTimeout(finish, 9000);

    sizeCanvas();
    nextDrop = performance.now() + 300;
    window.addEventListener('resize', sizeCanvas);
    requestAnimationFrame(drawBg);

    root.classList.add('ready');
    scramble(kickEl, 'Portfolio Finza', 900);
    scramble(layers, 'Loading', 1000, function () {
      root.classList.add('go');
      count();
    });
  }

  if (preloader) {
    document.body.classList.add('loading');
    if (lenis) lenis.stop();
    runPreloader(preloader, function () {
      // Loading selesai: baru sekarang halaman dirender & semua animasinya dimulai
      document.body.classList.remove('loading');
      document.body.classList.add('page-in');
      startPage();
      if (lenis) lenis.start();
      setTimeout(function () {
        document.body.classList.remove('page-in');
        armHeadings();
        if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
      }, 1600);
      setTimeout(function () { if (heroReveal) heroReveal(); }, 450);
    });
  }

  // Semua animasi halaman (Motion, Vanta, bintang, Rough Notation, Lottie) dimulai lewat startPage()
  function startPage() {
    // Motion: card entrance & hover animations
    if (typeof Motion !== 'undefined') {
      var animate = Motion.animate;
      var inView = Motion.inView;
      var stagger = Motion.stagger;

      // Card entrance animations
      document.querySelectorAll('.project').forEach(function (card) {
        card.style.opacity = '0';
        inView(card, function () {
          animate(card, { opacity: [0, 1], y: [24, 0] }, { duration: 0.6, easing: [0.22, 1, 0.36, 1] });
        }, { amount: 0.15 });
      });

      ['.log', '.contacts', '.skills-grid'].forEach(function (listSel) {
        var list = document.querySelector(listSel);
        if (!list) return;
        var items = list.querySelectorAll('li, .skill-card');
        if (!items.length) return;
        items.forEach(function (item) { item.style.opacity = '0'; });
        inView(list, function () {
          animate(items, { opacity: [0, 1], y: [14, 0] }, { duration: 0.45, delay: stagger(0.06), easing: [0.22, 1, 0.36, 1] });
        }, { amount: 0.2 });
      });

      document.querySelectorAll('.skill-card').forEach(function (card) {
        card.addEventListener('mouseenter', function () {
          animate(card, { y: -3 }, { duration: 0.2, easing: 'ease-out' });
        });
        card.addEventListener('mouseleave', function () {
          animate(card, { y: 0 }, { duration: 0.2, easing: 'ease-out' });
        });
      });

      // Hover animations using Motion.animate
      document.querySelectorAll('.project').forEach(function (card) {
        var img = card.querySelector('.shot img');
        card.addEventListener('mouseenter', function () {
          animate(card, { y: -4 }, { duration: 0.25, easing: [0.22, 1, 0.36, 1] });
          if (img) animate(img, { scale: 1.03 }, { duration: 0.4, easing: [0.22, 1, 0.36, 1] });
        });
        card.addEventListener('mouseleave', function () {
          animate(card, { y: 0 }, { duration: 0.25, easing: [0.22, 1, 0.36, 1] });
          if (img) animate(img, { scale: 1 }, { duration: 0.4, easing: [0.22, 1, 0.36, 1] });
        });
      });

      document.querySelectorAll('.btn').forEach(function (button) {
        button.addEventListener('mouseenter', function () {
          animate(button, { scale: 1.02, y: -1 }, { duration: 0.18, easing: 'ease-out' });
        });
        button.addEventListener('mouseleave', function () {
          animate(button, { scale: 1, y: 0 }, { duration: 0.18, easing: 'ease-out' });
        });
      });

      document.querySelectorAll('.log li, .contacts li').forEach(function (item) {
        item.addEventListener('mouseenter', function () {
          animate(item, { x: 4 }, { duration: 0.2, easing: 'ease-out' });
        });
        item.addEventListener('mouseleave', function () {
          animate(item, { x: 0 }, { duration: 0.2, easing: 'ease-out' });
        });
      });
    }

    // Vanta.js FOG deep-space nebula background
    if (typeof VANTA !== 'undefined' && VANTA.FOG) {
      try {
        VANTA.FOG({
          el: '#vanta-bg',
          mouseControls: true,
          touchControls: true,
          gyroControls: false,
          minHeight: 200,
          minWidth: 200,
          highlightColor: 0x36363e,
          midtoneColor: 0x1a1a20,
          lowlightColor: 0x0a0a0d,
          baseColor: 0x040406,
          blurFactor: 0.65,
          speed: 0.9,
          zoom: 1.1
        });
      } catch (e) { }
    }

    // Twinkling cosmic starfield overlay
    var starCanvas = document.getElementById('starfield');
    if (starCanvas && starCanvas.getContext) {
      var sctx = starCanvas.getContext('2d');
      var stars = [];
      var starCount = 150;

      function resizeStars() {
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        starCanvas.width = window.innerWidth * dpr;
        starCanvas.height = window.innerHeight * dpr;
        sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        stars = [];
        for (var i = 0; i < starCount; i++) {
          stars.push({
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            r: Math.random() * 1.4 + 0.35,
            a: Math.random() * 0.7 + 0.2,
            speed: Math.random() * 0.015 + 0.004,
            phase: Math.random() * Math.PI * 2,
            drift: Math.random() * 0.08 + 0.02,
            tint: i % 5 === 0 ? '212,212,216' : '255,255,255'
          });
        }
      }

      function drawStars(t) {
        sctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        for (var i = 0; i < stars.length; i++) {
          var st = stars[i];
          st.y -= st.drift;
          if (st.y < -4) st.y = window.innerHeight + 4;
          var alpha = st.a * (0.55 + 0.45 * Math.sin(t * st.speed + st.phase));
          sctx.beginPath();
          sctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
          sctx.fillStyle = 'rgba(' + st.tint + ',' + alpha.toFixed(3) + ')';
          sctx.fill();
        }
        requestAnimationFrame(drawStars);
      }

      resizeStars();
      window.addEventListener('resize', resizeStars);
      requestAnimationFrame(drawStars);
    }

    // Rough Notation word highlights on scroll
    if (typeof RoughNotation !== 'undefined' && 'IntersectionObserver' in window) {
      var rnObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var el = entry.target;
            var type = el.getAttribute('data-rn') || 'highlight';
            var color = el.getAttribute('data-color') || 'rgba(75, 58, 120, 0.16)';
            var annotation = RoughNotation.annotate(el, {
              type: type,
              color: color,
              strokeWidth: 2,
              padding: [2, 5],
              animationDuration: 900,
              multiline: true
            });
            annotation.show();
            rnObserver.unobserve(el);
          }
        });
      }, { threshold: 0.4 });

      document.querySelectorAll('.rn-target').forEach(function (el) {
        rnObserver.observe(el);
      });
    }

    // Lottie animation in Featured Project section (slow loop)
    var lottieEl = document.getElementById('lottie-feature');
    if (lottieEl && typeof lottie !== 'undefined') {
      var featureAnimData = {
        v: '5.7.4',
        fr: 30,
        ip: 0,
        op: 120,
        w: 100,
        h: 100,
        nm: 'AbyssPulse',
        ddd: 0,
        assets: [],
        layers: [
          {
            ddd: 0,
            ind: 1,
            ty: 4,
            nm: 'OuterDiamond',
            sr: 1,
            ks: {
              o: { a: 0, k: 90 },
              r: { a: 1, k: [{ i: { x: [0.667], y: [1] }, o: { x: [0.333], y: [0] }, t: 0, s: [0], e: [360] }, { t: 120, s: [360] }] },
              p: { a: 0, k: [50, 50, 0] },
              a: { a: 0, k: [0, 0, 0] },
              s: { a: 0, k: [100, 100, 100] }
            },
            shapes: [
              {
                ty: 'gr',
                it: [
                  {
                    ty: 'rc',
                    d: 1,
                    s: { a: 0, k: [48, 48] },
                    p: { a: 0, k: [0, 0] },
                    r: { a: 0, k: 8 }
                  },
                  {
                    ty: 'st',
                    c: { a: 0, k: [1, 1, 1, 1] },
                    o: { a: 0, k: 100 },
                    w: { a: 0, k: 5 }
                  },
                  {
                    ty: 'tr',
                    p: { a: 0, k: [0, 0] },
                    a: { a: 0, k: [0, 0] },
                    s: { a: 0, k: [100, 100] },
                    r: { a: 0, k: 0 },
                    o: { a: 0, k: 100 }
                  }
                ]
              }
            ],
            ip: 0,
            op: 120,
            st: 0
          },
          {
            ddd: 0,
            ind: 2,
            ty: 4,
            nm: 'InnerCore',
            sr: 1,
            ks: {
              o: { a: 1, k: [{ i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] }, t: 0, s: [55], e: [100] }, { i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] }, t: 60, s: [100], e: [55] }, { t: 120, s: [55] }] },
              r: { a: 1, k: [{ i: { x: [0.667], y: [1] }, o: { x: [0.333], y: [0] }, t: 0, s: [45], e: [-135] }, { t: 120, s: [-135] }] },
              p: { a: 0, k: [50, 50, 0] },
              a: { a: 0, k: [0, 0, 0] },
              s: { a: 0, k: [100, 100, 100] }
            },
            shapes: [
              {
                ty: 'gr',
                it: [
                  {
                    ty: 'rc',
                    d: 1,
                    s: { a: 0, k: [22, 22] },
                    p: { a: 0, k: [0, 0] },
                    r: { a: 0, k: 4 }
                  },
                  {
                    ty: 'fl',
                    c: { a: 0, k: [1, 1, 1, 1] },
                    o: { a: 0, k: 100 }
                  },
                  {
                    ty: 'tr',
                    p: { a: 0, k: [0, 0] },
                    a: { a: 0, k: [0, 0] },
                    s: { a: 0, k: [100, 100] },
                    r: { a: 0, k: 0 },
                    o: { a: 0, k: 100 }
                  }
                ]
              }
            ],
            ip: 0,
            op: 120,
            st: 0
          }
        ]
      };

      var featureLottie = lottie.loadAnimation({
        container: lottieEl,
        renderer: 'svg',
        loop: true,
        autoplay: true,
        animationData: featureAnimData
      });
      featureLottie.setSpeed(0.45);
    }
  }

  if (!preloader) { startPage(); armHeadings(); }
})();