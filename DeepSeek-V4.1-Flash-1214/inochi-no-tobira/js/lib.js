/* Shared drawing helpers for the lightbox picture-book illustrations. */
(function () {
  const TAU = Math.PI * 2;
  const B = (window.B = window.B || {});

  B.TAU = TAU;
  B.SW = 1680;
  B.SH = 1040;
  B.PW = 840;

  B.rng = function (seed) {
    let s = (seed >>> 0) || 1;
    return function () {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  B.lerp = (a, b, t) => a + (b - a) * t;
  B.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  B.smooth = (t) => t * t * (3 - 2 * t);
  B.easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  B.easeOut = (t) => 1 - Math.pow(1 - t, 3);

  B.rgb = function (hex) {
    if (hex[0] !== '#') return hex;
    const h = hex.length === 4 ? '#' + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3] : hex;
    return `${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)}`;
  };
  B.rgba = function (hex, a) {
    return `rgba(${B.rgb(hex)},${a})`;
  };

  B.noise1 = function (seed) {
    const r = B.rng(seed);
    const tab = new Float32Array(512);
    for (let i = 0; i < 512; i++) tab[i] = r();
    return function (x) {
      const i = Math.floor(x);
      const f = x - i;
      const u = f * f * (3 - 2 * f);
      const a = tab[((i % 512) + 512) % 512];
      const b = tab[(((i + 1) % 512) + 512) % 512];
      return a + (b - a) * u;
    };
  };

  B.vgrad = function (ctx, y0, y1, stops) {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    for (const s of stops) g.addColorStop(s[0], s[1]);
    return g;
  };

  B.rgrad = function (ctx, x0, y0, r0, x1, y1, r1, stops) {
    const g = ctx.createRadialGradient(x0, y0, r0, x1, y1, r1);
    for (const s of stops) g.addColorStop(s[0], s[1]);
    return g;
  };

  /* Soft additive light blob. color: '#rrggbb' or 'r,g,b'. */
  B.glow = function (ctx, x, y, r, color, alpha, mode) {
    const c = color[0] === '#' ? B.rgb(color) : color;
    alpha = alpha === undefined ? 1 : alpha;
    ctx.save();
    ctx.globalCompositeOperation = mode || 'lighter';
    ctx.fillStyle = B.rgrad(ctx, x, y, 0, x, y, r, [
      [0, `rgba(${c},${alpha})`],
      [0.28, `rgba(${c},${alpha * 0.55})`],
      [0.6, `rgba(${c},${alpha * 0.16})`],
      [1, `rgba(${c},0)`],
    ]);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    ctx.restore();
  };

  /* Soft dark / tinted cloud blob (normal blend). */
  B.softBlob = function (ctx, x, y, rx, ry, color, alpha, mode) {
    const c = color[0] === '#' ? B.rgb(color) : color;
    ctx.save();
    ctx.globalCompositeOperation = mode || 'source-over';
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    ctx.fillStyle = B.rgrad(ctx, 0, 0, 0, 0, 0, rx, [
      [0, `rgba(${c},${alpha})`],
      [0.5, `rgba(${c},${alpha * 0.55})`],
      [1, `rgba(${c},0)`],
    ]);
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, TAU);
    ctx.fill();
    ctx.restore();
  };

  B.sparkle = function (ctx, x, y, r, color, alpha, rot) {
    color = color || '#fff6d8';
    alpha = alpha === undefined ? 1 : alpha;
    if (!(r > 0.2) || !(alpha > 0.01)) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    B.glow(ctx, 0, 0, r * 2.6, color, alpha * 0.55);
    ctx.fillStyle = B.rgba(color, alpha);
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(0, 0, r * 0.72, 0);
    ctx.quadraticCurveTo(0, 0, 0, r);
    ctx.quadraticCurveTo(0, 0, -r * 0.72, 0);
    ctx.quadraticCurveTo(0, 0, 0, -r);
    ctx.fill();
    ctx.rotate(Math.PI / 4);
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.45);
    ctx.quadraticCurveTo(0, 0, r * 0.32, 0);
    ctx.quadraticCurveTo(0, 0, 0, r * 0.45);
    ctx.quadraticCurveTo(0, 0, -r * 0.32, 0);
    ctx.quadraticCurveTo(0, 0, 0, -r * 0.45);
    ctx.fill();
    ctx.restore();
  };

  B.stars = function (ctx, rnd, x0, y0, w, h, count, o) {
    o = o || {};
    const colors = o.colors || ['#ffffff', '#ffe9c4', '#cfe3ff', '#ffd1dc'];
    const maxR = o.maxR || 1.6;
    const alpha = o.alpha === undefined ? 0.9 : o.alpha;
    ctx.save();
    for (let i = 0; i < count; i++) {
      const x = x0 + rnd() * w;
      const y = y0 + rnd() * h;
      const z = Math.pow(rnd(), 2.6);
      const r = 0.35 + z * maxR;
      const c = colors[(rnd() * colors.length) | 0];
      if (r > 1.25 || rnd() < (o.sparkle || 0.035)) {
        B.sparkle(ctx, x, y, r * (2.2 + rnd() * 2.2), c, alpha * (0.55 + rnd() * 0.4), rnd() * 0.6);
      } else {
        ctx.globalAlpha = alpha * (0.35 + rnd() * 0.65);
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
  };

  /* Catmull-Rom smooth path builder. */
  B.path = function (ctx, pts, closed, tension) {
    tension = tension === undefined ? 1 : tension;
    const n = pts.length;
    ctx.beginPath();
    if (closed) {
      const p0 = pts[n - 1];
      ctx.moveTo((p0[0] + pts[0][0]) / 2, (p0[1] + pts[0][1]) / 2);
      for (let i = 0; i < n; i++) {
        const a = pts[i];
        const b = pts[(i + 1) % n];
        const prev = pts[(i - 1 + n) % n];
        const next = pts[(i + 2) % n];
        const mx = (a[0] + b[0]) / 2;
        const my = (a[1] + b[1]) / 2;
        const c1x = a[0] + ((b[0] - prev[0]) / 6) * tension;
        const c1y = a[1] + ((b[1] - prev[1]) / 6) * tension;
        const c2x = b[0] - ((next[0] - a[0]) / 6) * tension;
        const c2y = b[1] - ((next[1] - a[1]) / 6) * tension;
        ctx.bezierCurveTo(c1x, c1y, c2x, c2y, mx, my);
      }
      ctx.closePath();
    } else {
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 0; i < n - 1; i++) {
        const p0 = pts[Math.max(0, i - 1)];
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const p3 = pts[Math.min(n - 1, i + 2)];
        const c1x = p1[0] + ((p2[0] - p0[0]) / 6) * tension;
        const c1y = p1[1] + ((p2[1] - p0[1]) / 6) * tension;
        const c2x = p2[0] - ((p3[0] - p1[0]) / 6) * tension;
        const c2y = p2[1] - ((p3[1] - p1[1]) / 6) * tension;
        ctx.bezierCurveTo(c1x, c1y, c2x, c2y, p2[0], p2[1]);
      }
    }
  };

  B.fillPath = function (ctx, pts, fill, opts) {
    opts = opts || {};
    ctx.save();
    B.path(ctx, pts, true, opts.tension);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (opts.stroke) {
      ctx.strokeStyle = opts.stroke;
      ctx.lineWidth = opts.lw || 2;
      ctx.stroke();
    }
    ctx.restore();
  };

  /* Stroke an open smooth line with width taper. */
  B.strokePath = function (ctx, pts, stroke, lw, opts) {
    opts = opts || {};
    ctx.save();
    B.path(ctx, pts, false, opts.tension);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.lineCap = opts.cap || 'round';
    ctx.lineJoin = 'round';
    if (opts.dash) ctx.setLineDash(opts.dash);
    ctx.stroke();
    ctx.restore();
  };

  /* Paper-cut ridge silhouette across the full spread. */
  B.ridge = function (ctx, o) {
    const W = B.SW;
    const H = B.SH;
    const n = B.noise1(o.seed || 1);
    const n2 = B.noise1((o.seed || 1) + 77);
    const freq = o.freq || 0.0022;
    const amp = o.amp || 80;
    const base = o.base;
    const k = o.stretch || 1;
    const pts = [];
    for (let x = -20; x <= W + 20; x += 6) {
      const t = x * freq + 13.7;
      let v = n(t) * 0.68 + n2(t * 2.7) * 0.32;
      v = Math.pow(v, k);
      let yv = base - amp * v;
      if (o.abs) yv = base - amp * Math.abs(v - 0.45) * 1.6;
      if (o.horizon) yv = base - amp * v * (o.horizon(x));
      pts.push([x, yv]);
    }
    ctx.save();
    if (o.shadow) {
      ctx.shadowColor = o.shadow;
      ctx.shadowBlur = o.shadowBlur || 28;
      ctx.shadowOffsetY = o.shadowY === undefined ? -10 : o.shadowY;
    }
    ctx.beginPath();
    ctx.moveTo(-20, H + 30);
    ctx.lineTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2;
      const my = (pts[i][1] + pts[i + 1][1]) / 2;
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
    }
    ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
    ctx.lineTo(W + 20, H + 30);
    ctx.closePath();
    ctx.fillStyle = B.vgrad(ctx, o.gy0 || base - amp, o.gy1 || base + (o.depth || 260), o.stops);
    ctx.fill();
    ctx.restore();
    if (o.rim) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i][0] + pts[i + 1][0]) / 2;
        const my = (pts[i][1] + pts[i + 1][1]) / 2;
        ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
      }
      ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
      ctx.strokeStyle = o.rim;
      ctx.lineWidth = o.rimW || 2;
      ctx.stroke();
      ctx.restore();
    }
    return pts;
  };

  /* Additive fan of light shafts. */
  B.rays = function (ctx, x, y, len, count, spread, color, alpha, width) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const c = color[0] === '#' ? B.rgb(color) : color;
    const rnd = B.rng(Math.round(x * 3 + y * 7 + count));
    for (let i = 0; i < count; i++) {
      const a = -spread / 2 + (spread * i) / (count - 1) + (rnd() - 0.5) * 0.05;
      const w = (width || 0.045) * (0.4 + rnd() * 1.1);
      const l = len * (0.65 + rnd() * 0.5);
      const ex = x + Math.sin(a) * l;
      const ey = y + Math.cos(a) * l;
      const nx = Math.cos(a);
      const ny = -Math.sin(a);
      const g = ctx.createLinearGradient(x, y, ex, ey);
      const al = alpha * (0.4 + rnd() * 0.6);
      g.addColorStop(0, `rgba(${c},${al})`);
      g.addColorStop(0.55, `rgba(${c},${al * 0.35})`);
      g.addColorStop(1, `rgba(${c},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x + nx * 2, y + ny * 2);
      ctx.lineTo(ex + nx * l * w, ey + ny * l * w);
      ctx.lineTo(ex - nx * l * w, ey - ny * l * w);
      ctx.lineTo(x - nx * 2, y - ny * 2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  };

  B.mist = function (ctx, x, y, w, h, color, alpha, mode) {
    const c = color[0] === '#' ? B.rgb(color) : color;
    ctx.save();
    ctx.globalCompositeOperation = mode || 'source-over';
    ctx.translate(x, y);
    ctx.scale(1, h / w);
    ctx.fillStyle = B.rgrad(ctx, 0, 0, 0, 0, 0, w, [
      [0, `rgba(${c},${alpha})`],
      [0.45, `rgba(${c},${alpha * 0.5})`],
      [1, `rgba(${c},0)`],
    ]);
    ctx.beginPath();
    ctx.arc(0, 0, w, 0, TAU);
    ctx.fill();
    ctx.restore();
  };

  /* Vertical aurora curtain. */
  B.ribbon = function (ctx, pts, widths, colorA, colorB, alpha) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const top = [];
    const bot = [];
    for (let i = 0; i < pts.length; i++) {
      top.push([pts[i][0], pts[i][1]]);
      bot.push([pts[i][0], pts[i][1] + widths[i]]);
    }
    for (let i = 0; i < pts.length - 1; i++) {
      const g = ctx.createLinearGradient(pts[i][0], pts[i][1], pts[i][0], bot[i][1]);
      g.addColorStop(0, B.rgba(colorA, 0));
      g.addColorStop(0.18, B.rgba(colorA, alpha));
      g.addColorStop(0.6, B.rgba(colorB, alpha * 0.55));
      g.addColorStop(1, B.rgba(colorB, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(top[i][0], top[i][1]);
      ctx.lineTo(top[i + 1][0], top[i + 1][1]);
      ctx.lineTo(bot[i + 1][0], bot[i + 1][1]);
      ctx.lineTo(bot[i][0], bot[i][1]);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  };

  /* Smooth luminous aurora curtain: vertical gradient columns + hem + striations. */
  B.aurora = function (ctx, o) {
    const x0 = o.x0, x1 = o.x1, f = o.f || 0.0045, amp = o.amp || 40, ph = o.ph || 0, tm = o.time || 0;
    const step = o.step || 10;
    const curve = (x) => o.y + Math.sin(x * f + ph + tm * 0.25) * amp + Math.sin(x * f * 2.3 + ph * 1.7 + tm * 0.18) * amp * 0.32 + Math.sin(x * f * 0.5 + ph * 0.6 + tm * 0.12) * amp * 0.45;
    const wAt = (x) => {
      const u = (x - x0) / (x1 - x0);
      const env = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, u))), 0.62);
      return o.width * env * (0.62 + 0.38 * Math.sin(x * f * 1.65 + ph * 1.3 + tm * 0.4));
    };
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let x = x0; x < x1; x += step) {
      const yy = curve(x) - 10, w = wAt(x);
      if (w <= 2) continue;
      const u = (x - x0) / (x1 - x0);
      const a = (o.alpha || 0.4) * 1.3 * Math.pow(Math.sin(Math.PI * u), 0.5) * (0.6 + 0.4 * Math.sin(x * f * 2.9 + ph * 2.1 + tm * 0.6));
      if (a <= 0.005) continue;
      const mid = u < 0.55 ? o.colA : o.colB;
      const g = ctx.createLinearGradient(0, yy, 0, yy + w + 10);
      g.addColorStop(0, B.rgba(o.colA, 0));
      g.addColorStop(0.08, B.rgba(o.colA, a));
      g.addColorStop(0.4, B.rgba(o.colA, a * 0.78));
      g.addColorStop(0.72, B.rgba(mid, a * 0.5));
      g.addColorStop(1, B.rgba(o.colB, 0));
      ctx.fillStyle = g;
      ctx.fillRect(x, yy, step + 1.2, w + 10);
    }
    // bright hem: a wide soft halo + crisp core
    ctx.beginPath();
    for (let x = x0; x <= x1; x += 8) {
      const yy = curve(x) + wAt(x) * 0.12;
      if (x === x0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.shadowColor = o.colA;
    ctx.shadowBlur = 18;
    ctx.strokeStyle = B.rgba(o.colA, (o.alpha || 0.4) * 0.22);
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.strokeStyle = B.rgba(o.colA, (o.alpha || 0.4) * 0.7);
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.shadowBlur = 0;
    // vertical light striations
    const rays = o.rays || 30;
    for (let i = 0; i < rays; i++) {
      const u = (i + 0.5) / rays;
      const x = x0 + (x1 - x0) * u;
      const yy = curve(x), w = wAt(x);
      if (w <= 2) continue;
      const a = (o.alpha || 0.4) * 0.42 * Math.pow(Math.sin(Math.PI * u), 1.1) * (0.45 + 0.55 * Math.sin(x * 0.031 + tm * 1.2 + i * 1.7));
      if (a <= 0.01) continue;
      const g = ctx.createLinearGradient(0, yy, 0, yy + w * 0.95);
      g.addColorStop(0, B.rgba(o.colA, a));
      g.addColorStop(0.6, B.rgba(o.colB, a * 0.4));
      g.addColorStop(1, B.rgba(o.colB, 0));
      ctx.fillStyle = g;
      ctx.fillRect(x - 1.5, yy, 3, w * 0.95);
    }
    ctx.restore();
  };

  /* Small glowing dot. */
  B.dot = function (ctx, x, y, r, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha === undefined ? 1 : alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    ctx.restore();
  };

  /* Circle helper */
  B.circle = function (ctx, x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
  };

  /* Ellipse helper */
  B.ellipse = function (ctx, x, y, rx, ry, rot) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rot || 0, 0, TAU);
  };

  let grainCanvas = null;
  function getGrain() {
    if (grainCanvas) return grainCanvas;
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    const img = g.createImageData(256, 256);
    const rnd = B.rng(99173);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 100 + rnd() * 120;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    // A few faint paper fibers
    g.globalAlpha = 0.08;
    g.strokeStyle = '#fff';
    for (let i = 0; i < 70; i++) {
      g.beginPath();
      const x = rnd() * 256, y = rnd() * 256, a = rnd() * Math.PI, l = 3 + rnd() * 12;
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      g.stroke();
    }
    grainCanvas = c;
    return c;
  }

  /* Paper grain + vignette, drawn in spread coordinates. */
  B.finish = function (ctx, o) {
    o = o || {};
    const W = B.SW, H = B.SH;
    const pat = ctx.createPattern(getGrain(), 'repeat');
    ctx.save();
    ctx.globalCompositeOperation = 'overlay';
    ctx.globalAlpha = o.grain === undefined ? 0.22 : o.grain;
    ctx.fillStyle = pat;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
    // faint warm watercolor bloom
    const rnd = B.rng(o.seed || 5);
    for (let i = 0; i < 5; i++) {
      B.softBlob(ctx, rnd() * W, rnd() * H, 260 + rnd() * 260, 200 + rnd() * 200, i % 2 ? '#ffffff' : '#000000', 0.035, 'overlay');
    }
    if (o.vignette !== 0) {
      const v = o.vignette === undefined ? 0.42 : o.vignette;
      ctx.save();
      ctx.fillStyle = B.rgrad(ctx, W / 2, H * 0.48, H * 0.35, W / 2, H * 0.5, W * 0.72, [
        [0, 'rgba(0,0,0,0)'],
        [0.62, 'rgba(0,0,0,0)'],
        [1, `rgba(2,4,14,${v})`],
      ]);
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  };

  /* ---------------------------------------------------- animated fx sprites */

  /* Side-view fish silhouette (head toward +x) with a wagging tail. */
  B.silFish = function (ctx, x, y, s, rot, col, alpha, wig) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    ctx.scale(s, s);
    ctx.globalAlpha *= alpha === undefined ? 1 : alpha;
    const w = Math.sin(wig || 0);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(24, 0);
    ctx.quadraticCurveTo(8, -11, -10, -6);
    ctx.quadraticCurveTo(-18, -3, -24, -2 + w * 5);
    ctx.lineTo(-36, -11 + w * 9);
    ctx.quadraticCurveTo(-31, w * 4, -36, 11 + w * 9);
    ctx.lineTo(-24, 4 + w * 5);
    ctx.quadraticCurveTo(-18, 3, -10, 6);
    ctx.quadraticCurveTo(8, 11, 24, 0);
    ctx.fill();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(4, -8);
    ctx.lineTo(-2, -16);
    ctx.lineTo(-10, -6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  /* Flapping bird silhouette (gull-like V). */
  B.bird = function (ctx, x, y, s, flap, col, alpha, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    ctx.scale(s, s);
    ctx.globalAlpha *= alpha === undefined ? 1 : alpha;
    const f = flap || 0;
    ctx.strokeStyle = col;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-20, -f * 11);
    ctx.quadraticCurveTo(-9, -7 - f * 13, 0, 0);
    ctx.quadraticCurveTo(9, -7 - f * 13, 20, -f * 11);
    ctx.stroke();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(0, 1, 4.4, 2.6, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  };

  /* Fluttering butterfly. */
  B.butterfly = function (ctx, x, y, s, flap, col, alpha, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    ctx.scale(s, s);
    ctx.globalAlpha *= alpha === undefined ? 1 : alpha;
    B.glow(ctx, 0, 0, 26, col, 0.35);
    const open = 0.22 + 0.78 * Math.abs(flap);
    for (const sd of [-1, 1]) {
      ctx.save();
      ctx.scale(sd * open, 1);
      const g = ctx.createLinearGradient(0, 0, 20, 0);
      g.addColorStop(0, col);
      g.addColorStop(1, '#fff6d8');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(7, -15, 22, -15, 20, -3);
      ctx.bezierCurveTo(18, 4, 8, 5, 0, 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.bezierCurveTo(10, 4, 17, 10, 12, 15);
      ctx.bezierCurveTo(6, 17, 2, 10, 0, 4);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#3a2a30';
    ctx.beginPath();
    ctx.ellipse(0, 2, 1.8, 7, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  };

  /* Occasional shooting star crossing from a to b. */
  B.shootingStar = function (ctx, t, period, offset, a, b, len, col, alpha) {
    const ph = (((t / period + offset) % 1) + 1) % 1;
    if (ph > 0.16) return;
    const p = ph / 0.16;
    const e = B.easeOut(p);
    const x = B.lerp(a[0], b[0], e), y = B.lerp(a[1], b[1], e);
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const dl = Math.hypot(dx, dy) || 1;
    const ux = dx / dl, uy = dy / dl;
    const L = len * Math.sin(Math.PI * Math.min(1, p * 1.08));
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    const g = ctx.createLinearGradient(x, y, x - ux * L, y - uy * L);
    g.addColorStop(0, B.rgba(col, alpha));
    g.addColorStop(1, B.rgba(col, 0));
    ctx.strokeStyle = g;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - ux * L, y - uy * L);
    ctx.stroke();
    ctx.restore();
    B.sparkle(ctx, x, y, 6 + 5 * Math.sin(Math.PI * p), '#fffbe8', alpha * Math.sin(Math.PI * p), 0);
  };

  /* Hand-drawn arch door helper etc. kept in scenes. */
})();
