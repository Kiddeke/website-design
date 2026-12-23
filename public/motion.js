/* Motion layer (BRAND.md §5, Motion). No libraries.
   Runs only when <html> has .motion, which head.html sets when the visitor has
   not asked for reduced motion. Without it every page is complete and static. */
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('motion')) return;

  var SVG = 'http://www.w3.org/2000/svg';
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var easeOut = function (t) { return 1 - Math.pow(1 - t, 3); };
  var token = function (name) { return getComputedStyle(root).getPropertyValue(name).trim(); };
  var svgEl = function (tag, attrs) {
    var el = document.createElementNS(SVG, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  };

  /* ---- Looping scenes: run on screen only, and stop for the Pause button ---- */
  var paused = false;
  try { paused = localStorage.getItem('fc-motion') === 'paused'; } catch (e) {}
  var scenes = [];
  var ticking = false;
  var last = 0;

  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    var busy = false;
    last = now;
    scenes.forEach(function (s) {
      if (!s.visible || ((paused || (s.resting && s.resting())) && !s.intro)) return;
      s.t += dt;
      s.intro = s.t < s.introLength;
      s.draw(s.t, dt);
      busy = true;
    });
    ticking = busy;
    if (busy) requestAnimationFrame(frame);
  }
  function wake() {
    scenes.forEach(function (s) {
      (s.loops || []).forEach(function (a) { if (s.visible && (!paused || s.resting)) a.play(); else a.pause(); });
    });
    if (ticking) return;
    ticking = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }
  function addScene(el, draw, introLength) {
    var s = { el: el, draw: draw, t: 0, visible: false, intro: introLength > 0, introLength: introLength || 0, loops: [] };
    scenes.push(s);
    new IntersectionObserver(function (entries) {
      s.visible = entries[entries.length - 1].isIntersecting;
      if (s.visible && s.enter) { s.enter(); s.enter = null; }
      wake();
    }).observe(el);
    return s;
  }
  function addPauseButton(figure) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'motion-toggle';
    var label = function () {
      btn.textContent = paused ? 'Play' : 'Pause';
      btn.setAttribute('aria-label', paused ? 'Play illustration motion' : 'Pause illustration motion');
    };
    btn.addEventListener('click', function () {
      paused = !paused;
      try { localStorage.setItem('fc-motion', paused ? 'paused' : 'playing'); } catch (e) {}
      label();
      wake();
    });
    label();
    var caption = figure.classList.contains('plate') && $('figcaption', figure);
    if (caption) caption.insertBefore(btn, caption.children[1] || null);
    else figure.appendChild(btn);
  }

  /* ---- 1. Homepage hero: the close study, live. Same curves as close-study.svg ---- */
  (function () {
    var fig = $('.study');
    var img = fig && $('img', fig);
    var canvas = document.createElement('canvas');
    var ctx = img && canvas.getContext('2d');
    if (!ctx) return;

    var W = 544, H = 610, N = 58, SEG = 32, K = SEG * 3 + 1;
    var base = new Float32Array(N * K), off = new Float32Array(N * K), vel = new Float32Array(N * K);
    var xs = new Float32Array(N * K), ys = new Float32Array(K), mid = new Float32Array(K);
    var bez = function (a, b, c, d, t) {
      var u = 1 - t;
      return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
    };
    var i, k;
    for (i = 0; i < N; i++) {
      var x0 = 58 + 7.228 * i, c2 = 536 - 6.035 * i, p1 = 457 - 4.947 * i, d2 = 40 + 3.719 * i, p2 = 112 + 3.088 * i;
      var X = [[x0, x0, c2, p1], [p1, 2 * p1 - c2, d2, p2], [p2, 2 * p2 - d2, 272, 272]];
      var Y = [[-4, 112, 118, 209], [209, 300, 318, 393], [393, 468, 489, 542]];
      for (k = 0; k < K; k++) {
        var s = Math.min(2, Math.floor(k / SEG)), t = (k - s * SEG) / SEG;
        base[i * K + k] = bez(X[s][0], X[s][1], X[s][2], X[s][3], t);
        ys[k] = bez(Y[s][0], Y[s][1], Y[s][2], Y[s][3], t);
        mid[k] += base[i * K + k] / N;
      }
    }
    function nearest(x, y) {
      var best = 1e9, at = 0;
      for (var n = 0; n < N * K; n++) {
        var d = Math.pow(base[n] - x, 2) + Math.pow(ys[n % K] - y, 2);
        if (d < best) { best = d; at = n; }
      }
      return at;
    }
    var pinA = nearest(171, 80), pinB = nearest(215.5, 310.7);

    var ink, brand, paper, rule, scale = 1;
    function resize() {
      var w = fig.clientWidth, dpr = Math.min(2, window.devicePixelRatio || 1);
      if (!w) return;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(w * H / W * dpr);
      scale = canvas.width / W;
      ink = ctx.createLinearGradient(0, 0, 0, 542);
      ink.addColorStop(0, token('--color-strand-top'));
      ink.addColorStop(0.42, token('--color-strand-mid'));
      ink.addColorStop(1, token('--color-strand-deep'));
      brand = token('--color-burgundy');
      paper = token('--color-paper');
      rule = token('--color-ink-soft');
    }

    var pointer = { x: -999, y: -999, dx: 0 };
    fig.addEventListener('pointermove', function (e) {
      var r = canvas.getBoundingClientRect();
      var x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
      if (pointer.x > -900) pointer.dx += x - pointer.x;
      pointer.x = x;
      pointer.y = y;
    });
    fig.addEventListener('pointerleave', function () { pointer.x = pointer.y = -999; pointer.dx = 0; });

    // Each strand is a plucked string: neighbors pull on each other, then it settles.
    function step() {
      var push = clamp(pointer.dx, -26, 26);
      pointer.dx *= 0.6;
      for (var i = 0; i < N; i++) {
        for (var k = 1; k < K - 1; k++) {
          var n = i * K + k, f = 0.2 * (off[n - 1] - 2 * off[n] + off[n + 1]) - 0.012 * off[n];
          if (push) {
            var dx = xs[n] - pointer.x, dy = ys[k] - pointer.y, d = dx * dx + dy * dy;
            if (d < 9000) f += push * 0.17 * Math.exp(-d / 1700);
          }
          vel[n] = (vel[n] + f) * 0.955;
        }
      }
      for (var m = 0; m < N * K; m++) off[m] += vel[m];
    }

    var posts = [], rings = [], nextPost = 0, acc = 0, INTRO = 2.1;
    function strandTo(i, from, to) {
      var a = Math.floor(from), b = Math.min(K - 1, to), n = i * K;
      ctx.beginPath();
      ctx.moveTo(xs[n + a], ys[a]);
      for (var k = a + 1; k <= b; k++) ctx.lineTo(xs[n + k], ys[k]);
      var fr = b - Math.floor(b), l = Math.floor(b);
      if (fr > 0 && l < K - 1) ctx.lineTo(xs[n + l] + (xs[n + l + 1] - xs[n + l]) * fr, ys[l] + (ys[l + 1] - ys[l]) * fr);
      ctx.stroke();
    }
    function dot(x, y, r) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 6.2832);
    }

    function draw(t, dt) {
      var i, k, n;
      acc = Math.min(acc + dt * 60, 3);
      while (acc >= 1) { step(); acc--; }

      for (k = 0; k < K; k++) {
        var calm = Math.sin(Math.PI * k / (K - 1));
        var turn = 1 + 0.13 * calm * Math.sin(t * 0.7 - k * 0.055);
        var drift = 7 * calm * Math.sin(t * 0.45 + k * 0.04);
        for (i = 0; i < N; i++) {
          n = i * K + k;
          xs[n] = mid[k] + (base[n] - mid[k]) * turn + drift + off[n];
        }
      }

      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.35;
      for (i = 0; i < N; i++) {
        var p = clamp((t - i * 0.012) / 1.45, 0, 1);
        if (p > 0) strandTo(i, 0, easeOut(p) * (K - 1));
      }

      var shown = clamp((t - 1.3) / 0.6, 0, 1);
      if (shown > 0) {
        ctx.globalAlpha = shown;
        ctx.strokeStyle = rule;
        ctx.lineWidth = 0.9;
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ctx.moveTo(32, 106); ctx.lineTo(145, 106); ctx.lineTo(xs[pinA], ys[pinA % K]);
        ctx.moveTo(xs[pinB], ys[pinB % K]); ctx.lineTo(506, ys[pinB % K]);
        ctx.moveTo(31, 542); ctx.lineTo(272, 542);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = brand;
        ctx.strokeStyle = paper;
        ctx.lineWidth = 1.5;
        dot(xs[pinA], ys[pinA % K], 4); ctx.fill(); ctx.stroke();
        dot(xs[pinB], ys[pinB % K], 4); ctx.fill(); ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Postings run down the strands and land in the group close.
      if (t > INTRO - 0.5 && t > nextPost) {
        posts.push({ i: Math.floor(Math.random() * N), s: 0, v: 0.26 + Math.random() * 0.12 });
        nextPost = t + 0.16 + Math.random() * 0.22;
      }
      ctx.lineCap = 'round';
      posts = posts.filter(function (q) {
        q.s += dt * q.v * (0.75 + q.s * 0.8);
        if (q.s >= 1) { rings.push({ t: 0 }); return false; }
        var at = q.s * (K - 1), l = Math.floor(at), f = at - l, m = q.i * K + l;
        ctx.strokeStyle = brand;
        ctx.lineWidth = 2.4;
        strandTo(q.i, Math.max(0, at - 4), at);
        dot(xs[m] + (xs[m + 1] - xs[m]) * f, ys[l] + (ys[l + 1] - ys[l]) * f, 3.4);
        ctx.fillStyle = brand;
        ctx.fill();
        ctx.strokeStyle = paper;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        return true;
      });
      ctx.lineCap = 'butt';

      var done = clamp((t - 1.5) / 0.5, 0, 1);
      if (done > 0) {
        ctx.strokeStyle = brand;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(272, 542); ctx.lineTo(272, 542 + 68 * easeOut(done)); ctx.stroke();
        rings = rings.filter(function (r) {
          r.t += dt / 1.1;
          if (r.t >= 1) return false;
          ctx.globalAlpha = 0.5 * (1 - r.t);
          ctx.lineWidth = 1.2;
          dot(272, 542, 11 + 24 * easeOut(r.t)); ctx.stroke();
          ctx.globalAlpha = 1;
          return true;
        });
        ctx.fillStyle = brand;
        ctx.lineWidth = 1;
        dot(272, 542, 6 * easeOut(done)); ctx.fill();
        dot(272, 542, 11 * easeOut(done)); ctx.stroke();
      }
    }

    canvas.setAttribute('aria-hidden', 'true');
    fig.insertBefore(canvas, img.nextSibling);
    resize();
    fig.classList.add('is-live');
    var scene = addScene(fig, draw, 2.6);
    window.addEventListener('resize', function () { resize(); if (scene.t) draw(scene.t, 0); });
    addPauseButton(fig);
  })();

  /* ---- 2. Interior plates: each engraving draws itself, then moves like its subject ---- */
  $$('svg.engraving').forEach(function (svg) {
    // Posters (offer-posters.html) draw once on arrival, then move only while pointed at
    var poster = svg.closest('.poster');
    var figure = poster || svg.parentNode;
    var entrances = [];
    var enter = function (el, frames, options) {
      var a = el.animate(frames, options);
      a.pause();
      entrances.push(a);
      return a;
    };
    var kids = Array.prototype.slice.call(svg.children);
    var plain = function (el) {
      return /^(path|ellipse|circle)$/.test(el.tagName) && !el.closest('defs') && !el.closest('[data-seat]') &&
        !el.hasAttribute('opacity') && !el.hasAttribute('stroke-dasharray') &&
        el.getAttribute('stroke') !== 'none' && !el.classList.contains('plate-paper');
    };
    var wrap = function (els) {
      var g = svgEl('g', {});
      els[0].parentNode.insertBefore(g, els[0]);
      els.forEach(function (el) { g.appendChild(el); });
      return g;
    };
    var set = function (el, v) { el.setAttribute('transform', v); };

    $$('g[transform^="translate"][transform*="rotate"]', svg).forEach(function (g) { g.setAttribute('data-seat', ''); });

    var lines = $$('path,ellipse,circle', svg).filter(plain);
    var strands = lines.filter(function (el) { return el.tagName === 'path'; });
    var rest = $$('text,use,circle,path', svg).filter(function (el) {
      return !el.closest('defs') && !el.closest('[data-seat]') && lines.indexOf(el) < 0 && !el.classList.contains('plate-paper');
    });

    // Draw in, strand by strand
    lines.forEach(function (el, i) {
      el.setAttribute('pathLength', '1');
      enter(el, [{ strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDasharray: '1 1', strokeDashoffset: 0 }], {
        duration: 1100, delay: 900 * i / lines.length, fill: 'backwards', easing: 'cubic-bezier(.3,0,.2,1)'
      }).onfinish = function () { el.removeAttribute('pathLength'); };
    });
    rest.forEach(function (el) {
      var to = getComputedStyle(el).opacity;
      enter(el, [{ opacity: 0 }, { opacity: to }], { duration: 600, delay: el.hasAttribute('opacity') ? 0 : el.getAttribute('href') === '#cube-slice' ? 150 : 1200, fill: 'backwards' });
    });

    // Postings along a set of paths
    function pulses(paths, count, ms) {
      var out = [];
      for (var n = 0; n < count && paths.length; n++) {
        var src = paths[Math.floor((n + 0.5) * paths.length / count)];
        var p = src.cloneNode(false);
        p.setAttribute('pathLength', '100');
        p.setAttribute('class', 'plate-pulse');
        src.parentNode.insertBefore(p, src.parentNode.querySelector('circle,text') || null);
        out.push(p.animate([{ strokeDashoffset: 6 }, { strokeDashoffset: -100 }], {
          duration: ms * (0.85 + 0.3 * ((n * 7) % 5) / 4), delay: 1900 + (n * 977) % ms, iterations: Infinity, fill: 'backwards', easing: 'cubic-bezier(.45,.1,.55,.9)'
        }));
      }
      return out;
    }

    var kind = svg.getAttribute('data-plate');
    var move = function () {}, loops = [];
    var groups = $$('g', svg);
    var hover = 0, hoverTo = 0, px = 0;
    var over = function () { hoverTo = 1; figure.classList.add('is-active'); wake(); };
    var out = function () { hoverTo = 0; px = 0; figure.classList.remove('is-active'); };
    figure.addEventListener('pointerenter', over);
    figure.addEventListener('pointerleave', out);
    if (poster) {
      poster.addEventListener('focus', over);
      poster.addEventListener('blur', out);
      // No pointer on touch screens: play for a few seconds as each poster passes mid-screen
      if (matchMedia('(hover: none)').matches) {
        var timer = 0;
        new IntersectionObserver(function (entries) {
          clearTimeout(timer);
          if (!entries[entries.length - 1].isIntersecting || paused) return out();
          over();
          timer = setTimeout(out, 4000);
        }, { rootMargin: '-42% 0px -42% 0px' }).observe(poster);
      }
    }
    figure.addEventListener('pointermove', function (e) {
      var r = svg.getBoundingClientRect();
      px = (e.clientX - r.left) / r.width * 2 - 1;
    });

    if (kind === 'consulting') {
      loops = [0, 1, 2].reduce(function (all, n) { return all.concat(pulses($$('path', groups[n]), 3, 3400)); }, []);
      var focus = function (n) {
        groups.forEach(function (g, i) { g.style.opacity = n < 0 || n === i ? '' : '.16'; });
      };
      groups.slice(0, 3).forEach(function (g) { g.classList.add('plate-route'); });
      $$('.edition-index a').forEach(function (a) {
        var n = ['#implement', '#optimize', '#rescue'].indexOf(a.getAttribute('href'));
        if (n < 0) return;
        ['pointerenter', 'focus'].forEach(function (ev) { a.addEventListener(ev, function () { focus(n); }); });
        ['pointerleave', 'blur'].forEach(function (ev) { a.addEventListener(ev, function () { focus(-1); }); });
      });
    }

    if (kind === 'rulewright') {
      loops = [0, 1, 2].reduce(function (all, n) { return all.concat(pulses($$('path', groups[n]), 3, 5200)); }, []);
    }

    if (kind === 'ai') {
      var inbound = strands.filter(function (p) { return /^M22 /.test(p.getAttribute('d')); });
      var outbound = strands.filter(function (p) { return /^M262 /.test(p.getAttribute('d')); });
      loops = pulses(inbound, 5, 2600).concat(pulses(outbound, 6, 2600));
      var gate = groups[0];
      move = function (t) { set(gate, 'rotate(' + 9 * Math.sin(t * 0.5) + ' 258 250)'); };
    }

    if (kind === 'onestream') {
      // Layers of the cube separate, and each callout travels with its layer
      var slabs = [kids.filter(function (k) { return k.tagName === 'g'; })[0]].concat(kids.filter(function (k) { return k.tagName === 'use'; }));
      var leader = kids.filter(function (k) { return k.tagName === 'path'; })[1];
      var dots = kids.filter(function (k) { return k.tagName === 'circle'; });
      var names = kids.filter(function (k) { return k.tagName === 'text'; });
      var parts = leader.getAttribute('d').split('M').filter(Boolean).map(function (d, n) {
        var p = leader.cloneNode(false);
        p.setAttribute('d', 'M' + d);
        leader.parentNode.insertBefore(p, leader);
        enter(p, [{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 1200, fill: 'backwards' });
        return [p, dots[n], names[n]];
      });
      leader.remove();
      var layers = [[slabs[2]].concat(parts[0]), [slabs[1]].concat(parts[1]), [slabs[0]].concat(parts[2])];
      move = function (t) {
        var open = easeOut(clamp((t - 0.15) / 1.6, 0, 1));
        var gap = -46 * (1 - open) + (6 + 5 * Math.sin(t * 0.9) + 11 * hover) * open;
        [-gap, 1.5 * Math.sin(t * 0.9 + 1), gap].forEach(function (y, n) {
          layers[n].forEach(function (el) { set(el, 'translate(0 ' + y.toFixed(2) + ')'); });
        });
      };
    }

    if (kind === 'partners') {
      move = function (t) {
        var a = 16 * Math.sin(t * 0.35) + 10 * hover * px;
        set(groups[1], 'rotate(' + a + ' 190 183)');
        set(groups[2], 'rotate(' + -a + ' 330 317)');
      };
    }

    if (kind === 'journal') {
      var petals = wrap(kids.filter(function (k) { return k.tagName === 'ellipse'; }));
      var core = $('g.plate-ink', svg), spin = 0;
      move = function (t, dt) {
        spin += dt * (5 + 16 * hover);
        set(petals, 'rotate(' + spin + ' 260 215)');
        set(core, 'rotate(' + -spin * 1.4 + ' 260 215)');
      };
    }

    if (kind === 'camber') {
      // Close-week load presses down and the arch takes it
      var arch = wrap(kids.filter(function (k) { return k.tagName === 'path' && plain(k); }));
      var arrows = $$('g.plate-ink path', svg).filter(function (p) { return /^M\d+ 48V/.test(p.getAttribute('d')); });
      move = function (t) {
        var load = 0;
        arrows.forEach(function (a, n) {
          var near = hover * Math.exp(-Math.pow((n - 3) / 3 - px, 2) * 6);
          var press = clamp(Math.pow(Math.max(0, Math.sin(t * 1.5 - Math.abs(n - 3) * 0.35)), 3) * 0.8 + near, 0, 1);
          load += press / arrows.length;
          set(a, 'translate(0 ' + (press * 13 - 4).toFixed(2) + ')');
        });
        set(arch, 'translate(0 ' + (381 * 0.045 * load).toFixed(2) + ') scale(1 ' + (1 - 0.045 * load).toFixed(4) + ')');
      };
    }

    if (kind === 'sounding-line') {
      // The plumb bob drops through the strata, then hangs and swings
      var rope = strands.filter(function (p) { return /^M236 54/.test(p.getAttribute('d')); })[0];
      var bob = $('g.plate-ink', svg);
      // Keep the rope behind the bob but in front of the strata it hangs through
      bob.parentNode.insertBefore(rope, bob);
      var swing = 0, speed = 0;
      move = function (t, dt) {
        var drop = easeOut(clamp((t - 0.7) / 1.7, 0, 1));
        speed += (-(swing - 5 * hover * px) * 7 - speed * 0.9 + 1.5 * Math.sin(t * 2.4)) * dt;
        swing += speed * dt;
        var turn = 'rotate(' + (-swing * drop).toFixed(3) + ' 260 54)';
        set(bob, turn + ' translate(0 ' + (-172 * (1 - drop)).toFixed(2) + ')');
        set(rope, turn + ' translate(0 54) scale(1 ' + (0.05 + 0.95 * drop).toFixed(4) + ') translate(0 -54)');
      };
    }

    if (kind === 'taper') {
      // A wave of scope runs down the taper; only the core stays lit
      var frames = kids.filter(function (k) { return k.tagName === 'path' && plain(k); }).slice(0, 47);
      var cube = $('g.plate-ink', svg);
      move = function (t) {
        var head = ((t * 0.34) % 1.35) * frames.length;
        frames.forEach(function (f, n) {
          var g = Math.exp(-Math.pow((n - head) / 4.5, 2));
          f.style.opacity = t < 2.2 ? '' : (0.5 + 0.5 * g).toFixed(3);
          set(f, 'translate(' + (g * 5).toFixed(2) + ' 0)');
        });
        var hit = Math.exp(-Math.pow((head - frames.length - 1) / 4, 2));
        set(cube, 'translate(' + (hit * 4).toFixed(2) + ' 0)');
      };
    }

    if (kind === 'cycle') {
      // A hand runs the close from day 1 to sign-off
      var hand = svgEl('path', { d: 'M260 170V46', 'stroke-width': '3', 'class': 'plate-ink' });
      var stops = [[0, 109], [81.5, 0], [163, 0], [244.5, 0], [325.8, 0]].map(function (s) { return s[0]; });
      var pins = $$('g.plate-ink circle[fill]', svg);
      var check = strands[strands.length - 1];
      var signed = false;
      $('g.plate-ink', svg).appendChild(hand);
      move = function (t) {
        var c = (t - 2) % 11, a = clamp(c / 8.5, 0, 1) * 326;
        hand.style.opacity = t < 2 ? 0 : clamp(Math.min(c * 3, (10.6 - c) * 2), 0, 1);
        set(hand, 'rotate(' + a.toFixed(2) + ' 260 250)');
        pins.forEach(function (p, n) {
          var d = t < 2 ? 99 : a - stops[n];
          p.setAttribute('r', (4 + (d >= 0 && d < 40 ? 4 * (1 - d / 40) : 0)).toFixed(2));
        });
        if (t > 2 && a >= 326 && !signed) {
          signed = true;
          check.setAttribute('pathLength', '1');
          check.animate([{ strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDasharray: '1 1', strokeDashoffset: 0 }], { duration: 500, easing: 'ease-out' })
            .onfinish = function () { check.removeAttribute('pathLength'); };
        }
        if (a < 300) signed = false;
      };
    }

    if (kind === 'first-chair') {
      // The room answers the lead: seats light in waves from the center chair
      var seats = $$('[data-seat]', svg).map(function (g, n) {
        var m = /translate\(([\d.]+) ([\d.]+)\)/.exec(g.getAttribute('transform'));
        enter(g, [{ opacity: 0 }, { opacity: 1 }], { duration: 350, delay: 500 + n * 16, fill: 'backwards' });
        return { box: g.firstElementChild, r: Math.hypot(m[1] - 260, m[2] - 284), a: Math.atan2(m[2] - 284, m[1] - 260) };
      });
      move = function (t) {
        var w = t < 2.6 ? -99 : ((t - 2.6) * 62) % 330 + 70;
        seats.forEach(function (s) {
          s.box.style.fill = Math.abs(s.r + 14 * Math.sin(s.a * 3) - w) < 19 ? 'currentColor' : '';
        });
      };
    }

    if (kind === 'missing') {
      var ghost = kids.filter(function (k) { return k.getAttribute('stroke-dasharray') === '5 5'; })[0];
      move = function (t) { ghost.style.strokeDashoffset = -t * 9; };
    }

    svg.classList.add('is-live');
    var scene = addScene(svg, function (t, dt) {
      hover += (hoverTo - hover) * Math.min(1, dt * 6);
      move(t, dt);
    }, 3);
    scene.loops = loops;
    scene.enter = function () { entrances.forEach(function (a) { a.play(); }); };
    move(0, 0);
    if (poster) scene.resting = function () { return !hoverTo && hover < 0.02; };
    else addPauseButton(figure);
  });

  /* ---- 3. One close: the hero's line runs down the page to the assessment button ---- */
  (function () {
    var main = $('#main'), hero = $('.close-hero'), band = $('#assessment');
    var button = band && $('.btn-primary', band);
    if (!hero || !button) return;

    var svg = svgEl('svg', { 'class': 'thread', 'aria-hidden': 'true' });
    var defs = svgEl('defs', {}), grad = svgEl('linearGradient', { id: 'thread-ink', gradientUnits: 'userSpaceOnUse', x1: 0, x2: 0, y1: 0 });
    ['thread-light', 'thread-light', 'thread-dark', 'thread-dark'].forEach(function (c, n) {
      grad.appendChild(svgEl('stop', { 'class': c, offset: n < 1 ? 0 : n > 2 ? 1 : 0.5 }));
    });
    var line = svgEl('path', { 'class': 'thread-line', stroke: 'url(#thread-ink)' });
    var tip = svgEl('circle', { 'class': 'thread-tip', r: 4 });
    defs.appendChild(grad);
    svg.appendChild(defs);
    svg.appendChild(line);
    main.appendChild(svg);

    var stops = $$('.close-hero ~ section .sheet-label').map(function (label) {
      var c = svgEl('g', { 'class': 'thread-stop' });
      c.appendChild(svgEl('path', {}));
      c.appendChild(svgEl('circle', { r: 4 }));
      svg.appendChild(c);
      return { label: label, el: c, y: 0 };
    });
    svg.appendChild(tip);

    var total = 0, pieces = [], drawn = 0, bandTop = 0, running = false;
    function layout() {
      var o = main.getBoundingClientRect(), h = main.offsetHeight, w = main.clientWidth;
      var fig = $('.study').getBoundingClientRect(), btn = button.getBoundingClientRect();
      var heroEnd = hero.getBoundingClientRect().bottom - o.top;
      var sx = fig.left - o.left + fig.width / 2, bx = btn.left - o.left, by = btn.top - o.top + btn.height / 2;
      var left = bandLeft(o), gx = Math.round(left - Math.min(28, left * 0.58)) + 0.5, r = Math.min(14, (left - gx) * 0.9);
      var ends = bx - gx > 40;
      heroEnd = Math.round(heroEnd) + 0.5;
      bandTop = band.getBoundingClientRect().top - o.top;
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      svg.style.height = h + 'px';
      grad.setAttribute('y2', h);
      grad.children[1].setAttribute('offset', bandTop / h);
      grad.children[2].setAttribute('offset', bandTop / h);
      line.setAttribute('d', 'M' + sx + ' ' + heroEnd + 'H' + (gx + r) + 'Q' + gx + ' ' + heroEnd + ' ' + gx + ' ' + (heroEnd + r) +
        'V' + (by - (ends ? r : 0)) + (ends ? 'Q' + gx + ' ' + by + ' ' + (gx + r) + ' ' + by + 'H' + (bx - 12) : ''));
      total = line.getTotalLength();
      // Sideways runs still need scroll distance, so map scroll to length piece by piece
      var first = sx - gx, lastRun = ends ? bx - 12 - gx : 0, turn = Math.min(170, first * 0.4);
      pieces = [[heroEnd, 0], [heroEnd + turn, first], [by, total - lastRun], [by + (ends ? 110 : 1), total]];
      stops.forEach(function (s) {
        var b = s.label.getBoundingClientRect();
        s.y = Math.round(b.top - o.top + parseFloat(getComputedStyle(s.label).paddingTop) + 9) + 0.5;
        s.at = first + (s.y - heroEnd);
        s.el.setAttribute('transform', 'translate(' + gx + ' ' + s.y + ')');
        s.el.classList.toggle('on-ink', s.y > bandTop);
        s.el.firstChild.setAttribute('d', 'M7 0H' + Math.max(7, left - gx - 8));
      });
      drawn = Math.min(drawn, total);
      kick();
    }
    function bandLeft(o) {
      var sheet = $('.sheet', band);
      return sheet.getBoundingClientRect().left - o.left + parseFloat(getComputedStyle(sheet).paddingLeft);
    }
    function goal() {
      var max = Math.max(1, root.scrollHeight - innerHeight), f = clamp(scrollY / max, 0, 1);
      var y = scrollY - main.offsetTop + innerHeight * (0.6 + 0.4 * f * f);
      if (y <= pieces[0][0]) return 0;
      for (var n = 1; n < pieces.length; n++) {
        var a = pieces[n - 1], b = pieces[n];
        if (y < b[0]) return a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]);
      }
      return total;
    }
    function render() {
      var to = goal(), d = to - drawn;
      drawn = Math.abs(d) < 0.5 ? to : drawn + d * 0.14;
      line.style.strokeDasharray = drawn + ' ' + (total + 10);
      line.style.visibility = tip.style.visibility = drawn > 0 ? 'visible' : 'hidden';
      var p = line.getPointAtLength(drawn);
      tip.setAttribute('cx', p.x);
      tip.setAttribute('cy', p.y);
      tip.classList.toggle('on-ink', p.y > bandTop);
      stops.forEach(function (s) { s.el.classList.toggle('is-passed', drawn >= s.at); });
      button.classList.toggle('is-reached', drawn > total - 2);
      running = drawn !== to;
      if (running) requestAnimationFrame(render);
    }
    function kick() {
      if (running || !total) return;
      running = true;
      requestAnimationFrame(render);
    }
    layout();
    new ResizeObserver(layout).observe(main);
    window.addEventListener('scroll', kick, { passive: true });
  })();

  /* ---- 4. On arrival: headings come into focus, rows post one by one, charts draw ---- */
  var groupsSeen = new Map(), waiting = [];
  var arrive = new IntersectionObserver(function (entries) {
    if (!entries.some(function (e) { return e.isIntersecting; })) return;
    // Include anything already scrolled past, so a jump down the page leaves no gaps
    waiting = waiting.filter(function (el) {
      if (el.getBoundingClientRect().top > innerHeight * 0.93) return true;
      arrive.unobserve(el);
      el.classList.add('is-in');
      return false;
    });
  }, { rootMargin: '0px 0px -7% 0px' });

  function watch(selector, cls, stagger) {
    $$(selector).forEach(function (el) {
      if (el.closest('.article') || el.getBoundingClientRect().top < innerHeight) return;
      var n = groupsSeen.get(el.parentNode) || 0;
      groupsSeen.set(el.parentNode, n + 1);
      if (stagger) el.style.setProperty('--arrive-delay', Math.min(n, 7) * stagger + 'ms');
      el.classList.add(cls);
      waiting.push(el);
      arrive.observe(el);
    });
  }
  watch('main h2', 'arrive-focus');
  watch('.product-view', 'arrive-focus');
  watch('.row-card, .poster, .ledger tr, .scope-summary dl > div, .sibling-offer, .rule-list > li', 'arrive-row', 80);
  watch('main div.grid.border-b:not(.bg-line), main ol > li.grid.border-b, main .border-t-2.border-ink.pt-5', 'arrive-row', 80);
  watch('.ai-scenarios article, .ai-index a, #pnl-panel tr, #close-panel tr, .basin-edition ~ section tr', 'arrive-row', 60);
  watch('.eyebrow', 'arrive-line');

  // Numbered steps and dated history: a line runs down the margin and checks off each row
  $$('.steps').forEach(function (list) {
    var line = document.createElement(list.tagName === 'OL' ? 'li' : 'i');
    var rows = Array.prototype.slice.call(list.children), queued = false;
    line.className = 'steps-line';
    line.setAttribute('aria-hidden', 'true');
    list.appendChild(line);
    var track = function () {
      queued = false;
      var r = list.getBoundingClientRect(), y = clamp(innerHeight * 0.68 - r.top, 0, r.height);
      line.style.transform = 'scaleY(' + (y / r.height).toFixed(4) + ')';
      rows.forEach(function (row) { row.classList.toggle('is-passed', y > row.offsetTop + 34); });
    };
    var queue = function () { if (!queued) { queued = true; requestAnimationFrame(track); } };
    list.classList.add('is-tracked');
    track();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
  });

  // Close calendar: three days play out once
  var cal = $('.cal');
  if (cal) {
    var now = document.createElement('i');
    now.className = 'cal-now';
    cal.appendChild(now);
    cal.classList.add('is-waiting');
    new IntersectionObserver(function (entries, io) {
      if (!entries[entries.length - 1].isIntersecting) return;
      io.disconnect();
      cal.classList.add('is-playing');
    }, { threshold: 0.55 }).observe(cal);
  }

  // OneStream calculation path: one balance walks from Local to Top
  var trace = $('.cons-trace');
  if (trace) {
    new IntersectionObserver(function (entries, io) {
      if (!entries[entries.length - 1].isIntersecting) return;
      io.disconnect();
      trace.classList.add('is-playing');
    }, { threshold: 0.6 }).observe(trace);
  }

  // Articles: the header rule fills as you read
  var article = $('.article'), header = $('body > header');
  if (article && header && !article.closest('.policy')) {
    var read = document.createElement('i');
    read.className = 'read-line';
    header.appendChild(read);
    var measure = function () {
      var r = article.getBoundingClientRect();
      read.style.transform = 'scaleX(' + clamp((header.offsetHeight - r.top) / Math.max(1, r.height - innerHeight * 0.7), 0, 1).toFixed(4) + ')';
    };
    measure();
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
  }

  // Executive dashboard: bars grow to their figures and the ring draws
  var once = function (el, fn) {
    if (!el) return;
    new IntersectionObserver(function (entries, io) {
      if (!entries[entries.length - 1].isIntersecting) return;
      io.disconnect();
      fn();
    }, { threshold: 0.3 }).observe(el);
  };
  var ease = 'cubic-bezier(.2,.7,.2,1)';
  once($('.report-plot'), function () {
    $('.report-plot path + path').animate([{ clipPath: 'inset(-30px 100% -30px 0)' }, { clipPath: 'inset(-30px 0 -30px 0)' }], { duration: 1400, easing: 'steps(22)' });
  });
  once($('#dept-panel'), function () {
    $$('#dept-panel div[style^="width"]').forEach(function (bar, n) {
      bar.style.transformOrigin = 'left';
      bar.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 1000, delay: n * 110, fill: 'backwards', easing: ease });
    });
  });
  once($('#segments-panel'), function () {
    $$('#segments-panel circle').forEach(function (c, n) {
      c.animate([{ strokeDasharray: '0 100' }, { strokeDasharray: c.getAttribute('stroke-dasharray') }], { duration: 800, delay: n * 160, fill: 'backwards', easing: ease });
    });
  });
})();
