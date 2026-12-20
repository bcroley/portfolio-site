/* Braxton Croley portfolio draft: telemetry canvas, scrubbed glass panel,
   pinned kinetic type with character scramble, perimeter telemetry. Local only: no network, no storage. */
(function () {
  'use strict';

  var CYAN = '56,189,248';
  var EM = '52,211,153';
  var AMBER = '245,158,11';
  var CORAL = '251,113,133';
  var BG = '7,11,18';
  var MONO = "'JetBrains Mono', ui-monospace, monospace";
  var reduceMq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var reduced = function () { return !!reduceMq.matches; };

  function mulberry(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function padN(n, w) { n = String(Math.max(0, Math.round(n))); while (n.length < w) n = '0' + n; return n; }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  /* ---------- glow sprites (pre-rendered, cheap to stamp every frame) ---------- */
  var sprites = {};
  function sprite(rgb) {
    if (sprites[rgb]) return sprites[rgb];
    var s = document.createElement('canvas'); s.width = s.height = 64;
    var c = s.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(' + rgb + ',1)');
    g.addColorStop(0.25, 'rgba(' + rgb + ',.55)');
    g.addColorStop(1, 'rgba(' + rgb + ',0)');
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    sprites[rgb] = s; return s;
  }
  function stamp(c, rgb, x, y, r, a) {
    var p = c.globalAlpha; c.globalAlpha = p * a; c.drawImage(sprite(rgb), x - r, y - r, r * 2, r * 2); c.globalAlpha = p;
  }

  /* ---------- Live map (one canvas, sticky behind hero + #projects) ---------- */
  var HUD = [
    { t: 'TOKEN: EPHEMERAL', c: CYAN },
    { t: 'SCOPE: LEAST-PRIV', c: EM },
    { t: 'AUDIT: LOGGED', c: EM },
    { t: 'DRIFT: FLAGGED', c: AMBER },
    { t: 'AGENT: SCOPED', c: CYAN }
  ];
  // anchor candidates (fractions of the map) tried in order; side picks which way the badge sits
  var SLOTS = [
    [0.86, 0.26], [0.92, 0.52], [0.8, 0.78], [0.62, 0.13], [0.5, 0.87], [0.3, 0.9], [0.93, 0.13], [0.72, 0.9],
    [0.7, 0.2], [0.78, 0.36], [0.9, 0.66], [0.68, 0.64], [0.84, 0.88], [0.14, 0.14], [0.4, 0.12], [0.94, 0.36], [0.76, 0.5], [0.08, 0.88], [0.22, 0.12], [0.6, 0.93], [0.5, 0.1]
  ];
  var PACKET_RGB = [AMBER, CORAL, CYAN];
  var SPEED_TRACE = 18;   // px/s, foreground traces pan left
  var SPEED_GRID = 6;     // px/s, background grid pans left slower (parallax depth)
  var live = null;
  var loopRaf = 0, loopLast = 0;

  function createLiveMap(canvas, stage) {
    var ctx = canvas.getContext('2d');
    var tile = document.createElement('canvas'), tctx = tile.getContext('2d');
    var W = 0, H = 0, dpr = 1, G = 64, PW = 0, PC = 0, rows = 0;
    var nodes = [], edges = [], packets = [], hubs = [], hud = [], avoid = [];
    var clock = 0, resizeRaf = 0;
    var m = { visible: true };

    function wrapX(x) { return ((x % PW) + PW) % PW; }

    /* hero copy boxes (text extents, relative to the map at scroll 0) that badges must stay clear of */
    function readAvoid() {
      avoid = [];
      var inner = document.querySelector('[data-hero-copy]');
      if (!inner) return;
      var base = stage.getBoundingClientRect();
      Array.prototype.forEach.call(inner.children, function (el) {
        var r = document.createRange(); r.selectNodeContents(el);
        var b = r.getBoundingClientRect();
        if (b.width && b.height) avoid.push({ x: b.left - base.left, y: b.top - base.top, w: b.width, h: b.height, head: el.tagName === 'H1' || el.classList.contains('eyebrow') || el.classList.contains('cta-row') });
      });
    }
    var headOnly = false;   // fallback pass: only the headline and buttons are kept clear
    function hits(x, y, w, h, pad) {
      for (var i = 0; i < avoid.length; i++) {
        var a = avoid[i];
        if (headOnly && !a.head) continue;
        if (x < a.x + a.w + pad && x + w > a.x - pad && y < a.y + a.h + pad && y + h > a.y - pad) return true;
      }
      return false;
    }

    /* traces live on a cyclic lattice of width PW, so panning wraps without a seam */
    function build() {
      var rnd = mulberry(2718);
      PC = Math.ceil(W / G) + 2; PW = PC * G;
      rows = Math.max(3, Math.floor((H - 12) / G));
      var want = Math.max(10, Math.round(PC * rows * 0.085));
      nodes = []; edges = []; packets = []; hubs = [];
      var guard = 0;
      function cyc(a, b) { var d = ((b - a + PC / 2) % PC + PC) % PC - PC / 2; return d; }
      while (nodes.length < want && guard++ < want * 60) {
        var cx = Math.floor(rnd() * PC), cy = 1 + Math.floor(rnd() * (rows - 1)), clash = false;
        for (var i = 0; i < nodes.length; i++) {
          if (Math.abs(cyc(nodes[i].cx, cx)) + Math.abs(nodes[i].cy - cy) < 2) { clash = true; break; }
        }
        if (clash) continue;
        nodes.push({ cx: cx, cy: cy, x: cx * G, y: cy * G, hub: rnd() < 0.2, adj: [] });
      }
      var seen = {};
      nodes.forEach(function (a, ai) {
        nodes.map(function (b, bi) { return { bi: bi, dx: cyc(a.cx, b.cx), dy: b.cy - a.cy }; })
          .map(function (o) { o.d = Math.abs(o.dx) + Math.abs(o.dy); return o; })
          .filter(function (o) { return o.bi !== ai && o.d <= 9; })
          .sort(function (p, q) { return p.d - q.d; })
          .slice(0, 2 + (rnd() < 0.4 ? 1 : 0))
          .forEach(function (o) {
            var key = ai < o.bi ? ai + '-' + o.bi : o.bi + '-' + ai;
            if (seen[key]) return; seen[key] = 1;
            var bx = a.x + o.dx * G, by = a.y + o.dy * G, hFirst = rnd() < 0.5, pts = [{ x: a.x, y: a.y }];
            if (o.dx !== 0 && o.dy !== 0) pts.push(hFirst ? { x: bx, y: a.y } : { x: a.x, y: by });
            pts.push({ x: bx, y: by });
            var cum = [0], len = 0;
            for (var k = 1; k < pts.length; k++) { len += Math.abs(pts[k].x - pts[k - 1].x) + Math.abs(pts[k].y - pts[k - 1].y); cum.push(len); }
            var e = { a: ai, b: o.bi, pts: pts, cum: cum, len: len, rgb: rnd() < 0.22 ? EM : CYAN };
            edges.push(e); a.adj.push(e); nodes[o.bi].adj.push(e);
          });
      });
      nodes.forEach(function (n) { if (n.hub) hubs.push({ n: n, ph: rnd(), per: 3 + rnd() * 2.5 }); });
      var count = W < 640 ? 8 : 15;
      for (var q = 0; q < count && edges.length; q++) {
        var e0 = edges[Math.floor(rnd() * edges.length)];
        packets.push({ e: e0, fwd: rnd() < 0.5, s: rnd() * e0.len, v: 55 + rnd() * 55, rgb: PACKET_RGB[q % 3], hist: [] });
      }
    }

    function pointAt(e, s, fwd) {
      var d = fwd ? s : e.len - s;
      for (var i = 1; i < e.cum.length; i++) {
        if (d <= e.cum[i]) {
          var k = (d - e.cum[i - 1]) / ((e.cum[i] - e.cum[i - 1]) || 1);
          return { x: e.pts[i - 1].x + (e.pts[i].x - e.pts[i - 1].x) * k, y: e.pts[i - 1].y + (e.pts[i].y - e.pts[i - 1].y) * k };
        }
      }
      return e.pts[e.pts.length - 1];
    }

    function paintTile() {
      var c = tctx, offs = [-PW, 0, PW];
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, PW, H);
      c.lineWidth = 1; c.lineJoin = 'miter';
      edges.forEach(function (e) {
        c.strokeStyle = 'rgba(' + e.rgb + ',.3)';
        offs.forEach(function (o) {
          c.beginPath(); c.moveTo(e.pts[0].x + o + 0.5, e.pts[0].y + 0.5);
          for (var k = 1; k < e.pts.length; k++) c.lineTo(e.pts[k].x + o + 0.5, e.pts[k].y + 0.5);
          c.stroke();
        });
      });
      nodes.forEach(function (n) {
        var rgb = n.hub ? EM : CYAN;
        offs.forEach(function (o) {
          var x = wrapX(n.x) + o;
          c.fillStyle = 'rgb(' + BG + ')'; c.strokeStyle = 'rgba(' + rgb + ',.8)';
          c.beginPath();
          if (n.hub) { c.moveTo(x, n.y - 5); c.lineTo(x + 5, n.y); c.lineTo(x, n.y + 5); c.lineTo(x - 5, n.y); c.closePath(); }
          else c.arc(x, n.y, 3.6, 0, 6.2832);
          c.fill(); c.stroke();
          c.fillStyle = 'rgba(' + rgb + ',.9)'; c.fillRect(x - 1, n.y - 1, 2, 2);
        });
      });
      c.font = '400 10px ' + MONO; c.fillStyle = 'rgba(' + CYAN + ',.3)';
      var rnd = mulberry(2817);
      for (var q = 0; q < Math.round(PC / 2); q++) {
        var cx = Math.floor(rnd() * PC), cy = 1 + Math.floor(rnd() * (rows - 1));
        offs.forEach(function (o) { c.fillText('X:' + padN(cx * 3 + 12, 3) + ' Y:' + padN(cy * 3 + 40, 3), cx * G + 6 + o, cy * G - 6); });
      }
    }

    /* HUD: stationary pulsing nodes + right-angled leaders + badges, kept off the headline */
    function badgeSprite(def, small) {
      var c0 = document.createElement('canvas'), c = c0.getContext('2d');
      var fs = small ? 9 : 10.5, pad = 14;
      c.font = '500 ' + fs + 'px ' + MONO;
      var tw = c.measureText(def.t).width, w = Math.ceil(tw + 30), h = small ? 20 : 22, ch = 6;
      c0.width = Math.ceil((w + pad * 2) * dpr); c0.height = Math.ceil((h + pad * 2) * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.font = '500 ' + fs + 'px ' + MONO;
      function path() {
        c.beginPath(); c.moveTo(pad + ch, pad + .5); c.lineTo(pad + w - .5, pad + .5); c.lineTo(pad + w - .5, pad + h - ch);
        c.lineTo(pad + w - ch, pad + h - .5); c.lineTo(pad + .5, pad + h - .5); c.lineTo(pad + .5, pad + ch); c.closePath();
      }
      c.save(); c.shadowColor = 'rgba(' + def.c + ',.6)'; c.shadowBlur = 12; c.fillStyle = 'rgba(' + BG + ',.88)'; path(); c.fill(); c.restore();
      c.strokeStyle = 'rgba(' + def.c + ',.65)'; c.lineWidth = 1; path(); c.stroke();
      c.fillStyle = 'rgb(' + def.c + ')'; c.fillRect(pad + 9, pad + h / 2 - 2, 4, 4);
      c.fillStyle = 'rgba(' + def.c + ',.98)'; c.textBaseline = 'middle'; c.fillText(def.t, pad + 19, pad + h / 2 + 0.5);
      return { cv: c0, w: w, h: h, pad: pad };
    }
    function placeHud() {
      hud = []; headOnly = false; placePass();
      if (hud.length < HUD.length) { headOnly = true; placePass(); }   // fallback: only the lede may be crossed
      canvas.setAttribute('data-hud', String(hud.length));
    }
    function placePass() {
      var small = W < 640, top = small ? 72 : 84, bot = small ? 74 : 78, used = [], boxes = [];
      hud.forEach(function (h) { used.push(h.si); boxes.push({ x: h.bx, y: h.by, w: h.sp.w, h: h.sp.h, nx: h.nx, ny: h.ny }); });
      var off = small ? 24 : 38, hp = small ? 8 : 20, cx = small ? 12 : 22, cy2 = small ? 10 : 30;
      // desktop: fractional slots. small screens: two free strips (above and below the copy), alternating
      var slots = SLOTS.map(function (q) { return [Math.round(q[0] * W), Math.round(q[1] * H)]; });
      if (small) {
        var xs = [0.07, 0.3, 0.52, 0.74, 0.9], zt = [96, 112, 128, 146, 160], zb = [H - 190, H - 165, H - 140];
        slots = [];
        zt.forEach(function (y) { xs.forEach(function (x) { slots.push([Math.round(x * W), y, 0]); }); });
        zb.forEach(function (y) { xs.forEach(function (x) { slots.push([Math.round(x * W), y, 1]); }); });
      }
      HUD.forEach(function (def, i) {
        if (hud.some(function (h) { return h.i === i; })) return;
        var sp = badgeSprite(def, small), best = null;
        var order = slots.map(function (_, k) { return k; });
        if (small) order.sort(function (p, q) { return ((slots[p][2] === i % 2 ? 0 : 1) - (slots[q][2] === i % 2 ? 0 : 1)) || (p - q); });
        for (var oi0 = 0; oi0 < order.length && !best; oi0++) {
          var si = order[oi0];
          if (used.indexOf(si) >= 0) continue;
          var nx = slots[si][0], ny = slots[si][1];
          var opts = small ? [[1, -1], [-1, -1], [1, 1], [-1, 1]] : [[1, -1], [-1, -1], [1, 1], [-1, 1]];
          for (var oi = 0; oi < opts.length; oi++) {
            var sx = opts[oi][0], sy = opts[oi][1];
            var bx = sx > 0 ? nx + 22 : nx - 22 - sp.w, by = ny + sy * off - sp.h / 2;
            if (bx < 8 || bx + sp.w > W - 8 || by < top || by + sp.h > H - bot || ny < top || ny > H - bot) continue;
            var cy = by + sp.h / 2;
            var x0 = Math.min(nx, bx), x1 = Math.max(nx, bx + sp.w);
            if (hits(bx, by - 4, sp.w, sp.h + 8, hp) || hits(nx - 8, Math.min(ny, cy) - 6, 16, Math.abs(cy - ny) + 12, hp > 10 ? 12 : 6) || hits(x0, cy - 5, x1 - x0, 10, 6) || hits(nx - 8, ny - 8, 16, 16, 6)) continue;
            var clash = false;
            for (var j = 0; j < boxes.length; j++) {
              var o = boxes[j];
              if (bx < o.x + o.w + cx && bx + sp.w > o.x - cx && by < o.y + o.h + cy2 && by + sp.h > o.y - cy2) { clash = true; break; }
              if (Math.abs(nx - o.nx) < 36 && Math.abs(ny - o.ny) < (small ? 20 : 50)) { clash = true; break; }
              // keep this leader clear of other badges / nodes
              if (o.nx > x0 - 8 && o.nx < x1 + 8 && o.ny > Math.min(ny, cy) - 8 && o.ny < Math.max(ny, cy) + 8) { clash = true; break; }
            }
            if (clash) continue;
            best = { si: si, nx: nx, ny: ny, bx: bx, by: by, sx: sx, sp: sp };
            break;
          }
        }
        if (!best) return;
        used.push(best.si);
        boxes.push({ x: best.bx, y: best.by, w: sp.w, h: sp.h, nx: best.nx, ny: best.ny });
        hud.push({ i: i, si: best.si, def: def, nx: best.nx, ny: best.ny, bx: best.bx, by: best.by, sx: best.sx, sp: sp, ph: i * 1.7 + 0.4, per: 3.4 + (i % 3) * 0.7 });
      });
    }

    function drawGrid(offG) {
      var c = ctx, i0 = Math.floor(offG / G), frac = offG - i0 * G, k, x, y, cols = Math.ceil(W / G) + 2;
      c.lineWidth = 1;
      for (k = 0; k < cols; k++) {
        x = Math.round(k * G - frac) + 0.5;
        c.strokeStyle = 'rgba(' + CYAN + ',' + (((i0 + k) % 4 === 0) ? 0.075 : 0.032) + ')';
        c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke();
      }
      for (y = 0, k = 0; y <= H; y += G, k++) {
        c.strokeStyle = 'rgba(' + CYAN + ',' + (k % 4 === 0 ? 0.075 : 0.032) + ')';
        c.beginPath(); c.moveTo(0, y + 0.5); c.lineTo(W, y + 0.5); c.stroke();
      }
    }

    function drawSquare(c, rgb, x, y, size, a) {
      c.globalAlpha = a; c.fillStyle = 'rgb(' + rgb + ')';
      c.fillRect(x - size / 2, y - size / 2, size, size); c.globalAlpha = 1;
    }

    function draw(dt, still) {
      var c = ctx, t = clock;
      var offT = (t * SPEED_TRACE) % PW, offG = (t * SPEED_GRID) % (G * 4);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      c.clearRect(0, 0, W, H);

      drawGrid(offG);                                   // far layer (slow)
      var tx = -offT;                                   // near layer (faster), wrapped twice
      c.drawImage(tile, 0, 0, tile.width, tile.height, tx, 0, PW, H);
      c.drawImage(tile, 0, 0, tile.width, tile.height, tx + PW, 0, PW, H);

      // hub pulses on the traces layer
      hubs.forEach(function (p) {
        var k = ((t / p.per) + p.ph) % 1, x = wrapX(p.n.x - offT), y = p.n.y;
        [0, -PW].forEach(function (o) {
          var xx = x + o; if (xx < -40 || xx > W + 40) return;
          stamp(c, EM, xx, y, 20, 0.22 + 0.12 * Math.sin(t * 1.6 + p.ph * 6.28));
          c.strokeStyle = 'rgba(' + EM + ',' + (0.4 * (1 - k)) + ')'; c.lineWidth = 1;
          c.beginPath(); c.arc(xx, y, 5 + k * 24, 0, 6.2832); c.stroke();
        });
      });

      // square data packets, linear along grid-aligned traces, with fading tails
      c.globalCompositeOperation = 'lighter';
      packets.forEach(function (d) {
        if (!still) {
          d.s += d.v * dt;
          if (d.s >= d.e.len) {
            var over = d.s - d.e.len, endIdx = d.fwd ? d.e.b : d.e.a, nd = nodes[endIdx], pick = d.e;
            if (nd.adj.length > 1) { while (pick === d.e) pick = nd.adj[Math.floor(Math.random() * nd.adj.length)]; }
            d.e = pick; d.fwd = (pick.a === endIdx); d.s = over;
          }
        }
        var p = pointAt(d.e, d.s, d.fwd);
        if (!still) {
          var last = d.hist[0];
          if (!last || Math.abs(last.x - p.x) + Math.abs(last.y - p.y) >= 3.5) { d.hist.unshift({ x: p.x, y: p.y }); if (d.hist.length > 11) d.hist.pop(); }
        }
        [0, -PW].forEach(function (o) {
          var hx = wrapX(p.x - offT) + o;
          if (hx < -30 || hx > W + 30) return;
          for (var k = d.hist.length - 1; k >= 1; k--) {
            var q = d.hist[k], f = 1 - k / 11;
            drawSquare(c, d.rgb, wrapX(q.x - offT) + o, q.y, 2 + 5 * f, 0.5 * f * f);
          }
          stamp(c, d.rgb, hx, p.y, 17, 0.7);
          drawSquare(c, d.rgb, hx, p.y, 7, 0.95);
          drawSquare(c, '255,255,255', hx, p.y, 3, 0.9);
        });
      });
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;

      // HUD: stationary pulsing nodes, right-angled leaders, floating badges
      var sy = window.pageYOffset || 0;
      var fade = still ? 1 : 0.3 + 0.7 * (1 - clamp01((sy - H * 0.12) / (H * 0.5)));
      c.globalAlpha = fade;
      hud.forEach(function (h) {
        var bob = still ? 0 : Math.sin(t * (6.2832 / h.per) + h.ph) * (W < 640 ? 3 : 4.5);
        var by = h.by + bob, cyy = by + h.sp.h / 2, edgeX = h.sx > 0 ? h.bx : h.bx + h.sp.w, rgb = h.def.c;
        var k = ((t / 2.6) + h.ph) % 1, glow = 0.5 + 0.35 * Math.sin(t * 2.4 + h.ph);
        c.strokeStyle = 'rgba(' + rgb + ',.55)'; c.lineWidth = 1;
        c.beginPath(); c.moveTo(h.nx + 0.5, h.ny); c.lineTo(h.nx + 0.5, Math.round(cyy) + 0.5); c.lineTo(edgeX, Math.round(cyy) + 0.5); c.stroke();
        stamp(c, rgb, h.nx, h.ny, 22, glow * 0.8);
        c.strokeStyle = 'rgba(' + rgb + ',' + (0.7 * (1 - k)) + ')';
        c.beginPath(); c.arc(h.nx, h.ny, 4 + k * 20, 0, 6.2832); c.stroke();
        c.fillStyle = 'rgb(' + BG + ')'; c.strokeStyle = 'rgba(' + rgb + ',.95)';
        c.beginPath(); c.arc(h.nx, h.ny, 4.2, 0, 6.2832); c.fill(); c.stroke();
        c.fillStyle = 'rgb(' + rgb + ')'; c.beginPath(); c.arc(h.nx, h.ny, 1.8, 0, 6.2832); c.fill();
        c.drawImage(h.sp.cv, h.bx - h.sp.pad, by - h.sp.pad, h.sp.cv.width / dpr, h.sp.cv.height / dpr);
      });
      c.globalAlpha = 1;
    }

    function layout() {
      var w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      if (w === W && Math.abs(h - H) < 4 && W) return;
      W = w; H = h;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      G = W < 640 ? 44 : 64;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      readAvoid(); build();
      PW = PC * G;
      tile.width = Math.round(PW * dpr); tile.height = Math.round(H * dpr);
      paintTile(); placeHud();
      if (clock === 0) clock = 7;
      draw(0, reduced());
    }
    function onResize() {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(function () { layout(); kick(); });
    }

    m.draw = function (dt) { clock += dt; draw(dt, false); };
    m.ready = function () { return W > 0; };
    m.relayout = function () { W = 0; layout(); };
    if ('ResizeObserver' in window) new ResizeObserver(onResize).observe(canvas);
    else window.addEventListener('resize', onResize);
    window.addEventListener('load', function () { m.relayout(); kick(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { m.visible = en[0].isIntersecting; kick(); }, { rootMargin: '80px' }).observe(stage);
    }
    layout();
    return m;
  }

  function loop(ts) {
    var dt = loopLast ? Math.min(0.05, (ts - loopLast) / 1000) : 0;
    loopLast = ts;
    var any = false;
    if (live && live.visible && live.ready()) { live.draw(dt); any = true; }
    loopRaf = (any && !reduced() && !document.hidden) ? requestAnimationFrame(loop) : 0;
    if (!loopRaf) loopLast = 0;
  }
  function kick() {
    if (!loopRaf && live && !reduced() && !document.hidden) loopRaf = requestAnimationFrame(loop);
  }

  function startMaps() {
    var cv = document.querySelector('canvas[data-map="live"]'), stage = document.querySelector('[data-stage]');
    if (!cv || !stage) return;
    live = createLiveMap(cv, stage);
    document.addEventListener('visibilitychange', kick);
    kick();
  }

  /* ---------- Character scramble ---------- */
  var GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%/_+=*$';
  function hash(i, f) { return (Math.imul(i + 1, 73856093) ^ Math.imul(f + 7, 19349663)) >>> 0; }
  function esc(ch) { return ch === '&' ? '&amp;' : ch === '<' ? '&lt;' : ch === '>' ? '&gt;' : ch; }
  // t = 0..1. Characters settle left to right; before settling they cycle random glyphs.
  // ra / rb are optional [start, end) accent ranges (wrapped in <b> for the chromatic split)
  function inR(r, i) { return !!r && i >= r[0] && i < r[1]; }
  function mix(a, b, t, ra, rb) {
    var out = '', i, L = Math.max(a.length, b.length), open = false;
    function put(chunk, acc) {
      if (acc && !open) { out += '<b>'; open = true; }
      else if (!acc && open) { out += '</b>'; open = false; }
      out += chunk;
    }
    if (t <= 0) { for (i = 0; i < a.length; i++) put(esc(a.charAt(i)), inR(ra, i)); if (open) out += '</b>'; return out; }
    if (t >= 1) { for (i = 0; i < b.length; i++) put(esc(b.charAt(i)), inR(rb, i)); if (open) out += '</b>'; return out; }
    var w = 0.4, f = Math.floor(t * 56);
    for (i = 0; i < L; i++) {
      var ca = a.charAt(i) || ' ', cb = b.charAt(i) || ' ';
      var thr = w + (1 - w) * (L > 1 ? i / (L - 1) : 0);
      if (t >= thr) put(esc(cb), inR(rb, i));
      else if (t >= thr - w) {
        put((ca === ' ' && cb === ' ') ? ' ' : '<i>' + GLYPHS.charAt(hash(i, f) % GLYPHS.length) + '</i>', inR(ra, i) || inR(rb, i));
      } else put(esc(ca), inR(ra, i));
    }
    if (open) out += '</b>';
    return out;
  }

  /* ---------- Perimeter telemetry (signal section) ---------- */
  function startTelemetry(section) {
    var spark = section.querySelector('[data-tm-spark]');
    var barsG = section.querySelector('[data-tm-bars]');
    var NS = 'http://www.w3.org/2000/svg';
    var f = {};
    section.querySelectorAll('[data-tm]').forEach(function (el) { f[el.getAttribute('data-tm')] = el; });
    var N = 40, B = 20, series = [], bars = [], rects = [], x = 0, timer = 0, running = false;
    var i, seed = mulberry(4242);
    for (i = 0; i < N; i++) series.push(0.5 + (seed() - 0.5) * 0.4);
    for (i = 0; i < B; i++) {
      bars.push(0.2 + seed() * 0.7);
      var r = document.createElementNS(NS, 'rect');
      r.setAttribute('x', String(i * 8 + 1)); r.setAttribute('width', '5');
      barsG.appendChild(r); rects.push(r);
    }
    function hex(n, w) { var h = Math.floor(n).toString(16).toUpperCase(); while (h.length < w) h = '0' + h; return h; }
    function signed(v, w, d) { return (v < 0 ? '-' : '+') + Math.abs(v).toFixed(d).padStart(w, '0'); }
    function paint() {
      var pts = '', k, v;
      for (k = 0; k < N; k++) pts += (k * 160 / (N - 1)).toFixed(1) + ',' + (40 - series[k] * 36).toFixed(1) + ' ';
      spark.setAttribute('points', pts);
      for (k = 0; k < B; k++) {
        v = bars[k]; var h = Math.max(2, v * 38);
        rects[k].setAttribute('y', (42 - h).toFixed(1)); rects[k].setAttribute('height', h.toFixed(1));
        rects[k].setAttribute('class', v > 0.84 ? 'hot' : '');
      }
    }
    function tick() {
      var last = series[N - 1], nv = Math.min(0.95, Math.max(0.08, last + (Math.random() - 0.5) * 0.34));
      series.shift(); series.push(nv);
      for (var k = 0; k < B; k++) bars[k] = Math.min(0.98, Math.max(0.06, bars[k] + (Math.random() - 0.5) * 0.4));
      x += 1;
      paint();
      f.a0.textContent = padN(nv * 9999, 4);
      f.a1.textContent = padN(Math.random() * 9999, 4);
      f.a2.textContent = padN(Math.random() * 9999, 4);
      f.b0.textContent = padN(bars[B - 1] * 9999, 4);
      f.b1.textContent = padN(Math.random() * 9999, 4);
      f.b2.textContent = padN((x * 7) % 10000, 4);
      f.c0.textContent = '0x' + hex(Math.random() * 65535, 4);
      f.c1.textContent = signed(Math.random() * 90, 7, 4);
      f.d0.textContent = signed(Math.random() * 180, 8, 4);
      f.d1.textContent = padN(x, 6);
      timer = setTimeout(tick, 80 + Math.random() * 70);   // terminal cadence, 80 to 150 ms
    }
    function start() { if (!running && !reduced()) { running = true; tick(); } }
    function stop() { running = false; clearTimeout(timer); }
    function sync() { if (inView && !document.hidden) start(); else stop(); }
    var inView = true;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { inView = en[0].isIntersecting; sync(); }, { rootMargin: '100px' }).observe(section);
    }
    document.addEventListener('visibilitychange', sync);
    sync();
  }

  /* ---------- Scroll choreography (local GSAP + ScrollTrigger) ---------- */
  function startScroll() {
    if (reduced() || !window.gsap || !window.ScrollTrigger) return;
    var gsap = window.gsap, ST = window.ScrollTrigger;
    gsap.registerPlugin(ST);
    ST.config({ ignoreMobileResize: true });

    // 2. Frosted glass: sticky dock + 1:1 scroll-linked rise from below the viewport.
    //    Dock mode (panel fits the viewport): the dock sticks, so the panel's on-screen travel equals the scroll distance.
    //    Flow mode (tall panel / small screens): normal flow, the panel is nudged up from below with the same scrub.
    var projects = document.getElementById('projects');
    var glass = document.querySelector('[data-glass]');
    var gs = { mode: 'flow', y0: 0, start: 'top 92%', end: 'top 25%' };
    var glassST = null;
    function layoutGlass() {
      if (!projects || !glass) return;
      projects.classList.remove('is-dock', 'is-flow');
      projects.style.removeProperty('--dock-run');
      var vh = window.innerHeight, gh = glass.offsetHeight;
      if (window.innerWidth > 720 && gh <= vh - 56) {
        var y0 = Math.round((vh + gh) / 2);
        gs.mode = 'dock'; gs.y0 = y0; gs.start = 'top top'; gs.end = '+=' + y0;
        projects.style.setProperty('--dock-run', (y0 + Math.round(vh * 0.3)) + 'px');
        projects.classList.add('is-dock');
      } else {
        gs.mode = 'flow'; gs.y0 = Math.round(vh * 0.28); gs.start = 'top 92%'; gs.end = 'top 25%';
        projects.classList.add('is-flow');
      }
    }
    if (glass && projects) {
      layoutGlass();
      var tw = gsap.fromTo(glass, { y: function () { return gs.y0; } }, {
        y: 0, ease: 'none', immediateRender: true,
        scrollTrigger: {
          trigger: projects,
          start: function () { return gs.start; },
          end: function () { return gs.end; },
          scrub: true, invalidateOnRefresh: true
        }
      });
      glassST = tw.scrollTrigger;
      ST.addEventListener('refreshInit', layoutGlass);
      // in dock mode the panel only appears once the scrub finishes: send anchors to that point
      document.querySelectorAll('a[href="#projects"]').forEach(function (a) {
        a.addEventListener('click', function (ev) {
          if (gs.mode !== 'dock' || !glassST) return;
          ev.preventDefault();
          window.scrollTo({ top: glassST.end, behavior: 'smooth' });
        });
      });
    }

    // 3. Pinned kinetic typography with scramble transitions + perimeter HUD
    var section = document.getElementById('signal');
    var items = section ? section.querySelectorAll('.statement') : [];
    if (!section || items.length !== 3) return;
    var mainEl = section.querySelector('[data-morph-main]');
    var capEl = section.querySelector('[data-morph-cap]');
    var morph = section.querySelector('[data-morph]');
    var bar = section.querySelector('[data-signal-bar]');
    var idxEl = section.querySelector('[data-signal-index]');
    var coordEl = section.querySelector('[data-signal-coord]');
    var crossV = section.querySelector('[data-cross-v]');
    var crossH = section.querySelector('[data-cross-h]');
    var crossDot = section.querySelector('[data-cross-dot]');
    var stage = section.querySelector('.signal-stage');
    var M = [], C = [], R = [];
    items.forEach(function (li) {
      var mainP = li.querySelector('.st-main'), txt = mainP.textContent.trim().toUpperCase(), acc = mainP.querySelector('.ca');
      var at = acc ? txt.indexOf(acc.textContent.trim().toUpperCase()) : -1;
      M.push(txt); R.push(at >= 0 ? [at, at + acc.textContent.trim().length] : null);
      C.push(li.querySelector('.st-cap').textContent.trim());
    });
    section.classList.add('is-live');
    morph.hidden = false;
    startTelemetry(section);

    var lastMain = null, lastCap = null, BEATS = 90, STEPS = 18;
    function render(p) {
      var s1 = clamp01((p - 0.2) / 0.2), s2 = clamp01((p - 0.6) / 0.2);
      var from = p < 0.6 ? 0 : 1, seg = p < 0.6 ? s1 : s2;
      // scramble-cut: the transition advances in snappy beat-locked steps instead of a smooth blend
      var segQ = seg > 0 && seg < 1 ? Math.min(0.999, Math.max(0.001, Math.round(seg * STEPS) / STEPS)) : seg;
      var mm = mix(M[from], M[from + 1], segQ, R[from], R[from + 1]), cc = mix(C[from], C[from + 1], segQ);
      if (mm !== lastMain) { mainEl.innerHTML = mm; lastMain = mm; }
      if (cc !== lastCap) { capEl.innerHTML = cc; lastCap = cc; }

      // beat-locked glitch: a spike on every beat that decays, strongest mid-transition
      var g = seg > 0 && seg < 1 ? Math.sin(Math.PI * seg) : 0;
      var bp = p * BEATS, beat = Math.floor(bp), decay = Math.pow(1 - (bp - beat), 3);
      var amt = Math.max(g, 0.18 * decay);
      var jx = ((hash(beat, 3) % 9) - 4) * amt * 1.5 * (g ? 1 : decay), jy = ((hash(beat, 5) % 5) - 2) * amt * 0.8 * (g ? 1 : decay);
      var ca = 2 + 7 * g + 4 * decay * (0.4 + g);
      mainEl.style.transform = (g || decay > 0.4) ? 'translate(' + jx.toFixed(1) + 'px,' + jy.toFixed(1) + 'px)' : 'none';
      mainEl.style.setProperty('--ca', ca.toFixed(1) + 'px');
      mainEl.style.textShadow = g ? (-3 * g).toFixed(1) + 'px 0 rgba(' + CYAN + ',.75),' + (3 * g).toFixed(1) + 'px 0 rgba(' + CORAL + ',.65)' : 'none';

      var n = p < 0.3 ? 1 : p < 0.7 ? 2 : 3;
      if (idxEl) idxEl.textContent = '0' + n + ' / 03';
      if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';

      // crosshair tracks progress; readout mirrors its position
      var xp = 14 + 72 * p, yp = 50 + 24 * Math.sin(p * Math.PI * 3);
      if (crossV) crossV.style.left = xp + '%';
      if (crossH) crossH.style.top = yp + '%';
      if (crossDot) { crossDot.style.left = xp + '%'; crossDot.style.top = yp + '%'; }
      if (coordEl && stage) {
        coordEl.textContent = 'X:' + padN(stage.clientWidth * xp / 100, 4) + ' Y:' + padN(stage.clientHeight * yp / 100, 4);
      }
    }
    render(0);

    var proxy = { p: 0 };
    gsap.to(proxy, {
      p: 1, ease: 'none',
      scrollTrigger: {
        trigger: section, start: 'top top',
        end: function () { return '+=' + Math.round(window.innerHeight * 3); },
        pin: true, scrub: 0.5, anticipatePin: 1, invalidateOnRefresh: true
      },
      onUpdate: function () { render(proxy.p); }
    });

    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
    window.addEventListener('load', function () { ST.refresh(); });
  }

  function init() {
    var go = function () { startMaps(); startScroll(); };
    // wait for the mono face so canvas HUD text measures correctly
    if (document.fonts && document.fonts.load) {
      Promise.race([
        Promise.all([document.fonts.load("500 10px 'JetBrains Mono'"), document.fonts.load("400 10px 'JetBrains Mono'")]),
        new Promise(function (r) { setTimeout(r, 1200); })
      ]).then(go, go);
    } else go();
    if (reduceMq.addEventListener) reduceMq.addEventListener('change', function () { location.reload(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
