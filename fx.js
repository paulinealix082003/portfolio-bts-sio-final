/* fx.js – une ambiance Frutiger Aero différente par page.
   La scène est choisie par l'attribut data-fx de la balise <body>. */
(function () {
  'use strict';
  var TAU = Math.PI * 2;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  function R(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ===== Éléments de page (indépendants du canvas) ===== */

  // Bouton clair / sombre (le choix est mémorisé dans le navigateur)
  var root = document.documentElement, tbtn = document.querySelector('.theme');
  function syncTheme() {
    var dark = root.getAttribute('data-theme') === 'dark';
    if (tbtn) {
      tbtn.setAttribute('aria-pressed', dark ? 'true' : 'false');
      tbtn.setAttribute('aria-label', dark ? 'Mode clair' : 'Mode sombre');
    }
  }
  if (tbtn) tbtn.addEventListener('click', function () {
    var dark = root.getAttribute('data-theme') !== 'dark';
    if (dark) root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
    syncTheme();
  });
  syncTheme();

  // Compétences : les pastilles apparaissent l'une après l'autre
  [].forEach.call(document.querySelectorAll('.lg'), function (el, i) {
    el.style.setProperty('--i', i);
  });

  /* ===== Canvas ===== */
  var canvas = document.getElementById('fx');
  var name = document.body.getAttribute('data-fx');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var W = 0, H = 0, T = 0, scene = null;

  function setSize(force) {
    var w = window.innerWidth, h = window.innerHeight;
    if (!force && w === W && Math.abs(h - H) < 150) return false;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = w; H = h;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return true;
  }

  /* ---------- ACCUEIL : bulles brillantes à éclater ---------- */
  function bubbles() {
    var list = [], bits = [], mouse = { x: -999, y: -999 };
    var sp = { a: sprite('24,153,253'), g: sprite('99,200,2') };

    function sprite(c) {
      var s = document.createElement('canvas'); s.width = s.height = 160;
      var g = s.getContext('2d');
      var rg = g.createRadialGradient(80, 80, 0, 80, 80, 76);
      rg.addColorStop(0, 'rgba(' + c + ',.05)');
      rg.addColorStop(0.7, 'rgba(' + c + ',.14)');
      rg.addColorStop(1, 'rgba(' + c + ',.4)');
      g.fillStyle = rg; g.beginPath(); g.arc(80, 80, 76, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3;
      g.beginPath(); g.arc(80, 80, 75, 0, TAU); g.stroke();
      // reflets irisés comme sur la photo de profil
      ['255,150,220', '255,230,120', '120,255,210'].forEach(function (c2, k) {
        g.strokeStyle = 'rgba(' + c2 + ',.45)'; g.lineWidth = 4;
        g.beginPath(); g.arc(80, 80, 70, 0.5 + k * 2.1, 1.5 + k * 2.1); g.stroke();
      });
      g.save(); g.translate(52, 40); g.rotate(-0.5);
      var hg = g.createLinearGradient(0, -18, 0, 18);
      hg.addColorStop(0, 'rgba(255,255,255,.95)'); hg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = hg; g.beginPath(); g.ellipse(0, 0, 34, 17, 0, 0, TAU); g.fill();
      g.restore();
      var bg = g.createRadialGradient(110, 116, 0, 110, 116, 30);
      bg.addColorStop(0, 'rgba(255,255,255,.45)'); bg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = bg; g.beginPath(); g.arc(110, 116, 30, 0, TAU); g.fill();
      return s;
    }
    function make(y, temp, x, r) {
      r = r || 8 + Math.pow(Math.random(), 1.7) * 52;
      return { x: x === undefined ? R(0, W) : x, y: y, r: r, vy: R(14, 40) + (60 - r) * 0.5,
               ph: R(0, TAU), sw: R(0.4, 1), ix: 0, iy: 0,
               spr: Math.random() < 0.7 ? sp.a : sp.g, temp: !!temp };
    }
    function pop(b) {
      bits.push({ k: 'ring', x: b.x, y: b.y, r: b.r, t: 0, life: 0.5 });
      for (var j = 0; j < 9; j++) {
        var a = TAU * j / 9 + R(0, 0.5), s = R(70, 170);
        bits.push({ k: 'drop', x: b.x + Math.cos(a) * b.r * 0.8, y: b.y + Math.sin(a) * b.r * 0.8,
                    vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, r: R(1.5, 4), t: 0, life: R(0.5, 0.85) });
      }
    }
    return {
      init: function () {
        var n = Math.round(clamp(W * H / 65000, 8, 20));
        for (var i = 0; i < n; i++) list.push(make(R(0, H)));
      },
      update: function (dt) {
        var k = Math.pow(0.9, dt * 60), i, b;
        for (i = list.length - 1; i >= 0; i--) {
          b = list[i];
          b.y += -b.vy * dt + b.iy * dt;
          b.x += Math.sin(T * b.sw + b.ph) * 14 * dt + b.ix * dt;
          b.ix *= k; b.iy *= k;
          var dx = b.x - mouse.x, dy = b.y - mouse.y, d = Math.sqrt(dx * dx + dy * dy), lim = b.r + 120;
          if (d < lim && d > 0.1) {
            var f = (1 - d / lim) * 700 * dt;
            b.ix += dx / d * f; b.iy += dy / d * f;
          }
          if (b.x < -b.r * 2) b.x = W + b.r;
          if (b.x > W + b.r * 2) b.x = -b.r;
          if (b.y < -b.r * 2) {
            if (b.temp) list.splice(i, 1);
            else { b.y = H + b.r + R(0, 120); b.x = R(0, W); }
          }
        }
        for (i = bits.length - 1; i >= 0; i--) {
          b = bits[i]; b.t += dt;
          if (b.k === 'drop') { b.vy += 420 * dt; b.x += b.vx * dt; b.y += b.vy * dt; }
          if (b.t > b.life) bits.splice(i, 1);
        }
      },
      draw: function () {
        var i, b, p;
        ctx.globalAlpha = 0.92;
        for (i = 0; i < list.length; i++) {
          b = list[i]; ctx.drawImage(b.spr, b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
        }
        ctx.globalAlpha = 1;
        for (i = 0; i < bits.length; i++) {
          b = bits[i]; p = b.t / b.life;
          if (b.k === 'ring') {
            ctx.lineWidth = 3 * (1 - p) + 0.5;
            ctx.strokeStyle = 'rgba(255,255,255,' + (1 - p) * 0.9 + ')';
            ctx.beginPath(); ctx.arc(b.x, b.y, b.r * (1 + 0.6 * p), 0, TAU); ctx.stroke();
            ctx.strokeStyle = 'rgba(24,153,253,' + (1 - p) * 0.5 + ')';
            ctx.beginPath(); ctx.arc(b.x, b.y, b.r * (1 + 0.3 * p), 0, TAU); ctx.stroke();
          } else {
            ctx.fillStyle = 'rgba(160,232,255,' + (1 - p) * 0.8 + ')';
            ctx.strokeStyle = 'rgba(255,255,255,' + (1 - p) + ')'; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.fill(); ctx.stroke();
          }
        }
      },
      bind: function () {
        window.addEventListener('pointermove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; });
        window.addEventListener('pointerup', function (e) {
          if (e.pointerType === 'touch') { mouse.x = mouse.y = -999; }
        });
        document.documentElement.addEventListener('mouseleave', function () { mouse.x = mouse.y = -999; });
        window.addEventListener('pointerdown', function (e) {
          if (e.target.closest && e.target.closest('a,button,input,textarea')) return;
          var best = -1, i, b, d;
          for (i = 0; i < list.length; i++) {
            b = list[i]; d = Math.hypot(b.x - e.clientX, b.y - e.clientY);
            if (d < b.r && (best < 0 || b.r < list[best].r)) best = i;
          }
          if (best >= 0) {
            b = list[best]; pop(b);
            if (b.temp) list.splice(best, 1);
            else { b.y = H + b.r + R(0, 120); b.x = R(0, W); }
          } else if (list.length < 70) {
            for (i = 0; i < 3; i++) list.push(make(e.clientY, true, e.clientX + R(-20, 20), R(7, 16)));
          }
        });
      }
    };
  }

  /* ---------- PARCOURS : rayons de soleil sous l'eau ---------- */
  function rays() {
    var motes = [];
    return {
      init: function () {
        var n = Math.round(clamp(W * H / 30000, 16, 40));
        for (var i = 0; i < n; i++) motes.push({ x: R(0, W), y: R(0, H), r: R(1, 3.2), vy: R(6, 24), ph: R(0, TAU), a: R(0.3, 0.8) });
      },
      update: function (dt) {
        for (var i = 0; i < motes.length; i++) {
          var m = motes[i];
          m.y -= m.vy * dt; m.x += Math.sin(T * 0.5 + m.ph) * 6 * dt;
          if (m.y < -10) { m.y = H + 10; m.x = R(0, W); }
        }
      },
      draw: function () {
        var ox = W * 0.9, oy = -H * 0.15, len = Math.max(W, H) * 1.6, i, a, w, al, g;
        g = ctx.createRadialGradient(ox, oy, 0, ox, oy, H * 0.8);
        g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.35, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        for (i = 0; i < 9; i++) {
          a = 1.95 + (i - 4) * 0.12 + Math.sin(T * 0.25 + i * 1.3) * 0.035;
          w = 0.028 + 0.022 * (0.5 + 0.5 * Math.sin(T * 0.4 + i * 1.7));
          al = clamp(0.2 + 0.16 * Math.sin(T * 0.5 + i * 2.1), 0.05, 0.4);
          g = ctx.createLinearGradient(ox, oy, ox + Math.cos(a) * len * 0.7, oy + Math.sin(a) * len * 0.7);
          g.addColorStop(0, 'rgba(255,255,255,' + al + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(ox, oy);
          ctx.lineTo(ox + Math.cos(a - w) * len, oy + Math.sin(a - w) * len);
          ctx.lineTo(ox + Math.cos(a + w) * len, oy + Math.sin(a + w) * len);
          ctx.closePath(); ctx.fill();
        }
        for (i = 0; i < motes.length; i++) {
          var m = motes[i], t = m.a * (0.55 + 0.45 * Math.sin(T * 1.3 + m.ph));
          ctx.fillStyle = 'rgba(255,255,255,' + t * 0.25 + ')';
          ctx.beginPath(); ctx.arc(m.x, m.y, m.r * 3, 0, TAU); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,' + t + ')';
          ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, TAU); ctx.fill();
        }
      }
    };
  }

  /* ---------- COMPÉTENCES : prairie ensoleillée, ciel, bulles irisées ---------- */
  function meadow() {
    // PAINT = true redessine tout le paysage (ancienne version).
    // false : seuls soleil, bulles et scintillements passent devant le fond.
    var PAINT = false;
    var clouds = [], bubs = [], dew = [], daisies = [], blades = [[], [], []], cs = [], bs = [];
    var HL = [
      { y: 0.745, a: 8,  f: 0.0022, s: 0.06, c0: '#b9ee7e', c1: '#7fd35a' },
      { y: 0.835, a: 12, f: 0.0030, s: 0.08, c0: '#92e25c', c1: '#4cbc3e' },
      { y: 0.905, a: 10, f: 0.0040, s: 0.10, c0: '#74d746', c1: '#2f9f35' }
    ];
    var BLADE_COL = ['#2f9e34', '#4cc23c', '#8fe05a'];

    function cloudSprite(seed) {
      var cw = 460, ch = 190, c = document.createElement('canvas'), g, n = 9 + seed, i, f, r, x, y, rg, sh;
      c.width = cw; c.height = ch; g = c.getContext('2d');
      for (i = 0; i < n; i++) {
        f = i / (n - 1); r = 30 + Math.sin(f * Math.PI) * 38 + R(-6, 10);
        x = 40 + f * (cw - 80); y = ch - 46 - Math.sin(f * Math.PI) * 20 + R(-10, 8) - r * 0.3;
        rg = g.createRadialGradient(x - r * 0.2, y - r * 0.3, r * 0.1, x, y, r);
        rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.62, 'rgba(255,255,255,.96)'); rg.addColorStop(1, 'rgba(240,248,255,0)');
        g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
      }
      g.globalCompositeOperation = 'source-atop';
      sh = g.createLinearGradient(0, ch * 0.35, 0, ch - 30);
      sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(150,195,235,.55)');
      g.fillStyle = sh; g.fillRect(0, 0, cw, ch);
      return c;
    }
    function bubbleSprite(rot) {
      var S = 220, c = document.createElement('canvas'), g, m = S / 2, r = m - 6, i, a0, hg, bg, rg;
      var cols = ['255,110,190', '110,255,210', '255,225,110', '130,170,255'];
      c.width = c.height = S; g = c.getContext('2d');
      rg = g.createRadialGradient(m, m, r * 0.55, m, m, r);
      rg.addColorStop(0, 'rgba(255,255,255,0)'); rg.addColorStop(0.75, 'rgba(190,230,255,.07)');
      rg.addColorStop(0.93, 'rgba(150,210,255,.25)'); rg.addColorStop(1, 'rgba(255,255,255,.55)');
      g.fillStyle = rg; g.beginPath(); g.arc(m, m, r, 0, TAU); g.fill();
      g.lineWidth = r * 0.07;
      for (i = 0; i < 4; i++) { // irisation du savon
        a0 = rot + i * TAU / 4 + 0.3;
        g.strokeStyle = 'rgba(' + cols[i] + ',.38)'; g.beginPath(); g.arc(m, m, r * 0.9, a0, a0 + 1.1); g.stroke();
      }
      g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.beginPath(); g.arc(m, m, r, 0, TAU); g.stroke();
      g.save(); g.translate(m - r * 0.42, m - r * 0.5); g.rotate(-0.7);
      hg = g.createLinearGradient(0, -r * 0.2, 0, r * 0.2);
      hg.addColorStop(0, 'rgba(255,255,255,.95)'); hg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = hg; g.beginPath(); g.ellipse(0, 0, r * 0.3, r * 0.14, 0, 0, TAU); g.fill(); g.restore();
      bg = g.createRadialGradient(m + r * 0.4, m + r * 0.45, 0, m + r * 0.4, m + r * 0.45, r * 0.4);
      bg.addColorStop(0, 'rgba(255,255,255,.4)'); bg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = bg; g.beginPath(); g.arc(m + r * 0.4, m + r * 0.45, r * 0.4, 0, TAU); g.fill();
      return c;
    }
    function hy(L, x) {
      return H * L.y + Math.sin(x * L.f + T * L.s) * L.a + Math.sin(x * L.f * 2.3 - T * L.s * 1.4 + 1.7) * L.a * 0.4;
    }
    function hill(L) {
      var g = ctx.createLinearGradient(0, H * L.y - L.a, 0, H), x;
      g.addColorStop(0, L.c0); g.addColorStop(1, L.c1);
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, H);
      for (x = 0; x <= W + 16; x += 16) ctx.lineTo(x, hy(L, x));
      ctx.lineTo(W + 16, H); ctx.closePath(); ctx.fill();
    }
    function star(z) {
      ctx.beginPath(); ctx.moveTo(0, -z);
      ctx.quadraticCurveTo(z * 0.12, -z * 0.12, z, 0);
      ctx.quadraticCurveTo(z * 0.12, z * 0.12, 0, z);
      ctx.quadraticCurveTo(-z * 0.12, z * 0.12, -z, 0);
      ctx.quadraticCurveTo(-z * 0.12, -z * 0.12, 0, -z);
      ctx.fill();
    }
    function mkBubble(init) {
      var r = 10 + Math.pow(Math.random(), 1.8) * 70;
      return { x: R(0, W), y: init ? R(0, H) : H + r + R(0, 150), r: r, vy: R(10, 32) + (80 - r) * 0.15,
               ph: R(0, TAU), sw: R(0.3, 0.8), spr: bs[Math.floor(Math.random() * bs.length)] };
    }
    function drawDaisy(d) {
      var sc = clamp(H / 800, 0.7, 1.4), by = H * d.fy, len = d.len * sc, sw = Math.sin(T * 1.1 + d.ph) * 6 * sc;
      var x = d.fx * W, fx = x + sw, fy = by - len, r = d.r * sc, k, g;
      ctx.strokeStyle = '#38a83a'; ctx.lineWidth = 2 * sc;
      ctx.beginPath(); ctx.moveTo(x, by); ctx.quadraticCurveTo(x + sw * 0.2, by - len * 0.55, fx, fy); ctx.stroke();
      ctx.save(); ctx.translate(fx, fy); ctx.rotate(sw * 0.02 + d.rot);
      ctx.shadowColor = 'rgba(0,90,150,.4)'; ctx.shadowBlur = 4; ctx.fillStyle = '#fff';
      for (k = 0; k < 10; k++) { ctx.rotate(TAU / 10); ctx.beginPath(); ctx.ellipse(r * 0.58, 0, r * 0.5, r * 0.2, 0, 0, TAU); ctx.fill(); }
      ctx.shadowBlur = 0;
      g = ctx.createRadialGradient(-r * 0.08, -r * 0.08, 0, 0, 0, r * 0.34);
      g.addColorStop(0, '#fff59a'); g.addColorStop(1, '#f2b400');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 0.32, 0, TAU); ctx.fill();
      ctx.restore();
    }

    return {
      init: function () {
        var i, n;
        for (i = 0; i < 3; i++) cs.push(cloudSprite(i));
        for (i = 0; i < 4; i++) bs.push(bubbleSprite(i * 1.57));
        n = W < 600 ? 4 : 6;
        for (i = 0; i < n; i++) {
          var sc = R(0.6, 1.5);
          clouds.push({ spr: cs[i % 3], x: R(-200, W), y: R(0.03, 0.5) * H, sc: sc, v: R(4, 12) * sc });
        }
        n = Math.round(clamp(W * H / 60000, 6, 22));
        for (i = 0; i < n; i++) bubs.push(mkBubble(true));
        // herbe, pâquerettes, rosée
        n = Math.round(W / 8);
        for (i = 0; i < n; i++) blades[Math.floor(Math.random() * 3)].push({ fx: R(0, 1), fy: R(0.93, 1.02), h: R(26, 84), w: R(3, 6), ph: R(0, TAU) });
        n = Math.round(clamp(W / 90, 5, 14));
        for (i = 0; i < n; i++) daisies.push({ fx: R(0.03, 0.97), fy: R(0.93, 0.99), len: R(30, 64), r: R(8, 15), ph: R(0, TAU), rot: R(0, TAU) });
        for (i = 0; i < 12; i++) dew.push({ x: R(0, W), y: R(0.8, 0.98) * H, sz: R(5, 11), life: R(0, 3), dur: R(1.8, 3.5) });
      },
      update: function (dt) {
        var i, c, b, d;
        for (i = 0; i < clouds.length; i++) {
          c = clouds[i]; c.x += c.v * dt;
          if (c.x > W + 40) c.x = -460 * c.sc;
        }
        for (i = 0; i < bubs.length; i++) {
          b = bubs[i]; b.y -= b.vy * dt; b.x += Math.sin(T * b.sw + b.ph) * 12 * dt;
          if (b.y < -b.r * 2) bubs[i] = mkBubble(false);
        }
        for (i = 0; i < dew.length; i++) {
          d = dew[i]; d.life += dt;
          if (d.life > d.dur) { d.x = R(0, W); d.y = R(0.8, 0.98) * H; d.life = 0; d.dur = R(1.8, 3.5); }
        }
      },
      draw: function () {
        var sx = W * 0.13, sy = H * 0.1, i, k, g, c, b, t, sc = clamp(H / 800, 0.7, 1.4), x, by, hh, bend, grp;
        if (PAINT) {
        // ciel
        g = ctx.createLinearGradient(0, 0, 0, H * 0.74);
        g.addColorStop(0, '#1b78d8'); g.addColorStop(0.35, '#4aa9ee'); g.addColorStop(0.7, '#a9defa'); g.addColorStop(1, '#e3f6fd');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        }
        // soleil : halo et rayons en étoile
        g = ctx.createRadialGradient(sx, sy, 0, sx, sy, H * 0.75);
        g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.06, 'rgba(255,255,240,.9)');
        g.addColorStop(0.2, 'rgba(255,255,230,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        g = ctx.createRadialGradient(sx, sy, 0, sx, sy, H * 0.9);
        g.addColorStop(0, 'rgba(255,255,255,.38)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g; ctx.beginPath();
        for (i = 0; i < 14; i++) {
          var a = T * 0.015 + i * TAU / 14, len = H * (i % 2 ? 0.55 : 0.95), w = 0.018;
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + Math.cos(a - w) * len, sy + Math.sin(a - w) * len);
          ctx.lineTo(sx + Math.cos(a + w) * len, sy + Math.sin(a + w) * len);
          ctx.closePath();
        }
        ctx.fill();
        if (PAINT) {
        // nuages
        for (i = 0; i < clouds.length; i++) {
          c = clouds[i]; ctx.drawImage(c.spr, c.x, c.y, 460 * c.sc, 190 * c.sc);
        }
        }
        if (PAINT) {
        // collines et lac
        hill(HL[0]);
        var lx = W * 0.28, ly = H * 0.785, lrx = W * 0.2, lry = H * 0.028;
        g = ctx.createLinearGradient(0, ly - lry, 0, ly + lry);
        g.addColorStop(0, 'rgba(140,220,252,.95)'); g.addColorStop(1, 'rgba(60,160,235,.95)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(lx, ly, lrx, lry, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.ellipse(lx, ly - lry * 0.2, lrx * 0.8, lry * 0.35, 0, 0, TAU); ctx.fill();
        for (i = 0; i < 8; i++) {
          ctx.fillStyle = 'rgba(255,255,255,' + (0.25 + 0.3 * Math.sin(T * 1.5 + i * 1.3)) + ')';
          ctx.beginPath(); ctx.ellipse(lx + Math.sin(i * 1.9) * lrx * 0.75, ly + Math.cos(i * 2.7) * lry * 0.5, 9 + i, 1.6, 0, 0, TAU); ctx.fill();
        }
        hill(HL[1]); hill(HL[2]);
        }
        // bulles irisées
        for (i = 0; i < bubs.length; i++) {
          b = bubs[i]; ctx.drawImage(b.spr, b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
        }
        if (PAINT) {
        // herbe au premier plan
        var wind = Math.sin(T * 0.4);
        for (grp = 0; grp < 3; grp++) {
          ctx.fillStyle = BLADE_COL[grp]; ctx.beginPath();
          for (i = 0; i < blades[grp].length; i++) {
            t = blades[grp][i]; x = t.fx * W; by = H * t.fy; hh = t.h * sc;
            bend = Math.sin(T * 1.3 + x * 0.012 + t.ph) * hh * 0.2 + wind * hh * 0.1;
            ctx.moveTo(x - t.w / 2, by);
            ctx.quadraticCurveTo(x + bend * 0.15, by - hh * 0.6, x + bend, by - hh);
            ctx.quadraticCurveTo(x + bend * 0.15 + t.w * 0.4, by - hh * 0.55, x + t.w / 2, by);
          }
          ctx.fill();
        }
        for (i = 0; i < daisies.length; i++) drawDaisy(daisies[i]);
        }
        // gouttes de rosée qui scintillent
        ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(0,174,239,.9)'; ctx.shadowBlur = 8;
        for (i = 0; i < dew.length; i++) {
          t = dew[i]; k = Math.pow(Math.sin(Math.PI * t.life / t.dur), 2);
          if (k < 0.05) continue;
          ctx.save(); ctx.translate(t.x, t.y); ctx.globalAlpha = k; star(t.sz * k); ctx.restore();
        }
        ctx.shadowBlur = 0; ctx.globalAlpha = 1;
        // reflets d'objectif, partant du soleil
        var gc = ['120,220,255', '160,255,170', '255,255,255', '255,200,120'], gk = [0.35, 0.6, 0.95, 1.3], gr = [26, 44, 18, 60];
        for (i = 0; i < 4; i++) {
          var gx = sx + (W * 0.5 - sx) * gk[i], gy = sy + (H * 0.5 - sy) * gk[i];
          g = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr[i]);
          g.addColorStop(0, 'rgba(' + gc[i] + ',0)'); g.addColorStop(0.7, 'rgba(' + gc[i] + ',.1)');
          g.addColorStop(0.92, 'rgba(' + gc[i] + ',.2)'); g.addColorStop(1, 'rgba(' + gc[i] + ',0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(gx, gy, gr[i], 0, TAU); ctx.fill();
        }
      }
    };
  }

  /* ---------- CERTIFICATIONS : étoiles scintillantes et bokeh ---------- */
  function sparkles() {
    var sp = [], orbs = [], cols = ['255,255,255', '255,255,255', '160,232,255', '195,245,174'];
    function mk(init) {
      return { x: R(0, W), y: R(0, H), sz: R(7, 22), life: init ? R(0, 3) : 0, dur: R(2, 4.5),
               rot: R(-0.4, 0.4), c: cols[Math.floor(Math.random() * cols.length)] };
    }
    return {
      init: function () {
        var n = Math.round(clamp(W * H / 22000, 14, 36)), i;
        for (i = 0; i < n; i++) sp.push(mk(true));
        for (i = 0; i < 8; i++) orbs.push({ x: R(0, W), y: R(0, H), r: R(40, 110), vx: R(-8, 8), vy: R(-6, 6),
                                            c: i % 3 === 0 ? '63,200,58' : i % 3 === 1 ? '255,255,255' : '0,174,239', a: R(0.08, 0.16) });
      },
      update: function (dt) {
        var i, s, o;
        for (i = 0; i < sp.length; i++) { s = sp[i]; s.life += dt; if (s.life > s.dur) sp[i] = mk(false); }
        for (i = 0; i < orbs.length; i++) {
          o = orbs[i]; o.x += o.vx * dt; o.y += o.vy * dt;
          if (o.x < -o.r) o.x = W + o.r; if (o.x > W + o.r) o.x = -o.r;
          if (o.y < -o.r) o.y = H + o.r; if (o.y > H + o.r) o.y = -o.r;
        }
      },
      draw: function () {
        var i, o, s, g, p, k, z;
        for (i = 0; i < orbs.length; i++) {
          o = orbs[i];
          g = ctx.createRadialGradient(o.x - o.r * 0.3, o.y - o.r * 0.3, 0, o.x, o.y, o.r);
          g.addColorStop(0, 'rgba(255,255,255,' + o.a * 1.6 + ')');
          g.addColorStop(0.7, 'rgba(' + o.c + ',' + o.a * 0.5 + ')');
          g.addColorStop(1, 'rgba(' + o.c + ',' + o.a + ')');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, TAU); ctx.fill();
        }
        ctx.shadowColor = 'rgba(0,174,239,.8)'; ctx.shadowBlur = 10;
        for (i = 0; i < sp.length; i++) {
          s = sp[i]; p = s.life / s.dur; k = Math.pow(Math.sin(Math.PI * p), 2); z = s.sz * k;
          if (z < 0.5) continue;
          ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.rot + p * 0.8);
          ctx.fillStyle = 'rgba(' + s.c + ',' + (0.35 + 0.6 * k) + ')';
          ctx.beginPath(); ctx.moveTo(0, -z);
          ctx.quadraticCurveTo(z * 0.12, -z * 0.12, z, 0);
          ctx.quadraticCurveTo(z * 0.12, z * 0.12, 0, z);
          ctx.quadraticCurveTo(-z * 0.12, z * 0.12, -z, 0);
          ctx.quadraticCurveTo(-z * 0.12, -z * 0.12, 0, -z);
          ctx.fill(); ctx.restore();
        }
        ctx.shadowBlur = 0;
      }
    };
  }

  /* ===== Démarrage ===== */
  // Projets (aurora) et Contact (ripples) : pas d'animation, seulement le fond.
  var make = { bubbles: bubbles, rays: rays, meadow: meadow, sparkles: sparkles };
  setSize(true);
  scene = make[name] && make[name]();
  if (!scene) return;
  if (scene.init) scene.init();

  if (reduce) { // mouvement réduit : une image fixe, sans animation
    for (var i = 0; i < 60; i++) { T += 0.05; scene.update(0.05); }
    scene.draw();
    window.addEventListener('resize', function () {
      if (setSize()) { ctx.clearRect(0, 0, W, H); scene.draw(); }
    });
    return;
  }

  if (scene.bind) scene.bind();
  window.addEventListener('resize', function () { setSize(); });
  var last = 0;
  function frame(ts) {
    var dt = Math.min((ts - last) / 1000, 0.05) || 0.016;
    last = ts; T += dt;
    scene.update(dt);
    ctx.clearRect(0, 0, W, H);
    scene.draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();