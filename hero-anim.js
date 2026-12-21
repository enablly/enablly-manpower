/* Hero: shape-morphing sector illustration — vanilla JS + inline SVG, no libraries.
   v3 "wow" pass:
   - full-bleed stage wash + five depth layers (sun, far, ground, back, mid, front, over, fx)
     with parallax during scene changes and a slow cinematic camera drift while holding
   - pooled shape slots per layer: every scene's shapes are paired by position with the next
     scene's shapes and morph vertex-by-vertex (windows -> floor slabs -> glazing -> fronds ->
     lotus petals -> awning stripes ...); extra shapes grow from / shrink to their centre
   - ambient life: per-vertex waves (steam, ripples), blinking lights, swaying fronds,
     and one particle layer (motes, leaves, sparks, steam)
   - single requestAnimationFrame loop; static shapes are not redrawn while a scene holds;
     pauses off-screen; prefers-reduced-motion shows the first scene still. */
(function () {
  "use strict";
  var svg = document.getElementById("hero-anim-svg");
  if (!svg) return;
  var cap = document.getElementById("hero-anim-cap");

  var NS = "http://www.w3.org/2000/svg";
  var W = 800, H = 350, GY = 326;
  var HOLD = 2800, MORPH = 1400;
  var FM = 36, LM = 32, POOL = 36;
  var sin = Math.sin, cos = Math.cos, PI = Math.PI, D = PI / 180;

  // [top, bottom] gradient pairs — flyer palette + light blue-grey washes
  var TONE = {
    navy: ["#1F4C93", "#0B2A5B"], navyD: ["#143D7C", "#071D40"],
    pale: ["#EDF2F9", "#DBE4F1"], mist: ["#E3EBF6", "#F1F5FA"],
    glass: ["#B4C9E8", "#5D80B9"], glassL: ["#E4ECF8", "#B3C7E5"],
    red: ["#F3474D", "#C41B22"], rose: ["#F8A0A3", "#E0232A"],
    gold: ["#FFD966", "#F2B200"], white: ["#FFFFFF", "#E6ECF5"],
    leaf: ["#2E63B4", "#0B2A5B"], steel: ["#8EA3C4", "#4C6592"],
    far: ["#BCCBE3", "#A9BCDB"], far2: ["#D7E1F0", "#C6D4EA"], leafF: ["#9DB3D6", "#86A0CA"],
    ground: ["#D3DEEE", "#BFCFE6"], sunP: ["#FFF1C9", "#FFE39A"],
    skyA: ["#D9E5F4", "#F6F8FC"], skyP: ["#E4EBF6", "#FCF3DD"], skyS: ["#E6ECF6", "#F8F2F3"]
  };

  /* ---------------- geometry helpers ---------------- */
  function R(x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; }
  function RR(x, y, w, h, r) {
    if (!r) return R(x, y, w, h);
    var p = [], c = [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]];
    c.forEach(function (q) { for (var i = 0; i <= 3; i++) { var a = (q[2] + i * 30) * D; p.push([q[0] + r * cos(a), q[1] + r * sin(a)]); } });
    return p;
  }
  function E(cx, cy, rx, ry, k) { k = k || 28; var p = []; for (var i = 0; i < k; i++) { var a = i / k * 2 * PI; p.push([cx + rx * cos(a), cy + ry * sin(a)]); } return p; }
  function C(cx, cy, r) { return E(cx, cy, r, r); }
  function leaf(cx, cy, deg, len, w, droop, serr) {
    var a = deg * D, dx = cos(a), dy = sin(a), nx = -dy, ny = dx, up = [], lo = [], n = 10;
    for (var i = 0; i <= n; i++) {
      var t = i / n, px = cx + dx * len * t, py = cy + dy * len * t + droop * t * t;
      var ww = w * sin(PI * Math.pow(t, .8)) * (serr && i % 2 ? .55 : 1);
      up.push([px + nx * ww, py + ny * ww]); lo.push([px - nx * ww, py - ny * ww]);
    }
    return up.concat(lo.slice(1, -1).reverse());
  }
  function trunk(bx, tx, ty, w0, w1, bend) {
    var L = [], Rt = [], n = 8, mx = (bx + tx) / 2 + bend, my = (GY + ty) / 2;
    for (var i = 0; i <= n; i++) {
      var t = i / n, u = 1 - t, x = u * u * bx + 2 * u * t * mx + t * t * tx, y = u * u * GY + 2 * u * t * my + t * t * ty, w = (w0 + (w1 - w0) * t) / 2;
      L.push([x - w, y]); Rt.push([x + w, y]);
    }
    return L.concat(Rt.reverse());
  }
  function arch(x0, x1, ySpring, yBase, k) {
    var cx = (x0 + x1) / 2, r = (x1 - x0) / 2, p = [[x0, yBase], [x0, ySpring]];
    for (var i = 1; i < k; i++) { var a = (180 + 180 * i / k) * D; p.push([cx + r * cos(a), ySpring + r * sin(a)]); }
    return p.concat([[x1, ySpring], [x1, yBase]]);
  }
  function zigV(x0, x1, y0, y1, st) { var p = [], i = 0; for (var y = y0; y >= y1 - .1; y -= st, i++) p.push([i % 2 ? x1 : x0, y]); return p; }
  function zigH(x0, x1, ya, yb, st) { var p = [], i = 0; for (var x = x0; x <= x1 + .1; x += st, i++) p.push([x, i % 2 ? yb : ya]); return p; }
  function arc(cx, cy, r, a0, a1, k) { var p = []; for (var i = 0; i <= k; i++) { var a = (a0 + (a1 - a0) * i / k) * D; p.push([cx + r * cos(a), cy + r * sin(a)]); } return p; }
  function wave(x0, x1, y, amp, k) { var p = []; for (var i = 0; i <= k; i++) p.push([x0 + (x1 - x0) * i / k, y + amp * sin(i * 1.4)]); return p; }
  function scallop(x0, x1, yTop, yBot, n) {
    var p = [[x0, yTop], [x1, yTop]], w = (x1 - x0) / n;
    for (var i = n; i > 0; i--) { p.push([x0 + i * w, yBot]); p.push([x0 + (i - .5) * w, yBot + 7]); }
    p.push([x0, yBot]); return p;
  }

  // standing figure -> { hd, bd, al, ar, gl, gr, hat?, h }; o.gy = floor level
  function fig(x, h, o) {
    o = o || {};
    var G = o.gy || GY, r = h * .085, hy = G - h + r, sy = G - h * .775, py = G - h * .47, sw = h * .105, S = { h: h };
    function joint(s, e, side) { return [(s[0] + e[0]) / 2 + side * h * .03, (s[1] + e[1]) / 2 + h * .02]; }
    var shL = [x - sw * .78, sy + h * .035], shR = [x + sw * .78, sy + h * .035];
    var hL = o.hl || [x - sw * 1.25, py + h * .02], hR = o.hr || [x + sw * 1.25, py + h * .02];
    var hpL = [x - sw * .45, py - 2], hpR = [x + sw * .45, py - 2];
    var fL = [x - sw * .85, G - 3], fR = [x + sw * .85, G - 3];
    S.hd = C(x, hy, r);
    S.bd = RR(x - sw, sy, sw * 2, py - sy + 5, sw * .55);
    S.al = [shL, joint(shL, hL, -1), hL]; S.ar = [shR, joint(shR, hR, 1), hR];
    S.gl = [hpL, joint(hpL, fL, -.3), fL]; S.gr = [hpR, joint(hpR, fR, .3), fR];
    if (o.hat === "hard") S.hat = arc(x, hy - r * .1, r * 1.15, 180, 360, 8).concat([[x + r * 1.6, hy - r * .1], [x + r * 1.6, hy + r * .12], [x - r * 1.6, hy + r * .12], [x - r * 1.6, hy - r * .1]]);
    if (o.hat === "cap") S.hat = arc(x, hy - r * .15, r * 1.05, 180, 360, 8).concat([[x + r * 1.9, hy - r * .1], [x + r * 1.9, hy + r * .1], [x - r * 1.05, hy - r * .05]]);
    return S;
  }

  /* ---------------- motions (return a transform for one shape at time t) ---------------- */
  function rot(cx, cy, amp, sp, ph) { return function (t) { return { cx: cx, cy: cy, a: amp * sin(t * sp + (ph || 0)) }; }; }
  function slideX(amp, sp, ph) { return function (t) { return { dx: amp * sin(t * sp + (ph || 0)) }; }; }
  function bobY(amp, sp, ph) { return function (t) { return { dy: amp * sin(t * sp + (ph || 0)) }; }; }
  function blink(ph) { return function (t) { return { op: .55 + .45 * Math.pow(Math.max(0, sin(t * .0021 + ph)), 2) }; }; }
  function breathe(cx, cy, amp, sp, ph) { return function (t) { return { cx: cx, cy: cy, s: 1 + amp * sin(t * sp + (ph || 0)) }; }; }
  function waver(ax, ay, k, sp) { return function (t) { return { wx: ax, wy: ay, k: k, sp: sp }; }; }

  /* ---------------- scene building ---------------- */
  function add(s, cat, p, tone, o) {
    o = o || {};
    (s[cat] = s[cat] || []).push({ p: p, tone: tone, w: o.w || 0, o: o.o == null ? 1 : o.o, m: o.m || null });
  }
  function base(s, sky) {
    s.sky = sky;
    add(s, "ground", RR(-20, GY, 840, 40, 0), "ground");
    add(s, "backL", [[0, GY], [800, GY]], "navyD", { w: 2.5 });
  }
  function sun(s, x, y, r, tone, halo) {
    add(s, "sun", C(x, y, r), tone || "sunP", { m: breathe(x, y, .02, .0009) });
    if (halo) add(s, "sun", C(x, y, r * 1.5), "sunP", { o: .35, m: breathe(x, y, .03, .0007, 1) });
  }
  function skyline(s, cat, list, tone) { list.forEach(function (b) { add(s, cat, RR(b[0], GY - b[2], b[1], b[2] + 2, 2), tone); }); }
  function putFig(s, F, slot, look, m, hatTone) {
    var red = look !== "navy";
    var tn = red ? { hd: "navyD", bd: "red", al: "red", ar: "red", gl: "navy", gr: "navy", hat: hatTone || "gold" }
                 : { hd: "navyD", bd: "glass", al: "navy", ar: "navy", gl: "navy", gr: "navy", hat: hatTone || "gold" };
    var lw = { al: F.h * .072, ar: F.h * .072, gl: F.h * .085, gr: F.h * .085 };
    ["gl", "gr", "bd", "al", "ar", "hd", "hat"].forEach(function (k) {
      if (F[k]) add(s, slot + k, F[k], tn[k], { w: lw[k], m: m });
    });
  }
  function palm(s, catT, catL, bx, tx, ty, sc, ph, n, toneT, toneL) {
    add(s, catT, trunk(bx, tx, ty, 20 * sc, 10 * sc, 14 * sc * (bx < tx ? -1 : 1)), toneT || "navy");
    var m = rot(tx, ty, .06, .0014, ph);
    for (var i = 0; i < n; i++) {
      var d = 188 + i * (174 / (n - 1));
      add(s, catL, leaf(tx, ty, d, 90 * sc, 15 * sc, 30 * sc, 1), toneL || "leaf", { m: m });
    }
    return m;
  }

  function hotel() {
    var s = {}, walk = slideX(5, .0012);
    base(s, "skyA");
    sun(s, 150, 96, 40, "sunP", true);
    skyline(s, "far", [[8, 58, 150], [70, 44, 196], [118, 66, 118], [196, 48, 138], [676, 56, 212], [736, 58, 150]], "far2");
    add(s, "back", RR(300, 42, 250, 290, 3), "navy");
    add(s, "back", RR(550, 120, 112, 210, 3), "navyD");
    add(s, "back", RR(290, 30, 270, 16, 4), "navyD");
    add(s, "back", RR(375, 6, 100, 20, 5), "red");
    add(s, "backL", [[392, 16], [458, 16]], "white", { w: 3.5 });
    var lit = { 1: 1, 7: 1, 8: 1, 13: 1, 19: 1, 22: 1, 26: 1 };
    for (var r = 0; r < 6; r++) for (var c = 0; c < 5; c++) {
      var i = r * 5 + c;
      add(s, "mid", RR(318 + c * 46, 60 + r * 34, 30, 22, 2), lit[i] ? "gold" : "glass", lit[i] ? { m: blink(i) } : null);
    }
    for (r = 0; r < 5; r++) for (c = 0; c < 2; c++) add(s, "mid", RR(568 + c * 46, 140 + r * 34, 28, 20, 2), (r * 2 + c) % 4 === 1 ? "gold" : "glass");
    add(s, "mid", RR(395, 262, 60, 64, 2), "glassL");
    add(s, "midL", [[425, 262], [425, GY]], "white", { w: 2 });
    add(s, "front", scallop(372, 478, 244, 258, 6), "red");
    add(s, "front", RR(352, 296, 30, 30, 3), "navyD"); add(s, "front", C(367, 290, 17), "leaf");
    add(s, "front", RR(490, 296, 30, 30, 3), "navyD"); add(s, "front", C(505, 290, 17), "leaf");
    add(s, "frontL", [[588, GY], [588, 240]], "navyD", { w: 4 });
    add(s, "fx", C(588, 234, 8), "gold", { m: blink(2) });
    // luggage cart
    add(s, "frontL", [[170, 306], [170, 226], [256, 226], [256, 306]], "navyD", { w: 4, m: walk });
    add(s, "frontL", [[162, 307], [264, 307]], "navyD", { w: 5, m: walk });
    add(s, "front", RR(178, 256, 36, 48, 4), "navy", { m: walk });
    add(s, "front", RR(218, 266, 32, 38, 4), "red", { m: walk });
    add(s, "front", RR(184, 230, 28, 26, 3), "glassL", { m: walk });
    add(s, "front", RR(220, 240, 30, 26, 3), "steel", { m: walk });
    add(s, "front", C(180, 315, 8), "navyD", { m: walk }); add(s, "front", C(250, 315, 8), "navyD", { m: walk });
    // guest with suitcase at the door, foreground palm
    add(s, "front", RR(552, 286, 22, 38, 4), "red");
    palm(s, "front", "front", 742, 732, 132, .85, 0, 6);
    putFig(s, fig(118, 128, { hr: [170, 246], hat: "cap" }), "f1", "red", walk, "navyD");
    putFig(s, fig(534, 100, { hr: [553, 290] }), "f2", "navy");
    s.particles = [{ kind: "twinkle", n: 16, x0: 300, x1: 670, y0: 40, y1: 260, col: ["#FFD966", "#FFFFFF"], r0: 1.2, r1: 2.6 },
                   { kind: "rise", n: 8, x0: 20, x1: 780, y0: 60, y1: 330, col: ["#FFFFFF"], r0: 1.5, r1: 3, sp: 14 }];
    return s;
  }

  function construction() {
    var s = {}, sway = rot(400, 64, .07, .0017);
    base(s, "skyA");
    sun(s, 640, 84, 36, "sunP", true);
    skyline(s, "far", [[8, 50, 132], [62, 40, 172], [106, 60, 112], [700, 44, 160], [748, 52, 118]], "far2");
    add(s, "farL", [[740, GY - 160], [740, 110]], "far", { w: 2 });
    add(s, "farL", [[706, 114], [792, 114]], "far", { w: 2 });
    // building frame
    add(s, "back", R(440, 60, 240, 266), "pale");
    for (var i = 0; i < 6; i++) add(s, "mid", RR(432, 56 + 44 * i, 256, 8, 1), "navy");
    [440, 498, 556, 614, 672].forEach(function (x) { add(s, "mid", R(x, 56, 8, 270), "navyD"); });
    [[448, 244], [506, 244], [564, 244], [622, 244]].forEach(function (q) { add(s, "mid", R(q[0], q[1], 50, 36), "glass"); });
    [[448, 288], [506, 288], [564, 288]].forEach(function (q) { add(s, "mid", R(q[0], q[1], 50, 38), "glass"); });
    [[448, 200], [506, 200]].forEach(function (q) { add(s, "mid", R(q[0], q[1], 50, 36), "glassL"); });
    // scaffolding
    add(s, "midL", [[692, GY], [692, 56]], "steel", { w: 2 });
    add(s, "midL", [[716, GY], [716, 56]], "steel", { w: 2 });
    add(s, "midL", zigV(692, 716, 326, 56, 22), "steel", { w: 1.2 });
    // tower crane
    add(s, "backL", [[150, GY], [150, 64]], "navy", { w: 3 });
    add(s, "backL", [[174, GY], [174, 64]], "navy", { w: 3 });
    add(s, "backL", zigV(150, 174, 322, 64, 22), "navy", { w: 1.4 });
    add(s, "backL", [[66, 50], [484, 50]], "navy", { w: 2.5 });
    add(s, "backL", [[66, 64], [484, 64]], "navy", { w: 2.5 });
    add(s, "backL", zigH(176, 484, 50, 64, 14), "navy", { w: 1.2 });
    add(s, "backL", zigH(66, 150, 50, 64, 14), "navy", { w: 1.2 });
    add(s, "backL", [[66, 50], [162, 14], [484, 50]], "navyD", { w: 1.6 });
    add(s, "backL", [[162, 50], [162, 14]], "navy", { w: 3.5 });
    add(s, "backL", [[400, 66], [400, 178]], "navyD", { w: 1.4, m: sway });
    add(s, "mid", RR(148, 66, 30, 22, 3), "red");
    add(s, "mid", RR(72, 66, 46, 26, 3), "navyD");
    add(s, "mid", RR(390, 61, 20, 8, 2), "red");
    add(s, "fx", [[396, 178], [404, 178], [404, 187], [411, 193], [407, 202], [398, 199], [402, 194], [396, 188]], "red", { m: sway });
    add(s, "fx", RR(360, 204, 80, 10, 2), "red", { m: sway });
    add(s, "fx", C(162, 12, 4), "red", { m: blink(0) });
    // site props
    add(s, "front", RR(134, 306, 56, 20, 2), "navyD");
    add(s, "front", RR(236, 290, 56, 36, 2), "red");
    add(s, "frontL", [[236, 302], [292, 302]], "white", { w: 1.5 });
    add(s, "frontL", [[236, 314], [292, 314]], "white", { w: 1.5 });
    add(s, "front", C(320, 316, 9), "steel"); add(s, "front", C(339, 316, 9), "steel"); add(s, "front", C(329, 300, 9), "steel");
    add(s, "front", RR(352, 300, 36, 26, 7), "pale"); add(s, "front", RR(355, 282, 30, 20, 7), "pale");
    add(s, "front", [[746, GY], [760, 286], [774, GY]], "red");
    add(s, "fx", RR(752, 306, 16, 6, 2), "white");
    putFig(s, fig(476, 120, { hat: "hard", hl: [446, 214], hr: [494, 208] }), "f1", "red");
    putFig(s, fig(600, 56, { gy: 236, hat: "hard" }), "f2", "navy", bobY(1, .002));
    s.particles = [{ kind: "rise", n: 18, x0: 120, x1: 780, y0: 200, y1: 330, col: ["#B9C7DD", "#FFFFFF"], r0: 1.4, r1: 3.2, sp: 10 },
                   { kind: "twinkle", n: 6, x0: 380, x1: 440, y0: 170, y1: 220, col: ["#FFD966"], r0: 1, r1: 2 }];
    return s;
  }

  function manufacturing() {
    var s = {}, arm = rot(360, 210, .16, .0016), slide = slideX(8, .0016);
    base(s, "skyA");
    add(s, "sun", C(600, 120, 90), "mist", { o: .9, m: breathe(600, 120, .02, .0009) });
    skyline(s, "far", [[14, 92, 120], [110, 26, 160], [146, 70, 96]], "far2");
    add(s, "back", [[350, GY], [350, 150], [412, 110], [412, 150], [474, 110], [474, 150], [536, 110], [536, 150], [598, 110], [598, 150], [660, 110], [660, 150], [780, 150], [780, GY]], "navy");
    add(s, "back", RR(690, 44, 26, 110, 2), "navyD");
    add(s, "back", RR(732, 70, 22, 84, 2), "navyD");
    for (var i = 0; i < 5; i++) { var x = 350 + 62 * i; add(s, "mid", [[x + 6, 146], [x + 56, 116], [x + 56, 146]], "glassL"); }
    for (i = 0; i < 6; i++) add(s, "mid", RR(366 + 68 * i, 172, 46, 30, 2), i === 2 ? "gold" : "glass", i === 2 ? { m: blink(1) } : null);
    add(s, "mid", RR(560, 238, 80, 88, 2), "glassL");
    for (i = 0; i < 4; i++) add(s, "midL", [[560, 254 + 18 * i], [640, 254 + 18 * i]], "steel", { w: 1.5 });
    add(s, "mid", C(420, 266, 14), "white"); add(s, "mid", C(470, 266, 14), "white");
    add(s, "midL", [[420, 266], [428, 258]], "red", { w: 2, m: rot(420, 266, .5, .002) });
    add(s, "midL", [[470, 266], [462, 257]], "red", { w: 2, m: rot(470, 266, .4, .0026, 1) });
    add(s, "midL", [[350, 228], [540, 228], [540, GY]], "steel", { w: 5 });
    // conveyor + boxes
    add(s, "front", RR(20, 258, 262, 12, 6), "navyD");
    for (i = 0; i < 6; i++) add(s, "front", C(32 + 46 * i, 264, 6), "steel");
    [40, 150, 262].forEach(function (x) { add(s, "frontL", [[x, 270], [x, GY]], "navyD", { w: 4 }); });
    [[50, 232, 30, 26, "red"], [104, 236, 26, 22, "navy"], [156, 230, 32, 28, "pale"], [208, 234, 28, 24, "red"]]
      .forEach(function (b) { add(s, "front", RR(b[0], b[1], b[2], b[3], 3), b[4], { m: slide }); });
    // robot arm
    add(s, "front", RR(300, 306, 70, 20, 3), "navyD");
    add(s, "front", C(335, 296, 14), "navy");
    add(s, "frontL", [[335, 296], [360, 210]], "navy", { w: 13 });
    add(s, "topL", [[360, 210], [288, 188]], "navy", { w: 10, m: arm });
    add(s, "topL", [[276, 176], [288, 182], [288, 196], [276, 202]], "red", { w: 4, m: arm });
    add(s, "fx", C(360, 210, 9), "red"); add(s, "fx", C(288, 188, 7), "red", { m: arm }); add(s, "fx", C(335, 296, 7), "red");
    // control panel
    add(s, "front", RR(700, 250, 42, 76, 3), "glassL");
    add(s, "fx", RR(706, 258, 30, 16, 2), "gold", { m: blink(3) });
    add(s, "fx", C(712, 288, 3), "red"); add(s, "fx", C(728, 288, 3), "navy");
    putFig(s, fig(670, 112, { hat: "hard", hr: [702, 272] }), "f1", "red");
    putFig(s, fig(440, 110, { hl: [430, 226], hr: [452, 226] }), "f2", "navy", bobY(1.5, .003));
    add(s, "fx", RR(424, 206, 34, 26, 3), "red", { m: bobY(1.5, .003) });
    s.particles = [{ kind: "twinkle", n: 10, x0: 262, x1: 300, y0: 168, y1: 210, col: ["#FFD966", "#E0232A"], r0: 1, r1: 2.2, fast: 1 },
                   { kind: "rise", n: 14, x0: 686, x1: 760, y0: -10, y1: 60, col: ["#E6ECF5", "#FFFFFF"], r0: 4, r1: 8, sp: 12, o: .7 }];
    return s;
  }

  function plantation() {
    var s = {}, pole = rot(392, 252, .05, .0017);
    base(s, "skyP");
    sun(s, 560, 128, 62, "gold", true);
    add(s, "far", [[-10, 250], [120, 224], [260, 240], [420, 214], [580, 236], [720, 218], [810, 232], [810, GY], [-10, GY]], "far2");
    add(s, "far", [[-10, 284], [160, 264], [330, 278], [520, 260], [700, 276], [810, 266], [810, GY], [-10, GY]], "far");
    [60, 130, 210, 290, 640, 720, 780].forEach(function (x, j) {
      var y0 = j < 4 ? 246 : 244, top = y0 - 30;
      add(s, "farL", [[x, y0], [x + 2, top]], "leafF", { w: 3 });
      var m = rot(x + 2, top, .08, .0016, j);
      [205, 270, 335].forEach(function (d) { add(s, "far", leaf(x + 2, top, d, 20, 4, 6, 0), "leafF", { m: m }); });
    });
    palm(s, "back", "mid", 170, 186, 110, 1, 0, 7);
    palm(s, "back", "mid", 470, 456, 128, 1, 1.7, 7);
    palm(s, "back", "mid", 690, 694, 176, .62, 3.1, 5);
    add(s, "mid", C(186, 126, 11), "red", { m: rot(186, 110, .06, .0014, 0) });
    add(s, "mid", C(456, 144, 11), "red", { m: rot(456, 128, .06, .0014, 1.7) });
    add(s, "mid", C(694, 186, 8), "red", { m: rot(694, 176, .06, .0014, 3.1) });
    // baskets & grass
    add(s, "front", [[290, 296], [350, 296], [342, GY], [298, GY]], "navyD");
    add(s, "front", C(306, 290, 10), "red"); add(s, "front", C(322, 285, 10), "red"); add(s, "front", C(338, 290, 10), "red");
    add(s, "front", [[548, 300], [600, 300], [594, GY], [554, GY]], "navyD");
    add(s, "front", C(574, 294, 10), "red");
    [[70, -110], [84, -70], [240, -100], [252, -75], [636, -105], [650, -72], [770, -100]].forEach(function (g, j) {
      add(s, "front", leaf(g[0], GY, g[1], 20, 4, 0, 0), "leaf", { m: rot(g[0], GY, .12, .002, j) });
    });
    add(s, "frontL", [[386, 262], [470, 150]], "navyD", { w: 3, m: pole });
    add(s, "fx", [[466, 153], [474, 142], [486, 139], [491, 145], [483, 146], [475, 151]], "red", { m: pole });
    putFig(s, fig(372, 118, { hat: "hard", hl: [394, 252], hr: [404, 240] }), "f1", "red");
    putFig(s, fig(624, 106, { hl: [608, 214], hr: [640, 214] }), "f2", "navy");
    add(s, "fx", [[604, 206], [644, 206], [638, 218], [610, 218]], "navyD");
    add(s, "fx", C(616, 200, 7), "red"); add(s, "fx", C(631, 198, 7), "red");
    s.particles = [{ kind: "fall", n: 10, x0: 80, x1: 760, y0: -10, y1: 330, col: ["#2E63B4", "#86A0CA"], r0: 2.2, r1: 3.6, sp: 22, leaf: 1 },
                   { kind: "twinkle", n: 12, x0: 470, x1: 660, y0: 50, y1: 210, col: ["#FFD966", "#FFFFFF"], r0: 1, r1: 2.4 }];
    return s;
  }

  function spa() {
    var s = {}, bre = breathe(190, 298, .035, .0015), press = bobY(2.5, .003);
    base(s, "skyS");
    add(s, "sun", C(595, 160, 130), "mist", { o: .9, m: breathe(595, 160, .02, .0008) });
    add(s, "far", RR(-20, -20, 330, 346, 0), "pale");
    add(s, "far", arch(430, 760, 170, GY, 14), "far2");
    add(s, "back", arch(452, 738, 176, GY, 14), "glassL", { o: .95 });
    add(s, "backL", [[595, 34], [595, GY]], "white", { w: 3 });
    add(s, "backL", [[452, 200], [738, 200]], "white", { w: 3 });
    add(s, "back", E(190, 306, 172, 22), "glass", { o: .7 });
    // hanging plants
    [[60, 110], [150, 56], [262, 84]].forEach(function (v, j) {
      var m = rot(v[0], 0, .03, .0012, j);
      add(s, "midL", [[v[0], -4], [v[0] + 2, v[1] * .5], [v[0] - 2, v[1]]], "leaf", { w: 2, m: m });
      [[140, 24], [40, 24], [100, 20], [75, 18], [165, 16]].forEach(function (L) { add(s, "mid", leaf(v[0], v[1] + 14, L[0], L[1], 5, 6, 0), "leaf", { m: m }); });
      add(s, "mid", [[v[0] - 15, v[1]], [v[0] + 15, v[1]], [v[0] + 11, v[1] + 18], [v[0] - 11, v[1] + 18]], "rose", { m: m });
    });
    // wall shelf with jars and folded towels
    add(s, "mid", RR(36, 196, 236, 6, 2), "navyD");
    [[48, 170, 16, 26, "white"], [70, 178, 14, 18, "rose"], [90, 174, 16, 22, "glassL"], [196, 176, 30, 10, "white"], [196, 186, 30, 10, "rose"], [232, 180, 30, 16, "white"]]
      .forEach(function (b) { add(s, "mid", RR(b[0], b[1], b[2], b[3], 3), b[4]); });
    add(s, "mid", C(140, 168, 22), "glassL");
    add(s, "midL", [[128, 176], [134, 164], [140, 172], [146, 164], [152, 176], [140, 156], [128, 176]], "red", { w: 2 });
    // lily pads, ripples, lotus
    [[78, 308, 26, 6], [292, 310, 24, 6], [140, 318, 18, 4], [252, 300, 14, 3]].forEach(function (e) { add(s, "mid", E(e[0], e[1], e[2], e[3]), "leaf"); });
    add(s, "midL", wave(110, 270, 314, 1.5, 14), "white", { w: 1.6, o: .8, m: waver(0, 1.5, .06, .003) });
    add(s, "midL", wave(140, 240, 321, 1.2, 12), "white", { w: 1.4, o: .7, m: waver(0, 1.2, .07, .0035) });
    add(s, "midL", wave(40, 120, 300, 1, 8), "white", { w: 1.2, o: .7, m: waver(0, 1, .08, .0028) });
    [[-8, 56, 15, "rose"], [-172, 56, 15, "rose"], [-30, 74, 19, "rose"], [-150, 74, 19, "rose"], [-60, 88, 21, "red"], [-120, 88, 21, "red"], [-90, 98, 23, "red"]]
      .forEach(function (q) { add(s, "front", leaf(190, 298, q[0], q[1], q[2], 0, 0), q[3], { m: bre }); });
    [[-40, 34, 9], [-140, 34, 9], [-90, 40, 10]].forEach(function (q) { add(s, "front", leaf(302, 304, q[0], q[1], q[2], 0, 0), "rose", { m: breathe(302, 304, .04, .0017, 1) }); });
    // stones, candles, steam
    add(s, "front", E(372, 316, 24, 10), "navyD"); add(s, "front", E(372, 300, 18, 8), "navy"); add(s, "front", E(372, 288, 13, 6), "steel");
    add(s, "front", RR(400, 292, 14, 34, 2), "white"); add(s, "front", RR(418, 302, 12, 24, 2), "white"); add(s, "front", RR(434, 308, 12, 18, 2), "white");
    add(s, "frontL", [[407, 280], [402, 262], [410, 244], [404, 226], [409, 210]], "white", { w: 2, o: .75, m: waver(4, 0, .08, .0028) });
    add(s, "frontL", [[424, 290], [419, 272], [427, 254], [421, 238]], "white", { w: 1.8, o: .65, m: waver(3.5, 0, .09, .0032) });
    // massage table (in front of the therapist, behind the client)
    add(s, "over", RR(468, 246, 290, 15, 6), "navy");
    add(s, "over", RR(490, 290, 246, 7, 3), "navyD");
    add(s, "over", RR(496, 261, 8, 65, 2), "navyD"); add(s, "over", RR(722, 261, 8, 65, 2), "navyD");
    add(s, "over", RR(520, 276, 42, 13, 4), "white"); add(s, "over", RR(570, 278, 36, 11, 4), "rose");
    var c = fig(0, 250);
    ["bd", "al", "ar", "gl", "gr"].forEach(function (k) { c[k] = c[k].map(function (q) { return [485 + (q[1] - (GY - 250)), 236 + q[0] * .6]; }); });
    c.hd = C(500, 235, 13); c.h = 150;
    putFig(s, fig(640, 150, { hl: [614, 220], hr: [666, 222] }), "f2", "red", press);   // therapist: behind the table
    putFig(s, c, "f1", "navy");                                                          // client: on the table
    add(s, "fx", RR(560, 224, 84, 14, 6), "white");
    [[407, 288, 14], [424, 298, 12], [440, 304, 10]].forEach(function (f, j) { add(s, "fx", leaf(f[0], f[1], -90, f[2], 4, 0, 0), "gold", { m: breathe(f[0], f[1], .14, .009, j) }); });
    s.particles = [{ kind: "rise", n: 16, x0: 80, x1: 460, y0: 150, y1: 320, col: ["#FFFFFF"], r0: 2, r1: 4.5, sp: 12, o: .75 },
                   { kind: "twinkle", n: 8, x0: 460, x1: 740, y0: 60, y1: 200, col: ["#FFFFFF", "#FFD966"], r0: 1, r1: 2.2 }];
    return s;
  }

  function services() {
    var s = {}, mop = rot(140, 226, .12, .0019), swing = rot(755, 150, .08, .0016);
    base(s, "skyA");
    sun(s, 140, 92, 38, "sunP", true);
    skyline(s, "far", [[0, 62, 172], [62, 54, 128], [742, 62, 196]], "far2");
    add(s, "back", RR(330, 56, 400, 274, 3), "navy");
    add(s, "back", RR(320, 44, 420, 16, 4), "navyD");
    add(s, "mid", RR(420, 66, 220, 30, 5), "red");
    add(s, "midL", [[442, 81], [618, 81]], "white", { w: 5 });
    for (var i = 0; i < 10; i++) { var x = 330 + i * 40; add(s, "mid", [[x, 104], [x + 40, 104], [x + 40, 128], [x + 20, 138], [x, 128]], i % 2 ? "white" : "red"); }
    add(s, "mid", RR(352, 150, 150, 120, 2), "glass");
    add(s, "mid", RR(512, 150, 96, 120, 2), "glass");
    add(s, "mid", RR(628, 160, 80, 166, 2), "glassL");
    add(s, "mid", RR(636, 240, 5, 18, 2), "navyD");
    add(s, "midL", [[352, 190], [502, 190]], "white", { w: 2, o: .85 });
    add(s, "midL", [[352, 230], [502, 230]], "white", { w: 2, o: .85 });
    [[360, 172, 14, 18, "white"], [378, 176, 12, 14, "rose"], [394, 170, 16, 20, "gold"], [414, 174, 14, 16, "white"],
     [440, 172, 16, 18, "red"], [366, 212, 18, 18, "red"], [390, 214, 14, 16, "white"], [410, 210, 16, 20, "navyD"], [432, 214, 14, 16, "rose"], [456, 212, 18, 18, "white"]]
      .forEach(function (b) { add(s, "mid", RR(b[0], b[1], b[2], b[3], 2), b[4]); });
    // counter in the right window (in front of the shopkeeper)
    add(s, "over", RR(520, 228, 80, 42, 2), "navyD");
    add(s, "over", RR(530, 212, 24, 16, 2), "white");
    // hanging sign
    add(s, "frontL", [[730, 150], [772, 150]], "navyD", { w: 3 });
    add(s, "frontL", [[744, 150], [744, 166]], "navyD", { w: 1.5, m: swing });
    add(s, "frontL", [[766, 150], [766, 166]], "navyD", { w: 1.5, m: swing });
    add(s, "front", RR(735, 166, 40, 30, 4), "red", { m: swing });
    add(s, "fx", RR(743, 178, 24, 5, 2), "white", { m: swing });
    // planters, wet-floor sign, bucket
    add(s, "front", RR(300, 296, 26, 30, 3), "navyD"); add(s, "front", C(313, 290, 15), "leaf");
    add(s, "front", RR(716, 296, 24, 30, 3), "navyD"); add(s, "front", C(728, 290, 14), "leaf");
    add(s, "front", [[240, GY], [256, 272], [272, GY]], "gold");
    add(s, "front", [[150, 282], [196, 282], [190, GY], [156, GY]], "navy");
    add(s, "fx", E(173, 283, 23, 4), "glass");
    add(s, "frontL", arc(173, 282, 22, 180, 360, 10), "navyD", { w: 2.5 });
    add(s, "frontL", [[150, 192], [116, 318]], "navyD", { w: 4, m: mop });
    add(s, "fx", [[96, 314], [136, 314], [138, GY], [94, GY]], "steel", { m: mop });
    putFig(s, fig(96, 124, { hat: "cap", hl: [138, 238], hr: [144, 215] }), "f1", "red", null, "navyD");
    putFig(s, fig(560, 82, { gy: 270 }), "f2", "navy");
    s.particles = [{ kind: "twinkle", n: 14, x0: 340, x1: 620, y0: 140, y1: 280, col: ["#FFFFFF", "#FFD966"], r0: 1, r1: 2.6 },
                   { kind: "twinkle", n: 6, x0: 80, x1: 200, y0: 296, y1: 326, col: ["#FFFFFF"], r0: 1, r1: 2 }];
    return s;
  }

  /* ---------------- layers (z-order) and depth for parallax ---------------- */
  var FIGP = ["gl", "gr", "bd", "al", "ar", "hd", "hat"];
  var LAYERS = [["sun", 0, .15], ["far", 0, .3], ["farL", 1, .3], ["ground", 0, .45], ["back", 0, .6], ["backL", 1, .6],
                ["mid", 0, .6], ["midL", 1, .6], ["front", 0, 1], ["frontL", 1, 1]]
    .concat(FIGP.map(function (k) { return ["f2" + k, k === "bd" || k === "hd" || k === "hat" ? 0 : 1, .9]; }))
    .concat([["over", 0, 1]])
    .concat(FIGP.map(function (k) { return ["f1" + k, k === "bd" || k === "hd" || k === "hat" ? 0 : 1, 1]; }))
    .concat([["topL", 1, 1], ["fx", 0, 1]]);

  /* ---------------- shape normalisation ---------------- */
  function resample(p, M, closed) {
    var n = p.length, ne = closed ? n : n - 1, lens = [], tot = 0, i, j;
    for (i = 0; i < ne; i++) { var a = p[i], b = p[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); lens.push(l); tot += l; }
    var out = [];
    if (n > M) {
      var step = closed ? tot / M : tot / (M - 1), seg = 0, acc = 0;
      for (j = 0; j < M; j++) {
        var d = Math.min(j * step, tot - 1e-6);
        while (seg < ne - 1 && acc + lens[seg] < d) { acc += lens[seg]; seg++; }
        var A = p[seg], B = p[(seg + 1) % n], u = lens[seg] ? (d - acc) / lens[seg] : 0;
        out.push([A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u]);
      }
      return out;
    }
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
  function norm(it, line, M, z) {
    var p = it.p.slice();
    if (!line) {
      var area = 0;
      for (var i = 0; i < p.length; i++) { var a = p[i], b = p[(i + 1) % p.length]; area += a[0] * b[1] - b[0] * a[1]; }
      if (area < 0) p.reverse();
    }
    p = resample(p, M, !line);
    var cx = 0, cy = 0; p.forEach(function (q) { cx += q[0]; cy += q[1]; }); cx /= p.length; cy /= p.length;
    if (!line) {
      var best = 0, bd = 9;
      p.forEach(function (q, j) { var d = Math.abs(Math.atan2(q[1] - cy, q[0] - cx) + .75 * PI); if (d > PI) d = 2 * PI - d; if (d < bd) { bd = d; best = j; } });
      p = p.slice(best).concat(p.slice(0, best));
    }
    var f = new Float64Array(p.length * 2), zz = new Float64Array(p.length * 2);
    p.forEach(function (q, j) { f[j * 2] = q[0]; f[j * 2 + 1] = q[1]; zz[j * 2] = cx; zz[j * 2 + 1] = cy; });
    var tn = TONE[it.tone];
    return { f: f, z: zz, cx: cx, cy: cy, top: hex(tn[0]), bot: hex(tn[1]), w: it.w, o: it.o, m: it.m, zi: z };
  }

  var LABELS = ["Hotel", "Pembinaan", "Pembuatan", "Perladangan", "Spa", "Perkhidmatan"];
  function label(k) { var v = window.i18n ? window.i18n.t("scene" + k) : ""; return v || LABELS[k]; }
  var shown = -1;
  document.addEventListener("langchange", function () { if (cap && shown >= 0) cap.textContent = label(shown); });

  var RAW = [hotel(), construction(), manufacturing(), plantation(), spa(), services()];
  var NSC = RAW.length;

  /* ---------------- DOM ---------------- */
  function el(n, at, parent) { var e = document.createElementNS(NS, n); for (var k in at) e.setAttribute(k, at[k]); if (parent) parent.appendChild(e); return e; }
  var uid = "hm" + Math.random().toString(36).slice(2, 6);
  var defs = el("defs", {}, svg);
  var clip = el("clipPath", { id: uid + "c" }, defs); el("rect", { x: 0, y: 0, width: W, height: H, rx: 22 }, clip);
  var stage = el("g", { "clip-path": "url(#" + uid + "c)" }, svg);
  function grad(id) { var g = el("linearGradient", { id: id, x1: 0, y1: 0, x2: 0, y2: 1 }, defs); return [el("stop", { offset: 0 }, g), el("stop", { offset: 1 }, g)]; }
  var skyStops = grad(uid + "sky");
  el("rect", { x: 0, y: 0, width: W, height: H, fill: "url(#" + uid + "sky)" }, stage);
  var cam = el("g", {}, stage);

  // build slots: per layer, as many as the busiest scene needs; shapes paired by left-to-right position
  var SLOTS = [], LGROUP = {};
  LAYERS.forEach(function (L) {
    var name = L[0], line = !!L[1], M = /^f[12](al|ar|gl|gr)$/.test(name) ? 3 : (line ? LM : FM);
    var per = RAW.map(function (s) {
      var items = (s[name] || []).map(function (it, z) { return norm(it, line, M, z); });
      return items.sort(function (a, b) { return a.cx - b.cx || a.cy - b.cy; });
    });
    var n = Math.max.apply(null, per.map(function (a) { return a.length; }));
    var g = el("g", {}, cam); LGROUP[name] = g;
    for (var i = 0; i < n; i++) {
      var sl = { line: line, depth: L[2], layer: name, kf: per.map(function (a) { return a[i] || null; }),
                 A: new Float64Array(M * 2), B: new Float64Array(M * 2), cache: {}, key: null };
      if (line) sl.el = el("path", { fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }, g);
      else { var id = uid + "g" + SLOTS.length; sl.stops = grad(id); sl.el = el("path", { fill: "url(#" + id + ")" }, g); }
      SLOTS.push(sl);
    }
  });
  // particles
  var pg = el("g", {}, cam), PART = [];
  for (var pi = 0; pi < POOL; pi++) PART.push(el("circle", { r: 0, cx: -10, cy: -10 }, pg));
  var SKYC = RAW.map(function (s) { var t = TONE[s.sky]; return [hex(t[0]), hex(t[1])]; });

  /* ---------------- rendering ---------------- */
  function place(kf, t, src, out, dx) {
    var r = kf.m ? kf.m(t) : null, n = src.length, op = 1;
    for (var i = 0; i < n; i += 2) {
      var x = src[i], y = src[i + 1];
      if (r) {
        if (r.s) { x = r.cx + (x - r.cx) * r.s; y = r.cy + (y - r.cy) * r.s; }
        if (r.a) { var c = cos(r.a), s = sin(r.a), ex = x - r.cx, ey = y - r.cy; x = r.cx + ex * c - ey * s; y = r.cy + ex * s + ey * c; }
        if (r.wx || r.wy) { var ph = t * r.sp; x += (r.wx || 0) * sin(ph + y * r.k); y += (r.wy || 0) * sin(ph + x * r.k); }
        x += r.dx || 0; y += r.dy || 0;
      }
      out[i] = x + dx; out[i + 1] = y;
    }
    if (r && r.op != null) op = r.op;
    return op;
  }
  function rgb(a, b, u) { return "rgb(" + Math.round(a[0] + (b[0] - a[0]) * u) + "," + Math.round(a[1] + (b[1] - a[1]) * u) + "," + Math.round(a[2] + (b[2] - a[2]) * u) + ")"; }
  function setA(sl, k, v, e) { if (sl.cache[k] !== v) { sl.cache[k] = v; (e || sl.el).setAttribute(k === "c0" || k === "c1" ? "stop-color" : k, v); } }
  function ease(u) { return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function hash(i, k) { var v = sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); }

  var zScene = -1;
  function restack(sc) {   // draw order inside each layer follows the scene's authoring order
    zScene = sc;
    var by = {};
    SLOTS.forEach(function (sl) { (by[sl.layer] = by[sl.layer] || []).push(sl); });
    Object.keys(by).forEach(function (name) {
      var list = by[name];
      if (list.length < 2) return;
      list.slice().sort(function (a, b) {
        var za = a.kf[sc] ? a.kf[sc].zi : 1e3, zb = b.kf[sc] ? b.kf[sc].zi : 1e3; return za - zb;
      }).forEach(function (sl) { LGROUP[name].appendChild(sl.el); });
    });
  }

  function particles(t, cfgs, fade) {
    var idx = 0;
    (cfgs || []).forEach(function (c, ci) {
      for (var i = 0; i < c.n && idx < POOL; i++, idx++) {
        var e = PART[idx], h1 = hash(i, ci + 1), h2 = hash(i, ci + 7), h3 = hash(i, ci + 13);
        var x, y, op, rr = c.r0 + h3 * (c.r1 - c.r0), span = c.y1 - c.y0, base = c.o || .8;
        if (c.kind === "twinkle") {
          x = c.x0 + h1 * (c.x1 - c.x0); y = c.y0 + h2 * span;
          op = base * Math.pow(Math.max(0, sin(t * (c.fast ? .009 : .003) * (.6 + h3) + i * 1.7)), 3);
        } else {
          var prog = (t * (c.sp || 12) / 1000 * (.6 + h3) + h1 * span) % span;
          y = c.kind === "fall" ? c.y0 + prog : c.y1 - prog;
          x = c.x0 + h2 * (c.x1 - c.x0) + (c.kind === "fall" ? 26 : 8) * sin(t * .0012 + i * 2.1);
          op = base * sin(PI * prog / span);
        }
        e.setAttribute("cx", x.toFixed(1)); e.setAttribute("cy", y.toFixed(1));
        e.setAttribute("r", (c.leaf ? rr * 1.2 : rr).toFixed(1));
        e.setAttribute("fill", c.col[i % c.col.length]);
        e.setAttribute("opacity", (op * fade).toFixed(2));
      }
    });
    for (; idx < POOL; idx++) PART[idx].setAttribute("opacity", "0");
  }

  function render(t) {
    var cyc = HOLD + MORPH, k = Math.floor(t / cyc), ph = t - k * cyc;
    var a = k % NSC, b = (k + 1) % NSC, U = ph < HOLD ? -1 : (ph - HOLD) / MORPH;
    var cur = U > .5 ? b : a;
    if (cur !== zScene) restack(cur);

    // camera: slow push-in while holding, eases back during the morph
    var drift = U < 0 ? ease(ph / HOLD) : 1 - ease(U);
    var sc = 1 + .045 * drift, panX = 10 * drift - 5;
    cam.setAttribute("transform", "translate(" + (400 - 400 * sc + panX).toFixed(2) + " " + (200 - 200 * sc).toFixed(2) + ") scale(" + sc.toFixed(4) + ")");

    // stage wash
    var se = U < 0 ? 0 : ease(U);
    skyStops[0].setAttribute("stop-color", rgb(SKYC[a][0], SKYC[b][0], se));
    skyStops[1].setAttribute("stop-color", rgb(SKYC[a][1], SKYC[b][1], se));

    var swing = U < 0 ? 0 : sin(PI * U);
    SLOTS.forEach(function (sl) {
      var A = sl.kf[a], B = U < 0 ? null : sl.kf[b];
      if (!A && !B) { setA(sl, "d", ""); sl.key = null; return; }
      if (U < 0 && !A.m && sl.key === a) return;          // static during hold: already drawn
      var par = -sl.depth * 34 * swing, e = 0, oa, ob, fa, fb;
      if (U >= 0) {
        var ref = B || A, delay = .3 * Math.max(0, Math.min(1, ref.cx / 800));
        e = ease(Math.max(0, Math.min(1, (U - delay) / .7)));
      }
      if (A) oa = A.o * place(A, t, A.f, sl.A, par); else { sl.A.set(B.z); oa = 0; }
      if (U < 0) { fa = fb = A; ob = oa; }
      else {
        if (B) ob = B.o * place(B, t, B.f, sl.B, par); else { sl.B.set(A.z); ob = 0; }
        fa = A || B; fb = B || A;
      }
      var P = sl.A, Q = sl.B, d = "", j;
      if (U < 0) { for (j = 0; j < P.length; j += 2) d += (j ? "L" : "M") + P[j].toFixed(1) + " " + P[j + 1].toFixed(1); }
      else { for (j = 0; j < P.length; j += 2) d += (j ? "L" : "M") + (P[j] + (Q[j] - P[j]) * e).toFixed(1) + " " + (P[j + 1] + (Q[j + 1] - P[j + 1]) * e).toFixed(1); }
      if (!sl.line) d += "Z";
      setA(sl, "d", d);
      setA(sl, "opacity", (oa + (ob - oa) * e).toFixed(2));
      if (sl.line) {
        setA(sl, "stroke", rgb(fa.bot, fb.bot, e));
        setA(sl, "stroke-width", (fa.w + (fb.w - fa.w) * e).toFixed(2));
      } else {
        setA(sl, "c0", rgb(fa.top, fb.top, e), sl.stops[0]);
        setA(sl, "c1", rgb(fa.bot, fb.bot, e), sl.stops[1]);
      }
      sl.key = U < 0 ? a : null;
    });

    particles(t, RAW[U > .5 ? b : a].particles, U < 0 ? 1 : Math.abs(1 - 2 * U));

    if (cur !== shown) { shown = cur; if (cap) cap.textContent = label(cur); }
    if (cap) cap.style.opacity = (U < 0 ? 1 : U < .3 ? 1 - U / .3 : U > .6 ? (U - .6) / .4 : 0).toFixed(2);
  }

  /* ---------------- loop ---------------- */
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
