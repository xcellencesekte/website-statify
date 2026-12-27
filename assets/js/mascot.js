/* Maskot Statify: satu modul untuk judul hero dan avatar diagnosis.
   Bentuk, warna, ekspresi, dan lompatan mengikuti "Maskot Statify.html".

   StatifyMascot.create(svg, opsi) → maskot hidup di dalam <svg> itu (digambar ke <g> pertama bila ada).
     opsi.expr   : 'idle' | 'happy' | 'think' | 'wow'  (ekspresi dasar)
     opsi.lift   : tinggi lompatan (default 420; avatar kecil pakai lebih rendah)
     opsi.splash : true untuk cipratan kuning saat melompat
   Hasilnya punya: set(expr), hop(n) lompat n kali, loop(true/false) lompat terus, talk(0–1) gerak bicara.
   "Kurangi gerakan": tidak melompat, hanya berganti ekspresi senang sebentar. */
(function () {
  var NS = 'http://www.w3.org/2000/svg', BLUE = '#2E6EE2', NAVY = '#0B1A4A', YEL = '#FCB040', GLOSS = '#7AA4F2';
  var W = 178, H = 178, TH = 72, SIG = 80, JUMP_MS = 1300;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var all = [], raf = 0, last = 0, uid = 0;

  function set(n, a) { for (var k in a) n.setAttribute(k, a[k]); return n; }
  function mk(tag, parent, a) { return set(parent.appendChild(document.createElementNS(NS, tag)), a || {}); }
  function clamp(v) { return Math.min(1, Math.max(0, v)); }
  function sstep(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function bellY(x, d, flap) {
    return TH * (1 - 0.45 * sstep((Math.abs(x) - 90) / (W - 90))) + H * Math.exp(-x * x / (2 * SIG * SIG)) -
      d * Math.exp(-x * x / (2 * 22 * 22)) + flap * sstep((Math.abs(x) - 130) / (W - 130));
  }

  function build(root, splash) {
    var g = {}, n = ++uid;
    g.sh = mk('ellipse', root, { fill: NAVY, opacity: 0.14 });
    g.m = mk('g', root);
    g.body = mk('path', g.m, { fill: BLUE, stroke: '#fff', 'stroke-width': 14, 'stroke-linejoin': 'round', 'paint-order': 'stroke' });
    g.gloss = mk('path', g.m, { fill: 'none', stroke: GLOSS, 'stroke-width': 12, 'stroke-linecap': 'round' });
    g.goo = mk('path', g.m, { fill: YEL, stroke: NAVY, 'stroke-width': 4, 'stroke-linejoin': 'round' });
    g.hole = mk('ellipse', g.m, { fill: NAVY });
    g.eyes = [0, 1].map(function (i) {
      var id = 'sm' + n + 'e' + i, e = mk('g', g.m), cp = mk('clipPath', e, { id: id });
      return {
        cr: mk('rect', cp), base: mk('rect', e, { fill: NAVY }),
        liq: mk('path', e, { fill: YEL, 'clip-path': 'url(#' + id + ')' }),
        shine: mk('ellipse', e, { fill: '#fff' }),
        arc: mk('path', e, { fill: 'none', stroke: NAVY, 'stroke-width': 11, 'stroke-linecap': 'round' })
      };
    });
    g.drops = splash ? [[-210, 240], [-150, 330], [-80, 280], [-30, 370], [40, 350], [100, 270], [160, 320], [220, 220]].map(function (v) {
      return { v: v, n: mk('circle', root, { fill: YEL, stroke: NAVY, 'stroke-width': 2 }) };
    }) : [];
    return g;
  }

  function pose(g, p) {
    var expr = p.expr || 'idle', think = expr === 'think', wow = expr === 'wow', happy = expr === 'happy', blink = expr === 'blink';
    var cx = think ? -14 : 0, gy = 0, sx = (p.sx || 1) * (wow ? 0.94 : 1), sy = (p.sy || 1) * (wow ? 1.08 : 1);
    var d = p.d || 0, rot = (p.rot || 0) + (think ? -6 : 0), lift = p.lift || 0, flap = p.flap || 0;
    var splash = p.splash == null ? -1 : p.splash, by = gy - lift;
    function P(x, y) { return (cx + x * sx).toFixed(1) + ' ' + (by + y * sy).toFixed(1); }

    var s = 'M' + P(-W, -bellY(-W, d, flap)), x;
    for (x = -W + 4; x <= W; x += 4) s += 'L' + P(x, -bellY(x, d, flap));
    var te = bellY(W, d, flap);
    s += 'C' + P(W + 26, -te + 6) + ' ' + P(W + 16, 6) + ' ' + P(W - 30, 8) + 'C' + P(W * 0.4, 16) + ' ' + P(-W * 0.4, 16) + ' ' +
      P(-W + 30, 8) + 'C' + P(-W - 16, 6) + ' ' + P(-W - 26, -te + 6) + ' ' + P(-W, -te) + 'Z';
    set(g.body, { d: s });
    set(g.hole, { cx: cx, cy: by + (-bellY(0, d, 0) + 6) * sy, rx: 12 * sx, ry: 4.5 * sy });

    var gl = '';
    for (x = -118; x <= -48; x += 5) gl += (gl ? 'L' : 'M') + P(x, -(bellY(x, d, flap) - 24));
    set(g.gloss, { d: gl, 'stroke-width': 12 * Math.min(sx, sy) });

    var GW = 60;
    function surf(x) { return -bellY(x, d, flap); }
    function cap(x, c, w, L) { var u = (x - c) / w; return Math.abs(u) < 1 ? L * Math.sqrt(1 - u * u) : 0; }
    function smax(v, k) { return Math.log(v.reduce(function (a, b) { return a + Math.exp(k * b); }, 0)) / k; }
    function thick(x) { return sstep((GW - Math.abs(x)) / 42) * smax([16, 14 + cap(x, 19, 13, 28), 14 + cap(x, -24, 12, 15)], 0.2); }
    var gd = '';
    for (x = -GW; x <= GW; x += 2) gd += (gd ? 'L' : 'M') + P(x, surf(x) - 5 * sstep((GW - Math.abs(x)) / 30));
    for (x = GW; x >= -GW; x -= 2) gd += 'L' + P(x, surf(x) + thick(x));
    set(g.goo, { d: gd + 'Z' });

    var look = think ? [12, -10] : wow ? [0, -4] : [0, 0];
    g.eyes.forEach(function (E, i) {
      var ew = (wow ? 46 : 36) * sx, eh = (blink ? 8 : wow ? 60 : 76) * sy;
      var ex = cx + ((i ? 46 : -46) + look[0]) * sx, ey = by + (-118 + look[1]) * sy + d * 0.35;
      E.base.style.display = happy ? 'none' : 'inline';
      E.liq.style.display = E.shine.style.display = happy || blink ? 'none' : 'inline';
      E.arc.style.display = happy ? 'inline' : 'none';
      if (happy) { set(E.arc, { d: 'M' + (ex - 20 * sx) + ' ' + (ey + 10) + 'Q' + ex + ' ' + (ey - 34 * sy) + ' ' + (ex + 20 * sx) + ' ' + (ey + 10) }); return; }
      var r = Math.min(ew, eh) / 2;
      [E.base, E.cr].forEach(function (n) { set(n, { x: ex - ew / 2, y: ey - eh / 2, width: ew, height: eh, rx: r, ry: r }); });
      var ly = ey + eh * (think ? 0.18 : 0.08);
      set(E.liq, { d: 'M' + (ex - ew) + ' ' + ly + 'Q' + (ex - ew / 4) + ' ' + (ly - 6) + ' ' + ex + ' ' + ly + 'T' + (ex + ew) + ' ' + ly + 'V' + (ey + eh) + 'H' + (ex - ew) + 'Z' });
      set(E.shine, { cx: ex - ew * 0.14, cy: ey - eh * 0.24, rx: ew * 0.17, ry: ew * 0.2 });
    });

    g.drops.forEach(function (o, i) {
      var a = splash;
      set(o.n, { cx: cx + o.v[0] * a, cy: by - (TH + H) * sy - o.v[1] * a * 0.55 + 400 * a * a, r: 5 + i % 3 * 2,
        opacity: a > 0 && a < 1 ? Math.min(1, (1 - a) * 3) : 0 });
    });
    set(g.m, { transform: 'rotate(' + rot.toFixed(1) + ' ' + cx + ' ' + (by - 90) + ')' });
    set(g.sh, { cx: cx, cy: gy + 16, rx: 190 * sx * (1 - lift / 600), ry: 10, opacity: 0.14 * (1 - lift / 700) });
  }

  /* Kunci lompatan: [waktu, skala x, skala y, lekuk atas, kibasan] */
  var K = [[0, 1, 1, 0, 0], [0.2, 1.2, 0.72, 40, -6], [0.32, 0.9, 1.16, 0, 8], [0.5, 1.02, 0.99, 0, 6], [0.68, 0.93, 1.08, 0, 2],
    [0.76, 1.22, 0.75, 28, -4], [0.86, 0.94, 1.07, 0, 0], [0.94, 1.04, 0.97, 6, 0], [1, 1, 1, 0, 0]];
  function lerp(t, i) {
    var n = 1; while (K[n][0] < t) n++;
    var a = K[n - 1], b = K[n], u = (t - a[0]) / (b[0] - a[0]); u = u * u * (3 - 2 * u);
    return a[i] + (b[i] - a[i]) * u;
  }

  function step(m, now, dt) {
    if (!reduce && (m.looping || m.hops > 0 || m.t > 0)) {
      m.t += dt / JUMP_MS;
      if (m.t >= 1) {
        m.dir = -m.dir;
        if (m.hops > 0) m.hops--;
        m.t = m.looping || m.hops > 0 ? m.t - 1 : 0;
      }
    }
    if (m.t > 0) {
      var t = m.t, u = clamp((t - 0.27) / 0.47), air = u > 0.05 && u < 0.95;
      pose(m.g, { sx: lerp(t, 1), sy: lerp(t, 2), d: lerp(t, 3), flap: lerp(t, 4), rot: m.dir * 10 * Math.sin(Math.PI * u),
        lift: m.lift * 4 * u * (1 - u), expr: air ? 'happy' : 'idle', splash: (t - 0.3) / 0.45 });
      return;
    }
    var e = now < m.happyUntil ? 'happy' : m.expr;
    if ((e === 'idle' || e === 'think') && (now + m.phase) % 4200 < 130) e = 'blink';
    pose(m.g, { sy: 1 + 0.015 * Math.sin((now + m.phase) / 600) + 0.05 * m.vol, expr: e });
  }

  function tick(now) {
    var dt = last ? Math.min(50, now - last) : 16; last = now;
    all = all.filter(function (m) { return m.svg.isConnected; });
    all.forEach(function (m) { if (m.visible) step(m, now, dt); });
    raf = all.length ? requestAnimationFrame(tick) : 0;
    if (!raf) last = 0;
  }
  function run() { if (!raf) raf = requestAnimationFrame(tick); }

  function create(svg, o) {
    o = o || {};
    var m = {
      svg: svg, g: build(svg.querySelector('g') || svg, !!o.splash), expr: o.expr || 'idle', lift: (o.lift == null ? 420 : o.lift) / 4,
      t: 0, dir: 1, hops: 0, looping: false, happyUntil: 0, phase: Math.random() * 4000, visible: true, vol: 0
    };
    m.set = function (expr) { m.expr = expr; };
    m.talk = function (v) { m.vol = v || 0; }; /* 0–1: badan mengembang mengikuti suara */
    m.hop = function (n) { if (reduce) m.happyUntil = performance.now() + 1200; else m.hops = Math.max(m.hops, n || 1); run(); };
    m.loop = function (on) { m.looping = !!on; if (on && reduce) m.happyUntil = Infinity; if (!on && reduce) m.happyUntil = 0; run(); };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { m.visible = en[0].isIntersecting; if (m.visible) run(); }).observe(svg);
    }
    pose(m.g, { expr: m.expr });
    all.push(m);
    run();
    return m;
  }
  window.StatifyMascot = { create: create };

  /* Judul hero beranda: lompat girang selama kursor/fokus di tombol CTA */
  var hero = document.getElementById('hero-mascot');
  if (hero) {
    var hm = create(hero, { splash: true });
    var cta = document.querySelector('.hero-cta [data-diag-open]');
    if (cta) {
      var on = function () { hm.loop(true); }, off = function () { hm.loop(false); };
      cta.addEventListener('pointerenter', on);
      cta.addEventListener('pointerleave', off);
      cta.addEventListener('focus', on);
      cta.addEventListener('blur', off);
    }
  }
})();
