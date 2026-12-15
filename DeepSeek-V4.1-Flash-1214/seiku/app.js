/*
 * 星鯨 — SEIKU, the star whale
 *
 * A glass whale woven from light swims through a sea of stars that mirrors
 * the sky. Everything on screen is drawn procedurally on one canvas: the
 * whale is a lofted mesh shaded per facet, the sky is constructed from soft
 * radial fields, and the rings are stamped glow sprites.
 */
(function () {
  'use strict';

  // ------------------------------------------------------------------ utils

  var TAU = Math.PI * 2;
  var CAM_Y = 0.86, CAM_Z = 2.75;
  var WHALE_SPAN = 1.06;

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function norm3(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function angDiff(a, b) { var d = (a - b) % TAU; if (d > Math.PI) d -= TAU; else if (d < -Math.PI) d += TAU; return d; }
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function c255(v) { return v >= 255 ? 255 : (v <= 0 ? 0 : v | 0); }

  var coarse = window.matchMedia('(pointer: coarse)').matches;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ------------------------------------------------------------------ dom

  var canvas = document.getElementById('sea');
  var ctx = canvas.getContext('2d', { alpha: false });
  var soundBtn = document.getElementById('sound');
  var soundState = soundBtn.querySelector('.state');
  var hint = document.getElementById('hint');
  var audio = new window.SeikuAudio();

  var W = 0, H = 0, DPR = 1, diag = 1, HORIZON = 0, Lpx = 0, Fpx = 1000;
  var baseX = 0, baseY = 0;
  var baseFill, seaVeil, hazeGrad, vignette, horizonGrad;
  var backdrop = null;
  var time = 0, started = false;

  var pointer = { x: 0, y: 0, tx: 0, ty: 0, seen: false, kind: 'mouse', lastActive: -10 };
  var holding = false, holdGlow = 0, activeId = null;
  var ringTimer = 0;

  // ------------------------------------------------------------------ sprites

  var RGB = {
    white: [255, 246, 230], gold: [255, 205, 132], amber: [255, 168, 92],
    cyan: [112, 232, 255], teal: [64, 216, 196], violet: [162, 126, 255],
    magenta: [236, 124, 200], blue: [76, 128, 255], rose: [255, 150, 170],
    ice: [190, 230, 255]
  };
  var SPR = {}, SOFT = {};

  function makeGlow(rgb, core) {
    var c = document.createElement('canvas'); c.width = c.height = 64;
    var x = c.getContext('2d');
    var g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    var r = rgb[0], gg = rgb[1], b = rgb[2];
    g.addColorStop(0, 'rgba(255,255,255,' + core + ')');
    g.addColorStop(0.12, 'rgba(' + c255(r + 70) + ',' + c255(gg + 70) + ',' + c255(b + 70) + ',' + (core * 0.95) + ')');
    g.addColorStop(0.3, 'rgba(' + r + ',' + gg + ',' + b + ',' + (core * 0.5) + ')');
    g.addColorStop(0.62, 'rgba(' + r + ',' + gg + ',' + b + ',' + (core * 0.13) + ')');
    g.addColorStop(1, 'rgba(' + r + ',' + gg + ',' + b + ',0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return c;
  }

  function makeSoft(rgb) {
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var x = c.getContext('2d');
    var g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    var r = rgb[0], gg = rgb[1], b = rgb[2];
    g.addColorStop(0, 'rgba(' + r + ',' + gg + ',' + b + ',0.55)');
    g.addColorStop(0.22, 'rgba(' + r + ',' + gg + ',' + b + ',0.3)');
    g.addColorStop(0.45, 'rgba(' + r + ',' + gg + ',' + b + ',0.13)');
    g.addColorStop(0.7, 'rgba(' + r + ',' + gg + ',' + b + ',0.04)');
    g.addColorStop(1, 'rgba(' + r + ',' + gg + ',' + b + ',0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    return c;
  }

  (function buildSprites() {
    for (var k in RGB) {
      SPR[k] = makeGlow(RGB[k], 0.5);
      SOFT[k] = makeSoft(RGB[k]);
    }
  })();

  function blit(spr, x, y, r, a) {
    if (a <= 0.003 || r <= 0.05) return;
    ctx.globalAlpha = a > 1 ? 1 : a;
    ctx.drawImage(spr, x - r, y - r, r * 2, r * 2);
    ctx.globalAlpha = 1;
  }
  function blitR(spr, x, y, w, h, a) {
    if (a <= 0.003 || w <= 0.2 || h <= 0.2) return;
    ctx.globalAlpha = a > 1 ? 1 : a;
    ctx.drawImage(spr, x - w * 0.5, y - h * 0.5, w, h);
    ctx.globalAlpha = 1;
  }

  // ------------------------------------------------------------------ whale geometry

  var BODY_X0 = 0.46, BODY_LEN = 0.92;
  var PROFILE = [
    [0.0, 0.010], [0.012, 0.028], [0.03, 0.045], [0.06, 0.063], [0.10, 0.080], [0.15, 0.092],
    [0.23, 0.102], [0.31, 0.106], [0.40, 0.102], [0.50, 0.092], [0.60, 0.078],
    [0.70, 0.060], [0.79, 0.044], [0.87, 0.029], [0.94, 0.017], [1.0, 0.007]
  ];

  function profileAt(u) {
    if (u <= 0) return PROFILE[0][1];
    if (u >= 1) return PROFILE[PROFILE.length - 1][1];
    var i = 0;
    while (i < PROFILE.length - 2 && u > PROFILE[i + 1][0]) i++;
    var p0 = PROFILE[Math.max(0, i - 1)], p1 = PROFILE[i], p2 = PROFILE[i + 1], p3 = PROFILE[Math.min(PROFILE.length - 1, i + 2)];
    var h = p2[0] - p1[0], t = (u - p1[0]) / h, t2 = t * t, t3 = t2 * t;
    var m1 = (p2[1] - p0[1]) / (p2[0] - p0[0]) * h;
    var m2 = (p3[1] - p1[1]) / (p3[0] - p1[0]) * h;
    var v = (2 * t3 - 3 * t2 + 1) * p1[1] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * p2[1] + (t3 - t2) * m2;
    return v < 0.004 ? 0.004 : v;
  }

  var _sp = { x: 0, y: 0, z: 0 };
  function spine(u, phase, out) {
    var uc = u < 1 ? u : 1;
    var arch = 0.030 * Math.sin(Math.PI * Math.min(uc * 1.06, 1)) - 0.018 * smooth(0.55, 1, uc);
    var w = Math.pow(clamp((u - 0.26) / 0.74, 0, 1), 1.65);
    out.x = BODY_X0 - BODY_LEN * u;
    out.y = arch + 0.125 * w * Math.sin(u * 4.9 - phase);
    out.z = 0;
    return out;
  }

  function bodyPoint(u, th, phase, out) {
    var sp = spine(u, phase, _sp);
    var h = profileAt(u);
    var s = Math.sin(th), c = Math.cos(th);
    out.x = sp.x;
    out.y = sp.y + (s >= 0 ? h * s : h * s * 0.88);
    out.z = h * 0.80 * c;
    return out;
  }

  // Pectoral fins (the long, pale wings of a humpback).
  var FIN = {};
  (function () {
    function setup(side, L, D, V, curve, bow) {
      D = norm3(D);
      var q = dot3(V, D);
      var k = [V[0] - D[0] * q, V[1] - D[1] * q, V[2] - D[2] * q];
      FIN[side] = { L: L, D: D, K: norm3(k), curve: curve, bow: bow };
    }
    setup(1, 0.285, [-0.76, -0.5, 0.42], [0.5, -0.55, 0.66], 0.02, 0.05);
    setup(-1, 0.29, [-0.68, -0.52, -0.50], [0.5, -0.55, -0.66], 0.02, 0.035);
  })();
  var finRoot = {};
  (function () {
    var p = { x: 0, y: 0, z: 0 };
    [1, -1].forEach(function (side) {
      bodyPoint(0.295, side > 0 ? -0.62 : Math.PI + 0.62, 0, p);
      finRoot[side] = { x: p.x, y: p.y, z: p.z };
    });
  })();

  function finPoint(side, t, w, phase, out) {
    var F = FIN[side], R = finRoot[side];
    var taper = Math.sqrt(Math.max(0, 1 - Math.pow(t, 7) * 0.94));
    var hc = 0.06 * (1 - 0.46 * Math.pow(t, 1.4)) * taper;
    var bump = w > 0 ? 1 + (side > 0 ? 0.08 : 0.025) * Math.sin(t * 18 + 0.5) : 1;
    var c = w * hc * bump + F.bow * t * t;
    var fl = Math.sin(phase * 0.5 - t * 2.2 + (side > 0 ? 0 : 0.8)) * 0.055 * t * t;
    var camber = w * w * (0.35 + 0.65 * t);
    out.x = R.x + F.D[0] * F.L * t + F.K[0] * c;
    out.y = R.y + F.D[1] * F.L * t + F.K[1] * c - F.curve * t * t + fl - 0.022 * camber;
    out.z = R.z + F.D[2] * F.L * t + F.K[2] * c + fl * 0.5 * side - side * 0.024 * camber;
    return out;
  }

  // Tail frame, refreshed every frame so the flukes follow the traveling wave.
  var TF = { rx: 0, ry: 0, bx: -1, by: 0, ux: 0, uy: 1 };
  function updateTail(phase) {
    var a = spine(0.995, phase, _sp); var ax = a.x, ay = a.y;
    var b = spine(0.92, phase, _sp);
    // "back" points from the tail stock toward the fluke tips (backward along the body).
    var fx = ax - b.x, fy = ay - b.y; var l = Math.hypot(fx, fy) || 1; fx /= l; fy /= l;
    TF.rx = ax; TF.ry = ay;
    TF.bx = fx; TF.by = fy;
    TF.ux = fy; TF.uy = -fx;
  }

  function flukePoint(side, t, w, phase, out) {
    var z = side * (0.020 + 0.245 * Math.pow(t, 0.95));
    var aLead = 0.150 * Math.pow(t, 1.18);
    var chord = 0.125 * (1 - Math.pow(t, 1.35)) * (1 + 0.045 * Math.sin(t * 24 + 0.5));
    var a = aLead + w * chord;
    var lift = 0.004 + Math.sin(phase - 0.9 - side * 0.35) * 0.024 * t + 0.01 * t + 0.045 * (w - 0.3) * (w - 0.3) * (0.25 + 0.75 * t);
    out.x = TF.rx + TF.bx * a + TF.ux * lift;
    out.y = TF.ry + TF.by * a + TF.uy * lift;
    out.z = z;
    return out;
  }

  function dorsalPoint(t, w, phase, out) {
    var u = 0.555 + 0.105 * t;
    var sp = spine(u, phase, _sp); var h = profileAt(u);
    var f = Math.pow(Math.max(0, Math.sin(Math.PI * clamp(t, 0.015, 0.985))), 0.72);
    out.x = sp.x + (0.006 - 0.052 * t) * w;
    out.y = sp.y + h * 0.955 + 0.038 * f * w;
    out.z = 0;
    return out;
  }

  function geomPoint(q, tt, ww, phase, out) {
    switch (q.k) {
      case 0: return bodyPoint(tt, ww, phase, out);
      case 1: return finPoint(q.side, tt, ww, phase, out);
      case 2: return flukePoint(q.side, tt, ww, phase, out);
      default: return dorsalPoint(tt, ww, phase, out);
    }
  }

  var quads = [];
  var U_SEG = 44, A_SEG = 48, FIN_T = 11, FIN_W = 4, FLK_T = 10, FLK_W = 4, DOR_T = 6, DOR_W = 2;
  (function buildQuads() {
    var i, j;
    for (i = 0; i < U_SEG; i++) {
      for (j = 0; j < A_SEG; j++) {
        var t0 = j / A_SEG * TAU, t1 = (j + 1) / A_SEG * TAU;
        quads.push({ k: 0, t0: t0, t1: t1, w0: 0, w1: 0, u0: i / U_SEG, u1: (i + 1) / U_SEG, uc: (i + 0.5) / U_SEG, tc: (t0 + t1) * 0.5, bf: Math.sin((t0 + t1) * 0.5) });
      }
    }
    [1, -1].forEach(function (side) {
      for (i = 0; i < FIN_T; i++) for (j = 0; j < FIN_W; j++) {
        quads.push({ k: 1, side: side, t0: i / FIN_T, t1: (i + 1) / FIN_T, w0: -1 + 2 * j / FIN_W, w1: -1 + 2 * (j + 1) / FIN_W, uc: 0.3, bf: -0.5 });
      }
      for (i = 0; i < FLK_T; i++) for (j = 0; j < FLK_W; j++) {
        quads.push({ k: 2, side: side, t0: i / FLK_T, t1: (i + 1) / FLK_T, w0: j / FLK_W, w1: (j + 1) / FLK_W, uc: 1, bf: 0.35 });
      }
    });
    for (i = 0; i < DOR_T; i++) for (j = 0; j < DOR_W; j++) {
      quads.push({ k: 3, t0: i / DOR_T, t1: (i + 1) / DOR_T, w0: j / DOR_W, w1: (j + 1) / DOR_W, uc: 0.6, bf: 0.85 });
    }
  })();

  // Re-label the body corner parameters so geomPoint(q, t, w) gets (u, theta).
  // Body quads above carry theta in t0/t1 and u in u0/u1; normalise them here.
  quads.forEach(function (q) {
    if (q.k === 0) { var a = q.t0, b = q.t1; q.t0 = q.u0; q.t1 = q.u1; q.w0 = a; q.w1 = b; }
  });

  // Which side of each hull facet is "out"? Evaluated once in rest pose;
  // the sign survives every rigid rotation we apply later.
  (function orientQuads() {
    updateTail(0);
    var a = { x: 0, y: 0, z: 0 }, b = { x: 0, y: 0, z: 0 }, c = { x: 0, y: 0, z: 0 };
    for (var i = 0; i < quads.length; i++) {
      var q = quads[i];
      if (q.k !== 0) { q.s = 1; continue; }
      geomPoint(q, q.t0, q.w0, 0, a); geomPoint(q, q.t1, q.w1, 0, b); geomPoint(q, q.t0, q.w1, 0, c);
      var nx = (b.y - a.y) * (c.z - a.z) - (b.z - a.z) * (c.y - a.y);
      var ny = (b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z);
      var nz = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
      var cx = (a.x + b.x + c.x) / 3, cy = (a.y + b.y + c.y) / 3, cz = (a.z + b.z + c.z) / 3;
      spine(q.uc, 0, _sp);
      q.s = (nx * (cx - _sp.x) + ny * (cy - _sp.y) + nz * (cz - 0)) >= 0 ? 1 : -1;
    }
  })();

  // ------------------------------------------------------------------ whale state & projection

  function makeWM() {
    return { cx: 0, cy: 0, F: 1000, yaw: 0, pitch: 0, roll: 0, phase: 0, cyaw: 1, syaw: 0, cp: 1, sp: 0, cr: 1, sr: 0, refl: false, lift: 0, alpha: 1 };
  }
  var wm = makeWM(), wmR = makeWM();
  wmR.refl = true;

  function updateWM(w, alpha) {
    w.cyaw = Math.cos(w.yaw); w.syaw = Math.sin(w.yaw);
    w.cp = Math.cos(w.pitch); w.sp = Math.sin(w.pitch);
    w.cr = Math.cos(w.roll); w.sr = Math.sin(w.roll);
    w.lift = CAM_Y * w.F / CAM_Z;
    w.alpha = alpha;
  }

  var V = [{ x: 0, y: 0, z: 0, wx: 0, wy: 0, wz: 0 }, { x: 0, y: 0, z: 0, wx: 0, wy: 0, wz: 0 }, { x: 0, y: 0, z: 0, wx: 0, wy: 0, wz: 0 }, { x: 0, y: 0, z: 0, wx: 0, wy: 0, wz: 0 }];
  var P = [{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }];

  function projectLocal(x, y, z, w, out) {
    var x1 = x * w.cp - y * w.sp, y1 = x * w.sp + y * w.cp, z1 = z;
    var y2 = y1 * w.cr - z1 * w.sr, z2 = y1 * w.sr + z1 * w.cr, x2 = x1;
    var x3 = x2 * w.cyaw - z2 * w.syaw, z3 = x2 * w.syaw + z2 * w.cyaw, y3 = y2;
    var k = w.F / (CAM_Z - z3);
    out.x = w.cx + x3 * k;
    var py = w.cy - (y3 - CAM_Y) * k - w.lift;
    out.y = w.refl ? (2 * HORIZON - py) : py;
    out.z = z3; out.wx = x3; out.wy = y3; out.wz = z3;
    return out;
  }

  // Lights
  var L1 = norm3([-0.42, 0.78, 0.46]);
  var L2 = norm3([0.5, -0.45, 0.74]);

  // Waves of light that run down the body when the whale sings.
  var waves = [];
  var rings = [];
  function waveValue(u, t) {
    var s = 0;
    for (var i = 0; i < waves.length; i++) {
      var w = waves[i]; var age = t - w.start;
      if (age < 0 || age > 2.4) continue;
      var d = u - age / 1.55;
      s += Math.exp(-d * d / 0.012) * (1 - age / 2.4) * w.strength;
    }
    return s;
  }

  function drawWhale(t, w, step, alpha) {
    updateTail(w.phase);
    var phase = w.phase;
    var arr = [];
    var camX = 0, camY = CAM_Y, camZ = CAM_Z;
    for (var qi = 0; qi < quads.length; qi++) {
      if (step > 1 && (qi & 1) === 1) continue;
      var q = quads[qi];
      geomPoint(q, q.t0, q.w0, phase, P[0]);
      geomPoint(q, q.t1, q.w0, phase, P[1]);
      geomPoint(q, q.t1, q.w1, phase, P[2]);
      geomPoint(q, q.t0, q.w1, phase, P[3]);
      projectLocal(P[0].x, P[0].y, P[0].z, w, V[0]);
      projectLocal(P[1].x, P[1].y, P[1].z, w, V[1]);
      projectLocal(P[2].x, P[2].y, P[2].z, w, V[2]);
      projectLocal(P[3].x, P[3].y, P[3].z, w, V[3]);

      var cxw = (V[0].wx + V[1].wx + V[2].wx + V[3].wx) * 0.25;
      var cyw = (V[0].wy + V[1].wy + V[2].wy + V[3].wy) * 0.25;
      var czw = (V[0].wz + V[1].wz + V[2].wz + V[3].wz) * 0.25;
      var d1x = V[2].wx - V[0].wx, d1y = V[2].wy - V[0].wy, d1z = V[2].wz - V[0].wz;
      var d2x = V[3].wx - V[1].wx, d2y = V[3].wy - V[1].wy, d2z = V[3].wz - V[1].wz;
      var nx = d1y * d2z - d1z * d2y, ny = d1z * d2x - d1x * d2z, nz = d1x * d2y - d1y * d2x;
      var nl = Math.hypot(nx, ny, nz) || 1;
      nx /= nl; ny /= nl; nz /= nl;

      var twoSided = q.k !== 0;
      if (!twoSided && q.s < 0) { nx = -nx; ny = -ny; nz = -nz; }
      var vx = camX - cxw, vy = camY - cyw, vz = camZ - czw;
      var vl = Math.hypot(vx, vy, vz) || 1; vx /= vl; vy /= vl; vz /= vl;
      var ndv = nx * vx + ny * vy + nz * vz;
      if (twoSided) ndv = Math.abs(ndv);
      ndv = clamp(ndv, 0, 1);
      var fres = 1 - ndv; fres = fres * fres * (0.6 + 0.4 * (1 - ndv));
      var d1 = nx * L1[0] + ny * L1[1] + nz * L1[2];
      var d2 = nx * L2[0] + ny * L2[1] + nz * L2[2];
      if (twoSided) { d1 = Math.abs(d1); d2 = Math.abs(d2); } else { d1 = Math.max(0, d1); d2 = Math.max(0, d2); }

      var bf = (q.bf + 1) * 0.5;
      var mid = 1 - Math.abs(bf * 2 - 1);
      var mem = q.k === 0 ? 1 : 0.5;           // membranes glow less than the hull
      var front = 0.84 + 0.3 * q.uc;           // head catches a little more light
      var sh = (0.62 + 0.22 * d1) * front;
      var r = lerp(6, 13, bf) * sh + 3 * mid;
      var g = lerp(42, 19, bf) * sh + 17 * mid;
      var b = lerp(68, 80, bf) * sh + 8 * mid;
      var k1 = d1 * d1; k1 = k1 * k1;        // d1^4: a confined specular sheen
      var w2 = d2 * d2 * d2;
      r += 130 * 0.32 * k1 + 255 * 0.34 * w2 * mem + lerp(150, 92, bf) * fres * 0.9 * mem;
      g += 190 * 0.32 * k1 + 184 * 0.34 * w2 * mem + lerp(104, 208, bf) * fres * 0.9 * mem;
      b += 255 * 0.32 * k1 + 100 * 0.34 * w2 * mem + 255 * fres * 0.9 * mem;

      var wv = waveValue(q.uc, t);
      if (q.k === 0 && q.uc < 0.27) {
        // the mouth crease, drawn as one darkened band of facets on each side
        var mt = -0.34 + 0.5 * q.uc;
        var dth = Math.min(Math.abs(q.tc - mt), Math.abs(q.tc - (Math.PI + 0.34 - 0.5 * q.uc)));
        if (dth < 0.085) {
          var cf = 0.58 + 0.42 * (dth / 0.085);
          r *= cf; g *= cf; b *= cf;
        }
      }
      if (q.k !== 0) {
        var tm = (q.t0 + q.t1) * 0.5, wm2 = (q.w0 + q.w1) * 0.5;
        var mSh = 0.7 + 0.55 * tm - 0.14 * Math.abs(wm2);
        r = r * mSh + 10 * tm; g = g * mSh + 24 * tm; b = b * mSh + 46 * tm;
      }
      var sw = wv * 0.9 + holdGlow * 0.05;
      r += 255 * sw; g += 188 * sw; b += 108 * sw;

      var a = clamp((q.k === 0 ? 0.92 : 0.8) + 0.1 * ndv, 0, 0.985) * alpha;
      var fill = 'rgba(' + c255(r) + ',' + c255(g) + ',' + c255(b) + ',' + a.toFixed(3) + ')';
      var stroke = null;
      if (step === 1 && fres > 0.55) {
        stroke = 'rgba(' + c255(lerp(150, 104, bf)) + ',' + c255(lerp(104, 212, bf)) + ',255,' + ((fres - 0.55) * 1.6 * alpha * mem).toFixed(3) + ')';
      }

      var scx = w.cx + cxw * (w.F / (CAM_Z - czw));
      var scyBase = w.cy - (cyw - CAM_Y) * (w.F / (CAM_Z - czw)) - w.lift;
      var scy = w.refl ? (2 * HORIZON - scyBase) : scyBase;
      var inflate = q.k === 3 ? 1.06 : 1.13;
      arr.push({
        z: czw,
        x0: scx + (V[0].x - scx) * inflate, y0: scy + (V[0].y - scy) * inflate,
        x1: scx + (V[1].x - scx) * inflate, y1: scy + (V[1].y - scy) * inflate,
        x2: scx + (V[2].x - scx) * inflate, y2: scy + (V[2].y - scy) * inflate,
        x3: scx + (V[3].x - scx) * inflate, y3: scy + (V[3].y - scy) * inflate,
        fill: fill, stroke: stroke
      });
    }
    arr.sort(function (p, q2) { return p.z - q2.z; });
    for (var i = 0; i < arr.length; i++) {
      var it = arr[i];
      ctx.beginPath();
      ctx.moveTo(it.x0, it.y0); ctx.lineTo(it.x1, it.y1); ctx.lineTo(it.x2, it.y2); ctx.lineTo(it.x3, it.y3);
      ctx.closePath();
      ctx.fillStyle = it.fill; ctx.fill();
      if (it.stroke) { ctx.strokeStyle = it.stroke; ctx.lineWidth = 0.75; ctx.stroke(); }
    }
  }

  // ------------------------------------------------------------------ emitters

  var em = { mouth: { x: 0, y: 0 }, chest: { x: 0, y: 0 }, tail: { x: 0, y: 0 }, fin: { x: 0, y: 0 }, back: { x: 0, y: 0 }, fx: 1, fy: 0 };

  function updateEmitters(w) {
    updateTail(w.phase);
    bodyPoint(0.04, -0.3, w.phase, P[0]); projectLocal(P[0].x, P[0].y, P[0].z, w, V[0]);
    em.mouth.x = V[0].x; em.mouth.y = V[0].y;
    bodyPoint(0.30, -0.45, w.phase, P[0]); projectLocal(P[0].x, P[0].y, P[0].z, w, V[0]);
    em.chest.x = V[0].x; em.chest.y = V[0].y;
    flukePoint(1, 0.97, 0.2, w.phase, P[0]); projectLocal(P[0].x, P[0].y, P[0].z, w, V[0]);
    em.tail.x = V[0].x; em.tail.y = V[0].y;
    var nearFin = w.cyaw >= 0 ? 1 : -1;   // the pectoral fin on the camera side
    finPoint(nearFin, 0.93, 0.2, w.phase, P[0]); projectLocal(P[0].x, P[0].y, P[0].z, w, V[0]);
    em.fin.x = V[0].x; em.fin.y = V[0].y;
    bodyPoint(0.62, 1.3, w.phase, P[0]); projectLocal(P[0].x, P[0].y, P[0].z, w, V[0]);
    em.back.x = V[0].x; em.back.y = V[0].y;
    var fx = em.mouth.x - em.chest.x, fy = em.mouth.y - em.chest.y, l = Math.hypot(fx, fy) || 1;
    em.fx = fx / l; em.fy = fy / l;
  }

  // ------------------------------------------------------------------ particles

  var parts = [];
  function spawnPart(x, y, vx, vy, life, size, col, kind, drag, buoy) {
    if (parts.length > 1500) return;
    parts.push({ x: x, y: y, vx: vx, vy: vy, life: life, max: life, size: size, col: col, kind: kind || 0, drag: drag === undefined ? 1.2 : drag, buoy: buoy === undefined ? 0 : buoy, ph: Math.random() * TAU });
  }

  var COL_KEYS = ['white', 'gold', 'cyan', 'teal', 'violet', 'ice', 'rose'];
  function pickCol(r) { return COL_KEYS[(r * COL_KEYS.length) | 0]; }

  function updateParts(dt) {
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.life -= dt;
      if (p.life <= 0) { parts[i] = parts[parts.length - 1]; parts.pop(); continue; }
      var dr = Math.exp(-p.drag * dt);
      p.vx *= dr; p.vy *= dr; p.vy -= p.buoy * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
    }
  }

  function drawParts(t) {
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var k = p.life / p.max;
      var a = k < 0.22 ? k / 0.22 : 1;
      var born = 1 - k;
      a *= born < 0.1 ? born / 0.1 : 1;
      if (p.kind === 1) a *= 0.62 + 0.38 * Math.sin(t * 6.5 + p.ph);
      var r = p.size * (0.55 + 0.45 * k);
      blit(SPR[p.col], p.x, p.y, r, a * 0.9);
    }
  }

  // ------------------------------------------------------------------ sky field

  var stars = [], bright = [], milky = [], ripples = [], fgMotes = [], glints = [];

  function buildBackdrop() {
    var bw = 960, bh = Math.max(300, Math.round(bw * H / W));
    var c = document.createElement('canvas'); c.width = bw; c.height = bh;
    var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 0, bh);
    g.addColorStop(0, '#02060f'); g.addColorStop(0.42, '#020a16'); g.addColorStop(0.75, '#01050d'); g.addColorStop(1, '#010307');
    x.fillStyle = g; x.fillRect(0, 0, bw, bh);
    x.globalCompositeOperation = 'lighter';
    var rnd = mulberry32(20261215);
    function blob(cx, cy, r, col, a) {
      var gg = x.createRadialGradient(cx, cy, 0, cx, cy, r);
      gg.addColorStop(0, 'rgba(' + col + ',' + a + ')');
      gg.addColorStop(0.5, 'rgba(' + col + ',' + (a * 0.3) + ')');
      gg.addColorStop(1, 'rgba(' + col + ',0)');
      x.fillStyle = gg; x.fillRect(cx - r, cy - r, r * 2, r * 2);
    }
    var palette = ['58,96,236', '24,150,156', '120,70,224', '220,110,136', '44,72,184', '20,134,128', '80,58,190'];
    var i;
    for (i = 0; i < 52; i++) {
      var u = rnd();
      var bx = u * bw * 1.12 - bw * 0.06;
      var by = bh * (0.64 - 0.44 * u) + (rnd() - 0.5) * bh * 0.17;
      blob(bx, by, 80 + rnd() * 260, palette[(rnd() * palette.length) | 0], 0.026 + rnd() * 0.042);
    }
    // cool ambience just above the horizon
    blob(bw * 0.5, bh * 0.76, bw * 0.42, '30,104,158', 0.075);
    blob(bw * 0.16, bh * 0.3, bw * 0.3, '18,104,110', 0.045);
    blob(bw * 0.86, bh * 0.22, bw * 0.26, '96,56,176', 0.04);
    backdrop = c;
  }

  function buildField() {
    var rnd = mulberry32(8817);
    var i;
    stars = []; bright = []; milky = []; ripples = []; fgMotes = []; glints = [];
    for (i = 0; i < 560; i++) {
      var r = 0.35 + Math.pow(rnd(), 2.4) * 1.5;
      var s = { x: rnd() * W, y: rnd() * (HORIZON - 8), r: r, a: 0.25 + rnd() * 0.6, ph: rnd() * TAU, sp: 0.5 + rnd() * 1.6, layer: rnd(), warm: rnd() < 0.28 };
      stars.push(s);
      if (s.r > 1.25 && bright.length < 16) bright.push(s);
    }
    for (i = 0; i < 820; i++) {
      var u = rnd();
      var gx = (rnd() + rnd() + rnd() - 1.5) / 1.5;
      var gy = (rnd() + rnd() + rnd() - 1.5) / 1.5;
      milky.push({
        x: (u * 1.12 - 0.06) * W,
        y: HORIZON * (0.60 - 0.48 * u) + gy * H * 0.06 + gx * W * 0.025 + Math.sin(u * 6.5) * H * 0.035,
        r: 0.4 + rnd() * 0.8, a: 0.14 + rnd() * 0.4, ph: rnd() * TAU, sp: 0.4 + rnd() * 1.2, layer: 0.4 + rnd() * 0.6
      });
    }
    for (i = 0; i < 64; i++) {
      var yOff = Math.pow(rnd(), 1.5);
      ripples.push({
        x: rnd() * (W + 200), y: yOff, w: (40 + rnd() * 170) * (0.5 + yOff), h: 1.6 + yOff * 7,
        sp: (rnd() - 0.5) * 1.3, tw: 0.3 + rnd() * 0.9, ph: rnd() * TAU, sp2: 0.2 + rnd() * 0.5,
        a: (0.05 + rnd() * 0.08) * (1 - yOff * 0.45), col: rnd() < 0.25 ? 'gold' : (rnd() < 0.5 ? 'ice' : 'cyan')
      });
    }
    // glints of starlight caught on the water under bright stars
    var pool = bright.slice();
    for (i = 0; i < stars.length && pool.length < 70; i++) if (stars[i].r > 0.9) pool.push(stars[i]);
    for (i = 0; i < 26 && pool.length; i++) {
      var st = pool[(rnd() * pool.length) | 0];
      glints.push({
        x: st.x, w: 5 + rnd() * 14, h: 3 + Math.pow(rnd(), 2) * 24, ph: rnd() * TAU, sp: 1.1 + rnd() * 2.2,
        sway: 0.5 + rnd() * 1.2, col: st.warm ? 'gold' : 'ice', a: 0.1 + rnd() * 0.16
      });
    }
    for (i = 0; i < (coarse ? 7 : 13); i++) {
      fgMotes.push({ x: rnd() * W, y: rnd() * H, r: 26 + rnd() * 60, vx: (rnd() - 0.5) * 9, vy: -3 - rnd() * 7, a: 0.035 + rnd() * 0.05, col: rnd() < 0.35 ? 'gold' : (rnd() < 0.5 ? 'cyan' : 'violet'), ph: rnd() * TAU });
    }
  }

  var RIBBONS = [
    { y: 0.15, amp: 0.065, f: 0.0044, sp: 0.09, h: 0.32, col: 'teal', a: 0.1, ph: 0.0 },
    { y: 0.24, amp: 0.055, f: 0.0036, sp: -0.07, h: 0.36, col: 'violet', a: 0.085, ph: 1.7 },
    { y: 0.09, amp: 0.05, f: 0.0052, sp: 0.11, h: 0.27, col: 'cyan', a: 0.07, ph: 3.1 },
    { y: 0.34, amp: 0.045, f: 0.003, sp: 0.05, h: 0.3, col: 'gold', a: 0.035, ph: 4.4 }
  ];

  function drawAurora(t) {
    ctx.globalCompositeOperation = 'lighter';
    var ox = (pointer.x - W * 0.5) * 0.01;
    for (var r = 0; r < RIBBONS.length; r++) {
      var rb = RIBBONS[r];
      var col = SOFT[rb.col];
      var n = 24;
      for (var i = 0; i < n; i++) {
        var u = i / (n - 1);
        var x = -0.18 * W + u * 1.36 * W + ox * (1 + r * 0.4);
        var y = H * (rb.y + rb.amp * Math.sin(x * rb.f * 2 + t * rb.sp + rb.ph) + rb.amp * 0.5 * Math.sin(x * rb.f * 4.3 + t * rb.sp * 1.7 + rb.ph * 2));
        var hgt = H * rb.h * (0.55 + 0.45 * Math.sin(u * Math.PI * 3 + t * 0.13 + rb.ph));
        var a = rb.a * Math.sin(Math.PI * u) * (0.72 + 0.28 * Math.sin(t * 0.21 + i * 0.9 + rb.ph));
        blitR(col, x, y - hgt * 0.4, hgt * 1.0, hgt * 1.15, a);
      }
    }
  }

  function drawStars(t) {
    ctx.globalCompositeOperation = 'lighter';
    var ox = (pointer.x - W * 0.5) * 0.022, oy = (pointer.y - H * 0.5) * 0.014;
    var i, s, a, x, y;
    ctx.fillStyle = '#c9dcff';
    for (i = 0; i < milky.length; i++) {
      s = milky[i];
      a = s.a * (0.7 + 0.3 * Math.sin(t * s.sp + s.ph));
      ctx.globalAlpha = a;
      x = s.x + ox * s.layer; y = s.y + oy * s.layer;
      ctx.fillRect(x, y, s.r, s.r);
    }
    for (i = 0; i < stars.length; i++) {
      s = stars[i];
      a = s.a * (0.68 + 0.32 * Math.sin(t * s.sp + s.ph));
      x = s.x + ox * s.layer; y = s.y + oy * s.layer;
      if (s.r < 1.15) {
        ctx.fillStyle = s.warm ? '#fff1d8' : '#e4eeff';
        ctx.globalAlpha = a;
        ctx.fillRect(x, y, s.r, s.r);
      }
    }
    ctx.globalAlpha = 1;
    for (i = 0; i < bright.length; i++) {
      s = bright[i];
      a = 0.5 + 0.5 * Math.sin(t * s.sp + s.ph);
      x = s.x + ox * s.layer; y = s.y + oy * s.layer;
      blit(SPR[s.warm ? 'gold' : 'ice'], x, y, 6 + s.r * 6, 0.3 + 0.3 * a);
      // a thin four-point flare on the brightest ones
      ctx.globalAlpha = 0.16 + 0.16 * a;
      ctx.fillStyle = s.warm ? '#ffe3b8' : '#d9ecff';
      var fl = 3 + s.r * 4.5;
      ctx.fillRect(x - fl, y - 0.3, fl * 2, 0.6);
      ctx.fillRect(x - 0.3, y - fl * 0.55, 0.6, fl * 1.1);
    }
    ctx.globalAlpha = 1;
  }

  // ------------------------------------------------------------------ meteors

  var meteors = [], nextMeteor = 3.5;

  function updateMeteors(dt) {
    nextMeteor -= dt;
    if (nextMeteor <= 0) {
      nextMeteor = 5 + Math.random() * 8;
      var dir = Math.random() < 0.5 ? -1 : 1;
      var ang = 0.32 + Math.random() * 0.34;
      var sp = 700 + Math.random() * 520;
      meteors.push({
        x: W * (0.1 + Math.random() * 0.8), y: H * (0.04 + Math.random() * 0.34),
        vx: dir * Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
        life: 0, max: 0.85 + Math.random() * 0.5, col: Math.random() < 0.3 ? 'gold' : 'ice'
      });
    }
    for (var i = meteors.length - 1; i >= 0; i--) {
      var m = meteors[i];
      m.life += dt; m.x += m.vx * dt; m.y += m.vy * dt;
      if (m.life > m.max || m.y > HORIZON - 20) meteors.splice(i, 1);
    }
  }

  function drawMeteors() {
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < meteors.length; i++) {
      var m = meteors[i];
      var a = Math.sin(Math.PI * m.life / m.max);
      for (var j = 0; j < 16; j++) {
        var back = j / 16;
        blit(SPR[m.col], m.x - m.vx * back * 0.28, m.y - m.vy * back * 0.28, (3 - back * 2) * (0.6 + 0.4 * a), a * (1 - back) * 0.6);
      }
      blit(SPR.white, m.x, m.y, 13, a * 0.85);
    }
  }

  // ------------------------------------------------------------------ body stars, lines, flow

  var cstars = [], clines = [], flow = [];
  (function buildBodyStars() {
    var rnd = mulberry32(4421);
    var i;
    for (i = 0; i < 84; i++) {
      cstars.push({
        u: 0.035 + 0.92 * rnd(), th: rnd() * TAU, r: 1.0 + Math.pow(rnd(), 2.2) * 2.6,
        ph: rnd() * TAU, sp: 0.5 + rnd() * 1.6, col: rnd() < 0.45 ? 'gold' : (rnd() < 0.55 ? 'white' : 'cyan'), a: 0.45 + rnd() * 0.5, eye: false
      });
    }
    cstars.push({ u: 0.118, th: -0.16, r: 4.2, ph: 0.3, sp: 0.8, col: 'gold', a: 1.0, eye: true });
    cstars.push({ u: 0.118, th: Math.PI + 0.16, r: 3.2, ph: 1.3, sp: 0.8, col: 'gold', a: 0.9, eye: true });
    var chains = [
      [[0.10, -0.55], [0.22, -0.30], [0.34, -0.12], [0.47, 0.05], [0.60, 0.22], [0.74, 0.42]],
      [[0.18, 0.55], [0.30, 0.82], [0.44, 0.95], [0.58, 0.86], [0.72, 0.72]],
      [[0.40, -0.75], [0.52, -0.55], [0.66, -0.30], [0.80, -0.05]],
      [[0.06, -0.10], [0.16, 0.25], [0.27, 0.05], [0.38, 0.34]]
    ];
    // the same figures are drawn on both flanks, mirrored across the body
    var mirrored = chains.map(function (ch) { return ch.map(function (pt) { return [pt[0], Math.PI - pt[1]]; }); });
    clines = chains.concat(mirrored);
    clines.forEach(function (ch) {
      ch.forEach(function (pt, k) {
        cstars.push({ u: pt[0], th: pt[1], r: k === 0 ? 2.6 : 1.8, ph: rnd() * TAU, sp: 0.7 + rnd(), col: k % 3 === 0 ? 'gold' : 'ice', a: 0.9, eye: false });
      });
    });
    for (i = 0; i < 104; i++) {
      flow.push({ u: rnd(), th: rnd() * TAU, sp: 0.10 + rnd() * 0.15, r: 1.1 + rnd() * 2.1, col: rnd() < 0.4 ? 'cyan' : (rnd() < 0.5 ? 'teal' : 'gold'), ph: rnd() * TAU });
    }
  })();

  var _ct = { x: 0, y: 0, z: 0, wx: 0, wy: 0, wz: 0 }, _cs = { x: 0, y: 0, z: 0, wx: 0, wy: 0, wz: 0 };
  function nodeAt(u, th, w, outV) {
    var ph = w.phase;
    bodyPoint(u, th, ph, P[0]);
    projectLocal(P[0].x, P[0].y, P[0].z, w, outV);
    spine(u, ph, _sp);
    projectLocal(_sp.x, _sp.y, 0, w, _cs);
    return smooth(-0.06, 0.075, outV.z - _cs.z);
  }

  var COL_STR = {
    gold: 'rgba(255,214,150,', cyan: 'rgba(150,228,255,', ice: 'rgba(200,232,255,', violet: 'rgba(190,160,255,'
  };
  // Hull seams on both flanks (the second half is the mirror image across z).
  var RIBS = [];
  [[0.2, 'gold', 0.9], [-0.55, 'cyan', 0.75], [1.1, 'ice', 0.7], [-1.15, 'violet', 0.6], [1.9, 'cyan', 0.5]].forEach(function (r) {
    RIBS.push(r);
    RIBS.push([Math.PI - r[0], r[1], r[2]]);
  });

  // Long seams of light that follow the hull from snout to tail.
  function drawRibs(t, w) {
    for (var r = 0; r < RIBS.length; r++) {
      var th = RIBS[r][0], col = RIBS[r][1], pw = RIBS[r][2];
      var prevF = 0, px = 0, py = 0;
      for (var s = 0; s <= 34; s++) {
        var u = 0.02 + 0.94 * (s / 34);
        bodyPoint(u, th, w.phase, P[0]);
        projectLocal(P[0].x, P[0].y, P[0].z, w, _ct);
        spine(u, w.phase, _sp);
        projectLocal(_sp.x, _sp.y, 0, w, _cs);
        var f = smooth(-0.05, 0.08, _ct.z - _cs.z);
        var wv = Math.min(1.3, waveValue(u, t));
        if (s > 0 && f > 0.08 && prevF > 0.08) {
          var a = (0.1 + 0.16 * Math.min(f, prevF) + 0.34 * wv) * pw;
          ctx.beginPath();
          ctx.moveTo(px, py); ctx.lineTo(_ct.x, _ct.y);
          ctx.strokeStyle = COL_STR[col] + a.toFixed(3) + ')';
          ctx.lineWidth = 0.9 + 0.9 * wv;
          ctx.stroke();
        }
        if (s % 3 === 0 && f > 0.15) {
          blit(SPR[col], _ct.x, _ct.y, 7 + 6 * f + 12 * wv, (0.13 * f + 0.28 * wv) * pw * (0.6 + 0.4 * holdGlow));
        }
        prevF = f; px = _ct.x; py = _ct.y;
      }
    }
  }

  // Edge light on the wing and the flukes so the thin membranes keep a shape.
  function drawMembraneEdges(t, w) {
    var s, tpos, px = 0, py = 0, prev = false;
    var nearFin = w.cyaw >= 0 ? 1 : -1;
    for (var e = 0; e < 2; e++) {
      var ww = e === 0 ? 1 : -1;
      var col = e === 0 ? 'cyan' : 'gold';
      prev = false;
      for (s = 0; s <= 14; s++) {
        tpos = s / 14;
        finPoint(nearFin, tpos, ww, w.phase, P[0]);
        projectLocal(P[0].x, P[0].y, P[0].z, w, _ct);
        var wv = Math.min(1.2, waveValue(0.3, t));
        if (prev) {
          ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(_ct.x, _ct.y);
          ctx.strokeStyle = COL_STR[col] + ((e === 0 ? 0.22 : 0.1) + 0.25 * wv + 0.12 * holdGlow).toFixed(3) + ')';
          ctx.lineWidth = 1.1; ctx.stroke();
        }
        blit(SPR[col], _ct.x, _ct.y, 6 + 6 * tpos + 8 * wv, (e === 0 ? 0.34 : 0.18) * (0.5 + 0.5 * tpos) + 0.22 * wv);
        px = _ct.x; py = _ct.y; prev = true;
      }
    }
    for (var side = 1; side >= -1; side -= 2) {
      var colF = side > 0 ? 'gold' : 'ice';
      prev = false;
      for (s = 0; s <= 12; s++) {
        tpos = s / 12;
        flukePoint(side, tpos, 1, w.phase, P[0]);
        projectLocal(P[0].x, P[0].y, P[0].z, w, _ct);
        var wv2 = Math.min(1.2, waveValue(1, t));
        if (prev) {
          ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(_ct.x, _ct.y);
          ctx.strokeStyle = COL_STR[colF] + (0.18 + 0.3 * wv2 + 0.12 * holdGlow).toFixed(3) + ')';
          ctx.lineWidth = 1.1; ctx.stroke();
        }
        if (s % 2 === 0) blit(SPR[colF], _ct.x, _ct.y, 7 + 5 * tpos + 8 * wv2, 0.2 + 0.12 * tpos + 0.2 * wv2);
        px = _ct.x; py = _ct.y; prev = true;
      }
    }
  }

  function drawConstellation(t, w) {
    ctx.globalCompositeOperation = 'lighter';
    var i, f, wv, a, tw;
    drawRibs(t, w);
    drawMembraneEdges(t, w);
    // a seam of gold light along the spine
    var lastX = 0, lastY = 0;
    ctx.beginPath();
    for (var s = 0; s <= 30; s++) {
      var u = 0.02 + 0.93 * (s / 30);
      bodyPoint(u, Math.PI / 2 + 0.14, w.phase, P[0]);
      projectLocal(P[0].x, P[0].y, P[0].z, w, _ct);
      if (s > 0) { ctx.moveTo(lastX, lastY); ctx.lineTo(_ct.x, _ct.y); }
      lastX = _ct.x; lastY = _ct.y;
      var wv2 = waveValue(u, t);
      var fade = Math.sin(Math.PI * (0.06 + 0.9 * (s / 30)));
      var a2 = (0.08 + 0.16 * fade + 0.36 * Math.min(1.2, wv2)) * (0.45 + 0.55 * fade);
      blit(SPR.gold, _ct.x, _ct.y, 9 + 8 * fade + 10 * Math.min(1, wv2), a2 * (0.55 + 0.45 * holdGlow));
    }
    ctx.strokeStyle = 'rgba(255,214,150,' + (0.18 + 0.2 * holdGlow + 0.25 * Math.min(1, waveValue(0.5, t))).toFixed(3) + ')';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    // constellation threads
    for (i = 0; i < clines.length; i++) {
      var ch = clines[i];
      var prevOk = false, px = 0, py = 0, pw = 0;
      ctx.beginPath();
      for (var k = 0; k < ch.length; k++) {
        f = nodeAt(ch[k][0], ch[k][1], w, _ct);
        var ok = f > 0.3;
        if (ok) {
          if (prevOk) ctx.moveTo(px, py), ctx.lineTo(_ct.x, _ct.y);
          prevOk = true;
          pw = waveValue(ch[k][0], t);
          px = _ct.x; py = _ct.y;
        } else prevOk = false;
      }
      ctx.strokeStyle = 'rgba(170,224,255,' + (0.16 + 0.42 * Math.min(1, waveValue(0.4, t) + holdGlow * 0.5)).toFixed(3) + ')';
      ctx.lineWidth = 0.75;
      ctx.stroke();
    }
    // stars
    for (i = 0; i < cstars.length; i++) {
      var cs = cstars[i];
      f = nodeAt(cs.u, cs.th, w, _ct);
      tw = 0.62 + 0.38 * Math.sin(t * cs.sp * 2 + cs.ph);
      wv = waveValue(cs.u, t);
      a = cs.a * (0.2 + 0.8 * f) * (cs.eye ? 1 : tw) * (0.72 + 1.9 * Math.min(1.3, wv) + 0.35 * holdGlow);
      var rad = cs.r * (cs.eye ? (5.2 + 1.0 * tw + 4 * wv) : (3.6 + 2.2 * tw + 5 * Math.min(1.2, wv)));
      blit(SPR[cs.col], _ct.x, _ct.y, rad, a);
    }
    // motes streaming head to tail along the skin
    for (i = 0; i < flow.length; i++) {
      var fl = flow[i];
      f = nodeAt(fl.u, fl.th, w, _ct);
      var arc = Math.sin(Math.PI * clamp(fl.u, 0, 1));
      a = Math.pow(arc, 0.7) * (0.2 + 0.8 * f) * (0.42 + 0.35 * holdGlow + 0.4 * Math.min(1, waveValue(fl.u, t)));
      blit(SPR[fl.col], _ct.x, _ct.y, fl.r * 2.1, a * 0.8);
    }
  }

  // ------------------------------------------------------------------ rings, aura, sea, motes, cursor

  function spawnRing(strength) {
    var x = em.chest.x, y = em.chest.y;
    rings.push({ x: x, y: y, t0: time, dur: 3.8, maxR: diag * 0.6, strength: strength });
    waves.push({ start: time, strength: strength });
    var n = Math.round(30 * strength);
    for (var i = 0; i < n; i++) {
      var ang = Math.random() * TAU;
      var sp = (40 + Math.random() * 150) * (0.55 + 0.5 * strength);
      spawnPart(x + Math.cos(ang) * 26, y + Math.sin(ang) * 20, Math.cos(ang) * sp, Math.sin(ang) * sp * 0.86 + 6, 1.3 + Math.random() * 1.8, 1.6 + Math.random() * 2.4, pickCol(Math.random()), 1, 1.5, 7);
    }
    audio.ping(strength);
    if (strength > 1.1) audio.lowPulse();
  }

  function drawRings(t) {
    ctx.globalCompositeOperation = 'lighter';
    if (rings.length) {
      for (var r = 0; r < rings.length; r++) {
        var ring = rings[r];
        var age = t - ring.t0;
        if (age < 0 || age > ring.dur) continue;
        var k = age / ring.dur;
        var rad = ring.maxR * (1 - Math.pow(1 - k, 2.6));
        var a = Math.pow(1 - k, 1.6) * (0.45 + 0.55 * Math.min(1, ring.strength));
        var N = 140;
        for (var i = 0; i < N; i++) {
          var ang = i / N * TAU;
          var wob = 1 + 0.016 * Math.sin(ang * 7 + t * 1.6 + ring.t0 * 3);
          var x = ring.x + Math.cos(ang) * rad * wob;
          var y = ring.y + Math.sin(ang) * rad * wob * 0.84;
          var mix = 0.5 + 0.5 * Math.sin(ang * 2 + ring.t0);
          var spr = mix > 0.5 ? SPR.cyan : SPR.gold;
          var sz = (20 + 24 * (0.5 + 0.5 * Math.sin(ang * 3 + t * 0.9 + ring.t0 * 2))) * (1.25 - 0.5 * k);
          blit(spr, x, y, sz, a * 0.62 * (0.55 + 0.45 * Math.sin(ang * 2.5 + t * 1.3 + ring.t0)));
        }
        // a crisp, faint edge to anchor the glow
        ctx.beginPath();
        ctx.ellipse(ring.x, ring.y, Math.max(1, rad), Math.max(1, rad * 0.84), 0, 0, TAU);
        ctx.strokeStyle = 'rgba(160,226,255,' + (a * 0.26).toFixed(3) + ')';
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
    }
  }

  function drawWhaleAura(t) {
    ctx.globalCompositeOperation = 'lighter';
    var cx = wm.cx, cy = wm.cy;
    var pulse = 0.5 + 0.5 * Math.sin(t * 0.6);
    blitR(SOFT.blue, cx - Lpx * 0.05, cy + Lpx * 0.02, Lpx * 1.4, Lpx * 0.9, 0.12 + 0.04 * pulse + 0.1 * holdGlow);
    blitR(SOFT.violet, cx - Lpx * 0.22, cy + Lpx * 0.08, Lpx * 0.95, Lpx * 0.66, 0.055 + 0.08 * holdGlow);
    blitR(SOFT.teal, cx + Lpx * 0.18, cy - Lpx * 0.06, Lpx * 0.85, Lpx * 0.6, 0.06 + 0.05 * holdGlow);
    blitR(SOFT.gold, em.mouth.x + em.fx * Lpx * 0.05, em.mouth.y + em.fy * Lpx * 0.05, Lpx * (0.3 + 0.12 * holdGlow), Lpx * (0.26 + 0.1 * holdGlow), 0.05 + 0.26 * holdGlow);
  }

  // Soft pools of light laid over the hull so its shading stays liquid rather
  // than banded like the facets underneath.
  var SHEEN = [
    [0.16, 0.95, 'cyan', 0.44, 0.1],
    [0.42, 1.05, 'gold', 0.56, 0.12],
    [0.66, 0.9, 'violet', 0.48, 0.09],
    [0.32, -0.55, 'teal', 0.48, 0.08],
    [0.82, 0.3, 'blue', 0.4, 0.08]
  ];
  function drawSheen(t, w) {
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < SHEEN.length; i++) {
      var s = SHEEN[i];
      bodyPoint(s[0], s[1], w.phase, P[0]);
      projectLocal(P[0].x, P[0].y, P[0].z, w, _ct);
      var wv = Math.min(1.2, waveValue(s[0], t));
      var a = s[4] * (0.85 + 0.25 * Math.sin(t * 0.5 + i * 1.7)) * (1 + 0.85 * wv) * (1 + 0.4 * holdGlow);
      blit(SOFT[s[2]], _ct.x, _ct.y, Lpx * s[3], a);
    }
    blit(SOFT.white, em.mouth.x + em.fx * Lpx * 0.03, em.mouth.y + em.fy * Lpx * 0.03, Lpx * 0.2, 0.05 + 0.24 * holdGlow);
  }

  function drawHaze() {
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = hazeGrad;
    ctx.fillRect(0, HORIZON - H * 0.24, W, H * 0.24);
  }

  function drawSea(t) {
    ctx.globalCompositeOperation = 'lighter';
    var i, r, x, y;
    for (i = 0; i < glints.length; i++) {
      var g = glints[i];
      var fl = Math.pow(0.5 + 0.5 * Math.sin(t * g.sp + g.ph), 3);
      blitR(SPR[g.col], g.x + Math.sin(t * 0.7 + g.ph) * g.sway * g.w * 0.5, HORIZON + 4 + g.h * 0.45, g.w, g.h * (0.6 + 0.5 * fl), g.a * (0.3 + 0.7 * fl));
    }
    for (i = 0; i < ripples.length; i++) {
      r = ripples[i];
      var span = W + 240;
      x = r.x + t * r.sp * 16; x = ((x % span) + span) % span - 120;
      y = HORIZON + 6 + r.y * (H - HORIZON - 14);
      var tw = 0.55 + 0.45 * Math.sin(t * r.tw + r.ph);
      blitR(SPR[r.col], x, y, r.w * (0.85 + 0.3 * Math.sin(t * r.sp2 + r.ph)), r.h, r.a * tw);
    }
    // the whale's reflection brightens a lane of water below it
    blitR(SOFT.gold, wm.cx + Lpx * 0.06, HORIZON + 2, Lpx * 0.78, 40, 0.1 + 0.07 * holdGlow);
    blitR(SOFT.cyan, wm.cx, HORIZON + (H - HORIZON) * 0.3, Lpx * 0.9, (H - HORIZON) * 0.8, 0.06 + 0.09 * holdGlow);
    // horizon light
    ctx.fillStyle = horizonGrad;
    ctx.fillRect(0, HORIZON - 0.9, W, 1.8);
    ctx.globalAlpha = 0.35;
    ctx.fillRect(0, HORIZON + 6, W, 0.7);
    ctx.globalAlpha = 1;
  }

  function drawFgMotes(t, dt) {
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < fgMotes.length; i++) {
      var m = fgMotes[i];
      m.x += m.vx * dt; m.y += m.vy * dt;
      if (m.y < -m.r) { m.y = H + m.r; m.x = Math.random() * W; }
      if (m.x < -m.r) m.x = W + m.r; else if (m.x > W + m.r) m.x = -m.r;
      blit(SOFT[m.col], m.x, m.y, m.r * (0.85 + 0.15 * Math.sin(t * 0.3 + m.ph)), m.a);
    }
  }

  function drawCursor(t) {
    if (!pointer.seen || pointer.kind === 'touch') return;
    var x = pointer.x, y = pointer.y;
    var pul = 0.5 + 0.5 * Math.sin(t * 2.1);
    var R = 15 + 7 * holdGlow + 1.5 * pul;
    ctx.globalCompositeOperation = 'lighter';
    blit(SPR.gold, x, y, 20 + 10 * holdGlow, 0.5 + 0.3 * holdGlow);
    ctx.beginPath();
    ctx.arc(x, y, R, 0, TAU);
    ctx.strokeStyle = 'rgba(242,211,160,' + (0.4 + 0.3 * holdGlow).toFixed(3) + ')';
    ctx.lineWidth = 1;
    ctx.stroke();
    if (holdGlow > 0.03) {
      ctx.beginPath();
      ctx.arc(x, y, R + 8 + 12 * holdGlow, 0, TAU);
      ctx.strokeStyle = 'rgba(140,226,255,' + (holdGlow * (0.25 + 0.35 * pul)).toFixed(3) + ')';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
    var ang = t * 0.9;
    blit(SPR.white, x + Math.cos(ang) * R * 1.55, y + Math.sin(ang) * R * 0.8, 4.5, 0.75);
  }

  // ------------------------------------------------------------------ update

  var whale = { x: 0, y: 0, yaw: 0, pitch: 0, roll: 0, phase: 0, side: 1 };
  var emitAcc = 0, holdEmitAcc = 0, lastPointerX = 0, lastPointerY = 0;

  var POINTER_MEMORY = 8; // seconds the whale keeps watching a resting pointer

  function update(dt, t) {
    // pointer easing
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 6);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 6);

    holdGlow += ((holding ? 1 : 0) - holdGlow) * Math.min(1, dt * (holding ? 3.0 : 1.3));

    var m = reduced ? 0.4 : 1;

    // The whale is curious about the pointer while it is being used; when the
    // pointer rests, it forgets it after a while and resumes its own patrol.
    var active = pointer.seen && (holding || time - pointer.lastActive < POINTER_MEMORY);
    if (active) {
      if (pointer.x > W * 0.5 + 28) whale.side = 1;
      else if (pointer.x < W * 0.5 - 28) whale.side = -1;
    } else {
      whale.side = 1;
    }
    var nx = active ? clamp((pointer.x - W * 0.5) / (W * 0.5), -1, 1) : 0;
    var ny = active ? clamp((pointer.y - H * 0.42) / (H * 0.5), -1, 1) : 0;

    var driftX = Math.sin(t * 0.071) * 0.075 + Math.sin(t * 0.029 + 1.3) * 0.04;
    var driftY = Math.sin(t * 0.053 + 0.5) * 0.05;
    var facing = Math.cos(whale.yaw);               // +1 facing right, -1 facing left
    var tx = W * 0.5 + facing * 0.055 * Lpx + (driftX * W * 0.35 + nx * W * 0.035) * m;
    var ty = baseY + (driftY * H * 0.7 + ny * H * 0.035) * m - holdGlow * H * 0.035;
    tx = clamp(tx, W * 0.5 - W * 0.075, W * 0.5 + W * 0.075);
    whale.x += (tx - whale.x) * Math.min(1, dt * 0.9);
    whale.y += (ty - whale.y) * Math.min(1, dt * 0.9);

    // Heading: the pointer's half of the screen decides which way the whale
    // faces; turning is a continuous rotation around the vertical axis, so
    // the whale banks through a half turn instead of flipping abruptly.
    var prevYaw = whale.yaw;
    var baseYaw = active ? (whale.side < 0 ? Math.PI : 0) : 0.38 * Math.sin(t * 0.083 + 0.4) * m;
    var yawErr = angDiff(baseYaw, whale.yaw) + (active ? nx * 0.16 : 0) + Math.sin(t * 0.31) * 0.02;
    whale.yaw += yawErr * Math.min(1, dt * 1.7);

    // Nose follows the pointer up and down.
    var idlePitch = 0.09 * Math.sin(t * 0.057) * m + 0.04 * Math.sin(t * 0.23);
    var elev = clamp(Math.atan2(-(pointer.y - whale.y), Math.max(Math.abs(pointer.x - whale.x) * 0.6, 100)), -0.36, 0.36);
    var tgtPitch = (active ? elev : idlePitch) + holdGlow * 0.12;
    whale.pitch += (tgtPitch - whale.pitch) * Math.min(1, dt * 1.6);

    var yawVel = (whale.yaw - prevYaw) / Math.max(dt, 1e-4);
    var tgtRoll = clamp(-yawVel * 0.16, -0.32, 0.32);
    whale.roll += (tgtRoll - whale.roll) * Math.min(1, dt * 2.2);
    whale.phase += dt * (2.15 + 0.95 * holdGlow) * (reduced ? 0.6 : 1);

    wm.cx = whale.x; wm.cy = whale.y; wm.F = Fpx; wm.phase = whale.phase;
    wm.yaw = whale.yaw; wm.pitch = whale.pitch; wm.roll = whale.roll;
    updateWM(wm, 1);
    wmR.cx = wm.cx; wmR.cy = wm.cy; wmR.F = wm.F; wmR.phase = wm.phase;
    wmR.yaw = wm.yaw; wmR.pitch = wm.pitch; wmR.roll = wm.roll;
    updateWM(wmR, 0.55);
    updateEmitters(wm);

    // song rings
    if (holding) {
      ringTimer -= dt;
      if (ringTimer <= 0) {
        ringTimer = 1.55 + Math.random() * 0.25;
        spawnRing(0.8 + 0.25 * Math.random());
      }
    } else if (ringTimer < 0) ringTimer = 0;

    // expire waves, rings
    for (var i = waves.length - 1; i >= 0; i--) if (t - waves[i].start > 2.5) waves.splice(i, 1);
    for (i = rings.length - 1; i >= 0; i--) if (t - rings[i].t0 > rings[i].dur) rings.splice(i, 1);

    // stars flowing along the skin
    for (i = 0; i < flow.length; i++) {
      var fl = flow[i];
      fl.u += dt * fl.sp * (0.75 + 0.9 * holdGlow);
      if (fl.u > 1.02) { fl.u = -0.02; fl.th = Math.random() * TAU; }
    }

    // ambient stardust shed by the whale
    emitAcc += dt;
    var interval = coarse ? 0.11 : 0.06;
    while (emitAcc > interval) {
      emitAcc -= interval;
      if (parts.length < 1200) {
        var src = Math.random();
        var e = src < 0.45 ? em.tail : (src < 0.8 ? em.fin : em.back);
        spawnPart(e.x + (Math.random() - 0.5) * 24, e.y + (Math.random() - 0.5) * 18,
          (Math.random() - 0.5) * 26 - 10, -6 - Math.random() * 20 - 10 * holdGlow,
          2.2 + Math.random() * 2.4, 1.4 + Math.random() * 2.6, pickCol(Math.random()), 1, 0.5, 5);
      }
    }

    // breath of light from the mouth while singing
    if (holding) {
      holdEmitAcc += dt * (coarse ? 42 : 78);
      while (holdEmitAcc > 1) {
        holdEmitAcc -= 1;
        var sp = 60 + Math.random() * 190;
        var spread = (Math.random() - 0.5) * 0.85;
        var ca = Math.cos(spread), sa = Math.sin(spread);
        var dxv = em.fx * ca - em.fy * sa, dyv = em.fx * sa + em.fy * ca;
        spawnPart(em.mouth.x + dxv * 16, em.mouth.y + dyv * 16, dxv * sp, dyv * sp - 10,
          1.4 + Math.random() * 2.2, 1.6 + Math.random() * 3.0, pickCol(Math.random()), 1, 1.1, 14);
      }
    } else holdEmitAcc = 0;

    // cursor trail
    if (pointer.seen && pointer.kind !== 'touch' && parts.length < 1400) {
      var md = Math.hypot(pointer.x - lastPointerX, pointer.y - lastPointerY);
      if (md > 1.2) {
        lastPointerX = pointer.x; lastPointerY = pointer.y;
        spawnPart(pointer.x + (Math.random() - 0.5) * 10, pointer.y + (Math.random() - 0.5) * 10,
          (Math.random() - 0.5) * 18, 8 + Math.random() * 18, 0.9 + Math.random() * 1.1,
          1.2 + Math.random() * 1.8, Math.random() < 0.4 ? 'gold' : 'white', 0, 1.4, -4);
      }
    }

    updateParts(dt);
    updateMeteors(dt);
  }

  // ------------------------------------------------------------------ render

  function render(t, dt) {
    var i;
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.fillStyle = baseFill;
    ctx.fillRect(0, 0, W, H);

    var px = pointer.x - W * 0.5, py = pointer.y - H * 0.5;
    ctx.globalAlpha = 0.96;
    ctx.drawImage(backdrop, -W * 0.04 - px * 0.008, -H * 0.04 - py * 0.008, W * 1.08, H * 1.08);
    ctx.globalAlpha = 1;

    drawAurora(t);
    drawStars(t);
    drawMeteors();
    drawHaze();

    drawWhaleAura(t);

    ctx.globalCompositeOperation = 'source-over';
    drawWhale(t, wm, 1, 1);

    drawSheen(t, wm);
    drawConstellation(t, wm);

    // mirrored whale in the sea
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, HORIZON, W, H - HORIZON);
    ctx.clip();
    ctx.globalCompositeOperation = 'source-over';
    drawWhale(t, wmR, 2, 0.34);
    ctx.fillStyle = seaVeil;
    ctx.fillRect(0, HORIZON, W, H - HORIZON);
    ctx.restore();

    drawSea(t);
    drawParts(t);
    drawRings(t);
    drawFgMotes(t, dt);

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, W, H);

    drawCursor(t);
    ctx.globalCompositeOperation = 'source-over';
  }

  // ------------------------------------------------------------------ resize & init

  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var maxPx = 4.4e6;
    if (W * H * dpr * dpr > maxPx) dpr = Math.sqrt(maxPx / (W * H));
    DPR = dpr;
    canvas.width = Math.max(2, Math.round(W * DPR));
    canvas.height = Math.max(2, Math.round(H * DPR));
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

    diag = Math.hypot(W, H);
    HORIZON = Math.round(H * 0.752);
    Lpx = W > H ? Math.min(W * 0.78, H * 1.85) : W * 0.86;
    Fpx = Lpx * CAM_Z / WHALE_SPAN;
    baseX = W * 0.5 + Lpx * 0.055;
    baseY = H * 0.4;

    if (!started) {
      whale.x = baseX; whale.y = baseY;
      pointer.x = pointer.tx = W * 0.52; pointer.y = pointer.ty = H * 0.36;
      started = true;
    } else {
      pointer.tx = clamp(pointer.tx, 0, W); pointer.ty = clamp(pointer.ty, 0, H);
      pointer.x = clamp(pointer.x, 0, W); pointer.y = clamp(pointer.y, 0, H);
    }

    baseFill = ctx.createLinearGradient(0, 0, 0, H);
    baseFill.addColorStop(0, '#030816');
    baseFill.addColorStop(0.5, '#020712');
    baseFill.addColorStop(1, '#01040b');

    seaVeil = ctx.createLinearGradient(0, HORIZON, 0, H);
    seaVeil.addColorStop(0, 'rgba(2,7,16,0.56)');
    seaVeil.addColorStop(0.4, 'rgba(2,6,14,0.62)');
    seaVeil.addColorStop(1, 'rgba(1,3,8,0.82)');

    hazeGrad = ctx.createLinearGradient(0, HORIZON - H * 0.24, 0, HORIZON);
    hazeGrad.addColorStop(0, 'rgba(74,140,215,0)');
    hazeGrad.addColorStop(1, 'rgba(86,150,220,0.17)');

    horizonGrad = ctx.createLinearGradient(0, 0, W, 0);
    horizonGrad.addColorStop(0, 'rgba(140,200,255,0)');
    horizonGrad.addColorStop(0.26, 'rgba(160,208,255,0.14)');
    horizonGrad.addColorStop(0.5, 'rgba(255,232,196,0.62)');
    horizonGrad.addColorStop(0.74, 'rgba(160,208,255,0.14)');
    horizonGrad.addColorStop(1, 'rgba(140,200,255,0)');

    vignette = ctx.createRadialGradient(W * 0.5, H * 0.46, Math.min(W, H) * 0.26, W * 0.5, H * 0.46, Math.max(W, H) * 0.78);
    vignette.addColorStop(0, 'rgba(0,2,8,0)');
    vignette.addColorStop(0.7, 'rgba(0,2,8,0.2)');
    vignette.addColorStop(1, 'rgba(0,2,8,0.68)');

    buildBackdrop();
    buildField();

    updateWM(wm, 1);
    wm.F = Fpx; wm.cx = whale.x; wm.cy = whale.y;
    updateEmitters(wm);
  }

  var resizePending = false;
  window.addEventListener('resize', function () {
    if (resizePending) return;
    resizePending = true;
    requestAnimationFrame(function () { resizePending = false; resize(); });
  });

  // ------------------------------------------------------------------ input

  function setSoundUI(on) {
    soundBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    soundState.textContent = on ? 'ON' : 'OFF';
  }

  function press(x, y, id, kind) {
    if (holding) return;
    holding = true;
    activeId = id;
    if (x !== undefined) { pointer.tx = x; pointer.ty = y; }
    pointer.kind = kind || pointer.kind;
    pointer.seen = true;
    pointer.lastActive = time;
    ringTimer = 1.5;
    spawnRing(1.3);
    if (x !== undefined && y !== undefined) {
      // a kiss of stardust where the song was asked for
      for (var i = 0; i < 16; i++) {
        var ang = Math.random() * TAU, spd = 30 + Math.random() * 110;
        spawnPart(x, y, Math.cos(ang) * spd, Math.sin(ang) * spd - 12, 0.7 + Math.random() * 0.9, 1.4 + Math.random() * 2, pickCol(Math.random()), 1, 2.2, 6);
      }
    }
    audio.press();
    setSoundUI(audio.on);
    hint.classList.remove('in');
    hint.classList.add('dim');
  }

  function release(id) {
    if (!holding) return;
    if (id !== undefined && activeId !== null && id !== activeId) return;
    holding = false;
    activeId = null;
    audio.release();
  }

  window.addEventListener('pointermove', function (e) {
    pointer.tx = e.clientX; pointer.ty = e.clientY;
    pointer.kind = e.pointerType || 'mouse';
    pointer.seen = true;
    pointer.lastActive = time;
  }, { passive: true });

  window.addEventListener('pointerdown', function (e) {
    if (e.target && e.target.closest && e.target.closest('#sound')) return;
    if (e.button !== undefined && e.button !== 0) return;
    press(e.clientX, e.clientY, e.pointerId, e.pointerType || 'mouse');
  });

  window.addEventListener('pointerup', function (e) { release(e.pointerId); });
  window.addEventListener('pointercancel', function (e) { release(e.pointerId); });
  window.addEventListener('blur', function () { release(); });
  window.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  // First click on the button (which reads OFF) turns sound on; after that it toggles.
  function toggleSound() {
    var on;
    if (!audio.ctx) { audio.unlock(); on = audio.on; } else { on = audio.toggle(); }
    setSoundUI(on);
  }

  soundBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    toggleSound();
  });

  window.addEventListener('keydown', function (e) {
    if (e.code === 'Space') {
      e.preventDefault();
      if (!e.repeat && !holding) press(pointer.x, pointer.y, 'key', pointer.kind);
    } else if (e.key === 'm' || e.key === 'M') {
      toggleSound();
    }
  });
  window.addEventListener('keyup', function (e) {
    if (e.code === 'Space') { e.preventDefault(); release('key'); }
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) release();
  });

  // ------------------------------------------------------------------ main loop

  var lastNow = 0;
  function frame(now) {
    if (!lastNow) lastNow = now;
    var dt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;
    time += dt;
    update(dt, time);
    render(time, dt);
    requestAnimationFrame(frame);
  }

  resize();
  setSoundUI(false);
  window.setTimeout(function () { if (!holding) hint.classList.add('in'); }, 3800);
  requestAnimationFrame(frame);

  // A tiny handle for inspection and automated checks.
  window.__seiku = {
    press: function () { press(W * 0.5, H * 0.36, 'test', 'mouse'); },
    release: function () { release('test'); },
    get time() { return time; },
    get holding() { return holding; },
    get parts() { return parts.length; },
    get quads() { return quads.length; },
    get audioState() { return audio.ctx ? audio.ctx.state : 'none'; },
    get soundOn() { return audio.on; }
  };
})();
