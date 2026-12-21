/* Hero: morphing-points sector animation — vanilla JS + SVG, no libraries.
   One persistent set of N points morphs between sector scenes. */
(function () {
  "use strict";
  var svg = document.getElementById("hero-anim-svg");
  if (!svg) return;
  var cap = document.getElementById("hero-anim-cap");

  var N = 200, GY = 315;                 // point count, ground line (viewBox 800x350)
  var HOLD = 2500, MORPH = 1200;         // ms
  var NAVY = "#0B2A5B", RED = "#E0232A";
  var NS = "http://www.w3.org/2000/svg";
  var sin = Math.sin, cos = Math.cos, PI = Math.PI;

  /* ---------- shape helpers: each returns an array of strokes {p, c(closed), a(accent), w(weight), m(motion)} ---------- */
  function cat() { return [].concat.apply([], arguments); }
  function set(list, o) { list.forEach(function (s) { for (var k in o) s[k] = o[k]; }); return list; }
  function line() { return [{ p: [].slice.call(arguments) }]; }
  function poly(p, closed) { return [{ p: p, c: !!closed }]; }
  function rect(x, y, w, h) { return poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], 1); }
  function circ(cx, cy, r, k) {
    var p = [];
    for (var i = 0; i < k; i++) { var t = i / k * PI * 2; p.push([cx + r * cos(t), cy + r * sin(t)]); }
    return poly(p, 1);
  }
  function petal(cx, cy, len, w, deg) {
    var a = deg * PI / 180, dx = cos(a), dy = sin(a), nx = -dy, ny = dx;
    function q(t, o) { return [cx + dx * len * t + nx * o, cy + dy * len * t + ny * o]; }
    return poly([q(0, 0), q(.35, w * .9), q(.72, w * .6), q(1, 0), q(.72, -w * .6), q(.35, -w * .9)], 1);
  }
  function ground() { return set(line([30, GY], [770, GY]), { w: .3 }); }
  // standing figure, feet on ground; o.hl / o.hr = hand positions, o.hat = hard hat
  function fig(x, h, o) {
    o = o || {};
    var r = h * .09, hy = GY - h + r, sh = [x, GY - h + 2.4 * r], hip = [x, GY - h * .47];
    var out = cat(circ(x, hy, r, 10), line(sh, hip), line([x - h * .13, GY], hip, [x + h * .13, GY]),
      line(o.hl || [x - h * .2, hip[1]], sh, o.hr || [x + h * .2, hip[1]]));
    if (o.hat) out = out.concat(line([x - r * 1.6, hy - r * .2], [x - r, hy - r * 1.2], [x + r, hy - r * 1.2], [x + r * 1.6, hy - r * .2]));
    return set(out, { a: 1, w: 1.7 });
  }

  /* ---------- scenes ---------- */
  function hotel() {
    var walk = function (t) { return { dx: 5 * sin(t * .0012) }; };
    return cat(ground(),
      rect(440, 75, 230, 240), line([428, 75], [682, 75]),
      set(cat(line([455, 125], [655, 125]), line([455, 175], [655, 175]), line([455, 225], [655, 225]),
        line([505, 95], [505, 245]), line([555, 95], [555, 245]), line([605, 95], [605, 245])), { w: .55 }),
      rect(530, 262, 50, 53), line([505, 262], [555, 244], [605, 262]),
      set(cat(fig(240, 120, { hr: [300, 232], hl: [214, 252] }),
        line([294, 292], [386, 292]), line([300, 292], [300, 214]), line([380, 292], [380, 214]), line([294, 214], [386, 214]),
        circ(310, 303, 9, 8), circ(370, 303, 9, 8),
        rect(308, 252, 32, 40), rect(345, 262, 30, 30), rect(314, 226, 24, 26)), { m: walk }));
  }

  function construction() {
    var sway = function (t) { return { cx: 385, cy: 62, a: .08 * sin(t * .0018) }; };
    return cat(ground(),
      line([180, GY], [180, 62]), line([204, GY], [204, 62]),
      set(poly([[180, 300], [204, 270], [180, 240], [204, 210], [180, 180], [204, 150], [180, 120], [204, 90], [180, 62]]), { w: .45 }),
      line([105, 62], [475, 62]), line([105, 62], [192, 26], [475, 62]), line([192, 62], [192, 26]),
      rect(115, 64, 32, 16),
      set(cat(line([385, 62], [385, 190]), set(poly([[385, 190], [385, 199], [391, 207], [399, 201]]), { a: 1, w: 2.5 })), { m: sway }),
      rect(500, 115, 190, 200),
      set(cat(line([500, 155], [690, 155]), line([500, 195], [690, 195]), line([500, 235], [690, 235]), line([500, 275], [690, 275]),
        line([548, 115], [548, GY]), line([595, 115], [595, GY]), line([643, 115], [643, GY])), { w: .42 }),
      fig(432, 112, { hat: 1, hl: [410, 262], hr: [458, 222] }));
  }

  function manufacturing() {
    var arm = function (t) { return { cx: 215, cy: 195, a: .14 * sin(t * .0016) }; };
    var base = function (t) { return { cx: 185, cy: 282, a: .04 * sin(t * .0016) }; };
    return cat(ground(),
      poly([[390, GY], [390, 170], [455, 130], [455, 170], [520, 130], [520, 170], [585, 130], [585, 170], [650, 130], [650, 170], [705, 170], [705, GY]]),
      poly([[668, 170], [668, 72], [690, 72], [690, 170]]),
      set(cat(rect(410, 210, 45, 30), rect(475, 210, 45, 30), rect(540, 210, 45, 30), rect(605, 210, 45, 30)), { w: .6 }),
      rect(515, 262, 45, 53),
      rect(150, 296, 70, 19), circ(185, 282, 11, 10),
      set(cat(line([185, 282], [215, 195]), circ(215, 195, 8, 8)), { m: base }),
      set(cat(line([215, 195], [300, 172]), set(cat(line([300, 160], [300, 184]), line([300, 160], [317, 160]), line([300, 184], [317, 184])), { a: 1, w: 2.2 })), { m: arm }),
      set(cat(line([250, 250], [372, 250]), line([250, 264], [372, 264]), circ(258, 257, 6, 6), circ(364, 257, 6, 6)), { w: .7 }),
      set(rect(322, 226, 26, 22), { m: function (t) { return { dx: 5 * sin(t * .0016) }; } }),
      fig(95, 100, { hr: [125, 255] }));
  }

  function palm(bx, tx, ty, s, ph) {
    var sway = function (t) { return { cx: tx, cy: ty, a: .07 * sin(t * .0014 + ph) }; };
    var tr = poly([[bx, GY], [(2 * bx + tx) / 3 + 7, GY - (GY - ty) / 3], [(bx + 2 * tx) / 3 + 5, GY - 2 * (GY - ty) / 3], [tx, ty]]);
    var fr = [], L = 72 * s;
    [192, 226, 262, 298, 334, 8].forEach(function (d) {
      var a = d * PI / 180;
      fr = fr.concat(poly([[tx, ty], [tx + cos(a) * L * .55, ty + sin(a) * L * .55 - 9 * s], [tx + cos(a) * L, ty + sin(a) * L + 20 * s]]));
    });
    return cat(tr, set(fr, { m: sway, w: .8 }));
  }
  function plantation() {
    var pole = function (t) { return { cx: 392, cy: 240, a: .05 * sin(t * .0017) }; };
    return cat(ground(),
      palm(185, 202, 120, 1, 0), palm(565, 552, 135, 1, 1.7), palm(712, 716, 200, .7, 3.1),
      circ(548, 152, 7, 7),
      fig(370, 110, { hat: 1, hl: [392, 242], hr: [402, 226] }),
      set(cat(line([386, 252], [512, 152]), set(poly([[512, 152], [521, 142], [532, 146]]), { a: 1, w: 2.5 })), { m: pole }));
  }

  function spa() {
    var breathe = function (t) { return { cx: 215, cy: 250, s: 1 + .05 * sin(t * .0015) }; };
    var press = function (t) { return { dy: 2.5 * sin(t * .003) }; };
    return cat(ground(),
      set(cat(petal(215, 250, 92, 22, -90), petal(215, 250, 82, 20, -55), petal(215, 250, 82, 20, -125),
        petal(215, 250, 66, 17, -20), petal(215, 250, 66, 17, -160)), { a: 1, m: breathe, w: 1.1 }),
      set(cat(line([105, 258], [325, 258]), line([135, 274], [295, 274])), { w: .5 }),
      line([440, 250], [720, 250]), line([440, 262], [720, 262]), line([466, 262], [466, GY]), line([694, 262], [694, GY]),
      circ(462, 233, 13, 10), poly([[477, 241], [560, 233], [640, 238], [708, 243]]),
      set(fig(585, 150, { hl: [560, 230], hr: [615, 234] }), { m: press }),
      rect(345, 282, 12, 33), set(circ(351, 274, 4, 6), { a: 1 }));
  }

  function services() {
    var mop = function (t) { return { cx: 310, cy: 222, a: .13 * sin(t * .0019) }; };
    var aw = [];
    for (var x = 400; x <= 730; x += 22) aw.push([x, ((x - 400) / 22) % 2 ? 116 : 95]);
    return cat(ground(),
      rect(410, 95, 310, 220), set(poly(aw), { w: .6 }), rect(482, 50, 166, 30),
      rect(430, 150, 160, 110), set(line([510, 150], [510, 260]), { w: .6 }), rect(618, 175, 72, 140),
      set(cat(fig(270, 120, { hl: [306, 234], hr: [313, 214] }),
        line([321, 188], [282, 308]), line([262, 309], [304, 309])), { m: mop }),
      poly([[172, 276], [220, 276], [214, GY], [178, GY]], 1), poly([[175, 276], [196, 254], [217, 276]]),
      poly([[352, GY], [370, 256], [388, GY]]));
  }

  /* ---------- sampling: every scene becomes exactly N points + segments ---------- */
  function plen(s) {
    var p = s.p, n = p.length, m = s.c ? n : n - 1, L = 0;
    for (var i = 0; i < m; i++) { var a = p[i], b = p[(i + 1) % n]; L += Math.hypot(b[0] - a[0], b[1] - a[1]); }
    return L;
  }
  function sample(s, k) {
    var p = s.p, n = p.length, m = s.c ? n : n - 1, lens = [], tot = 0, out = [], i;
    for (i = 0; i < m; i++) { var a = p[i], b = p[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); lens.push(l); tot += l; }
    var step = s.c ? tot / k : tot / (k - 1), seg = 0, acc = 0;
    for (var j = 0; j < k; j++) {
      var d = Math.min(j * step, tot - 1e-6);
      while (seg < m - 1 && acc + lens[seg] < d) { acc += lens[seg]; seg++; }
      var A = p[seg], B = p[(seg + 1) % n], u = lens[seg] ? (d - acc) / lens[seg] : 0;
      out.push([A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u]);
    }
    return out;
  }
  function make(strokes, label) {
    var base = strokes.map(function (s) { return s.c ? 3 : 2; });
    var W = strokes.map(function (s) { return plen(s) * (s.w || 1); });
    var rem = N - base.reduce(function (a, b) { return a + b; }, 0);
    var tw = W.reduce(function (a, b) { return a + b; }, 0);
    var raw = W.map(function (w) { return w / tw * rem; }), k = raw.map(Math.floor);
    var left = rem - k.reduce(function (a, b) { return a + b; }, 0);
    raw.map(function (r, i) { return [r - k[i], i]; }).sort(function (a, b) { return b[0] - a[0]; })
      .slice(0, left).forEach(function (f) { k[f[1]]++; });
    var pts = [], seg = [];
    strokes.forEach(function (s, i) {
      var c = base[i] + k[i], o = pts.length;
      sample(s, c).forEach(function (q) { pts.push({ x: q[0], y: q[1], a: !!s.a, m: s.m }); });
      for (var j = 0; j < c - 1; j++) seg.push([o + j, o + j + 1]);
      if (s.c) seg.push([o + c - 1, o]);
    });
    // sort by x so each persistent point travels a short way between scenes
    var idx = pts.map(function (_, i) { return i; }).sort(function (a, b) { return pts[a].x - pts[b].x || pts[a].y - pts[b].y; });
    var inv = []; idx.forEach(function (o, nw) { inv[o] = nw; });
    return {
      p: idx.map(function (i) { return pts[i]; }),
      s: seg.map(function (g) { return [inv[g[0]], inv[g[1]]]; }),
      label: label
    };
  }

  var scenes = [
    make(hotel(), "Hotel"), make(construction(), "Pembinaan"), make(manufacturing(), "Pembuatan"),
    make(plantation(), "Perladangan"), make(spa(), "Spa"), make(services(), "Perkhidmatan")
  ];

  /* ---------- DOM ---------- */
  function el(n, at) { var e = document.createElementNS(NS, n); for (var k in at) e.setAttribute(k, at[k]); return e; }
  var lineN = el("path", { fill: "none", stroke: NAVY, "stroke-width": 1, "stroke-opacity": .3, "stroke-linecap": "round" });
  var lineR = el("path", { fill: "none", stroke: RED, "stroke-width": 1.2, "stroke-opacity": .45, "stroke-linecap": "round" });
  var gl = el("g", {}), gp = el("g", {});
  gl.appendChild(lineN); gl.appendChild(lineR); svg.appendChild(gl); svg.appendChild(gp);
  var dots = [];
  for (var i = 0; i < N; i++) { var c = el("circle", { r: 2.3, fill: NAVY }); gp.appendChild(c); dots.push(c); }

  var A = new Float32Array(N * 2), B = new Float32Array(N * 2), P = new Float32Array(N * 2);
  function pos(sc, t, out) {
    for (var i = 0; i < N; i++) {
      var q = sc.p[i], x = q.x, y = q.y;
      if (q.m) {
        var r = q.m(t);
        if (r.s) { x = r.cx + (x - r.cx) * r.s; y = r.cy + (y - r.cy) * r.s; }
        if (r.a) { var cs = cos(r.a), sn = sin(r.a), dx = x - r.cx, dy = y - r.cy; x = r.cx + dx * cs - dy * sn; y = r.cy + dx * sn + dy * cs; }
        x += r.dx || 0; y += r.dy || 0;
      }
      out[i * 2] = x + .6 * cos(t * .0011 + i * 1.3);
      out[i * 2 + 1] = y + .9 * sin(t * .0015 + i * .7);
    }
  }
  function ease(u) { return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }

  var shown = -1;
  function paintColors(sc) {
    for (var i = 0; i < N; i++) {
      var a = sc.p[i].a;
      dots[i].setAttribute("fill", a ? RED : NAVY);
      dots[i].setAttribute("r", a ? 2.7 : 2.2);
    }
  }
  function render(t) {
    var cyc = HOLD + MORPH, n = scenes.length, k = Math.floor(t / cyc), ph = t - k * cyc;
    var a = k % n, b = (k + 1) % n, op = 1, cur = a, pts = P, i;
    pos(scenes[a], t, A);
    if (ph < HOLD) { pts = A; }
    else {
      var u = (ph - HOLD) / MORPH, e = ease(u);
      pos(scenes[b], t, B);
      for (i = 0; i < N * 2; i++) P[i] = A[i] + (B[i] - A[i]) * e;
      op = u < .25 ? 1 - u / .25 : u > .6 ? (u - .6) / .4 : 0;
      if (u >= .5) cur = b;
    }
    if (cur !== shown) { shown = cur; paintColors(scenes[cur]); if (cap) cap.textContent = scenes[cur].label; }
    for (i = 0; i < N; i++) { dots[i].setAttribute("cx", pts[i * 2].toFixed(1)); dots[i].setAttribute("cy", pts[i * 2 + 1].toFixed(1)); }
    var sc = scenes[cur], dn = "", dr = "";
    if (op > .01) {
      sc.s.forEach(function (g) {
        var s = "M" + pts[g[0] * 2].toFixed(1) + " " + pts[g[0] * 2 + 1].toFixed(1) + "L" + pts[g[1] * 2].toFixed(1) + " " + pts[g[1] * 2 + 1].toFixed(1);
        if (sc.p[g[0]].a && sc.p[g[1]].a) dr += s; else dn += s;
      });
    }
    lineN.setAttribute("d", dn); lineR.setAttribute("d", dr);
    gl.setAttribute("opacity", op.toFixed(2));
    if (cap) cap.style.opacity = op.toFixed(2);
  }

  /* ---------- loop: pauses off-screen; reduced motion = static first scene ---------- */
  var T = 0, last = null, raf = 0;
  render(0);
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  function frame(now) {
    if (last !== null) T += Math.min(now - last, 50);
    last = now; render(T); raf = requestAnimationFrame(frame);
  }
  function start() { if (!raf) { last = null; raf = requestAnimationFrame(frame); } }
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) { en[0].isIntersecting ? start() : stop(); }).observe(svg);
  } else start();
})();
