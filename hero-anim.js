/* Hero: shape-morphing sector animation — vanilla JS + inline SVG, no libraries.
   Each scene is layered vector artwork built from a shared set of "slots"
   (filled shapes + stroked lines). Every slot has a fixed vertex count, so a
   shape in one scene morphs vertex-by-vertex into its counterpart in the next
   (hotel windows -> floor slabs, crane rails -> robot arm, fronds -> lotus
   petals -> awning stripes ...). Slots unused in a scene grow from / shrink to
   their own centre. */
(function () {
  "use strict";
  var svg = document.getElementById("hero-anim-svg");
  if (!svg) return;
  var cap = document.getElementById("hero-anim-cap");

  var NS = "http://www.w3.org/2000/svg";
  var GY = 318;                 // ground line (viewBox 800 x 350)
  var HOLD = 2800, MORPH = 1400; // ms
  var FM = 48, LM = 40;         // vertices per filled shape / per line
  var sin = Math.sin, cos = Math.cos, PI = Math.PI, D = PI / 180;

  // [top, bottom] gradient colours — flyer palette
  var TONE = {
    navy: ["#1F4C93", "#0B2A5B"], navyD: ["#143D7C", "#071D40"],
    pale: ["#EDF2F9", "#DBE4F1"], mist: ["#E6EDF7", "#F4F7FB"],
    glass: ["#B4C9E8", "#5D80B9"], glassL: ["#E1EAF7", "#AFC4E4"],
    red: ["#F3474D", "#C41B22"], rose: ["#F8A0A3", "#E0232A"],
    gold: ["#FFD966", "#F2B200"], white: ["#FFFFFF", "#E6ECF5"],
    leaf: ["#2E63B4", "#0B2A5B"], steel: ["#8EA3C4", "#4C6592"]
  };

  /* ---------------- geometry helpers ---------------- */
  function R(x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; }
  function RR(x, y, w, h, r) {
    if (!r) return R(x, y, w, h);
    var p = [], c = [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]];
    c.forEach(function (q) { for (var i = 0; i <= 3; i++) { var a = (q[2] + i * 30) * D; p.push([q[0] + r * cos(a), q[1] + r * sin(a)]); } });
    return p;
  }
  function E(cx, cy, rx, ry, k) {
    k = k || 32; var p = [];
    for (var i = 0; i < k; i++) { var a = i / k * 2 * PI; p.push([cx + rx * cos(a), cy + ry * sin(a)]); }
    return p;
  }
  function C(cx, cy, r) { return E(cx, cy, r, r); }
  // leaf / frond / petal: curved blade, optional serrated (feathery) edge
  function leaf(cx, cy, deg, len, w, droop, serr) {
    var a = deg * D, dx = cos(a), dy = sin(a), nx = -dy, ny = dx, up = [], lo = [], n = 10;
    for (var i = 0; i <= n; i++) {
      var t = i / n, px = cx + dx * len * t, py = cy + dy * len * t + droop * t * t;
      var ww = w * sin(PI * Math.pow(t, .8)) * (serr && i % 2 ? .55 : 1);
      up.push([px + nx * ww, py + ny * ww]); lo.push([px - nx * ww, py - ny * ww]);
    }
    return up.concat(lo.slice(1, -1).reverse());
  }
  // tapered, slightly curved palm trunk
  function trunk(bx, tx, ty, w0, w1, bend) {
    var L = [], Rt = [], n = 8, mx = (bx + tx) / 2 + bend, my = (GY + ty) / 2;
    for (var i = 0; i <= n; i++) {
      var t = i / n, u = 1 - t;
      var x = u * u * bx + 2 * u * t * mx + t * t * tx, y = u * u * GY + 2 * u * t * my + t * t * ty, w = (w0 + (w1 - w0) * t) / 2;
      L.push([x - w, y]); Rt.push([x + w, y]);
    }
    return L.concat(Rt.reverse());
  }
  function zigV(x0, x1, y0, y1, st) { var p = [], i = 0; for (var y = y0; y >= y1 - .1; y -= st, i++) p.push([i % 2 ? x1 : x0, y]); return p; }
  function zigH(x0, x1, ya, yb, st) { var p = [], i = 0; for (var x = x0; x <= x1 + .1; x += st, i++) p.push([x, i % 2 ? yb : ya]); return p; }
  function arc(cx, cy, r, a0, a1, k) { var p = []; for (var i = 0; i <= k; i++) { var a = (a0 + (a1 - a0) * i / k) * D; p.push([cx + r * cos(a), cy + r * sin(a)]); } return p; }
  function wave(x0, x1, y, amp, k) { var p = []; for (var i = 0; i <= k; i++) p.push([x0 + (x1 - x0) * i / k, y + amp * sin(i * 1.4)]); return p; }

  // standing figure -> { hd, bd, al, ar, gl, gr, hat?, h }
  function fig(x, h, o) {
    o = o || {};
    var r = h * .085, hy = GY - h + r, sy = GY - h * .775, py = GY - h * .47, sw = h * .105, S = { h: h };
    function joint(s, e, side) { return [(s[0] + e[0]) / 2 + side * h * .03, (s[1] + e[1]) / 2 + h * .02]; }
    var shL = [x - sw * .78, sy + h * .035], shR = [x + sw * .78, sy + h * .035];
    var hL = o.hl || [x - sw * 1.25, py + h * .02], hR = o.hr || [x + sw * 1.25, py + h * .02];
    var hpL = [x - sw * .45, py - 2], hpR = [x + sw * .45, py - 2];
    var fL = o.fl || [x - sw * .85, GY - 3], fR = o.fr || [x + sw * .85, GY - 3];
    S.hd = C(x, hy, r);
    S.bd = RR(x - sw, sy, sw * 2, py - sy + 5, sw * .55);
    S.al = [shL, joint(shL, hL, -1), hL]; S.ar = [shR, joint(shR, hR, 1), hR];
    S.gl = [hpL, joint(hpL, fL, -.3), fL]; S.gr = [hpR, joint(hpR, fR, .3), fR];
    if (o.hat === "hard") S.hat = arc(x, hy - r * .1, r * 1.15, 180, 360, 8).concat([[x + r * 1.6, hy - r * .1], [x + r * 1.6, hy + r * .12], [x - r * 1.6, hy + r * .12], [x - r * 1.6, hy - r * .1]]);
    if (o.hat === "cap") S.hat = arc(x, hy - r * .15, r * 1.05, 180, 360, 8).concat([[x + r * 1.9, hy - r * .1], [x + r * 1.9, hy + r * .1], [x - r * 1.05, hy - r * .05]]);
    return S;
  }

  /* ---------------- scene building ---------------- */
  function put(s, name, p, tone, o) { o = o || {}; s[name] = { p: p, tone: tone, w: o.w || 0, o: o.o == null ? 1 : o.o, m: o.m || null }; }
  function putFig(s, F, o) {
    o = o || {};
    var two = !!o.two, h = F.h, m = o.m;
    var nm = two ? { hd: "h2", bd: "b2", al: "a2l", ar: "a2r", gl: "g2l", gr: "g2r" } : { hd: "hd", bd: "bd", al: "al", ar: "ar", gl: "gl", gr: "gr", hat: "hat" };
    var navyLook = o.look ? o.look === "navy" : two;
    var tn = navyLook ? { hd: "navyD", bd: "glass", al: "navy", ar: "navy", gl: "navy", gr: "navy" } : { hd: "navyD", bd: "red", al: "red", ar: "red", gl: "navy", gr: "navy", hat: o.hat || "gold" };
    var lw = { al: h * .072, ar: h * .072, gl: h * .085, gr: h * .085 };
    for (var k in nm) if (F[k]) put(s, nm[k], F[k], tn[k], { w: lw[k], m: m });
  }
  function common(s, hx, hy, hr) {
    put(s, "halo", C(hx, hy, hr), "mist", { m: function (t) { return { cx: hx, cy: hy, s: 1 + .025 * sin(t * .001) }; } });
    put(s, "ground", RR(40, GY, 720, 8, 3), "navyD");
  }

  function hotel() {
    var s = {}, walk = function (t) { return { dx: 5 * sin(t * .0012) }; };
    common(s, 560, 170, 135);
    put(s, "bg", RR(646, 132, 104, 186, 4), "pale");
    put(s, "main", RR(448, 74, 196, 244, 3), "navy");
    put(s, "main2", RR(438, 62, 216, 16, 4), "navyD");
    var lit = { 2: 1, 8: 1, 15: 1 };
    for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) { var i = r * 4 + c; put(s, "t" + i, RR(466 + c * 42, 94 + r * 40, 28, 26, 2), lit[i] ? "gold" : "glass"); }
    put(s, "t16", RR(522, 262, 48, 56, 2), "glassL");
    put(s, "t17", [[498, 262], [592, 262], [582, 246], [508, 246]], "red");
    put(s, "p5", RR(506, 36, 80, 22, 4), "red");
    put(s, "l3", [[520, 47], [572, 47]], "white", { w: 4 });
    put(s, "l0", [[300, 301], [300, 220], [392, 220], [392, 301]], "navyD", { w: 4, m: walk });
    put(s, "l1", [[292, 301], [400, 301]], "navyD", { w: 5, m: walk });
    put(s, "p0", RR(308, 250, 36, 50, 4), "navy", { m: walk });
    put(s, "p1", RR(350, 262, 32, 38, 4), "red", { m: walk });
    put(s, "p2", RR(314, 224, 28, 26, 3), "glassL", { m: walk });
    put(s, "p3", C(310, 309, 8), "navyD", { m: walk });
    put(s, "p4", C(382, 309, 8), "navyD", { m: walk });
    putFig(s, fig(245, 122, { hr: [300, 240], hat: "cap" }), { m: walk, hat: "navyD" });
    return s;
  }

  function construction() {
    var s = {}, sway = function (t) { return { cx: 402, cy: 78, a: .07 * sin(t * .0017) }; };
    common(s, 420, 165, 130);
    put(s, "bg", RR(706, 182, 48, 136, 3), "pale");
    put(s, "main", R(500, 106, 184, 212), "pale");
    put(s, "main2", RR(108, 54, 372, 4, 1), "navy");
    for (var i = 0; i < 5; i++) put(s, "t" + i, RR(494, 102 + 40 * i, 196, 8, 1), "navy");
    [500, 558, 616, 676].forEach(function (x, j) { put(s, "t" + (5 + j), R(x, 102, 8, 216), "navyD"); });
    put(s, "t9", R(508, 230, 50, 32), "glass"); put(s, "t10", R(566, 230, 50, 32), "glass");
    put(s, "t11", R(624, 230, 52, 32), "glass"); put(s, "t12", R(508, 270, 50, 48), "glass");
    put(s, "t13", R(566, 270, 50, 48), "glassL");
    put(s, "t14", RR(186, 72, 30, 22, 3), "red");
    put(s, "t15", RR(114, 72, 42, 24, 3), "navyD");
    put(s, "t16", RR(172, 300, 54, 18, 2), "navyD");
    put(s, "l0", [[188, GY], [188, 70]], "navy", { w: 3 });
    put(s, "l1", [[212, GY], [212, 70]], "navy", { w: 3 });
    put(s, "l2", zigV(188, 212, 316, 72, 24), "navy", { w: 1.4 });
    put(s, "l3", [[114, 56], [200, 20], [478, 56]], "navyD", { w: 1.6 });
    put(s, "l4", [[200, 56], [200, 20]], "navy", { w: 3.5 });
    put(s, "l5", [[402, 78], [402, 186]], "navyD", { w: 1.4, m: sway });
    put(s, "l6", zigH(110, 478, 57, 70, 16), "navy", { w: 1.3 });
    put(s, "l7", [[108, 70], [480, 70]], "navy", { w: 2.5 });
    put(s, "x0", [[398, 186], [406, 186], [406, 195], [413, 201], [409, 210], [400, 207], [404, 202], [398, 196]], "red", { m: sway });
    put(s, "x1", RR(392, 67, 20, 8, 2), "red");
    put(s, "x2", RR(364, 212, 76, 9, 2), "red", { m: sway });
    put(s, "p0", RR(284, 292, 48, 26, 2), "navy");
    put(s, "p1", RR(338, 300, 36, 18, 2), "steel");
    putFig(s, fig(448, 112, { hat: "hard", hl: [428, 228], hr: [470, 224] }));
    return s;
  }

  function manufacturing() {
    var s = {};
    var arm = function (t) { return { cx: 217, cy: 200, a: .16 * sin(t * .0016) }; };
    var slide = function (t) { return { dx: 7 * sin(t * .0016) }; };
    function puff(k) { return function (t) { return { cx: 676, cy: 52, s: 1 + .12 * sin(t * .0013 + k), dy: -4 * sin(t * .0011 + k), dx: 3 * sin(t * .0009 + k) }; }; }
    common(s, 560, 150, 140);
    put(s, "bg", RR(712, 160, 44, 158, 3), "pale");
    put(s, "main", [[400, GY], [400, 170], [460, 130], [460, 170], [520, 130], [520, 170], [580, 130], [580, 170], [640, 130], [640, 170], [700, 170], [700, GY]], "navy");
    put(s, "main2", RR(662, 72, 24, 100, 2), "navyD");
    for (var i = 0; i < 4; i++) {
      var x = 400 + 60 * i;
      put(s, "t" + i, [[x + 6, 166], [x + 54, 135], [x + 54, 166]], "glassL");
      put(s, "t" + (4 + i), RR(418 + 60 * i, 204, 44, 32, 2), "glass");
    }
    put(s, "t8", RR(522, 262, 50, 56, 2), "glassL");
    put(s, "t9", C(676, 54, 9), "mist", { m: puff(0) });
    put(s, "t10", C(692, 38, 12), "mist", { m: puff(1.5) });
    put(s, "t11", C(710, 26, 14), "mist", { m: puff(3) });
    put(s, "t12", RR(108, 244, 32, 46, 3), "glassL");
    put(s, "t13", RR(114, 250, 20, 12, 2), "gold");
    put(s, "t14", RR(150, 300, 74, 18, 3), "navyD");
    put(s, "t15", C(187, 290, 15), "navy");
    put(s, "t16", RR(246, 248, 140, 12, 6), "navyD");
    put(s, "t17", RR(326, 222, 30, 26, 3), "red", { m: slide });
    put(s, "l0", [[187, 290], [217, 200]], "navy", { w: 13 });
    put(s, "l1", [[217, 200], [300, 176]], "navy", { w: 10, m: arm });
    put(s, "l2", [[314, 160], [302, 166], [302, 186], [314, 192]], "red", { w: 4, m: arm });
    put(s, "l4", [[262, 260], [262, GY]], "navyD", { w: 4 });
    put(s, "l5", [[370, 260], [370, GY]], "navyD", { w: 4 });
    put(s, "x0", C(217, 200, 9), "red");
    put(s, "x1", C(300, 176, 7), "red", { m: arm });
    put(s, "x2", C(187, 290, 7), "red");
    put(s, "p0", C(258, 254, 6), "steel");
    put(s, "p1", C(374, 254, 6), "steel");
    putFig(s, fig(82, 100, { hat: "hard", hr: [112, 262] }));
    return s;
  }

  function plantation() {
    var s = {};
    function sw(cx, cy, ph) { return function (t) { return { cx: cx, cy: cy, a: .06 * sin(t * .0014 + ph) }; }; }
    var pole = function (t) { return { cx: 394, cy: 244, a: .05 * sin(t * .0017) }; };
    var A = [192, 224, 258, 292, 326, 358];
    common(s, 400, 170, 115);
    put(s, "bg", [[40, GY], [150, 292], [280, 302], [420, 276], [560, 296], [680, 280], [760, 300], [760, GY]], "pale");
    put(s, "main", trunk(186, 204, 124, 18, 9, -16), "navy");
    put(s, "main2", trunk(568, 548, 140, 18, 9, 18), "navy");
    for (var i = 0; i < 6; i++) {
      put(s, "t" + i, leaf(204, 124, A[i], 78, 13, 26, 1), "leaf", { m: sw(204, 124, 0) });
      put(s, "t" + (6 + i), leaf(548, 140, A[i], 82, 13, 28, 1), "leaf", { m: sw(548, 140, 1.7) });
    }
    [205, 270, 335].forEach(function (d, j) { put(s, "t" + (12 + j), leaf(716, 200, d, 52, 9, 16, 1), "leaf", { m: sw(716, 200, 3.1) }); });
    put(s, "t15", C(548, 155, 11), "red", { m: sw(548, 140, 1.7) });
    put(s, "t16", C(204, 138, 9), "red", { m: sw(204, 124, 0) });
    put(s, "t17", C(446, 284, 11), "red");
    put(s, "l0", [[394, 244], [520, 150]], "navyD", { w: 3, m: pole });
    put(s, "l1", [[712, GY], [716, 200]], "navy", { w: 7 });
    put(s, "x0", [[516, 153], [524, 142], [536, 139], [541, 145], [533, 146], [525, 151]], "red", { m: pole });
    put(s, "p0", [[420, 290], [472, 290], [466, 316], [426, 316]], "navyD");
    putFig(s, fig(372, 112, { hat: "hard", hl: [397, 242], hr: [405, 236] }));
    return s;
  }

  function spa() {
    var s = {};
    var breathe = function (t) { return { cx: 220, cy: 272, s: 1 + .035 * sin(t * .0015) }; };
    var press = function (t) { return { dy: 2.5 * sin(t * .003) }; };
    var flick = function (t) { return { cx: 325, cy: 285, s: 1 + .12 * sin(t * .009) }; };
    common(s, 230, 210, 120);
    put(s, "bg", [[500, 250], [500, 175]].concat(arc(590, 175, 90, 180, 360, 10), [[680, 175], [680, 250]]), "pale");
    put(s, "main", RR(426, 310, 308, 8, 4), "pale");           // floor mat
    put(s, "main2", E(220, 290, 130, 17), "glassL");
    put(s, "mid", RR(438, 244, 284, 15, 6), "navy");           // table top, drawn in front of the therapist
    put(s, "mid2", RR(462, 288, 236, 7, 3), "navyD");          // lower shelf, also in front
    // petals back to front
    [[-8, 56, 15, "rose"], [-172, 56, 15, "rose"], [-30, 74, 19, "rose"], [-150, 74, 19, "rose"], [-60, 88, 21, "red"], [-120, 88, 21, "red"], [-90, 98, 23, "red"]]
      .forEach(function (q, i) { put(s, "t" + i, leaf(220, 272, q[0], q[1], q[2], 0, 0), q[3], { m: breathe }); });
    put(s, "t7", E(104, 292, 24, 6), "leaf");
    put(s, "t8", E(338, 293, 22, 6), "leaf");
    put(s, "t10", RR(532, 228, 74, 12, 5), "white");
    put(s, "t11", E(384, 309, 22, 9), "navyD");
    put(s, "t12", E(384, 294, 17, 7), "navy");
    put(s, "t13", E(384, 282, 12, 6), "steel");
    put(s, "t14", RR(318, 286, 14, 30, 2), "white");
    put(s, "l0", [[472, 259], [472, GY]], "navyD", { w: 7 });
    put(s, "l1", [[688, 259], [688, GY]], "navyD", { w: 7 });
    put(s, "l2", wave(120, 320, 306, 2, 16), "glass", { w: 2, o: .8 });
    put(s, "x0", leaf(325, 285, -90, 16, 5, 0, 0), "gold", { m: flick });
    // client lying face-down on the table (standing figure turned 90 degrees)
    var c = fig(0, 250);
    ["bd", "al", "ar", "gl", "gr"].forEach(function (k) { c[k] = c[k].map(function (q) { return [455 + (q[1] - (GY - 250)), 234 + q[0] * .6]; }); });
    c.hd = C(470, 233, 13);
    c.h = 150; // limb thickness of a normal-size figure
    putFig(s, c, { look: "navy" });                                                     // client: drawn last, on the table
    putFig(s, fig(600, 150, { hl: [574, 216], hr: [626, 218] }), { two: 1, look: "red", m: press }); // therapist: behind the table
    return s;
  }

  function services() {
    var s = {}, mop = function (t) { return { cx: 311, cy: 224, a: .12 * sin(t * .0019) }; };
    common(s, 560, 170, 140);
    put(s, "bg", RR(704, 140, 56, 178, 3), "pale");
    put(s, "main", RR(418, 112, 276, 206, 3), "navy");
    put(s, "main2", RR(474, 62, 164, 34, 4), "red");
    var w = 300 / 8;
    for (var i = 0; i < 8; i++) {
      var x = 406 + i * w;
      put(s, "t" + i, [[x, 100], [x + w, 100], [x + w, 124], [x + w / 2, 134], [x, 124]], i % 2 ? "white" : "red");
    }
    put(s, "t8", RR(438, 152, 80, 108, 2), "glass");
    put(s, "t9", RR(522, 152, 80, 108, 2), "glass");
    put(s, "t10", RR(616, 170, 58, 148, 2), "glassL");
    put(s, "t11", RR(624, 238, 5, 18, 2), "navyD");
    put(s, "t12", RR(452, 228, 18, 32, 2), "white");
    put(s, "t13", RR(476, 236, 16, 24, 2), "rose");
    put(s, "t14", RR(540, 224, 22, 36, 2), "white");
    put(s, "t15", [[350, GY], [368, 260], [386, GY]], "gold");
    put(s, "t16", [[168, 276], [222, 276], [214, GY], [176, GY]], "navy");
    put(s, "t17", E(195, 277, 25, 5), "glass");
    put(s, "l0", [[324, 184], [284, 308]], "navyD", { w: 4, m: mop });
    put(s, "l1", arc(195, 276, 24, 180, 360, 10), "navyD", { w: 2.5 });
    put(s, "l2", [[406, 100], [706, 100]], "navyD", { w: 4 });
    put(s, "l3", [[498, 79], [614, 79]], "white", { w: 5 });
    put(s, "x0", [[262, 306], [306, 306], [308, GY], [260, GY]], "steel", { m: mop });
    putFig(s, fig(258, 124, { hat: "cap", hl: [307, 236], hr: [315, 212] }), { hat: "navyD" });
    return s;
  }

  /* ---------------- slots (fixed z-order) ---------------- */
  var SLOTS = [];
  function slot(n, isLine, M) { SLOTS.push({ n: n, s: isLine, M: M }); }
  ["halo", "bg", "ground", "main", "main2"].forEach(function (n) { slot(n, 0, FM); });
  for (var i = 0; i < 18; i++) slot("t" + i, 0, FM);
  for (i = 0; i < 8; i++) slot("l" + i, 1, LM);
  for (i = 0; i < 6; i++) slot("p" + i, 0, FM);
  slot("g2l", 1, 3); slot("g2r", 1, 3); slot("b2", 0, FM); slot("a2l", 1, 3); slot("a2r", 1, 3); slot("h2", 0, FM);
  slot("mid2", 0, FM); slot("mid", 0, FM);
  slot("gl", 1, 3); slot("gr", 1, 3); slot("bd", 0, FM); slot("al", 1, 3); slot("ar", 1, 3); slot("hd", 0, FM); slot("hat", 0, FM);
  for (i = 0; i < 3; i++) slot("x" + i, 0, FM);

  /* ---------------- shape normalisation ---------------- */
  function resample(p, M, closed) {
    var n = p.length, ne = closed ? n : n - 1, lens = [], tot = 0, i, j;
    for (i = 0; i < ne; i++) { var a = p[i], b = p[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); lens.push(l); tot += l; }
    var out = [];
    if (n > M) { // too many vertices: uniform arc-length resample
      var step = closed ? tot / M : tot / (M - 1), seg = 0, acc = 0;
      for (j = 0; j < M; j++) {
        var d = Math.min(j * step, tot - 1e-6);
        while (seg < ne - 1 && acc + lens[seg] < d) { acc += lens[seg]; seg++; }
        var A = p[seg], B = p[(seg + 1) % n], u = lens[seg] ? (d - acc) / lens[seg] : 0;
        out.push([A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u]);
      }
      return out;
    }
    // keep every original vertex (sharp corners), insert extras proportionally to edge length
    var extra = M - n, raw = lens.map(function (l) { return tot ? l / tot * extra : extra / ne; }), k = raw.map(Math.floor);
    var left = extra - k.reduce(function (s, v) { return s + v; }, 0);
    raw.map(function (r, q) { return [r - k[q], q]; }).sort(function (x, y) { return y[0] - x[0]; }).slice(0, left).forEach(function (f) { k[f[1]]++; });
    for (i = 0; i < ne; i++) {
      var P = p[i], Q = p[(i + 1) % n];
      out.push(P);
      for (j = 1; j <= k[i]; j++) { var t = j / (k[i] + 1); out.push([P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t]); }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  function hex(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  function norm(kf, sl) {
    var p = kf.p.slice();
    if (!sl.s) {
      var area = 0;
      for (var i = 0; i < p.length; i++) { var a = p[i], b = p[(i + 1) % p.length]; area += a[0] * b[1] - b[0] * a[1]; }
      if (area < 0) p.reverse();
    }
    p = resample(p, sl.M, !sl.s);
    var cx = 0, cy = 0; p.forEach(function (q) { cx += q[0]; cy += q[1]; }); cx /= p.length; cy /= p.length;
    if (!sl.s) { // start at the vertex pointing top-left of the centre, so shapes line up when morphing
      var best = 0, bd = 9;
      p.forEach(function (q, j) { var d = Math.abs(Math.atan2(q[1] - cy, q[0] - cx) + .75 * PI); if (d > PI) d = 2 * PI - d; if (d < bd) { bd = d; best = j; } });
      p = p.slice(best).concat(p.slice(0, best));
    }
    var f = new Float64Array(p.length * 2), z = new Float64Array(p.length * 2);
    p.forEach(function (q, j) { f[j * 2] = q[0]; f[j * 2 + 1] = q[1]; z[j * 2] = cx; z[j * 2 + 1] = cy; });
    var tn = TONE[kf.tone];
    return { f: f, z: z, cx: cx, cy: cy, top: hex(tn[0]), bot: hex(tn[1]), w: kf.w, o: kf.o, m: kf.m };
  }

  var LABELS = ["Hotel", "Pembinaan", "Pembuatan", "Perladangan", "Spa", "Perkhidmatan"];
  function label(k) { var v = window.i18n ? window.i18n.t("scene" + k) : ""; return v || LABELS[k]; }
  document.addEventListener("langchange", function () { if (cap && shown >= 0) cap.textContent = label(shown); });
  var SC = [hotel(), construction(), manufacturing(), plantation(), spa(), services()].map(function (s) {
    return SLOTS.map(function (sl) { return s[sl.n] ? norm(s[sl.n], sl) : null; });
  });

  /* ---------------- DOM ---------------- */
  function el(n, at, parent) { var e = document.createElementNS(NS, n); for (var k in at) e.setAttribute(k, at[k]); if (parent) parent.appendChild(e); return e; }
  var defs = el("defs", {}, svg), uid = "hm" + Math.random().toString(36).slice(2, 6);
  SLOTS.forEach(function (sl, i) {
    sl.bufA = new Float64Array(sl.M * 2); sl.bufB = new Float64Array(sl.M * 2);
    sl.cache = {};
    if (sl.s) {
      sl.el = el("path", { fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }, svg);
    } else {
      var g = el("linearGradient", { id: uid + i, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
      sl.s0 = el("stop", { offset: 0 }, g); sl.s1 = el("stop", { offset: 1 }, g);
      sl.el = el("path", { fill: "url(#" + uid + i + ")" }, svg);
    }
  });

  /* ---------------- rendering ---------------- */
  function place(kf, t, src, out) {
    var r = kf.m ? kf.m(t) : null, n = src.length;
    for (var i = 0; i < n; i += 2) {
      var x = src[i], y = src[i + 1];
      if (r) {
        if (r.s) { x = r.cx + (x - r.cx) * r.s; y = r.cy + (y - r.cy) * r.s; }
        if (r.a) { var c = cos(r.a), s = sin(r.a), dx = x - r.cx, dy = y - r.cy; x = r.cx + dx * c - dy * s; y = r.cy + dx * s + dy * c; }
        x += r.dx || 0; y += r.dy || 0;
      }
      out[i] = x; out[i + 1] = y;
    }
  }
  function rgb(a, b, u) { return "rgb(" + Math.round(a[0] + (b[0] - a[0]) * u) + "," + Math.round(a[1] + (b[1] - a[1]) * u) + "," + Math.round(a[2] + (b[2] - a[2]) * u) + ")"; }
  function setA(sl, k, v, e) { if (sl.cache[k] !== v) { sl.cache[k] = v; (e || sl.el).setAttribute(k === "c0" || k === "c1" ? "stop-color" : k, v); } }
  function ease(u) { return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }

  var shown = -1;
  function render(t) {
    var cyc = HOLD + MORPH, n = SC.length, k = Math.floor(t / cyc), ph = t - k * cyc;
    var a = k % n, b = (k + 1) % n, U = ph < HOLD ? -1 : (ph - HOLD) / MORPH;
    SLOTS.forEach(function (sl, i) {
      var A = SC[a][i], B = SC[b][i];
      if (U < 0) B = null;
      if (!A && !B) { setA(sl, "d", ""); return; }
      var e = 0, pA, pB, fa, fb, oa, ob;
      if (U >= 0) {
        var ref = B || A, delay = .3 * Math.max(0, Math.min(1, ref.cx / 800));
        e = ease(Math.max(0, Math.min(1, (U - delay) / .7)));
      }
      if (A) { place(A, t, A.f, sl.bufA); oa = A.o; } else { sl.bufA.set(B.z); oa = 0; }
      if (U < 0) { fa = fb = A; ob = oa; sl.bufB.set(sl.bufA); }
      else {
        if (B) { place(B, t, B.f, sl.bufB); ob = B.o; } else { sl.bufB.set(A.z); ob = 0; }
        fa = A || B; fb = B || A;
      }
      var P = sl.bufA, Q = sl.bufB, d = "";
      for (var j = 0; j < P.length; j += 2) {
        d += (j ? "L" : "M") + (P[j] + (Q[j] - P[j]) * e).toFixed(1) + " " + (P[j + 1] + (Q[j + 1] - P[j + 1]) * e).toFixed(1);
      }
      if (!sl.s) d += "Z";
      setA(sl, "d", d);
      setA(sl, "opacity", (oa + (ob - oa) * e).toFixed(2));
      if (sl.s) {
        setA(sl, "stroke", rgb(fa.bot, fb.bot, e));
        setA(sl, "stroke-width", (fa.w + (fb.w - fa.w) * e).toFixed(2));
      } else {
        setA(sl, "c0", rgb(fa.top, fb.top, e), sl.s0);
        setA(sl, "c1", rgb(fa.bot, fb.bot, e), sl.s1);
      }
    });
    var cur = U > .45 ? b : a;
    if (cur !== shown) { shown = cur; if (cap) cap.textContent = label(cur); }
    if (cap) cap.style.opacity = (U < 0 ? 1 : U < .3 ? 1 - U / .3 : U > .6 ? (U - .6) / .4 : 0).toFixed(2);
  }

  /* ---------------- loop: pause off-screen; reduced motion = static first scene ---------------- */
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
    new IntersectionObserver(function (en) { if (en[0].isIntersecting) start(); else stop(); }).observe(svg);
  } else start();

})();
