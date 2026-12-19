/* Cambrian, Ordovician, Silurian, Devonian — creatures and scenes. */
(function () {
  const B = window.B;
  const TAU = Math.PI * 2;
  const C = (B.creatures = B.creatures || {});

  /* ================================================================ helpers */

  C.fern = function (ctx, x, y, len, ang, bend, colA, colB, seed, alpha, stemW) {
    const rnd = B.rng(seed || 3);
    const N = 26;
    const pts = [];
    let px = x, py = y, a = ang;
    for (let i = 0; i <= N; i++) {
      pts.push([px, py, a]);
      const step = len / N;
      px += Math.cos(a) * step;
      py += Math.sin(a) * step;
      a += (bend / N) * 1.6;
    }
    ctx.save();
    ctx.globalAlpha = alpha === undefined ? 1 : alpha;
    // pinnae
    for (let i = 1; i <= N; i++) {
      const t = i / N;
      const env = Math.sin(Math.PI * Math.pow(t, 0.72));
      const l = len * 0.2 * env + 3;
      const [sx, sy, sa] = pts[i];
      for (const side of [-1, 1]) {
        const na = sa + side * (1.05 - t * 0.25);
        const ex = sx + Math.cos(na) * l, ey = sy + Math.sin(na) * l;
        const mx = sx + Math.cos(na + side * 0.42) * l * 0.6, my = sy + Math.sin(na + side * 0.42) * l * 0.6;
        const g = ctx.createLinearGradient(sx, sy, ex, ey);
        g.addColorStop(0, colA);
        g.addColorStop(1, colB);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(mx + Math.cos(sa) * l * 0.1, my + Math.sin(sa) * l * 0.1, ex, ey);
        ctx.quadraticCurveTo(sx + Math.cos(sa) * l * 0.32, sy + Math.sin(sa) * l * 0.32, sx, sy);
        ctx.fill();
      }
    }
    // stem
    ctx.strokeStyle = colA;
    ctx.globalAlpha = (alpha === undefined ? 1 : alpha) * 0.9;
    ctx.lineWidth = stemW || Math.max(2, len * 0.022);
    ctx.lineCap = 'round';
    B.path(ctx, pts.map((p) => [p[0], p[1]]), false);
    ctx.stroke();
    ctx.restore();
    return pts[pts.length - 1];
  };

  /* ---------------------------------------------------------------- trilobite */
  C.trilobite = function (ctx, x, y, s, rot, pal, flip) {
    pal = pal || { glow: '#ffcf7a', hi: '#ffe0a0', mid: '#d68a4a', dark: '#5a2e2e', rim: '#fff0c8' };
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    ctx.scale((flip ? -1 : 1) * s, s);
    B.glow(ctx, 0, 0, 110, pal.glow, 0.25);
    // legs
    ctx.strokeStyle = pal.dark;
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    for (let i = -3; i <= 3; i++) {
      const lx = i * 10;
      for (const sd of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(lx * 1.3, 14);
        ctx.quadraticCurveTo(sd * 34 + lx, 26, sd * 40 + lx * 0.9, 40);
        ctx.stroke();
      }
    }
    // antennae
    ctx.strokeStyle = pal.mid;
    ctx.lineWidth = 3.2;
    for (const sd of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(sd * 12, -48);
      ctx.quadraticCurveTo(sd * 34, -66, sd * 42, -86);
      ctx.stroke();
    }
    B.dot(ctx, 42, -86, 2.6, pal.rim, 0.9);
    B.dot(ctx, -42, -86, 2.6, pal.rim, 0.9);
    // body silhouette
    const body = () => {
      ctx.beginPath();
      ctx.moveTo(0, -58);
      ctx.bezierCurveTo(30, -58, 43, -36, 40, -14);
      ctx.bezierCurveTo(38, 12, 28, 34, 16, 50);
      ctx.quadraticCurveTo(0, 60, -16, 50);
      ctx.bezierCurveTo(-28, 34, -38, 12, -40, -14);
      ctx.bezierCurveTo(-43, -36, -30, -58, 0, -58);
      ctx.closePath();
    };
    body();
    ctx.fillStyle = B.vgrad(ctx, -60, 60, [[0, pal.hi], [0.35, pal.mid], [1, pal.dark]]);
    ctx.fill();
    ctx.save();
    body();
    ctx.clip();
    // thorax segments
    for (let i = 0; i < 7; i++) {
      const yy = -12 + i * 9;
      ctx.strokeStyle = 'rgba(30,12,20,0.5)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-42, yy - 3);
      ctx.quadraticCurveTo(0, yy + 3, 42, yy - 3);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,240,200,0.28)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-42, yy);
      ctx.quadraticCurveTo(0, yy + 6, 42, yy);
      ctx.stroke();
    }
    // axial lobe
    ctx.strokeStyle = 'rgba(40,16,24,0.45)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-11, -18);
    ctx.lineTo(-11, 46);
    ctx.moveTo(11, -18);
    ctx.lineTo(11, 46);
    ctx.stroke();
    // pygidium ribs
    for (let i = -3; i <= 3; i++) {
      ctx.strokeStyle = 'rgba(40,16,24,0.32)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(i * 5, 38);
      ctx.lineTo(i * 10, 58);
      ctx.stroke();
    }
    // cephalon detail
    ctx.fillStyle = B.rgrad(ctx, -4, -38, 2, 0, -34, 26, [[0, pal.rim], [0.6, pal.hi], [1, pal.mid]]);
    ctx.beginPath();
    ctx.ellipse(0, -34, 13, 19, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(40,16,24,0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-40, -15);
    ctx.quadraticCurveTo(0, -6, 40, -15);
    ctx.stroke();
    // eyes
    for (const sd of [-1, 1]) {
      ctx.save();
      ctx.translate(sd * 22, -34);
      ctx.rotate(sd * 0.3);
      B.glow(ctx, 0, 0, 14, '#ffe9a8', 0.55);
      ctx.fillStyle = B.rgrad(ctx, -2, -3, 1, 0, 0, 10, [[0, '#fff8dc'], [0.5, '#ffcf6a'], [1, '#8a3a20']]);
      ctx.beginPath();
      ctx.ellipse(0, 0, 8, 11, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#2a0e18';
      ctx.beginPath();
      ctx.ellipse(sd * 2, 1, 2.4, 4, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.arc(-1.5, -3, 1.6, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    body();
    ctx.strokeStyle = pal.rim;
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.65;
    ctx.stroke();
    ctx.restore();
  };

  /* ============================================================ S5 CAMBRIAN */
  function drawAnomalocaris(ctx, x, y, s, facing) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale((facing || 1) * s, s);
    B.glow(ctx, -20, 0, 300, '#ff9a5c', 0.22);
    const bodyTop = (px) => {
      // approximate top y of body at local x
      const t = (px + 160) / 340;
      return -52 * Math.sin(Math.PI * Math.min(1, Math.max(0, t * 1.08))) - 6 * (1 - t);
    };
    const bodyBot = (px) => {
      const t = (px + 160) / 340;
      return 56 * Math.sin(Math.PI * Math.min(1, Math.max(0, t * 1.08))) + 4;
    };
    // tail fan
    const fan = (tx, ty, ex, ey, mx, my) => {
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.quadraticCurveTo(mx, my, ex, ey);
      ctx.quadraticCurveTo((tx + ex) / 2, (ty + ey) / 2 + 8, tx, ty + 12);
      ctx.closePath();
      const g = ctx.createLinearGradient(tx, ty, ex, ey);
      g.addColorStop(0, '#ff9a6a');
      g.addColorStop(1, '#c9445a');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,220,170,0.8)';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    };
    fan(166, -8, 268, -58, 228, -44);
    fan(172, 0, 282, 4, 230, -6);
    fan(166, 8, 262, 56, 226, 42);

    // upper flaps (behind body)
    for (let i = 0; i < 10; i++) {
      const fx = -128 + i * 31;
      const ty = bodyTop(fx + 10) + 8;
      ctx.beginPath();
      ctx.moveTo(fx, ty + 6);
      ctx.quadraticCurveTo(fx + 8, ty - 28, fx + 40, ty - 30);
      ctx.quadraticCurveTo(fx + 32, ty - 10, fx + 26, ty + 8);
      ctx.closePath();
      const g = ctx.createLinearGradient(fx, ty, fx + 34, ty - 30);
      g.addColorStop(0, 'rgba(255,150,100,0.92)');
      g.addColorStop(1, 'rgba(255,214,150,0.85)');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,236,200,0.7)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }

    // body
    ctx.beginPath();
    ctx.moveTo(-162, 6);
    ctx.bezierCurveTo(-152, -34, -110, -58, -48, -54);
    ctx.bezierCurveTo(22, -50, 96, -32, 178, -10);
    ctx.lineTo(170, 12);
    ctx.bezierCurveTo(90, 36, 22, 56, -48, 56);
    ctx.bezierCurveTo(-110, 56, -152, 36, -162, 6);
    ctx.closePath();
    const bg = B.vgrad(ctx, -56, 58, [[0, '#ffc48a'], [0.35, '#ff8a5f'], [0.72, '#d9505a'], [1, '#7e2a54']]);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-162, 6);
    ctx.bezierCurveTo(-152, -34, -110, -58, -48, -54);
    ctx.bezierCurveTo(22, -50, 96, -32, 178, -10);
    ctx.lineTo(170, 12);
    ctx.bezierCurveTo(90, 36, 22, 56, -48, 56);
    ctx.bezierCurveTo(-110, 56, -152, 36, -162, 6);
    ctx.closePath();
    ctx.clip();
    // segments
    for (let i = 0; i < 11; i++) {
      const sx = -130 + i * 29;
      ctx.strokeStyle = 'rgba(70,18,48,0.4)';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(sx, -64);
      ctx.quadraticCurveTo(sx + 14, 0, sx, 64);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,232,190,0.4)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx + 4, -64);
      ctx.quadraticCurveTo(sx + 18, 0, sx + 4, 64);
      ctx.stroke();
    }
    // dorsal highlight
    ctx.strokeStyle = 'rgba(255,246,220,0.65)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-120, -38);
    ctx.bezierCurveTo(-60, -56, 30, -46, 140, -18);
    ctx.stroke();
    ctx.restore();

    // lower flaps (in front of body)
    for (let i = 0; i < 10; i++) {
      const fx = -126 + i * 31;
      const by = bodyBot(fx + 8) - 8;
      ctx.beginPath();
      ctx.moveTo(fx, by - 4);
      ctx.quadraticCurveTo(fx + 14, by + 34, fx + 50, by + 30);
      ctx.quadraticCurveTo(fx + 40, by + 12, fx + 30, by - 4);
      ctx.closePath();
      const g = ctx.createLinearGradient(fx, by, fx + 44, by + 30);
      g.addColorStop(0, '#ff8a5a');
      g.addColorStop(0.6, 'rgba(255,150,90,0.9)');
      g.addColorStop(1, 'rgba(255,214,156,0.85)');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,232,190,0.75)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(150,50,50,0.35)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(fx + 10, by + 2);
      ctx.quadraticCurveTo(fx + 26, by + 14, fx + 42, by + 26);
      ctx.stroke();
    }

    // head shield
    ctx.fillStyle = B.rgrad(ctx, -182, -26, 4, -160, -4, 52, [[0, '#ffd2a0'], [0.45, '#ff9a68'], [1, '#b8405a']]);
    ctx.beginPath();
    ctx.ellipse(-158, -4, 42, 36, -0.12, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,236,200,0.7)';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    // mouth
    ctx.fillStyle = '#4a1528';
    ctx.beginPath();
    ctx.ellipse(-170, 22, 16, 9, -0.25, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#ffd6a0';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffe6b8';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(-180 + i * 6, 23 + Math.sin(i) * 2, 2.1, 0, TAU);
      ctx.fill();
    }
    // eye stalks + compound eyes
    const eye = (ex, ey, rot, r) => {
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(rot);
      B.glow(ctx, 0, 0, r * 2.2, '#ffd27a', 0.45);
      ctx.fillStyle = B.rgrad(ctx, -r * 0.3, -r * 0.35, 2, 0, 0, r, [[0, '#ffb07a'], [0.45, '#7a2a56'], [1, '#2c0e26']]);
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.16, r, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#ffd98a';
      ctx.lineWidth = 2.6;
      ctx.stroke();
      // honeycomb glints
      ctx.fillStyle = 'rgba(255,220,150,0.85)';
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4, rr = r * (0.25 + (i % 3) * 0.22);
        ctx.beginPath();
        ctx.arc(Math.cos(a) * rr - r * 0.12, Math.sin(a) * rr - r * 0.1, r * 0.075, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.35, -r * 0.4, r * 0.2, r * 0.12, -0.5, 0, TAU);
      ctx.fill();
      ctx.restore();
    };
    ctx.strokeStyle = '#d2705c';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-176, -24);
    ctx.quadraticCurveTo(-198, -58, -226, -76);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-158, -30);
    ctx.quadraticCurveTo(-166, -66, -186, -96);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,220,180,0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-176, -28);
    ctx.quadraticCurveTo(-198, -60, -224, -78);
    ctx.moveTo(-158, -34);
    ctx.quadraticCurveTo(-166, -68, -184, -96);
    ctx.stroke();
    eye(-232, -82, -0.35, 23);
    eye(-190, -104, -0.05, 24);

    // frontal appendages
    const appendage = (p0, p1, p2, p3, flipY) => {
      const pts = [];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14, u = 1 - t;
        const x0 = u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0];
        const y0 = u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1];
        pts.push([x0, y0]);
      }
      for (let i = 0; i < pts.length; i++) {
        const t = i / (pts.length - 1);
        const p = pts[i];
        const q = pts[Math.min(pts.length - 1, i + 1)];
        const tx = q[0] - p[0], ty = q[1] - p[1];
        const tl = Math.hypot(tx, ty) || 1;
        // spines point to the front-lower side
        const nx = -ty / tl, ny = tx / tl;
        const r = 11 * (1 - t * 0.45);
        if (i > 1 && i < pts.length - 1) {
          const sl = 20 * (1 - t * 0.4);
          ctx.fillStyle = '#ffe2b0';
          ctx.beginPath();
          ctx.moveTo(p[0] + nx * r * 0.6, p[1] + ny * r * 0.6);
          ctx.lineTo(p[0] + nx * (r + sl) - tx / tl * 4, p[1] + ny * (r + sl) - ty / tl * 4);
          ctx.lineTo(p[0] - nx * r * 0.2 + tx / tl * 4, p[1] - ny * r * 0.2 + ty / tl * 4);
          ctx.closePath();
          ctx.fill();
        }
        const g = ctx.createRadialGradient(p[0] - r * 0.3, p[1] - r * 0.35, 1, p[0], p[1], r);
        g.addColorStop(0, '#ffe6c0');
        g.addColorStop(0.55, '#ff9a68');
        g.addColorStop(1, '#c44a56');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p[0], p[1], r, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = 'rgba(90,24,44,0.45)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    };
    appendage([-186, 18], [-240, 26], [-286, 52], [-292, 104], 1);
    appendage([-190, 8], [-252, 4], [-314, 34], [-322, 92], 1);
    ctx.restore();
  }

  function drawOpabinia(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    B.glow(ctx, 10, 0, 130, '#8fe6ff', 0.25);
    // tail fan
    for (const [a, l] of [[-2.5, 44], [-2.1, 50], [-1.7, 40]]) {
      ctx.save();
      ctx.translate(-72, 0);
      ctx.rotate(a + Math.PI);
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.quadraticCurveTo(l * 0.6, -12, l, 0);
      ctx.quadraticCurveTo(l * 0.6, 8, 0, 6);
      ctx.closePath();
      ctx.fillStyle = '#7ab8e0';
      ctx.fill();
      ctx.restore();
    }
    // side lobes
    for (let i = 0; i < 9; i++) {
      const lx = -58 + i * 17;
      ctx.beginPath();
      ctx.moveTo(lx, 8);
      ctx.quadraticCurveTo(lx + 4, 32, lx + 20, 30);
      ctx.quadraticCurveTo(lx + 16, 16, lx + 12, 6);
      ctx.closePath();
      ctx.fillStyle = B.rgba('#7ad8e0', 0.75);
      ctx.fill();
      ctx.strokeStyle = 'rgba(230,250,255,0.6)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    // body
    const bodyPts = [[-74, 0], [-40, -16], [10, -18], [58, -12], [92, 0], [58, 18], [10, 22], [-40, 16]];
    B.path(ctx, bodyPts, true);
    ctx.fillStyle = B.vgrad(ctx, -20, 24, [[0, '#d8b8f0'], [0.45, '#8a78d8'], [1, '#3a5a9a']]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(240,230,255,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
    for (let i = 0; i < 10; i++) {
      const lx = -62 + i * 15;
      ctx.strokeStyle = 'rgba(40,30,90,0.35)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(lx, -14);
      ctx.lineTo(lx + 3, 16);
      ctx.stroke();
    }
    // proboscis
    ctx.strokeStyle = '#8ad8d8';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(94, 6);
    ctx.bezierCurveTo(128, 22, 160, 14, 158, -12);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(230,255,255,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(94, 3);
    ctx.bezierCurveTo(128, 18, 157, 10, 156, -12);
    ctx.stroke();
    // pincer at tip
    ctx.strokeStyle = '#ffe0a8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(158, -12);
    ctx.quadraticCurveTo(176, -24, 186, -10);
    ctx.moveTo(158, -12);
    ctx.quadraticCurveTo(174, -2, 186, -10);
    ctx.stroke();
    // 5 eyes on stalks
    for (let i = 0; i < 5; i++) {
      const bx = 68 + i * 6, by = -12 + (i % 2) * 4;
      const a = -2.3 + i * 0.36;
      const l = 40 + (i % 2) * 12 + (i === 2 ? 10 : 0);
      const ex = bx + Math.cos(a) * l, ey = by + Math.sin(a) * l;
      ctx.strokeStyle = '#4a5a8a';
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + Math.cos(a) * l * 0.5, by + Math.sin(a) * l * 0.2, ex, ey);
      ctx.stroke();
      B.glow(ctx, ex, ey, 18, '#ffe6a0', 0.55);
      ctx.fillStyle = B.rgrad(ctx, ex - 2, ey - 3, 1, ex, ey, 9, [[0, '#fffbe0'], [0.55, '#ffd062'], [1, '#c46a2a']]);
      ctx.beginPath();
      ctx.arc(ex, ey, 8.5, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#5a2e2e';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      B.dot(ctx, ex + 1, ey, 3, '#2a1420', 0.95);
      B.dot(ctx, ex - 2.4, ey - 2.6, 1.8, '#ffffff', 0.95);
    }
    ctx.restore();
  }

  function drawWiwaxia(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    B.glow(ctx, 0, 0, 80, '#ffd98a', 0.2);
    // spiny fringe
    for (let i = 0; i < 15; i++) {
      const a = -2.9 + (i / 14) * 2.7;
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = '#ffe6b8';
      ctx.beginPath();
      ctx.moveTo(0, -22);
      ctx.lineTo(8, -52 - (i % 3) * 6);
      ctx.lineTo(10, -20);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = B.vgrad(ctx, -26, 26, [[0, '#c8a070'], [0.5, '#7a5a4a'], [1, '#3a2a34']]);
    ctx.beginPath();
    ctx.ellipse(0, 0, 42, 24, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,230,180,0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
    for (let i = -4; i <= 4; i++) {
      ctx.strokeStyle = 'rgba(40,24,24,0.4)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(i * 9, -20);
      ctx.quadraticCurveTo(i * 9 + 4, 0, i * 9, 20);
      ctx.stroke();
    }
    ctx.restore();
  }

  B.defScene({
    id: 'cambrian',
    era: 'カンブリア紀',
    time: '5億3900万〜4億8500万年前',
    title: 'めが ひらいた！',
    text: 'あるひ、うみの いきものたちに、めが できた。アノマロカリスは、おおきな めで きらきら する うみを みわたし、はねのような ひれで すいすい およぐ。かいていには、よろいを きた サンヨウチュウが たくさん。ちいさな オパビニアは、５つの めと ながい はなで かいていの たべものを さがす。いっせいに、せかいが にぎやかになったよ。',
    side: 'left',
    accent: '#6fe6e0',
    note: 'アノマロカリス',
    draw(ctx) {
      const W = 1680, H = 1040, rnd = B.rng(5410);
      ctx.fillStyle = B.vgrad(ctx, 0, H, [[0, '#0a6a7a'], [0.28, '#14909a'], [0.55, '#0d6680'], [0.8, '#083e62'], [1, '#041f3c']]);
      ctx.fillRect(0, 0, W, H);
      // sun-bleached surface
      B.glow(ctx, 1350, -60, 640, '#d8fbff', 0.55);
      B.softBlob(ctx, 1320, 10, 560, 90, '#e8ffff', 0.55, 'screen');
      B.rays(ctx, 1420, -90, 1500, 9, 0.95, '#d6fbff', 0.16, 0.04);
      B.rays(ctx, 1080, -90, 1300, 5, 0.5, '#bff4ff', 0.1, 0.05);
      // distant reef haze
      B.ridge(ctx, {
        base: 700, amp: 120, freq: 0.003, seed: 71, depth: 260,
        stops: [[0, 'rgba(70,180,185,0.75)'], [0.5, '#0d5f74'], [1, '#073a56']],
        rim: 'rgba(190,250,250,0.4)', rimW: 2, shadow: 'rgba(0,30,50,0.4)', shadowBlur: 24, shadowY: -10,
      });
      // background sponge forest silhouettes
      for (let i = 0; i < 16; i++) {
        const sx = 70 + i * 104 + (i % 3) * 14, sh = 100 + ((i * 53) % 140), sw = 16 + (i % 4) * 5;
        const base = 700 + ((i * 31) % 50);
        ctx.fillStyle = B.vgrad(ctx, base - sh, base, [[0, 'rgba(120,220,210,0.55)'], [1, 'rgba(18,90,110,0.6)']]);
        ctx.beginPath();
        ctx.moveTo(sx - sw, base);
        ctx.quadraticCurveTo(sx - sw * 0.7, base - sh * 0.6, sx - sw * 1.3, base - sh);
        ctx.lineTo(sx - sw * 0.4, base - sh + 12);
        ctx.quadraticCurveTo(sx, base - sh * 0.7, sx + sw * 0.3, base - sh * 0.9);
        ctx.quadraticCurveTo(sx + sw, base - sh * 0.5, sx + sw, base);
        ctx.closePath();
        ctx.fill();
      }
      // school of Pikaia-like chordates — soft ribbon bodies, no fins yet
      for (let i = 0; i < 24; i++) {
        const fx = 180 + rnd() * 280, fy = 150 + rnd() * 170 + fx * 0.08;
        const len = 42 + rnd() * 26, ph = rnd() * TAU;
        ctx.save();
        ctx.translate(fx, fy);
        ctx.rotate(-0.25 + (rnd() - 0.5) * 0.2);
        ctx.globalAlpha = 0.5;
        ctx.strokeStyle = '#0a3a52';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let j = 0; j <= 8; j++) {
          const u = j / 8, px = -len / 2 + len * u, py = Math.sin(u * 6 + ph) * 3.5 * (0.4 + u * 0.6);
          if (j === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
      }

      // ---- hero: Anomalocaris
      drawAnomalocaris(ctx, 1150, 415, 1.08, 1);

      // Vauxia sponges right
      const sponge = (x, y, h, col, seed) => {
        ctx.save();
        ctx.globalAlpha = 0.92;
        for (let b = -2; b <= 2; b++) {
          const bh = h * (0.65 + 0.35 * Math.cos(b * 0.7));
          const tipx = x + b * 24 + Math.sin(seed + b) * 10, tipy = y - bh;
          ctx.strokeStyle = col;
          ctx.lineWidth = 16 - Math.abs(b) * 2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x + b * 8, y);
          ctx.quadraticCurveTo(x + b * 12, y - bh * 0.55, tipx, tipy);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(255,240,200,0.4)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(x + b * 8 - 4, y - 10);
          ctx.quadraticCurveTo(x + b * 12 - 4, y - bh * 0.55, tipx - 4, tipy + 4);
          ctx.stroke();
        }
        ctx.restore();
      };
      sponge(1560, 760, 240, '#d89a54', 2);
      sponge(1488, 782, 170, '#c47a4a', 5);
      sponge(1620, 790, 150, '#e0b06a', 8);

      // Opabinia
      drawOpabinia(ctx, 760, 560, 1.05);

      // sea floor foreground
      B.ridge(ctx, {
        base: 882, amp: 88, freq: 0.004, seed: 88, depth: 190,
        stops: [[0, '#155a70'], [0.4, '#0b3a56'], [1, '#041c34']],
        rim: 'rgba(160,240,240,0.4)', rimW: 2.4, shadow: 'rgba(0,10,25,0.55)', shadowBlur: 28, shadowY: -12,
      });
      // rocks
      const rock = (x, y, w, h, seed) => {
        const pts = [];
        for (let i = 0; i <= 8; i++) {
          const a = Math.PI + (i / 8) * Math.PI;
          pts.push([x + Math.cos(a) * w * (0.82 + 0.24 * Math.sin(seed + i * 1.7)), y + Math.sin(a) * h * (0.85 + 0.2 * Math.cos(seed * 2 + i * 2.1))]);
        }
        B.path(ctx, pts, true);
        ctx.fillStyle = B.vgrad(ctx, y - h, y + 10, [[0, '#2a7a86'], [0.4, '#13465e'], [1, '#08243e']]);
        ctx.fill();
        ctx.strokeStyle = 'rgba(170,240,240,0.45)';
        ctx.lineWidth = 2.2;
        ctx.stroke();
      };
      rock(1210, 882, 150, 70, 2);
      rock(1430, 896, 120, 56, 4);
      rock(990, 848, 90, 40, 6);

      // Wiwaxia
      drawWiwaxia(ctx, 1465, 800, 1.05);
      // trilobites
      C.trilobite(ctx, 1085, 806, 0.92, -0.35, { glow: '#ffcf7a', hi: '#ffe4aa', mid: '#d88a48', dark: '#4e2a30', rim: '#fff0c8' }, false);
      C.trilobite(ctx, 1335, 856, 0.72, 0.5, { glow: '#ffd98a', hi: '#ffecbe', mid: '#c87a58', dark: '#42222e', rim: '#fff2d0' }, false);
      C.trilobite(ctx, 912, 842, 0.5, -0.1, { glow: '#a8f0e8', hi: '#d8fff4', mid: '#5aa89a', dark: '#1c4454', rim: '#e6fffa' }, false);
      // small foreground sponges / sea pens
      for (let i = 0; i < 5; i++) {
        C.fern(ctx, 1580 - i * 22, 960, 90 + i * 14, -1.75 + i * 0.08, 0.5, '#ff9a9a', 'rgba(255,200,150,0.7)', 20 + i, 0.9, 3);
      }
      C.fern(ctx, 862, 960, 110, -1.65, 0.5, '#5ad8c8', 'rgba(160,255,240,0.6)', 31, 0.8, 3);

      // floating plankton & bokeh
      for (let i = 0; i < 90; i++) {
        const x = rnd() * W, y = rnd() * H;
        B.dot(ctx, x, y, 0.8 + rnd() * 2.2, i % 3 ? '#d8fbff' : '#ffe9b8', 0.18 + rnd() * 0.45);
      }
      B.softBlob(ctx, 900, 950, 420, 110, '#0a4a6a', 0.4);
      B.finish(ctx, { grain: 0.22, vignette: 0.42, seed: 54 });
    },
    fx(ctx, t) {
      ctx.clearRect(0, 0, B.SW, B.SH);
      // tiny Pikaia-like chordates gliding across the blue (no fins yet)
      for (let i = 0; i < 9; i++) {
        const ph = (t * 0.035 + i * 0.105) % 1;
        const x = 140 + ph * 1560;
        const y = 330 + Math.sin(ph * 7 + i * 1.1) * 46 + (i % 3) * 22;
        const a = Math.sin(ph * Math.PI) * 0.7;
        const len = 44 + (i % 3) * 10;
        ctx.save();
        ctx.translate(x, y + Math.sin(t * 2 + i) * 6);
        ctx.rotate(-0.08);
        B.glow(ctx, 0, 0, len * 0.9, '#7fe6e0', 0.16 * a);
        ctx.strokeStyle = i % 2 ? 'rgba(160,236,232,1)' : 'rgba(140,220,226,1)';
        ctx.globalAlpha = a;
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let j = 0; j <= 10; j++) {
          const u = j / 10, px = -len / 2 + len * u, py = Math.sin(u * 7 + (t * 8 + i)) * 4.2 * (0.35 + u * 0.65);
          if (j === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
      }
      // young trilobites trundling over the sea bed
      const bug = (cx0, cy0, dir, ph) => {
        const x = cx0 + Math.sin(t * 0.3 + ph) * 44 * dir, y = cy0 + Math.cos(t * 0.6 + ph) * 5;
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(dir, 1);
        B.glow(ctx, 0, 0, 34, '#ffe2a0', 0.28);
        ctx.strokeStyle = '#ffcf8a';
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        for (let j = -2; j <= 2; j++) {
          const sw = Math.sin(t * 8 + j + ph) * 4;
          ctx.beginPath();
          ctx.moveTo(j * 6, 5);
          ctx.quadraticCurveTo(j * 7 + 5, 13, j * 7 + 9 + sw, 17);
          ctx.stroke();
        }
        ctx.fillStyle = B.vgrad(ctx, -12, 10, [[0, '#ffe6b0'], [0.5, '#e09a52'], [1, '#6e3a36']]);
        ctx.beginPath();
        ctx.ellipse(0, 0, 14, 9, 0, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = '#fff0c8';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.strokeStyle = 'rgba(60,26,30,0.55)';
        ctx.lineWidth = 1.4;
        for (let j = -1; j <= 1; j++) {
          ctx.beginPath();
          ctx.moveTo(j * 5, -8);
          ctx.quadraticCurveTo(j * 5 + 2, 0, j * 5, 8);
          ctx.stroke();
        }
        ctx.strokeStyle = '#ffd98a';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(11, -4);
        ctx.quadraticCurveTo(20, -10, 23, -5);
        ctx.stroke();
        B.dot(ctx, 9, -2, 2.2, '#fffbe0', 0.95);
        ctx.restore();
      };
      bug(980, 862, 1, 0.2);
      bug(1420, 896, -1, 2.2);
      bug(760, 900, 1, 4.0);
      // shimmering caustic light
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 5; k++) {
        const x0 = 1050 + k * 90 + Math.sin(t * 0.4 + k * 1.3) * 70;
        const g = ctx.createLinearGradient(x0, 0, x0 - 260, 900);
        g.addColorStop(0, `rgba(210,250,255,${0.1 + 0.05 * Math.sin(t * 0.8 + k)})`);
        g.addColorStop(0.7, 'rgba(150,240,250,0.03)');
        g.addColorStop(1, 'rgba(150,240,250,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(x0, -10);
        ctx.lineTo(x0 + 80, -10);
        ctx.lineTo(x0 - 150, 960);
        ctx.lineTo(x0 - 320, 960);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      // bubbles
      for (let i = 0; i < 26; i++) {
        const sp = 0.04 + (i % 4) * 0.015;
        const ph = (t * sp + i * 0.163) % 1;
        const x = 120 + ((i * 173) % 1500) + Math.sin(t * 1.4 + i * 2.2) * 14;
        const y = 1020 - ph * 1000;
        const r = 2 + (i % 4) * 2 + ph * 2;
        ctx.strokeStyle = `rgba(210,250,255,${Math.sin(ph * Math.PI) * 0.55})`;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.stroke();
        B.dot(ctx, x - r * 0.3, y - r * 0.3, Math.max(0.8, r * 0.25), '#ffffff', Math.sin(ph * Math.PI) * 0.7);
      }
      // plankton sparkles
      for (let i = 0; i < 34; i++) {
        const x = (i * 229) % 1640 + 20 + Math.sin(t * 0.3 + i) * 18;
        const y = (i * 149) % 960 + 30 + Math.cos(t * 0.25 + i * 1.3) * 14;
        const tw = 0.5 + 0.5 * Math.sin(t * 1.8 + i * 2.3);
        B.dot(ctx, x, y, 1 + (i % 3) * 0.6, '#fff2cc', 0.15 + tw * 0.5);
      }
      // hero eye glints
      for (const [ex, ey, ph] of [[898, 332, 0], [907, 306, 1.4]]) {
        const tw = Math.pow(0.5 + 0.5 * Math.sin(t * 2 + ph), 4);
        B.sparkle(ctx, ex, ey, 4 + tw * 8, '#fff6d8', 0.3 + tw * 0.7);
      }
      // god ray shimmer
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 4; k++) {
        const a = 0.05 + 0.035 * Math.sin(t * 0.5 + k * 1.4);
        ctx.fillStyle = `rgba(210,250,255,${a})`;
        const x0 = 1230 + k * 70;
        ctx.beginPath();
        ctx.moveTo(x0, -5);
        ctx.lineTo(x0 + 60, -5);
        ctx.lineTo(x0 - 520, 900);
        ctx.lineTo(x0 - 700, 900);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    },
  });

  /* =========================================================== S6 ORDOVICIAN */
  C.crinoid = function (ctx, x, baseY, h, lean, pal, seed, alpha, big) {
    alpha = alpha === undefined ? 1 : alpha;
    const rnd = B.rng(seed || 7);
    ctx.save();
    ctx.globalAlpha = alpha;
    // stalk
    const N = 16;
    const pts = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      pts.push([x + lean * t * t + Math.sin(t * 4 + seed) * h * 0.04 * t, baseY - h * t]);
    }
    const tx = pts[N][0], ty = pts[N][1];
    B.glow(ctx, tx, ty, h * 0.36, pal.glow, 0.35);
    for (let i = 0; i < N; i++) {
      ctx.strokeStyle = i % 2 ? pal.stalkA : pal.stalkB;
      ctx.lineWidth = (big ? 9 : 6) * (1 - (i / N) * 0.45);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pts[i][0], pts[i][1]);
      ctx.lineTo(pts[i + 1][0], pts[i + 1][1]);
      ctx.stroke();
    }
    // crown: arms radiating
    const arms = big ? 15 : 11;
    const armLen = h * (big ? 0.3 : 0.34) + 14;
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < arms; i++) {
        const a = Math.PI * 0.04 + (i / (arms - 1)) * Math.PI * 0.92; // 0..PI fan bundled upward then curling out
        const spread = -Math.PI + (i / (arms - 1)) * Math.PI; // -PI..0 upper fan
        const ang = spread + (pass ? 0 : 0);
        const l = armLen * (0.82 + 0.22 * Math.sin(i * 2.1 + seed));
        const ex = tx + Math.cos(ang) * l * 1.08;
        const ey = ty + Math.sin(ang) * l * 0.72 - l * 0.12;
        const mx = tx + Math.cos(ang) * l * 0.58;
        const my = ty + Math.sin(ang) * l * 0.3 - l * 0.42;
        const ptsA = [[tx, ty], [mx, my], [ex, ey]];
        ctx.strokeStyle = pass ? pal.armA : pal.armB;
        ctx.lineWidth = (big ? 4.4 : 3.2) * (pass ? 1 : 0.8);
        ctx.lineCap = 'round';
        B.path(ctx, ptsA, false);
        ctx.stroke();
        // pinnules
        const nPin = big ? 14 : 9;
        for (let j = 1; j <= nPin; j++) {
          const t = j / nPin * 0.94;
          const u = 1 - t;
          const px = u * u * tx + 2 * u * t * mx + t * t * ex;
          const py = u * u * ty + 2 * u * t * my + t * t * ey;
          const dx = 2 * u * (mx - tx) + 2 * t * (ex - mx);
          const dy = 2 * u * (my - ty) + 2 * t * (ey - my);
          const dl = Math.hypot(dx, dy) || 1;
          const nx = -dy / dl, ny = dx / dl;
          const pl = (big ? 15 : 10) * (1 - t * 0.35);
          ctx.strokeStyle = j % 2 ? pal.pin : pal.armA;
          ctx.lineWidth = big ? 2 : 1.5;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + nx * pl + dx / dl * 5, py + ny * pl + dy / dl * 5);
          ctx.moveTo(px, py);
          ctx.lineTo(px - nx * pl + dx / dl * 5, py - ny * pl + dy / dl * 5);
          ctx.stroke();
        }
        // glowing tip
        B.dot(ctx, ex, ey, big ? 3.4 : 2.4, pal.tip, 0.95);
        B.glow(ctx, ex, ey, big ? 14 : 9, pal.glow, 0.5);
      }
    }
    // calyx
    ctx.fillStyle = pal.armB;
    ctx.beginPath();
    ctx.ellipse(tx, ty + 2, big ? 13 : 9, big ? 16 : 11, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  };

  C.orthocone = function (ctx, hx, hy, len, ang, thick, pal, alpha) {
    alpha = alpha === undefined ? 1 : alpha;
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(ang);
    ctx.globalAlpha = alpha;
    B.glow(ctx, len * 0.35, 0, len * 0.5, pal.glow, 0.22);
    // tentacles (toward -x)
    const rnd = B.rng(31);
    for (let i = 0; i < 13; i++) {
      const off = (i - 6) * thick * 0.045;
      const l = len * (0.38 + (i % 3) * 0.055);
      const dip = (i - 6) * thick * 0.16;
      const curl = (rnd() - 0.5) * 0.5;
      const pts = [
        [-8, off],
        [-l * 0.35, off + dip * 0.3 - 8],
        [-l * 0.72, off + dip * 0.8 + 12 * curl],
        [-l, off + dip + 30 * curl + 8],
      ];
      ctx.strokeStyle = i % 2 ? pal.tentA : pal.tentB;
      ctx.lineWidth = 7 - (i % 3) * 1.4;
      ctx.lineCap = 'round';
      B.path(ctx, pts, false);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,236,210,0.5)';
      ctx.lineWidth = 1.8;
      B.path(ctx, pts, false);
      ctx.stroke();
    }
    // head
    ctx.fillStyle = B.rgrad(ctx, -12, -thick * 0.15, 2, 0, 0, thick * 0.6, [[0, pal.headA], [0.6, pal.headB], [1, pal.headC]]);
    ctx.beginPath();
    ctx.ellipse(-6, 0, thick * 0.5, thick * 0.42, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,230,200,0.6)';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    // eye
    const er = thick * 0.17;
    B.glow(ctx, 2, -thick * 0.1, er * 2.6, '#ffe6a0', 0.5);
    ctx.fillStyle = B.rgrad(ctx, 0, -thick * 0.13, 1, 2, -thick * 0.1, er, [[0, '#fffbe0'], [0.5, '#ffd062'], [0.85, '#b8662a'], [1, '#5a2a1a']]);
    ctx.beginPath();
    ctx.arc(2, -thick * 0.1, er, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#2a1020';
    ctx.beginPath();
    ctx.ellipse(4, -thick * 0.1, er * 0.32, er * 0.7, 0, 0, TAU);
    ctx.fill();
    B.dot(ctx, 2 - er * 0.3, -thick * 0.1 - er * 0.35, er * 0.2, '#ffffff', 0.95);
    // shell cone
    const W0 = thick * 0.55;
    const cone = () => {
      ctx.beginPath();
      ctx.moveTo(0, -W0);
      ctx.quadraticCurveTo(len * 0.5, -W0 * 0.66, len, -3);
      ctx.lineTo(len + 3, 0);
      ctx.lineTo(len, 3);
      ctx.quadraticCurveTo(len * 0.5, W0 * 0.66, 0, W0);
      ctx.closePath();
    };
    cone();
    const sg = ctx.createLinearGradient(0, -W0, 0, W0);
    sg.addColorStop(0, pal.shell[0]);
    sg.addColorStop(0.22, pal.shell[1]);
    sg.addColorStop(0.48, pal.shell[2]);
    sg.addColorStop(0.72, pal.shell[3]);
    sg.addColorStop(0.9, pal.shell[4]);
    sg.addColorStop(1, pal.shell[5] || pal.shell[0]);
    ctx.fillStyle = sg;
    ctx.fill();
    ctx.save();
    cone();
    ctx.clip();
    // chamber arcs
    for (let i = 1; i < 17; i++) {
      const x = (i / 17) * len * 0.94;
      const w = W0 * Math.pow(1 - (i / 17) * 0.94, 0.86) + 3;
      ctx.strokeStyle = i % 2 ? 'rgba(60,30,80,0.32)' : 'rgba(255,250,235,0.35)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(x - 6, -w);
      ctx.quadraticCurveTo(x + 16, 0, x - 6, w);
      ctx.stroke();
    }
    // sheen
    ctx.strokeStyle = 'rgba(255,255,240,0.55)';
    ctx.lineWidth = W0 * 0.16;
    ctx.beginPath();
    ctx.moveTo(8, -W0 * 0.62);
    ctx.quadraticCurveTo(len * 0.45, -W0 * 0.42, len * 0.9, -3);
    ctx.stroke();
    ctx.restore();
    cone();
    ctx.strokeStyle = 'rgba(255,240,210,0.75)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    // opening lip
    ctx.fillStyle = 'rgba(80,40,90,0.75)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, W0, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  };

  B.defScene({
    id: 'ordovician',
    era: 'オルドビス紀',
    time: '4億8500万〜4億4400万年前',
    title: 'うみの はなばたけ',
    text: 'うみの そこは、ウミユリの はなで いっぱい。ながい からを もった イカの なかま、オルソセラスが、ゆっくり およいでいる。からだの なかは いくつもの へやに わかれていて、ういたり しずんだり しながら すすむんだ。サンゴの あいだを ぬけて、おおきな サンヨウチュウが はいまわる。まるで、うみの なかに ひらいた はなばたけだね。',
    side: 'left',
    accent: '#ff9ad6',
    note: 'ウミユリと 直角石',
    draw(ctx) {
      const W = 1680, H = 1040, rnd = B.rng(4850);
      ctx.fillStyle = B.vgrad(ctx, 0, H, [[0, '#241458'], [0.22, '#5a2b88'], [0.42, '#c05a96'], [0.55, '#f09a92'], [0.68, '#3c4e94'], [1, '#0e1440']]);
      ctx.fillRect(0, 0, W, H);
      // surface glow
      B.glow(ctx, 760, 415, 560, '#ffcf9a', 0.45);
      B.glow(ctx, 760, 430, 280, '#fff0c8', 0.4);
      B.softBlob(ctx, 760, 430, 520, 90, '#ffe6c0', 0.55, 'screen');
      // waves at surface band
      for (let i = 0; i < 18; i++) {
        const y = 424 + i * 4 + rnd() * 6;
        ctx.strokeStyle = `rgba(255,240,220,${0.25 - i * 0.01})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        const x0 = 60 + rnd() * 500;
        ctx.moveTo(x0, y);
        ctx.quadraticCurveTo(x0 + 120, y - 6, x0 + 260 + rnd() * 200, y);
        ctx.stroke();
      }
      B.rays(ctx, 760, 380, 900, 8, 0.9, '#ffd6c8', 0.14, 0.045);
      // water depth overlay
      ctx.fillStyle = B.vgrad(ctx, 540, 1040, [[0, 'rgba(20,30,90,0)'], [0.4, 'rgba(18,26,84,0.5)'], [1, 'rgba(6,10,40,0.9)']]);
      ctx.fillRect(0, 540, W, 500);

      // distant crinoid meadow haze
      for (let i = 0; i < 12; i++) {
        C.crinoid(ctx, 120 + i * 140 + (i % 3) * 22, 760 + (i % 2) * 20, 170 + (i % 4) * 34, 14 * Math.sin(i * 1.7), { glow: '#ff9ad6', stalkA: 'rgba(180,170,220,0.4)', stalkB: 'rgba(140,140,200,0.35)', armA: 'rgba(240,180,230,0.45)', armB: 'rgba(200,160,230,0.4)', pin: 'rgba(255,210,230,0.45)', tip: 'rgba(255,240,220,0.7)' }, 40 + i, 0.55, false);
      }
      // sea floor back
      B.ridge(ctx, {
        base: 800, amp: 90, freq: 0.003, seed: 61, depth: 260,
        stops: [[0, '#3a3a8a'], [0.45, '#222a6e'], [1, '#0c1244']],
        rim: 'rgba(255,190,230,0.35)', rimW: 2.2, shadow: 'rgba(0,0,20,0.45)', shadowBlur: 28, shadowY: -12,
      });

      // jellyfish upper-left
      ctx.save();
      ctx.translate(372, 300);
      B.glow(ctx, 0, 10, 150, '#ffb8e0', 0.35);
      const jg = ctx.createLinearGradient(0, -80, 0, 50);
      jg.addColorStop(0, 'rgba(255,235,250,0.85)');
      jg.addColorStop(0.55, 'rgba(255,170,220,0.65)');
      jg.addColorStop(1, 'rgba(180,140,255,0.35)');
      ctx.fillStyle = jg;
      ctx.beginPath();
      ctx.moveTo(-74, 24);
      ctx.bezierCurveTo(-88, -40, -46, -86, 0, -88);
      ctx.bezierCurveTo(46, -86, 88, -40, 74, 24);
      ctx.bezierCurveTo(40, 42, -40, 42, -74, 24);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,240,250,0.8)';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      for (let i = -3; i <= 3; i++) {
        ctx.strokeStyle = 'rgba(255,235,250,0.5)';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(i * 18, 30);
        ctx.bezierCurveTo(i * 18 + Math.sin(i) * 16, 90, i * 18 - Math.sin(i) * 18, 140, i * 14 + Math.sin(i * 2) * 10, 186);
        ctx.stroke();
      }
      ctx.restore();

      // hero crinoids right
      C.crinoid(ctx, 1415, 830, 490, 42, { glow: '#ff9ad6', stalkA: '#d8a8d8', stalkB: '#8a5ab0', armA: '#ffc2e8', armB: '#ff9ad6', pin: '#fff0c8', tip: '#fffbe8' }, 7, 1, true);
      C.crinoid(ctx, 1210, 792, 380, -30, { glow: '#ffd27a', stalkA: '#f2c890', stalkB: '#a878a0', armA: '#ffe0a0', armB: '#ffb06a', pin: '#fff6d8', tip: '#fffbe8' }, 9, 1, true);
      C.crinoid(ctx, 1560, 862, 350, 36, { glow: '#9fe6ff', stalkA: '#a8c8e8', stalkB: '#5a7ab0', armA: '#b8ecff', armB: '#7fd0ff', pin: '#fff6d8', tip: '#fffbe8' }, 13, 0.96, true);
      C.crinoid(ctx, 660, 760, 290, -22, { glow: '#ff9ad6', stalkA: '#d8b0e0', stalkB: '#8a60b0', armA: '#ffd0f0', armB: '#ffa6dc', pin: '#fff0c8', tip: '#fffbe8' }, 15, 0.95, true);
      C.crinoid(ctx, 1000, 760, 220, 16, { glow: '#ffd27a', stalkA: '#f0d0a0', stalkB: '#b08aa8', armA: '#ffe6b0', armB: '#ffc07a', pin: '#fff6d8', tip: '#fffbe8' }, 19, 0.9, true);

      // orthocone hero
      C.orthocone(ctx, 960, 470, 430, -0.5, 82, {
        glow: '#ffd6b8', tentA: '#ffb89a', tentB: '#ff8f8a', headA: '#ffe6c8', headB: '#f0a08a', headC: '#a85a7a',
        shell: ['#fff6e0', '#ffd0c0', '#e8a0d8', '#a8c8f0', '#ffd27a', '#c88a5a'],
      }, 1);
      // smaller orthocone drifting in the far distance
      C.orthocone(ctx, 596, 186, 210, -0.58, 40, {
        glow: '#ffd6b8', tentA: '#ffc0a8', tentB: '#ff9a9a', headA: '#ffe6c8', headB: '#e8a090', headC: '#90587a',
        shell: ['#fff6e0', '#ffd0c0', '#d8b0e8', '#a8c8f0', '#ffd27a', '#c88a5a'],
      }, 0.62);

      // foreground sea floor
      B.ridge(ctx, {
        base: 900, amp: 86, freq: 0.0036, seed: 73, depth: 180,
        stops: [[0, '#33388a'], [0.4, '#1c2262'], [1, '#080c34']],
        rim: 'rgba(255,200,235,0.38)', rimW: 2.4, shadow: 'rgba(0,0,20,0.5)', shadowBlur: 26, shadowY: -12,
      });
      // reef mounds and corals
      const mound = (x, y, w, h, c1, c2) => {
        B.fillPath(ctx, [[x - w, y + 6], [x - w * 0.8, y - h * 0.45], [x - w * 0.35, y - h * 0.86], [x, y - h], [x + w * 0.4, y - h * 0.82], [x + w * 0.82, y - h * 0.42], [x + w, y + 6]], B.vgrad(ctx, y - h, y + 10, [[0, c1], [1, c2]]), { stroke: 'rgba(255,210,240,0.35)', lw: 2 });
      };
      mound(1090, 864, 120, 70, '#4a5aa8', '#1a2260');
      mound(860, 892, 150, 62, '#4a58a0', '#161e58');
      mound(1540, 880, 130, 90, '#5a4aa0', '#1a1a5c');
      // honeycomb / branch corals
      const coral = (x, y, h, col, col2, seed) => {
        const r2 = B.rng(seed);
        for (let b = -2; b <= 2; b++) {
          const pts = [[x + b * 6, y], [x + b * 26 + (r2() - 0.5) * 8, y - h * 0.5], [x + b * 42 + (r2() - 0.5) * 14, y - h * (0.75 + r2() * 0.25)]];
          ctx.strokeStyle = b % 2 ? col : col2;
          ctx.lineWidth = 13;
          ctx.lineCap = 'round';
          B.path(ctx, pts, false);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(255,240,220,0.45)';
          ctx.lineWidth = 3;
          B.path(ctx, pts.map((p) => [p[0] - 3, p[1] - 2]), false);
          ctx.stroke();
          // little polyps
          const e = pts[2];
          B.glow(ctx, e[0], e[1], 18, col, 0.4);
          B.dot(ctx, e[0], e[1], 5, '#fff0d8', 0.9);
        }
      };
      coral(1370, 880, 130, '#ff8ab0', '#e06a9a', 3);
      coral(1226, 870, 90, '#ffb86a', '#e89a5a', 8);
      coral(126, 900, 80, '#ff8ab0', '#d86a9a', 5);
      coral(752, 900, 110, '#8ad8ff', '#6ab0e8', 11);

      // giant trilobite on rock
      C.trilobite(ctx, 1010, 822, 1.75, 1.2, { glow: '#ffd6a0', hi: '#ffe6bc', mid: '#b8786a', dark: '#3a2040', rim: '#fff0d0' }, false);

      // foreground fronds
      for (let i = 0; i < 6; i++) {
        C.fern(ctx, 1620 - i * 26, 1000, 130 + (i % 3) * 30, -1.8 + i * 0.07, 0.6, '#ff9ad6', 'rgba(180,140,255,0.6)', 50 + i, 0.8, 3);
      }
      C.fern(ctx, 118, 1010, 140, -1.25, -0.55, '#ffb0d0', 'rgba(160,150,255,0.65)', 61, 0.8, 3);

      // particles
      for (let i = 0; i < 100; i++) {
        const x = rnd() * W, y = 60 + rnd() * 900;
        B.dot(ctx, x, y, 0.8 + rnd() * 2, i % 3 ? '#ffe6f4' : '#bfe6ff', 0.18 + rnd() * 0.45);
      }
      B.softBlob(ctx, 900, 960, 440, 110, '#0c1240', 0.35);
      B.finish(ctx, { grain: 0.23, vignette: 0.42, seed: 485 });
    },
    fx(ctx, t) {
      ctx.clearRect(0, 0, B.SW, B.SH);
      // a pale comb jelly bobbing in the upper water
      {
        const jx = 372 + Math.sin(t * 0.3) * 18, jy = 292 + Math.sin(t * 0.55) * 22;
        const jp = 0.5 + 0.5 * Math.sin(t * 1.5);
        ctx.save();
        ctx.translate(jx, jy);
        ctx.scale(1 + jp * 0.06, 1 - jp * 0.05);
        B.glow(ctx, 0, 10, 130, '#ffb8e0', 0.25 * jp + 0.12);
        const jg = ctx.createLinearGradient(0, -80, 0, 44);
        jg.addColorStop(0, 'rgba(255,235,250,0.55)');
        jg.addColorStop(0.6, 'rgba(255,170,220,0.4)');
        jg.addColorStop(1, 'rgba(180,140,255,0.18)');
        ctx.fillStyle = jg;
        ctx.beginPath();
        ctx.moveTo(-70, 22);
        ctx.bezierCurveTo(-84, -38, -44, -82, 0, -84);
        ctx.bezierCurveTo(44, -82, 84, -38, 70, 22);
        ctx.bezierCurveTo(38, 40, -38, 40, -70, 22);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,240,250,0.7)';
        ctx.lineWidth = 2.4;
        ctx.stroke();
        ctx.restore();
      }
      // gentle crinoids swaying in the foreground current
      const swayCrinoid = (bx, by, h, lean, colA, colB, glow, ph) => {
        const sw = Math.sin(t * 0.9 + ph);
        const tx = bx + lean + sw * 26, ty = by - h;
        B.glow(ctx, tx, ty, 70, glow, 0.35);
        ctx.save();
        ctx.lineCap = 'round';
        for (let i = 0; i < 8; i++) {
          ctx.strokeStyle = i % 2 ? colA : colB;
          ctx.lineWidth = 5 - i * 0.3;
          const x0 = B.lerp(bx, tx, i / 8) + Math.sin((i / 8) * 3 + ph) * 5, y0 = B.lerp(by, ty, i / 8);
          const x1 = B.lerp(bx, tx, (i + 1) / 8), y1 = B.lerp(by, ty, (i + 1) / 8);
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }
        for (let i = 0; i < 9; i++) {
          const a = -Math.PI + 0.25 + i * 0.33 + sw * 0.1;
          const ex = tx + Math.cos(a) * 66, ey = ty + Math.sin(a) * 46 - Math.cos(a) * 10;
          ctx.strokeStyle = i % 2 ? colA : colB;
          ctx.lineWidth = 3.4;
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.quadraticCurveTo(tx + Math.cos(a) * 38, ty + Math.sin(a) * 12 - 20, ex, ey);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(255,246,220,0.65)';
          ctx.lineWidth = 1.8;
          for (let j = 1; j <= 4; j++) {
            const u = j / 5;
            const px = B.lerp(tx, ex, u), py = B.lerp(ty, ey, u);
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(px + Math.cos(a + 0.9) * 8, py + Math.sin(a + 0.9) * 8);
            ctx.moveTo(px, py);
            ctx.lineTo(px + Math.cos(a - 0.9) * 8, py + Math.sin(a - 0.9) * 8);
            ctx.stroke();
          }
          B.dot(ctx, ex, ey, 3, '#fffbe8', 0.9);
          B.glow(ctx, ex, ey, 13, glow, 0.5);
        }
        ctx.restore();
      };
      swayCrinoid(930, 1030, 250, -30, '#ffd0f0', '#ff9ad6', '#ff9ad6', 0.5);
      swayCrinoid(1630, 1030, 290, 40, '#b8ecff', '#7fd0ff', '#9fe6ff', 2.1);
      // a small orthocone gliding through the middle distance
      {
        const ox = 660 + Math.sin(t * 0.16) * 130, oy = 300 + Math.cos(t * 0.24) * 26;
        ctx.save();
        ctx.globalAlpha = 0.9;
        C.orthocone(ctx, ox, oy, 210, -0.58 + Math.sin(t * 0.3) * 0.08, 40, {
          glow: '#ffd6b8', tentA: '#ffc0a8', tentB: '#ff9a9a', headA: '#ffe6c8', headB: '#e8a090', headC: '#90587a',
          shell: ['#fff6e0', '#ffd0c0', '#d8b0e8', '#a8c8f0', '#ffd27a', '#c88a5a'],
        }, 0.85);
        ctx.restore();
      }
      // glow pulses on crinoid crowns
      const crowns = [[1457, 386, '#ff9ad6'], [1170, 440, '#ffd27a'], [1592, 545, '#9fe6ff'], [624, 512, '#ff9ad6'], [1012, 566, '#ffd27a']];
      crowns.forEach((c, i) => {
        const p = 0.5 + 0.5 * Math.sin(t * 1.1 + i * 1.3);
        B.glow(ctx, c[0], c[1], 90 + p * 24, c[2], 0.1 + p * 0.1);
      });
      // drifting sparkles
      for (let i = 0; i < 42; i++) {
        const x = (i * 197) % 1640 + 20 + Math.sin(t * 0.35 + i * 1.7) * 28;
        const y = 90 + ((i * 163 - t * (8 + (i % 4) * 4)) % 860 + 860) % 860;
        const tw = 0.5 + 0.5 * Math.sin(t * 1.7 + i * 2.1);
        B.glow(ctx, x, y, 8 + (i % 3) * 4, i % 2 ? '#ffd6f2' : '#c8ecff', 0.1 + tw * 0.22);
        B.dot(ctx, x, y, 1 + (i % 3) * 0.6, '#fff6ff', 0.2 + tw * 0.55);
      }
      // bubbles
      for (let i = 0; i < 18; i++) {
        const ph = (t * (0.04 + (i % 3) * 0.015) + i * 0.19) % 1;
        const x = 140 + ((i * 251) % 1420) + Math.sin(t * 1.5 + i * 2) * 14;
        const y = 960 - ph * 560;
        ctx.strokeStyle = `rgba(255,236,250,${Math.sin(ph * Math.PI) * 0.5})`;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(x, y, 2.4 + (i % 3) * 2, 0, TAU);
        ctx.stroke();
      }
      // shimmering surface light
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 3; k++) {
        ctx.fillStyle = `rgba(255,226,200,${0.035 + 0.025 * Math.sin(t * 0.6 + k * 1.5)})`;
        const x0 = 600 + k * 150;
        ctx.beginPath();
        ctx.moveTo(x0, 420);
        ctx.lineTo(x0 + 100, 420);
        ctx.lineTo(x0 - 200, 980);
        ctx.lineTo(x0 - 400, 980);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    },
  });

  /* ============================================================= S7 SILURIAN */
  C.cooksonia = function (ctx, x, y, h, lean, seed, alpha) {
    alpha = alpha === undefined ? 1 : alpha;
    const rnd = B.rng(seed || 1);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineCap = 'round';
    const tips = [];
    function branch(bx, by, ang, len, depth) {
      const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len;
      const mx = bx + Math.cos(ang - 0.12) * len * 0.5, my = by + Math.sin(ang - 0.12) * len * 0.5;
      ctx.strokeStyle = depth === 0 ? '#5ab85a' : '#a8e86a';
      ctx.lineWidth = Math.max(2, 4.4 - depth * 1.2);
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(mx, my, ex, ey);
      ctx.stroke();
      if (depth >= 1) {
        tips.push([ex, ey]);
        return;
      }
      const spread = 0.34 + rnd() * 0.2;
      branch(ex, ey, ang - spread, len * (0.72 + rnd() * 0.12), depth + 1);
      branch(ex, ey, ang + spread * (0.8 + rnd() * 0.4), len * (0.68 + rnd() * 0.16), depth + 1);
    }
    branch(x, y, -Math.PI / 2 + lean, h * 0.5, 0);
    for (const tp of tips) {
      B.glow(ctx, tp[0], tp[1], 12, '#fff0a0', 0.55);
      ctx.fillStyle = '#ffe9a0';
      ctx.beginPath();
      ctx.ellipse(tp[0], tp[1] - 2, 3.4, 5, 0, 0, TAU);
      ctx.fill();
      B.dot(ctx, tp[0] - 1, tp[1] - 3, 1.2, '#ffffff', 0.85);
    }
    ctx.restore();
  };

  function drawEurypterus(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    B.glow(ctx, 0, 0, 320, '#6fe6d0', 0.16);
    // tail spine
    const spine = [[150, -6], [196, -12], [232, -28], [246, -46], [238, -54], [212, -32], [176, 8], [150, 10]];
    B.fillPath(ctx, spine, B.vgrad(ctx, -54, 12, [[0, '#9fe6d0'], [0.5, '#3a9a98'], [1, '#174a62']]), { stroke: 'rgba(255,232,170,0.85)', lw: 2.2 });
    // paddles (rear legs)
    for (const [ox, oy, rot, col] of [[34, 20, 0.55, '#23607a'], [50, 10, 0.4, '#2f7a8c']]) {
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(rot);
      ctx.fillStyle = B.vgrad(ctx, 0, 60, [[0, col], [1, '#0f344c']]);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(52, 4, 74, 28);
      ctx.quadraticCurveTo(56, 56, 16, 44);
      ctx.quadraticCurveTo(-4, 26, 0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,225,170,0.6)';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.restore();
    }
    // walking legs
    for (let i = 0; i < 4; i++) {
      const lx = -138 + i * 26;
      const pts = [[lx, 26], [lx - 12, 52 + i * 4], [lx - 32 - i * 4, 70 + i * 6], [lx - 46 - i * 5, 84 + i * 6]];
      ctx.strokeStyle = i % 2 ? '#2a6a80' : '#1c506a';
      ctx.lineWidth = 9 - i * 0.6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      B.path(ctx, pts, false);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,228,170,0.5)';
      ctx.lineWidth = 2;
      B.path(ctx, pts.map((p) => [p[0], p[1] - 3]), false);
      ctx.stroke();
    }

    // opisthosoma (abdomen) — 12 overlapping plates
    const bodyPath = () => {
      ctx.beginPath();
      ctx.moveTo(-96, -42);
      ctx.bezierCurveTo(-30, -52, 60, -40, 160, -12);
      ctx.lineTo(152, 14);
      ctx.bezierCurveTo(60, 40, -20, 52, -96, 42);
      ctx.closePath();
    };
    bodyPath();
    ctx.fillStyle = B.vgrad(ctx, -52, 50, [[0, '#8fe0c8'], [0.28, '#3f9e9c'], [0.65, '#1e5e7a'], [1, '#102e4a']]);
    ctx.fill();
    ctx.save();
    bodyPath();
    ctx.clip();
    for (let i = 0; i < 11; i++) {
      const bx = -86 + i * 23;
      const hh = 54 - i * 2.6;
      // plate highlight edge
      ctx.strokeStyle = 'rgba(255,232,170,0.75)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(bx + 6, -hh);
      ctx.quadraticCurveTo(bx + 20, 0, bx + 2, hh);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(8,26,44,0.5)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bx, -hh);
      ctx.quadraticCurveTo(bx + 14, 0, bx - 4, hh);
      ctx.stroke();
    }
    // dorsal sheen
    ctx.strokeStyle = 'rgba(230,255,240,0.4)';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(-80, -34);
    ctx.bezierCurveTo(-10, -44, 60, -32, 140, -12);
    ctx.stroke();
    ctx.restore();
    bodyPath();
    ctx.strokeStyle = 'rgba(255,236,180,0.7)';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // prosoma (head shield)
    const pros = [[-190, -6], [-178, -40], [-140, -50], [-98, -44], [-84, -16], [-86, 18], [-104, 42], [-144, 46], [-178, 30]];
    B.path(ctx, pros, true);
    ctx.fillStyle = B.rgrad(ctx, -160, -34, 6, -136, 0, 96, [[0, '#c8f4dc'], [0.3, '#58b4ac'], [0.68, '#22657e'], [1, '#0f304c']]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,236,180,0.85)';
    ctx.lineWidth = 3;
    ctx.stroke();
    // prosoma ridges
    ctx.strokeStyle = 'rgba(10,40,60,0.4)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-174, 2);
    ctx.quadraticCurveTo(-136, 18, -98, 6);
    ctx.stroke();
    // compound eyes
    for (const [ex, ey, rot, r] of [[-160, -28, -0.25, 13], [-132, -36, 0.12, 12]]) {
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(rot);
      B.glow(ctx, 0, 0, 28, '#fff0a0', 0.5);
      const eg = B.rgrad(ctx, -r * 0.3, -r * 0.3, 1, 0, 0, r, [[0, '#fffbe0'], [0.45, '#d8f082'], [0.85, '#5a9a5a'], [1, '#245040']]);
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.25, r, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#0f3038';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.3, -r * 0.35, r * 0.22, r * 0.12, -0.4, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    // pincer arms (two, one behind)
    const pincer = (ox, oy, sc, colA, colB, alpha) => {
      ctx.save();
      ctx.translate(ox, oy);
      ctx.scale(sc, sc);
      ctx.globalAlpha = alpha;
      // upper arm
      ctx.strokeStyle = colA;
      ctx.lineWidth = 22;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-54, 6, -86, 34);
      ctx.stroke();
      ctx.strokeStyle = colB;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.quadraticCurveTo(-52, 0, -84, 28);
      ctx.stroke();
      // claw fingers
      ctx.fillStyle = colA;
      ctx.strokeStyle = 'rgba(255,236,180,0.75)';
      ctx.lineWidth = 2.4;
      // upper finger
      ctx.beginPath();
      ctx.moveTo(-80, 26);
      ctx.quadraticCurveTo(-128, 0, -158, 14);
      ctx.quadraticCurveTo(-128, 20, -100, 40);
      ctx.quadraticCurveTo(-88, 38, -80, 26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // lower finger
      ctx.beginPath();
      ctx.moveTo(-82, 38);
      ctx.quadraticCurveTo(-120, 48, -150, 52);
      ctx.quadraticCurveTo(-122, 68, -92, 56);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // teeth
      ctx.fillStyle = '#ffe9b8';
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(-104 - i * 11, 34 - i * 2.5);
        ctx.lineTo(-110 - i * 11, 44 - i * 2.5);
        ctx.lineTo(-116 - i * 11, 34 - i * 2);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    };
    pincer(-164, 10, 0.82, '#1c4e6a', 'rgba(255,228,170,0.4)', 0.8);
    pincer(-172, 14, 1, '#2c7a8a', '#bfeede', 1);
    ctx.restore();
  }

  B.defScene({
    id: 'ordovician-ext',
    era: 'オルドビス紀末の 大量絶滅',
    time: '約4億4400万年前',
    title: 'こおりに とざされた うみ',
    text: 'うみが ぐっと つめたくなり、こおりが ひろがっていった。ウミユリも 直角石も、たくさんの いきものが こおりの なかに しずかに ねむった。でも、うみの どこかで いきのこった ちいさな いのちが、つぎの はるを まっていたんだよ。',
    side: 'right',
    accent: '#9fe6ff',
    note: 'ビッグファイブ ① オルドビス紀末',
    draw(ctx) {
      const W = 1680, H = 1040, rnd = B.rng(4440);
      // cold polar sky
      ctx.fillStyle = B.vgrad(ctx, 0, 604, [[0, '#030a24'], [0.3, '#0b2250'], [0.6, '#24508a'], [0.82, '#86b8e0'], [0.94, '#cfeaff'], [1, '#eef8ff']]);
      ctx.fillRect(0, 0, W, 604);
      B.stars(ctx, rnd, 0, 0, W, 360, 190, { maxR: 1.6, alpha: 0.85, sparkle: 0.05 });
      B.aurora(ctx, { x0: -80, x1: 1000, y: 90, amp: 36, f: 0.006, ph: 0.4, width: 128, colA: '#9fe8ff', colB: '#b8a0ff', alpha: 0.5, rays: 30, step: 10 });
      B.aurora(ctx, { x0: 560, x1: 1760, y: 120, amp: 40, f: 0.005, ph: 2.6, width: 140, colA: '#a8f0ff', colB: '#8a90ff', alpha: 0.42, rays: 34, step: 10 });
      // pale low sun
      B.glow(ctx, 300, 250, 230, '#dff4ff', 0.4);
      ctx.fillStyle = B.rgrad(ctx, 290, 240, 2, 300, 250, 54, [[0, '#ffffff'], [0.66, '#e8f8ff'], [1, '#a8d0f0']]);
      ctx.beginPath();
      ctx.arc(300, 250, 54, 0, TAU);
      ctx.fill();
      // distant icy ranges
      B.ridge(ctx, { base: 606, amp: 150, freq: 0.003, seed: 17, depth: 120, stops: [[0, '#cfe8fa'], [0.45, '#8fb8e0'], [1, '#3a5e94']], rim: 'rgba(240,252,255,0.7)', rimW: 2.4 });
      // great glacier wall
      const glacier = [[420, 606], [500, 500], [560, 540], [640, 400], [720, 474], [806, 318], [886, 420], [972, 252], [1066, 372], [1150, 280], [1246, 396], [1338, 210], [1432, 338], [1522, 240], [1624, 350], [1700, 290], [1700, 612]];
      B.fillPath(ctx, glacier, B.vgrad(ctx, 210, 610, [[0, '#ffffff'], [0.3, '#d4eefa'], [0.68, '#8ab6e0'], [1, '#2f5a94']]), { stroke: 'rgba(236,250,255,0.9)', lw: 3, tension: 0.25 });
      // crevasses and facets
      const cracks = [[806, 318, 846, 560], [972, 252, 1010, 590], [1066, 372, 1082, 600], [1150, 280, 1168, 590], [1338, 210, 1372, 570], [1432, 338, 1470, 580], [1522, 240, 1548, 560], [640, 400, 660, 590], [886, 420, 900, 590]];
      for (const [x1, y1, x2, y2] of cracks) {
        const g = ctx.createLinearGradient(x1, y1, x2, y2);
        g.addColorStop(0, 'rgba(120,170,220,0.5)');
        g.addColorStop(1, 'rgba(60,100,160,0.08)');
        ctx.strokeStyle = g;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      // cold horizon glow
      B.glow(ctx, 330, 600, 460, '#cfeaff', 0.4, 'screen');
      // frozen sea
      ctx.fillStyle = B.vgrad(ctx, 600, H, [[0, '#204a78'], [0.22, '#143460'], [0.55, '#0a2046'], [1, '#040e24']]);
      ctx.fillRect(0, 600, W, H - 600);
      for (let i = 0; i < 26; i++) {
        const x = rnd() * W, y = 612 + rnd() * 240, w = 30 + rnd() * 120;
        ctx.strokeStyle = `rgba(210,238,255,${0.08 + rnd() * 0.2})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + w, y);
        ctx.stroke();
      }
      // floating ice floes
      for (let i = 0; i < 12; i++) {
        const fx = 60 + i * 138 + (rnd() - 0.5) * 40;
        const fy = 640 + rnd() * 150;
        const fw = 46 + rnd() * 80, fh = 10 + rnd() * 12;
        const pts = [[fx - fw, fy + fh * 0.4], [fx - fw * 0.55, fy - fh * 0.5], [fx + fw * 0.2, fy - fh * 0.8], [fx + fw, fy - fh * 0.1], [fx + fw * 0.62, fy + fh * 0.7], [fx - fw * 0.3, fy + fh]];
        B.fillPath(ctx, pts, B.vgrad(ctx, fy - fh, fy + fh, [[0, 'rgba(226,244,255,0.82)'], [0.5, 'rgba(150,196,236,0.65)'], [1, 'rgba(40,78,128,0.6)']]), { stroke: 'rgba(232,248,255,0.8)', lw: 2, tension: 0.3 });
      }
      // frozen creatures beneath the ice
      ctx.save();
      ctx.globalAlpha = 0.6;
      C.crinoid(ctx, 230, 900, 340, 22, { glow: '#bfeaff', stalkA: '#cfeaff', stalkB: '#7aa8d0', armA: '#e8f8ff', armB: '#a8d0f0', pin: '#ffffff', tip: '#ffffff' }, 7, 0.72, true);
      C.crinoid(ctx, 96, 910, 240, -14, { glow: '#bfeaff', stalkA: '#cfeaff', stalkB: '#7aa8d0', armA: '#e8f8ff', armB: '#a8d0f0', pin: '#ffffff', tip: '#ffffff' }, 9, 0.55, false);
      C.orthocone(ctx, 590, 742, 300, -0.52, 58, { glow: '#a8e0ff', tentA: '#bfe6ff', tentB: '#8ab8e0', headA: '#e0f4ff', headB: '#9ac4e4', headC: '#5a82b0', shell: ['#f2fbff', '#c8e4fa', '#9ac0e6', '#6f98cc', '#e8f4ff', '#a8c8e8'] }, 0.62);
      C.trilobite(ctx, 420, 902, 1.2, 0.3, { glow: '#bfeaff', hi: '#eefaff', mid: '#9ac4e4', dark: '#2a466c', rim: '#ffffff' }, false);
      ctx.restore();
      // foreground ice shelf
      B.ridge(ctx, { base: 944, amp: 44, freq: 0.004, seed: 33, depth: 170, stops: [[0, '#dff2ff'], [0.35, '#9cc4ea'], [1, '#35588c']], rim: 'rgba(255,255,255,0.92)', rimW: 3, shadow: 'rgba(0,10,36,0.4)', shadowBlur: 22, shadowY: -8 });
      // glowing cracks in the ice
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const [pts, a] of [
        [[[60, 724], [140, 712], [206, 730], [282, 716]], 0.3],
        [[[300, 766], [380, 756], [452, 772], [540, 760]], 0.25],
        [[[620, 716], [700, 704], [768, 720]], 0.22],
      ]) {
        ctx.strokeStyle = `rgba(170,232,255,${a})`;
        ctx.lineWidth = 2.4;
        B.path(ctx, pts, false, 0.8);
        ctx.stroke();
      }
      ctx.restore();
      B.finish(ctx, { grain: 0.24, vignette: 0.44, seed: 443 });
    },
    fx(ctx, t) {
      ctx.clearRect(0, 0, B.SW, B.SH);
      // pale sun halo breathing
      B.glow(ctx, 300, 250, 250 + Math.sin(t * 0.7) * 26, '#dff4ff', 0.12);
      // aurora shimmer ribbons
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 2; k++) {
        ctx.beginPath();
        for (let x = 0; x <= B.SW; x += 30) {
          const y = 150 + k * 90 + Math.sin(x * 0.005 + t * 0.25 + k * 2) * 34 + Math.sin(x * 0.013 - t * 0.4 + k) * 12;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(170,236,255,${0.08 + 0.05 * Math.sin(t * 0.6 + k)})`;
        ctx.lineWidth = 18;
        ctx.stroke();
      }
      ctx.restore();
      // drifting snowstorm
      ctx.save();
      ctx.lineCap = 'round';
      for (let i = 0; i < 90; i++) {
        const sp = 70 + (i % 5) * 22;
        const x = ((i * 173 + t * sp * 0.55) % (B.SW + 120)) - 60;
        const y = ((i * 97 + t * sp) % (B.SH + 40)) - 20;
        const a = 0.18 + (i % 4) * 0.1;
        ctx.strokeStyle = `rgba(232,246,255,${a})`;
        ctx.lineWidth = 1.2 + (i % 3) * 0.6;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 14 - (i % 4) * 4, y - 6 - (i % 3) * 2);
        ctx.stroke();
      }
      for (let i = 0; i < 46; i++) {
        const x = ((i * 211 + Math.sin(t * 0.4 + i) * 40 + t * 18) % (B.SW + 60) + B.SW + 60) % (B.SW + 60) - 30;
        const y = ((i * 137 + t * (22 + (i % 4) * 10)) % B.SH);
        B.dot(ctx, x, y, 1 + (i % 3) * 0.8, '#ffffff', 0.35 + 0.25 * Math.sin(t * 1.4 + i));
      }
      ctx.restore();
      // frost glints along the ice
      for (let i = 0; i < 26; i++) {
        const tw = Math.pow(0.5 + 0.5 * Math.sin(t * 1.3 + i * 1.9), 3);
        const x = (i * 67 + 40) % B.SW;
        const y = 620 + ((i * 53) % 360);
        if (tw > 0.25) B.sparkle(ctx, x, y, 3 + tw * 5, '#eaf8ff', tw * 0.8, i);
      }
      // sleeping sparks rising from the frozen creatures
      for (let i = 0; i < 24; i++) {
        const ph = (t * 0.08 + i * 0.137) % 1;
        const x = 90 + ((i * 91) % 660) + Math.sin(ph * 6 + i) * 14;
        const y = 840 - ph * 300;
        const a = Math.sin(ph * Math.PI) * 0.5;
        B.glow(ctx, x, y, 10 + (i % 3) * 4, '#9fe6ff', a * 0.5);
        B.dot(ctx, x, y, 1.4 + (i % 2) * 0.6, '#eaf8ff', a);
      }
      // curling cold mist over the ice
      for (let k = 0; k < 4; k++) {
        const mx = ((t * (18 + k * 7) + k * 430) % (B.SW + 300)) - 150;
        B.softBlob(ctx, mx, 790 + k * 40, 200, 34, '#cfeaff', 0.12, 'lighter');
      }
      B.shootingStar(ctx, t, 9.5, 0.2, [560, 40], [300, 150], 150, '#e8f8ff', 0.8);
      B.shootingStar(ctx, t, 12.5, 0.7, [1240, 30], [980, 140], 130, '#cfe8ff', 0.7);
    },
  });

  B.defScene({
    id: 'silurian',
    era: 'シルル紀',
    time: '4億4400万〜4億1900万年前',
    title: 'りくへ はじめの いっぽ',
    text: 'ウミサソリが およぐ うみの うえ、あたらしい りくが みえていた。いわの うえに、ちいさな みどりの めが、ぴょこんと でてきた。それは、りくに あがった はじめての しょくぶつ、クックソニア。せの たかい ところは まだ からっぽで、かぜが ふきぬけていく。でも、その ちいさな みどりが、いつか りくを もりに かえていくんだよ。',
    side: 'left',
    accent: '#ffb08a',
    note: 'ウミサソリと 初期の陸上植物',
    draw(ctx) {
      const W = 1680, H = 1040, WL = 566, rnd = B.rng(4440);
      // sky
      ctx.fillStyle = B.vgrad(ctx, 0, WL + 10, [[0, '#2a1a58'], [0.3, '#6a357e'], [0.6, '#c96a86'], [0.82, '#f6a488'], [1, '#ffd49a']]);
      ctx.fillRect(0, 0, W, WL + 10);
      B.stars(ctx, rnd, 0, 0, W, 200, 100, { maxR: 1.4, alpha: 0.55, sparkle: 0.04 });
      // sun low
      const sx = 1040, sy = 500;
      B.glow(ctx, sx, sy, 430, '#ffb878', 0.6);
      B.glow(ctx, sx, sy, 190, '#fff0c8', 0.75);
      ctx.fillStyle = B.rgrad(ctx, sx - 20, sy - 20, 6, sx, sy, 76, [[0, '#fffbe8'], [0.55, '#ffe09a'], [1, '#ff9a6a']]);
      ctx.beginPath();
      ctx.arc(sx, sy, 74, 0, TAU);
      ctx.fill();
      // soft clouds
      for (const [cx, cy, w, h, col, a] of [[300, 180, 260, 46, '#ff9ab0', 0.35], [700, 120, 320, 40, '#c98ad0', 0.3], [1380, 160, 300, 50, '#ffb090', 0.4], [960, 250, 220, 30, '#ffd6a0', 0.35], [180, 330, 240, 34, '#ffb0a0', 0.34], [1500, 320, 220, 36, '#ffb890', 0.36]]) {
        B.softBlob(ctx, cx, cy, w, h, col, a, 'screen');
        B.softBlob(ctx, cx + w * 0.3, cy + 6, w * 0.6, h * 0.7, col, a * 0.8, 'screen');
      }
      // far islands along horizon
      B.ridge(ctx, {
        base: WL + 4, amp: 68, freq: 0.004, seed: 21, depth: 60,
        stops: [[0, '#5a3a7a'], [1, '#3a285e']], rim: 'rgba(255,190,150,0.5)', rimW: 2,
      });
      // water
      ctx.fillStyle = B.vgrad(ctx, WL, H, [[0, '#1a6f86'], [0.28, '#0e4c6c'], [0.62, '#0a3054'], [1, '#051830']]);
      ctx.fillRect(0, WL, W, H - WL);
      // sun glints scattered on the water
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 46; i++) {
        const t = Math.pow(i / 46, 0.85);
        const yy = WL + 8 + t * 190 + (rnd() - 0.5) * 8;
        const spreadW = 46 + t * 190;
        const x = sx + (rnd() - 0.5) * spreadW;
        const w = 8 + rnd() * (14 + t * 36);
        const al = 0.5 * (1 - t * 0.75) * (0.45 + rnd() * 0.55);
        ctx.strokeStyle = `rgba(255,224,170,${al})`;
        ctx.lineWidth = 2.6 - t * 1.1;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x - w, yy);
        ctx.quadraticCurveTo(x, yy - 2, x + w, yy + 1);
        ctx.stroke();
      }
      ctx.restore();
      // rays into water
      B.rays(ctx, 1040, WL - 40, 700, 7, 0.8, '#bfefff', 0.1, 0.045);

      // ---- land headland on right (above the water line)
      const topCurve = (t) => {
        // t 0..1 from x=1150..1680; gives top y
        const pts = [[1130, 600], [1210, 552], [1310, 516], [1430, 492], [1560, 478], [1700, 468]];
        const f = t * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), u = f - i;
        return B.lerp(pts[i][1], pts[i + 1][1], u);
      };
      const landPath = () => {
        ctx.beginPath();
        ctx.moveTo(1120, 700);
        for (let x = 1130; x <= 1700; x += 20) {
          ctx.lineTo(x, topCurve((x - 1130) / 570));
        }
        ctx.lineTo(1700, 658);
        ctx.bezierCurveTo(1520, 636, 1380, 622, 1270, 634);
        ctx.bezierCurveTo(1200, 642, 1150, 668, 1120, 700);
        ctx.closePath();
      };
      // soft shadow of the headland in the water
      B.softBlob(ctx, 1390, 648, 320, 36, '#04101e', 0.5);
      landPath();
      ctx.fillStyle = B.vgrad(ctx, 460, 690, [[0, '#6a4468'], [0.35, '#40294e'], [1, '#1c1434']]);
      ctx.fill();
      // rim light along top
      ctx.save();
      ctx.strokeStyle = 'rgba(255,196,140,0.85)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let x = 1130; x <= 1700; x += 20) {
        const yy = topCurve((x - 1130) / 570);
        if (x === 1130) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
      ctx.restore();
      // mossy top band + rock cracks
      ctx.save();
      landPath();
      ctx.clip();
      ctx.strokeStyle = 'rgba(160,220,120,0.4)';
      ctx.lineWidth = 14;
      ctx.beginPath();
      for (let x = 1130; x <= 1700; x += 20) {
        const yy = topCurve((x - 1130) / 570) + 8;
        if (x === 1130) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
      for (let i = 0; i < 9; i++) {
        const x = 1200 + i * 56, y = 500 + (i % 3) * 20;
        ctx.strokeStyle = 'rgba(20,10,34,0.4)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 12, y + 22, x - 6, y + 46);
        ctx.stroke();
      }
      ctx.restore();

      // Cooksonia — first green shoots on land
      B.glow(ctx, 1390, 500, 260, '#c8ff8a', 0.22);
      const spots = [[1262, 546, 64, -0.08], [1296, 534, 78, 0.06], [1332, 523, 66, -0.04], [1372, 512, 92, 0.02], [1410, 504, 74, -0.08], [1452, 498, 104, 0.07], [1496, 492, 80, 0.0], [1538, 488, 96, -0.06], [1584, 484, 72, 0.08], [1620, 480, 64, -0.02]];
      spots.forEach((s, i) => C.cooksonia(ctx, s[0], s[1], s[2], s[3], 100 + i, 1));
      // tiny water droplets on rock edge
      for (let i = 0; i < 6; i++) B.dot(ctx, 1210 + i * 70, 560 + (i % 3) * 8, 2.4, '#ffe6c8', 0.8);

      // waterline foam & shimmer
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 26; i++) {
        const x = 40 + i * 64 + rnd() * 20;
        ctx.strokeStyle = 'rgba(210,248,255,0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, WL + 3 + (i % 3));
        ctx.quadraticCurveTo(x + 22, WL - 3, x + 46, WL + 3);
        ctx.stroke();
      }
      ctx.restore();

      // ---- underwater
      // far fish silhouettes
      for (let i = 0; i < 5; i++) {
        const fx = 520 + i * 120, fy = 640 + (i % 2) * 30;
        ctx.save();
        ctx.translate(fx, fy);
        ctx.globalAlpha = 0.4;
        ctx.fillStyle = '#0a2a4a';
        ctx.beginPath();
        ctx.ellipse(0, 0, 30, 10, 0, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(26, 0);
        ctx.lineTo(48, -12);
        ctx.lineTo(44, 0);
        ctx.lineTo(48, 12);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      // sea floor ridge
      B.ridge(ctx, {
        base: 922, amp: 90, freq: 0.0036, seed: 47, depth: 170,
        stops: [[0, '#1e4a76'], [0.4, '#102c56'], [1, '#06142e']],
        rim: 'rgba(140,235,235,0.4)', rimW: 2.4, shadow: 'rgba(0,0,15,0.5)', shadowBlur: 26, shadowY: -12,
      });
      // reef corals
      const coral2 = (x, y, h, col, col2, seed) => {
        const r2 = B.rng(seed);
        for (let b = -2; b <= 2; b++) {
          const pts = [[x + b * 8, y], [x + b * 30 + (r2() - 0.5) * 10, y - h * 0.5], [x + b * 48 + (r2() - 0.5) * 16, y - h * (0.72 + r2() * 0.28)]];
          ctx.strokeStyle = b % 2 ? col : col2;
          ctx.lineWidth = 16;
          ctx.lineCap = 'round';
          B.path(ctx, pts, false);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(255,230,200,0.4)';
          ctx.lineWidth = 3;
          B.path(ctx, pts.map((p) => [p[0] - 4, p[1] - 3]), false);
          ctx.stroke();
          const e = pts[2];
          B.glow(ctx, e[0], e[1], 20, col, 0.35);
          B.dot(ctx, e[0], e[1], 5.5, '#fff0d8', 0.9);
        }
      };
      coral2(620, 900, 130, '#ff9a9a', '#e06a8a', 4);
      coral2(790, 900, 100, '#ffbf7a', '#e8965a', 7);
      coral2(980, 908, 120, '#8fd8e8', '#5aa8d0', 9);
      // honeycomb coral domes
      const dome = (x, y, r) => {
        B.glow(ctx, x, y - r * 0.4, r * 1.5, '#ffc08a', 0.2);
        ctx.fillStyle = B.rgrad(ctx, x - r * 0.3, y - r * 0.7, 2, x, y - r * 0.3, r * 1.2, [[0, '#ffd0a0'], [0.5, '#d87a7a'], [1, '#6a3458']]);
        ctx.beginPath();
        ctx.ellipse(x, y, r, r * 0.78, 0, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        for (let i = 0; i < 18; i++) {
          const a = Math.PI + ((i % 6) + 0.5) / 6 * Math.PI, rr = r * (0.35 + Math.floor(i / 6) * 0.26);
          B.dot(ctx, x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.78, 2.6, '#3a1a3a', 0.65);
          B.dot(ctx, x + Math.cos(a) * rr - 0.8, y + Math.sin(a) * rr * 0.78 - 0.8, 1.1, '#ffe6c0', 0.55);
        }
      };
      dome(700, 882, 54);
      dome(870, 902, 40);
      // crinoids small
      C.crinoid(ctx, 150, 880, 180, 16, { glow: '#ffb0d0', stalkA: '#d8a8c8', stalkB: '#7a5a9a', armA: '#ffc8e0', armB: '#ff9ac8', pin: '#fff0c8', tip: '#fffbe8' }, 3, 0.9, false);
      C.crinoid(ctx, 420, 880, 140, -14, { glow: '#ffd08a', stalkA: '#f0c898', stalkB: '#a07a9a', armA: '#ffe4b0', armB: '#ffb87a', pin: '#fff6d8', tip: '#fffbe8' }, 5, 0.85, false);

      // small armored fish
      for (const [fx, fy, s, fl] of [[470, 760, 1, -1], [560, 800, 0.75, -1]]) {
        ctx.save();
        ctx.translate(fx, fy);
        ctx.scale(s * fl, s);
        B.glow(ctx, 0, 0, 70, '#9fe8f0', 0.2);
        ctx.fillStyle = B.vgrad(ctx, -22, 22, [[0, '#9fe0e0'], [0.5, '#3a8a9a'], [1, '#163a5a']]);
        ctx.beginPath();
        ctx.moveTo(-48, 0);
        ctx.quadraticCurveTo(-20, -26, 22, -14);
        ctx.quadraticCurveTo(44, -6, 56, 0);
        ctx.quadraticCurveTo(44, 6, 22, 14);
        ctx.quadraticCurveTo(-20, 26, -48, 0);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,236,190,0.7)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(48, 0);
        ctx.lineTo(68, -16);
        ctx.lineTo(62, 0);
        ctx.lineTo(68, 16);
        ctx.closePath();
        ctx.fill();
        B.dot(ctx, 30, -5, 3.4, '#ffe6a0', 1);
        B.dot(ctx, 30, -5, 1.6, '#2a1420', 1);
        ctx.restore();
      }

      // ---- hero Eurypterus
      drawEurypterus(ctx, 1170, 752, 0.98);

      // bubbles
      for (let i = 0; i < 26; i++) {
        const x = 560 + rnd() * 900, y = 600 + rnd() * 380, r = 2 + rnd() * 6;
        ctx.strokeStyle = 'rgba(200,245,250,0.45)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.stroke();
        B.dot(ctx, x - r * 0.3, y - r * 0.3, r * 0.24, '#ffffff', 0.75);
      }
      // foreground fronds bottom-right
      for (let i = 0; i < 5; i++) C.fern(ctx, 1640 - i * 24, 1010, 130 + i * 16, -1.8 + i * 0.08, 0.55, '#3ab8a0', 'rgba(140,240,200,0.6)', 70 + i, 0.75, 3);
      B.softBlob(ctx, 900, 1020, 460, 100, '#04142c', 0.4);
      B.finish(ctx, { grain: 0.23, vignette: 0.44, seed: 444 });
    },
    fx(ctx, t) {
      ctx.clearRect(0, 0, B.SW, B.SH);
      // wind-combed Cooksonia glowing on the headland
      [[1292, 552, 84, 0.2], [1352, 528, 96, 1.1], [1420, 512, 102, 2.3], [1502, 500, 96, 3.4], [1586, 490, 80, 4.5]].forEach(([px, py, hh, phase], idx) => {
        C.cooksonia(ctx, px, py, hh, 0.15 + Math.sin(t * 0.9 + phase) * 0.17, 300 + idx, 0.95);
      });
      // wind-borne spores and mist streaming over the headland
      for (let i = 0; i < 34; i++) {
        const ph = (t * (0.035 + (i % 4) * 0.012) + i * 0.137) % 1;
        const sx0 = 1180 + ph * 600, sy0 = 470 - Math.sin(ph * Math.PI) * (30 + (i % 3) * 18) - (i % 5) * 16 + Math.sin(t * 0.8 + i * 1.9) * 10;
        const a = Math.sin(ph * Math.PI) * 0.8;
        B.glow(ctx, sx0, sy0, 10 + (i % 3) * 5, i % 3 ? '#d8ff9a' : '#fff0b0', a * 0.4);
        B.dot(ctx, sx0, sy0, 1.4 + (i % 3) * 0.6, '#f6ffd8', a);
      }
      // tiny early millipede-like arthropods creeping over the mossy rock
      const crawl = (x0, dir, ph, sc) => {
        const u = (((t * 0.045 * dir + ph) % 1) + 1) % 1;
        const bx = x0 + u * 300 * dir;
        const ty = bx < 1310 ? B.lerp(552, 516, (bx - 1210) / 100) : bx < 1430 ? B.lerp(516, 492, (bx - 1310) / 120) : B.lerp(492, 478, (bx - 1430) / 130);
        const by = ty + 10 + Math.sin(u * 30) * 2;
        ctx.save();
        ctx.translate(bx, by);
        ctx.scale(dir * sc, sc);
        ctx.globalAlpha = Math.sin(Math.min(1, u * 8) * Math.PI * 0.5) * Math.sin(Math.min(1, (1 - u) * 8) * Math.PI * 0.5);
        B.glow(ctx, 0, 0, 24, '#d8ff9a', 0.3);
        ctx.strokeStyle = '#3a2a3c';
        ctx.lineWidth = 1.8;
        ctx.lineCap = 'round';
        for (let j = -5; j <= 5; j++) {
          const sw = Math.sin(t * 12 + j * 1.1 + ph * 9) * 2.4;
          ctx.beginPath();
          ctx.moveTo(j * 3, 3);
          ctx.quadraticCurveTo(j * 3 + 2, 8, j * 3 + 4 + sw, 11);
          ctx.stroke();
        }
        for (let j = -6; j <= 6; j++) {
          const r = 4.2 - Math.abs(j) * 0.26;
          ctx.fillStyle = j % 2 ? '#8a7a4a' : '#c8b06a';
          ctx.beginPath();
          ctx.ellipse(j * 3, Math.sin(j * 0.6) * 1.5, 2.8, r * 0.8, 0, 0, TAU);
          ctx.fill();
          ctx.strokeStyle = 'rgba(40,26,40,0.55)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        ctx.strokeStyle = '#ffe0a0';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(18, -2);
        ctx.quadraticCurveTo(25, -7, 28, -3);
        ctx.moveTo(18, 1);
        ctx.quadraticCurveTo(26, 3, 27, 7);
        ctx.stroke();
        ctx.restore();
      };
      crawl(1280, 1, 0.1, 1.25);
      crawl(1600, -1, 0.6, 1.1);
      // a shoal of tiny fish slipping past underwater
      for (let i = 0; i < 7; i++) {
        const fx = 1680 - ((t * 55 + i * 85) % 1320);
        const fy = 618 + Math.sin(i * 1.4 + t * 0.7) * 20 + (i % 3) * 9;
        B.silFish(ctx, fx, fy, 0.85 + (i % 3) * 0.16, Math.PI, i % 2 ? '#0a3550' : '#0e4560', 0.75, t * 9 + i * 1.3);
      }
      const WL = 566;
      // glitter on water
      for (let i = 0; i < 26; i++) {
        const x = 720 + ((i * 47) % 640) + Math.sin(t * 0.8 + i * 1.7) * 30;
        const y = WL + 16 + ((i * 31) % 150);
        const tw = Math.pow(0.5 + 0.5 * Math.sin(t * (2 + (i % 3) * 0.5) + i * 2.3), 3);
        if (tw > 0.2) B.sparkle(ctx, x, y, 3 + tw * 5, '#ffe9b8', tw * 0.85);
      }
      // drifting spores over land
      for (let i = 0; i < 26; i++) {
        const x = 1160 + ((i * 89) % 500) + Math.sin(t * 0.4 + i * 1.9) * 26;
        const y = 380 + ((i * 67 - t * (10 + (i % 3) * 5)) % 210 + 210) % 210;
        const tw = 0.5 + 0.5 * Math.sin(t * 1.6 + i * 2.2);
        B.glow(ctx, x, y, 10 + (i % 3) * 4, '#d8ff9a', 0.14 + tw * 0.22);
        B.dot(ctx, x, y, 1.4 + (i % 2), '#f4ffd0', 0.3 + tw * 0.6);
      }
      // bubbles underwater
      for (let i = 0; i < 22; i++) {
        const ph = (t * (0.035 + (i % 4) * 0.012) + i * 0.157) % 1;
        const x = 760 + ((i * 149) % 860) + Math.sin(t * 1.6 + i * 2.1) * 14;
        const y = 1010 - ph * 440;
        const r = 2 + (i % 4) * 1.8;
        ctx.strokeStyle = `rgba(200,245,250,${Math.sin(ph * Math.PI) * 0.55})`;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.stroke();
      }
      // sea scorpion eye glints
      const p = 0.5 + 0.5 * Math.sin(t * 1.8);
      B.sparkle(ctx, 1128, 716, 5 + p * 4, '#fff8d8', 0.4 + p * 0.5);
      B.sparkle(ctx, 1155, 708, 4 + p * 3, '#fff8d8', 0.35 + p * 0.4);
      // plant tips twinkle
      for (let i = 0; i < 12; i++) {
        const tw = Math.pow(0.5 + 0.5 * Math.sin(t * 1.3 + i * 1.8), 3);
        const x = 1262 + i * 33 + Math.sin(i * 2.1) * 8, y = 468 - (i % 3) * 8 + (i % 2) * 12;
        if (tw > 0.25) B.sparkle(ctx, x, y, 3 + tw * 4, '#fff3c0', tw * 0.8);
      }
      // warm light shimmer sky
      B.glow(ctx, 1040, 500, 200 + 24 * Math.sin(t * 0.9), '#ffd29a', 0.07);
    },
  });

  /* ============================================================ S8 DEVONIAN */
  function drawDunkleosteus(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    B.glow(ctx, 0, 0, 330, '#ffbf7a', 0.16);
    // tail fin
    ctx.beginPath();
    ctx.moveTo(-222, -6);
    ctx.bezierCurveTo(-262, -30, -304, -86, -322, -98);
    ctx.bezierCurveTo(-304, -44, -288, -14, -268, 2);
    ctx.bezierCurveTo(-288, 22, -304, 54, -318, 96);
    ctx.bezierCurveTo(-296, 78, -256, 34, -220, 14);
    ctx.closePath();
    const tg = B.vgrad(ctx, -98, 96, [[0, '#3f8a94'], [0.5, '#1f516a'], [1, '#122c4c']]);
    ctx.fillStyle = tg;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,214,150,0.55)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.save();
    ctx.globalAlpha = 0.4;
    ctx.strokeStyle = '#9fd8d8';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const a = -0.75 + i * 0.21;
      ctx.beginPath();
      ctx.moveTo(-226, 2);
      ctx.lineTo(-226 - Math.cos(a) * 92, Math.sin(a) * 88);
      ctx.stroke();
    }
    ctx.restore();
    // dorsal fin
    ctx.beginPath();
    ctx.moveTo(-96, -62);
    ctx.quadraticCurveTo(-20, -128, 42, -110);
    ctx.quadraticCurveTo(20, -96, 34, -72);
    ctx.quadraticCurveTo(-20, -70, -56, -66);
    ctx.closePath();
    ctx.fillStyle = B.vgrad(ctx, -124, -60, [[0, '#3f848e'], [1, '#183c58']]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,214,150,0.5)';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    // pelvic + pectoral fins
    ctx.beginPath();
    ctx.moveTo(20, 48);
    ctx.quadraticCurveTo(22, 108, -30, 128);
    ctx.quadraticCurveTo(-14, 92, -24, 52);
    ctx.closePath();
    ctx.fillStyle = B.vgrad(ctx, 48, 128, [[0, '#2a6474'], [1, '#143050']]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,214,150,0.45)';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // body
    const body = () => {
      ctx.beginPath();
      ctx.moveTo(-234, -6);
      ctx.bezierCurveTo(-196, -42, -146, -72, -80, -76);
      ctx.bezierCurveTo(-20, -80, 44, -74, 96, -62);
      ctx.lineTo(96, 62);
      ctx.bezierCurveTo(44, 76, -20, 80, -80, 74);
      ctx.bezierCurveTo(-146, 70, -196, 44, -234, 16);
      ctx.closePath();
    };
    body();
    ctx.fillStyle = B.vgrad(ctx, -80, 80, [[0, '#5aa8ac'], [0.25, '#2c6a7e'], [0.6, '#1c445e'], [0.85, '#3a3e58'], [1, '#6a5058']]);
    ctx.fill();
    ctx.save();
    body();
    ctx.clip();
    // scale texture
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 18; col++) {
        const xx = -224 + col * 19 + (row % 2) * 9;
        const yy = -64 + row * 16;
        ctx.strokeStyle = `rgba(190,240,235,${0.1 + ((row + col) % 3) * 0.05})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(xx, yy, 8, 0.2, Math.PI - 0.2);
        ctx.stroke();
      }
    }
    // top light along the back
    ctx.strokeStyle = 'rgba(255,228,170,0.55)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(-220, -18);
    ctx.bezierCurveTo(-160, -64, -40, -78, 70, -66);
    ctx.stroke();
    ctx.restore();
    body();
    ctx.strokeStyle = 'rgba(200,240,235,0.35)';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // ---- armored head
    // gill slits
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = 'rgba(8,24,40,0.55)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(78 + i * 11, -36);
      ctx.quadraticCurveTo(64 + i * 11, 6, 80 + i * 11, 46);
      ctx.stroke();
    }
    // lower jaw / cheek plate
    const cheek = [[70, 2], [150, 0], [212, 16], [226, 34], [176, 62], [104, 66], [72, 54]];
    B.path(ctx, cheek, true, 0.8);
    ctx.fillStyle = B.vgrad(ctx, 0, 66, [[0, '#f0c488'], [0.35, '#b8875a'], [0.75, '#6e4c50'], [1, '#3a2c44']]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,18,30,0.6)';
    ctx.lineWidth = 3;
    ctx.stroke();
    // cheek highlights
    B.strokePath(ctx, [[84, 12], [140, 12], [196, 26]], 'rgba(255,240,200,0.6)', 3);
    B.strokePath(ctx, [[90, 48], [140, 54], [186, 50]], 'rgba(40,20,34,0.4)', 2.4);
    // skull plate
    const skull = [[56, -64], [128, -82], [192, -66], [226, -36], [230, -8], [160, -8], [98, 2], [62, -12]];
    B.path(ctx, skull, true, 0.8);
    ctx.fillStyle = B.vgrad(ctx, -84, 4, [[0, '#b8ecea'], [0.3, '#5aa2ac'], [0.7, '#2c607c'], [1, '#1a3a58']]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(8,26,44,0.6)';
    ctx.lineWidth = 3;
    ctx.stroke();
    // plate seams
    ctx.strokeStyle = 'rgba(8,26,44,0.45)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(118, -78);
    ctx.quadraticCurveTo(134, -44, 118, -8);
    ctx.moveTo(180, -68);
    ctx.quadraticCurveTo(170, -36, 186, -12);
    ctx.stroke();
    B.strokePath(ctx, [[68, -58], [124, -74], [186, -62]], 'rgba(230,255,250,0.55)', 4);
    B.sparkle(ctx, 118, -76, 6, '#fff8e0', 0.8);
    // eye
    B.glow(ctx, 152, -44, 38, '#ffd27a', 0.55);
    ctx.fillStyle = B.rgrad(ctx, 148, -48, 1, 152, -44, 15, [[0, '#fffbe4'], [0.45, '#ffd062'], [0.85, '#a8582a'], [1, '#4a2218']]);
    ctx.beginPath();
    ctx.ellipse(152, -44, 14, 12, -0.1, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#1c0c14';
    ctx.beginPath();
    ctx.ellipse(154, -44, 4, 8, -0.1, 0, TAU);
    ctx.fill();
    B.dot(ctx, 149, -49, 3.2, '#ffffff', 0.95);
    // brow plate
    ctx.strokeStyle = 'rgba(10,30,48,0.6)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(130, -56);
    ctx.quadraticCurveTo(154, -64, 178, -54);
    ctx.stroke();

    // mouth + bone blades (shearing jaws)
    ctx.fillStyle = '#2a0c1a';
    ctx.beginPath();
    ctx.moveTo(182, -4);
    ctx.lineTo(258, 8);
    ctx.quadraticCurveTo(264, 28, 254, 48);
    ctx.lineTo(182, 50);
    ctx.closePath();
    ctx.fill();
    B.glow(ctx, 228, 24, 34, '#ff7a4a', 0.32);
    // inner teeth ridges
    ctx.fillStyle = '#ffe6c0';
    for (let i = 0; i < 4; i++) {
      const tx = 214 + i * 9;
      ctx.beginPath();
      ctx.moveTo(tx, 4 + i * 1.6);
      ctx.lineTo(tx + 4, 12 + i * 2);
      ctx.lineTo(tx + 8, 5 + i * 1.6);
      ctx.closePath();
      ctx.fill();
    }
    // upper & lower blades
    const blade = (pts, flip) => {
      B.path(ctx, pts, true, 0.55);
      ctx.fillStyle = B.vgrad(ctx, flip ? 62 : -16, flip ? 30 : 12, [[0, '#fff8e0'], [0.5, '#ecc48a'], [1, '#9a6c44']]);
      ctx.fill();
      ctx.strokeStyle = 'rgba(50,30,20,0.7)';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,240,0.85)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      ctx.lineTo(pts[1][0], pts[1][1]);
      ctx.stroke();
    };
    blade([[182, -20], [228, -20], [278, 6], [248, 10], [206, 8], [178, 2]]);
    blade([[182, 62], [230, 62], [276, 32], [246, 42], [208, 46], [178, 42]]);
    B.sparkle(ctx, 278, 6, 7, '#fff6d8', 0.85);
    B.sparkle(ctx, 276, 32, 6, '#fff6d8', 0.75);
    // scratches
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(90 + i * 16, 30 + (i % 3) * 9);
      ctx.lineTo(108 + i * 16, 26 + (i % 3) * 9);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawTiktaalik(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    B.glow(ctx, 0, 6, 190, '#bfe88a', 0.2);
    // tail fin in water (left)
    ctx.beginPath();
    ctx.moveTo(-160, 4);
    ctx.quadraticCurveTo(-196, -28, -226, -34);
    ctx.quadraticCurveTo(-206, -8, -196, 8);
    ctx.quadraticCurveTo(-212, 26, -226, 48);
    ctx.quadraticCurveTo(-190, 36, -160, 22);
    ctx.closePath();
    ctx.fillStyle = B.vgrad(ctx, -34, 48, [[0, '#7aa86a'], [0.5, '#3a6a5e'], [1, '#1c3e4a']]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,236,180,0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
    // far pectoral lobe
    ctx.save();
    ctx.fillStyle = '#3a6048';
    ctx.beginPath();
    ctx.moveTo(88, 12);
    ctx.quadraticCurveTo(118, 34, 116, 58);
    ctx.lineTo(88, 56);
    ctx.quadraticCurveTo(84, 30, 70, 18);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // body
    const bodyPts = [[-168, 6], [-120, -18], [-50, -28], [10, -24], [54, -14], [70, 12], [40, 30], [-20, 36], [-90, 34], [-150, 24]];
    B.path(ctx, bodyPts, true, 0.9);
    ctx.fillStyle = B.vgrad(ctx, -28, 38, [[0, '#d8e89a'], [0.3, '#9ac47a'], [0.65, '#5a8a6a'], [1, '#2e5456']]);
    ctx.fill();
    ctx.save();
    B.path(ctx, bodyPts, true, 0.9);
    ctx.clip();
    // scales
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 12; col++) {
        ctx.strokeStyle = `rgba(255,246,200,${0.16 + (col % 3) * 0.05})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(-150 + col * 18 + (row % 2) * 8, -14 + row * 14, 8, 0.2, Math.PI - 0.2);
        ctx.stroke();
      }
    }
    // wet highlight
    ctx.strokeStyle = 'rgba(255,255,230,0.6)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-150, 2);
    ctx.quadraticCurveTo(-80, -22, 20, -18);
    ctx.stroke();
    ctx.restore();
    // near hind lobe (planted)
    const lobe = (bx, by, fx, fy, sc) => {
      ctx.save();
      ctx.translate(bx, by);
      ctx.scale(sc, sc);
      ctx.beginPath();
      ctx.moveTo(-10, -8);
      ctx.quadraticCurveTo(4, 16, 26, 24);
      ctx.lineTo(46, 30);
      ctx.quadraticCurveTo(30, 34, 6, 32);
      ctx.quadraticCurveTo(-22, 24, -24, 0);
      ctx.closePath();
      ctx.fillStyle = B.vgrad(ctx, -10, 34, [[0, '#e0e8a0'], [0.5, '#8ab072'], [1, '#3a5c50']]);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,240,190,0.7)';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      // fin rays / proto-fingers
      ctx.strokeStyle = '#ffe6a8';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(20 + i * 4, 26);
        ctx.lineTo(40 + i * 5, 32 + (i % 2) * 2);
        ctx.stroke();
      }
      ctx.restore();
    };
    lobe(-72, 24, 0, 0, 0.92);
    lobe(26, 22, 0, 0, 1.1);

    // flat crocodile-like head
    const head = [[24, -22], [54, -36], [96, -42], [140, -34], [172, -20], [184, -4], [170, 8], [118, 14], [70, 18], [32, 12]];
    B.path(ctx, head, true, 0.8);
    ctx.fillStyle = B.vgrad(ctx, -42, 18, [[0, '#e8efaa'], [0.4, '#a8cc7e'], [1, '#4c7a62']]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(40,50,30,0.5)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    // mouth line
    ctx.strokeStyle = 'rgba(40,36,30,0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(178, -1);
    ctx.quadraticCurveTo(130, 8, 80, 8);
    ctx.quadraticCurveTo(54, 6, 38, 2);
    ctx.stroke();
    // raised eyes on top of head
    for (const [ex, ey, r] of [[82, -40, 10], [124, -38, 9]]) {
      ctx.fillStyle = B.rgrad(ctx, ex - 2, ey - 2, 1, ex, ey, r, [[0, '#fff6cc'], [0.5, '#ffc45a'], [1, '#7a4424']]);
      ctx.beginPath();
      ctx.arc(ex, ey - 3, r, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#33402e';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.fillStyle = '#1c1410';
      ctx.beginPath();
      ctx.arc(ex + 1, ey - 3, r * 0.4, 0, TAU);
      ctx.fill();
      B.dot(ctx, ex - 2, ey - 6, 2.2, '#ffffff', 0.95);
    }
    // nostrils
    B.dot(ctx, 168, -14, 2.6, '#2c3426', 0.8);
    B.dot(ctx, 158, -17, 2.2, '#2c3426', 0.8);
    // wet specks
    B.sparkle(ctx, 112, -34, 5, '#ffffff', 0.7);
    B.sparkle(ctx, 46, -14, 4, '#ffffff', 0.6);
    ctx.restore();
  }

  B.defScene({
    id: 'devonian',
    era: 'デボン紀',
    time: '4億1900万〜3億5900万年前',
    title: 'りくを あるきだす',
    text: 'ダンクルオステウスは、あたまに かたい よろいを きた、おおきな さかな。するどい は で えものを かみくだく。その あしもとでは、ひれを つよい あしに かえた ティクターリクが、どきどき しながら、はじめての いっぽを りくに ふみだした。りくの うえには くうきが あって、ひかりが いっぱいに ふりそそいでいる。いきものの せかいは、ぐんぐん ひろがっていくよ。',
    side: 'left',
    accent: '#9fe0a0',
    note: 'ダンクルオステウスと ティクターリク',
    draw(ctx) {
      const W = 1680, H = 1040, rnd = B.rng(4190);
      // atmosphere: golden-green river haze
      ctx.fillStyle = B.vgrad(ctx, 0, H, [[0, '#143a3a'], [0.3, '#256658'], [0.55, '#1f5f58'], [0.8, '#0c3a40'], [1, '#051e28']]);
      ctx.fillRect(0, 0, W, H);
      B.glow(ctx, 1330, 120, 520, '#ffe29a', 0.55);
      B.glow(ctx, 1330, 120, 240, '#fff6d0', 0.55);
      B.rays(ctx, 1330, -30, 1200, 9, 0.85, '#ffe9b0', 0.13, 0.045);
      // distant forest silhouettes top/right
      for (let i = 0; i < 14; i++) {
        const tx = 980 + i * 52 + (i % 3) * 18, th = 360 + (i % 4) * 70;
        ctx.strokeStyle = i % 2 ? 'rgba(20,60,52,0.75)' : 'rgba(30,78,62,0.7)';
        ctx.lineWidth = 10 - (i % 3);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(tx, 620);
        ctx.quadraticCurveTo(tx + 8, 620 - th * 0.5, tx + (i % 2 ? 14 : -10), 620 - th);
        ctx.stroke();
        // crown fronds
        for (let j = -2; j <= 2; j++) {
          C.fern(ctx, tx, 620 - th, 90 + (i % 3) * 20, -Math.PI / 2 + j * 0.45, j * 0.2, 'rgba(60,120,80,0.55)', 'rgba(140,180,100,0.4)', i * 10 + j, 0.6, 2.4);
        }
      }
      // far mist
      B.mist(ctx, 1100, 560, 520, 120, '#cfe8b0', 0.22);
      // distant fish silhouettes in the water
      for (let i = 0; i < 7; i++) {
        const fx = 180 + i * 86, fy = 300 + (i % 3) * 46 + i * 4;
        ctx.save();
        ctx.translate(fx, fy);
        ctx.scale(0.8 + (i % 3) * 0.2, 0.8 + (i % 3) * 0.2);
        ctx.globalAlpha = 0.32;
        ctx.fillStyle = '#0c3a40';
        ctx.beginPath();
        ctx.ellipse(0, 0, 30, 10, -0.1, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-26, 0);
        ctx.lineTo(-46, -10);
        ctx.lineTo(-42, 0);
        ctx.lineTo(-46, 10);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      // shimmering water light column
      B.softBlob(ctx, 760, 500, 420, 260, '#3a9a8a', 0.22, 'screen');
      B.softBlob(ctx, 420, 760, 420, 200, '#0a2c3a', 0.4, 'screen');

      // shoreline water area & bank (right)
      const bankPath = () => {
        ctx.beginPath();
        ctx.moveTo(1090, 1060);
        ctx.bezierCurveTo(1112, 880, 1150, 720, 1236, 660);
        ctx.bezierCurveTo(1320, 606, 1450, 590, 1700, 560);
        ctx.lineTo(1700, 1060);
        ctx.closePath();
      };
      // water glow at shore
      B.glow(ctx, 1210, 690, 230, '#bfe8c8', 0.2);
      bankPath();
      ctx.fillStyle = B.vgrad(ctx, 560, 1040, [[0, '#8a6c44'], [0.22, '#62482f'], [0.5, '#3a2b2c'], [0.78, '#1e1c28'], [1, '#0c1620']]);
      ctx.fill();
      // mossy top
      ctx.save();
      bankPath();
      ctx.clip();
      ctx.strokeStyle = 'rgba(160,205,110,0.62)';
      ctx.lineWidth = 30;
      ctx.beginPath();
      ctx.moveTo(1090, 1060);
      ctx.bezierCurveTo(1112, 880, 1150, 720, 1236, 660);
      ctx.bezierCurveTo(1320, 606, 1450, 590, 1700, 560);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(240,255,180,0.55)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(1118, 1040);
      ctx.bezierCurveTo(1136, 880, 1170, 724, 1244, 664);
      ctx.bezierCurveTo(1324, 610, 1450, 592, 1700, 562);
      ctx.stroke();
      // warm sunlit band just under the moss
      ctx.strokeStyle = 'rgba(255,214,140,0.28)';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(1130, 1020);
      ctx.bezierCurveTo(1150, 872, 1182, 736, 1252, 678);
      ctx.bezierCurveTo(1334, 624, 1460, 606, 1700, 578);
      ctx.stroke();
      // soil texture & pebbles
      for (let i = 0; i < 60; i++) {
        const x = 1150 + rnd() * 520, y = 660 + rnd() * 360;
        B.softBlob(ctx, x, y, 26 + rnd() * 34, 16 + rnd() * 20, i % 3 ? '#140f1c' : '#b08a5a', 0.17);
      }
      for (let i = 0; i < 16; i++) {
        const x = 1160 + rnd() * 500, y = 700 + rnd() * 300;
        ctx.fillStyle = i % 2 ? 'rgba(180,150,120,0.4)' : 'rgba(40,36,48,0.55)';
        ctx.beginPath();
        ctx.ellipse(x, y, 8 + rnd() * 12, 5 + rnd() * 6, rnd(), 0, TAU);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,226,170,0.35)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();
      // foam where the water meets the bank
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 16; i++) {
        const t = i / 15;
        const yy = 1010 - t * 300;
        const xx = 1112 - t * t * 10 + (t > 0.7 ? (t - 0.7) * 340 : 0) + (rnd() - 0.5) * 10;
        ctx.strokeStyle = `rgba(220,250,235,${0.32 - t * 0.12})`;
        ctx.lineWidth = 3.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(xx - 12, yy + 4);
        ctx.quadraticCurveTo(xx + 6, yy - 2, xx + 22, yy + 4);
        ctx.stroke();
      }
      ctx.restore();

      // shore grass & ferns on bank
      for (let i = 0; i < 9; i++) {
        const fx = 1280 + i * 46, fy = 640 - (i * 6);
        C.fern(ctx, fx, fy, 70 + (i % 3) * 26, -1.9 + (i % 3) * 0.22, 0.55, '#7ab85a', 'rgba(210,240,140,0.75)', 30 + i, 0.95, 2.6);
      }
      C.fern(ctx, 1600, 760, 190, -1.8, 0.6, '#3a8a5a', 'rgba(160,220,120,0.7)', 41, 0.95, 4);
      C.fern(ctx, 1650, 800, 170, -1.55, 0.5, '#4a9a62', 'rgba(190,240,140,0.65)', 43, 0.95, 4);
      C.fern(ctx, 1540, 700, 130, -1.95, 0.45, '#5aa85a', 'rgba(200,240,150,0.7)', 47, 0.9, 3.4);

      // ---- hero Dunkleosteus
      drawDunkleosteus(ctx, 650, 420, 1.08);

      // ---- Tiktaalik on the shoreline
      // ripples around tail
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = `rgba(210,248,240,${0.45 - i * 0.12})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(1268, 682, 70 + i * 26, 16 + i * 6, -0.08, 0, TAU);
        ctx.stroke();
      }
      // wet shadow on mud
      B.softBlob(ctx, 1340, 696, 170, 22, '#0a1420', 0.5);
      drawTiktaalik(ctx, 1330, 634, 1.04);
      // little footprints in mud
      for (let i = 0; i < 4; i++) {
        const fx = 1460 + i * 34, fy = 678 - i * 5;
        B.dot(ctx, fx, fy, 5, 'rgba(20,20,30,0.45)', 1);
        B.dot(ctx, fx + 12, fy - 4, 3, 'rgba(20,20,30,0.4)', 1);
      }

      // foreground underwater plants & rocks
      B.ridge(ctx, {
        base: 966, amp: 74, freq: 0.004, seed: 91, depth: 140,
        stops: [[0, '#1c4e56'], [0.5, '#0d2a3c'], [1, '#061420']],
        rim: 'rgba(160,240,210,0.35)', rimW: 2.2, shadow: 'rgba(0,10,20,0.5)', shadowBlur: 26, shadowY: -10,
      });
      for (let i = 0; i < 6; i++) {
        C.fern(ctx, 900 + i * 26, 1010, 140 + (i % 3) * 30, -1.75 + i * 0.06, 0.55, '#3a9a7a', 'rgba(160,240,170,0.6)', 60 + i, 0.8, 3);
      }
      // lush foreground ferns over the foot of the bank
      for (let i = 0; i < 5; i++) {
        C.fern(ctx, 1650 - i * 16, 1035, 215 + (i % 3) * 36, -Math.PI + 0.6 + i * 0.1, -0.55, '#1c5c4c', 'rgba(120,210,140,0.78)', 75 + i, 0.95, 6);
      }
      C.fern(ctx, 1340, 1038, 180, -1.28, 0.55, '#1f6250', 'rgba(130,215,150,0.75)', 82, 0.95, 5.4);
      C.fern(ctx, 1290, 1040, 140, -1.55, 0.45, '#236a54', 'rgba(140,220,155,0.7)', 86, 0.95, 4.6);
      // bubbles from Dunkleosteus
      for (let i = 0; i < 22; i++) {
        const x = 760 + rnd() * 180, y = 200 + rnd() * 280, r = 2 + rnd() * 6;
        ctx.strokeStyle = 'rgba(210,250,240,0.5)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.stroke();
        B.dot(ctx, x - r * 0.3, y - r * 0.3, r * 0.25, '#fff', 0.8);
      }
      // light shafts in water
      B.rays(ctx, 1150, 480, 760, 6, 0.85, '#ffe6b0', 0.08, 0.04);
      // drifting pollen
      for (let i = 0; i < 80; i++) {
        const x = rnd() * W, y = rnd() * 800;
        B.dot(ctx, x, y, 0.8 + rnd() * 2, i % 3 ? '#f0ffd0' : '#ffe9b0', 0.15 + rnd() * 0.4);
      }
      B.softBlob(ctx, 800, 1010, 480, 100, '#04121e', 0.35);
      B.finish(ctx, { grain: 0.23, vignette: 0.42, seed: 419 });
    },
    fx(ctx, t) {
      ctx.clearRect(0, 0, B.SW, B.SH);
      // two lobe-finned fish cruising the shallows
      for (let i = 0; i < 2; i++) {
        const a = t * (0.42 + i * 0.1) + i * 3.1;
        const fx = 1020 + Math.cos(a) * 92, fy = 545 + Math.sin(a) * 24 + Math.sin(t * 1.3 + i) * 4;
        const flip = Math.cos(a) > 0 ? 1 : -1;
        ctx.save();
        ctx.translate(fx, fy);
        ctx.scale(flip, 1);
        B.glow(ctx, 0, 0, 66, '#9fe6c0', 0.22);
        B.silFish(ctx, 0, 0, 2.1, 0.1 + Math.sin(a) * 0.08, i ? '#2f8a74' : '#3a9a7a', 0.92, t * 7 + i);
        B.dot(ctx, 36, -6, 3.6, '#ffe6a0', 0.95);
        B.dot(ctx, 36, -6, 1.7, '#1c1410', 0.95);
        ctx.restore();
        for (let j = 1; j <= 2; j++) B.dot(ctx, fx - flip * (44 + j * 9), fy - 8 - j * 5, 2.2 - j * 0.4, '#d8f8f0', 0.4);
      }
      // a small early winged insect hovering by the bank
      {
        const mx = 1200 + Math.sin(t * 1.1) * 34, my = 470 + Math.cos(t * 1.6) * 14;
        ctx.save();
        ctx.translate(mx, my);
        ctx.rotate(Math.sin(t * 0.9) * 0.15);
        B.glow(ctx, 0, 0, 22, '#ffe6a0', 0.35);
        const fl = Math.sin(t * 30) * 0.5;
        ctx.fillStyle = 'rgba(235,250,255,0.62)';
        for (const sd of [-1, 1]) {
          ctx.save();
          ctx.rotate(sd * 0.45 + fl * sd * 0.3);
          ctx.beginPath();
          ctx.ellipse(0, -7 * sd, 12, 4, 0, 0, TAU);
          ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = '#3a7a62';
        ctx.beginPath();
        ctx.ellipse(0, 0, 2.6, 9, 0, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = '#5aa88a';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, 7);
        ctx.quadraticCurveTo(8, 16, 4, 24);
        ctx.stroke();
        ctx.restore();
      }
      // ripples spreading from Tiktaalik's tail
      for (let k = 0; k < 2; k++) {
        const q = (t * 0.4 + k * 0.5) % 1;
        ctx.strokeStyle = `rgba(220,250,240,${(1 - q) * 0.5})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(1268, 686, 60 + q * 70, 14 + q * 16, -0.08, 0, TAU);
        ctx.stroke();
      }
      // fish school drifting
      ctx.save();
      for (let i = 0; i < 11; i++) {
        const ph = (t * 0.035 + i * 0.091) % 1;
        const x = -60 + ph * 1900;
        const y = 250 + Math.sin(i * 1.9 + t * 0.8) * 34 + i * 5;
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(0.6 + (i % 3) * 0.2, 0.6 + (i % 3) * 0.2);
        ctx.globalAlpha = 0.4 * Math.sin(ph * Math.PI);
        ctx.fillStyle = '#0c3a40';
        ctx.beginPath();
        ctx.ellipse(0, 0, 26, 9, 0, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-22, 0);
        ctx.lineTo(-40, -9);
        ctx.lineTo(-36, 0);
        ctx.lineTo(-40, 9);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
      // bubbles rising near fish
      for (let i = 0; i < 18; i++) {
        const ph = (t * (0.05 + (i % 3) * 0.015) + i * 0.17) % 1;
        const x = 720 + ((i * 71) % 220) + Math.sin(t * 1.4 + i * 2.1) * 10;
        const y = 560 - ph * 440;
        ctx.strokeStyle = `rgba(220,250,240,${Math.sin(ph * Math.PI) * 0.5})`;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(x, y, 2 + (i % 3) * 1.6, 0, TAU);
        ctx.stroke();
      }
      // shimmering rays
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 3; k++) {
        ctx.fillStyle = `rgba(255,232,170,${0.03 + 0.025 * Math.sin(t * 0.5 + k * 1.6)})`;
        const x0 = 1220 + k * 90;
        ctx.beginPath();
        ctx.moveTo(x0, 0);
        ctx.lineTo(x0 + 70, 0);
        ctx.lineTo(x0 - 420, 900);
        ctx.lineTo(x0 - 560, 900);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      // fireflies / pollen motes
      for (let i = 0; i < 30; i++) {
        const x = 900 + ((i * 131) % 760) + Math.sin(t * 0.5 + i * 1.7) * 24;
        const y = 80 + ((i * 97 - t * (9 + (i % 3) * 4)) % 640 + 640) % 640;
        const tw = 0.5 + 0.5 * Math.sin(t * 1.5 + i * 2.3);
        B.glow(ctx, x, y, 9 + (i % 3) * 4, '#f0ffb0', 0.12 + tw * 0.22);
        B.dot(ctx, x, y, 1.2 + (i % 2) * 0.6, '#ffffe0', 0.25 + tw * 0.55);
      }
      // sun glow pulse
      B.glow(ctx, 1330, 120, 240 + Math.sin(t * 0.8) * 30, '#ffe6a8', 0.1);
      // Droplet glints
      const p = 0.5 + 0.5 * Math.sin(t * 1.7);
      B.sparkle(ctx, 1420, 600, 4 + p * 4, '#f4ffd8', 0.35 + p * 0.5);
    },
  });


  B.defScene({
    id: 'devonian-ext',
    era: 'デボン紀末の 大量絶滅',
    time: '約3億7200万年前',
    title: 'しずんでいく さんごの うみ',
    text: 'ちきゅうの きこうが かわり、さんその すくない みずが うみに ひろがっていった。さんそが ないと、いきものが いきを することが できない。さんごの いえは いろを うしない、よろいを きた さかなたちも すがたを けしていく。でも、いきのこった ちいさな いきものたちが、つぎの じだいを しずかに まっていたよ。',
    side: 'left',
    accent: '#b48aff',
    note: 'ビッグファイブ ② デボン紀末',
    draw(ctx) {
      const W = 1680, H = 1040, WL = 330, rnd = B.rng(3720);
      // dusk sky
      ctx.fillStyle = B.vgrad(ctx, 0, WL, [[0, '#100a2c'], [0.4, '#34164e'], [0.75, '#7a2e5e'], [0.92, '#c4606a'], [1, '#e8947a']]);
      ctx.fillRect(0, 0, W, WL);
      B.stars(ctx, rnd, 0, 0, W, 170, 90, { maxR: 1.3, alpha: 0.55, sparkle: 0.03 });
      // low dying sun on right
      B.glow(ctx, 1300, 290, 320, '#ff9a8a', 0.4);
      ctx.fillStyle = B.rgrad(ctx, 1290, 280, 2, 1300, 290, 56, [[0, '#fff2d8'], [0.6, '#ffb490'], [1, '#d8606a']]);
      ctx.beginPath();
      ctx.arc(1300, 290, 56, 0, TAU);
      ctx.fill();
      // sea
      ctx.fillStyle = B.vgrad(ctx, WL, H, [[0, '#3a2e76'], [0.22, '#22205e'], [0.55, '#12123e'], [1, '#04061a']]);
      ctx.fillRect(0, WL, W, H - WL);
      for (let i = 0; i < 44; i++) {
        const x = rnd() * W, w = 26 + rnd() * 110, y = WL + 4 + rnd() * 16;
        ctx.strokeStyle = `rgba(255,180,170,${0.1 + rnd() * 0.22})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + w, y);
        ctx.stroke();
      }
      B.rays(ctx, 1300, WL - 80, 620, 6, 0.55, '#ffb8c8', 0.12, 0.045);
      B.glow(ctx, 1200, 980, 520, '#2a6a5a', 0.18, 'screen');
      // far seabed
      B.ridge(ctx, { base: 840, amp: 74, freq: 0.003, seed: 71, depth: 220, stops: [[0, '#3a346e'], [0.4, '#211c4a'], [1, '#08081e']], rim: 'rgba(190,160,255,0.25)', rimW: 2 });
      // bleached dead coral reef
      const deadCoral = (x, y, h, seed) => {
        const r = B.rng(seed);
        ctx.save();
        B.glow(ctx, x, y - h * 0.55, h * 0.9, '#b8a0e8', 0.16);
        const branch = (bx, by, ang, len, w, depth) => {
          const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len;
          ctx.strokeStyle = depth > 1 ? 'rgba(226,218,244,0.72)' : 'rgba(250,246,255,0.85)';
          ctx.lineWidth = w;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.quadraticCurveTo(bx + Math.cos(ang + 0.2) * len * 0.5, by + Math.sin(ang + 0.2) * len * 0.5, ex, ey);
          ctx.stroke();
          if (depth > 0) {
            const n = 2 + (r() < 0.3 ? 1 : 0);
            for (let k = 0; k < n; k++) branch(ex, ey, ang + (r() - 0.5) * 1.1, len * (0.62 + r() * 0.16), Math.max(2.2, w * 0.66), depth - 1);
          }
        };
        branch(x, y, -Math.PI / 2 + (r() - 0.5) * 0.3, h * 0.42, Math.max(5, h * 0.07), 3);
        if (h > 150) branch(x - h * 0.05, y, -Math.PI / 2 - 0.5, h * 0.3, Math.max(4, h * 0.055), 2);
        if (h > 190) branch(x + h * 0.05, y, -Math.PI / 2 + 0.5, h * 0.3, Math.max(4, h * 0.055), 2);
        ctx.restore();
      };
      deadCoral(1120, 856, 250, 12);
      deadCoral(1300, 868, 180, 23);
      deadCoral(1460, 850, 290, 31);
      deadCoral(1600, 876, 190, 47);
      deadCoral(900, 872, 140, 53);
      deadCoral(760, 880, 110, 67);
      B.ridge(ctx, { base: 900, amp: 46, freq: 0.006, seed: 19, depth: 160, stops: [[0, '#2a265a'], [0.45, '#18153a'], [1, '#070618']], rim: 'rgba(200,170,240,0.3)', rimW: 2 });
      // dead armored fish sinking in the haze
      ctx.save();
      ctx.translate(1040, 520);
      ctx.rotate(-0.35);
      ctx.globalAlpha = 0.32;
      ctx.fillStyle = '#0c0a24';
      ctx.beginPath();
      ctx.moveTo(-150, 0);
      ctx.quadraticCurveTo(-70, -60, 60, -42);
      ctx.quadraticCurveTo(110, -30, 140, 0);
      ctx.quadraticCurveTo(110, 30, 60, 42);
      ctx.quadraticCurveTo(-70, 60, -150, 0);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(130, 0);
      ctx.lineTo(210, -46);
      ctx.lineTo(196, 0);
      ctx.lineTo(210, 46);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      // foreground rubble
      B.ridge(ctx, { base: 948, amp: 40, freq: 0.005, seed: 83, depth: 140, stops: [[0, '#211e48'], [0.5, '#12102c'], [1, '#050412']], rim: 'rgba(170,150,220,0.22)', rimW: 2 });
      B.finish(ctx, { grain: 0.24, vignette: 0.46, seed: 372 });
    },
    fx(ctx, t) {
      ctx.clearRect(0, 0, B.SW, B.SH);
      // oxygen-poor dark water creeping upward over the reef
      const tideTop = 690 + Math.sin(t * 0.3) * 24;
      ctx.save();
      const tideG = ctx.createLinearGradient(0, tideTop - 80, 0, B.SH);
      tideG.addColorStop(0, 'rgba(8,10,30,0)');
      tideG.addColorStop(0.22, 'rgba(8,10,30,0.5)');
      tideG.addColorStop(0.62, 'rgba(6,22,24,0.66)');
      tideG.addColorStop(1, 'rgba(2,6,12,0.86)');
      ctx.fillStyle = tideG;
      ctx.beginPath();
      ctx.moveTo(0, B.SH);
      for (let x = 0; x <= B.SW; x += 40) {
        ctx.lineTo(x, tideTop + Math.sin(x * 0.006 + t * 0.5) * 18 + Math.sin(x * 0.015 - t * 0.7) * 8);
      }
      ctx.lineTo(B.SW, B.SH);
      ctx.closePath();
      ctx.fill();
      // sickly shimmer at the anoxic boundary
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(90,200,170,${0.14 + 0.06 * Math.sin(t * 0.8)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = 0; x <= B.SW; x += 40) {
        const y = tideTop + Math.sin(x * 0.006 + t * 0.5) * 18 + Math.sin(x * 0.015 - t * 0.7) * 8;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
      for (let k = 0; k < 5; k++) {
        const bx = ((k * 360 + Math.sin(t * 0.18 + k) * 80) % (B.SW + 300)) - 150;
        const by = 990 - k * 24 + Math.sin(t * 0.3 + k * 1.7) * 20;
        B.softBlob(ctx, bx, by, 300, 100, '#06041a', 0.36 + 0.08 * Math.sin(t * 0.4 + k));
        B.softBlob(ctx, bx + 80, by - 30, 180, 60, '#2a8a7a', 0.1 + 0.05 * Math.sin(t * 0.6 + k * 2), 'lighter');
      }
      // bubbles rising
      for (let i = 0; i < 46; i++) {
        const sp = 26 + (i % 5) * 14;
        const x = 700 + ((i * 61) % 940) + Math.sin(t * 0.8 + i * 1.7) * 12;
        const y = ((i * 113 - t * sp) % (B.SH - 340) + (B.SH - 340)) % (B.SH - 340) + 340;
        const r = 1.6 + (i % 4) * 1.1;
        const a = 0.18 + 0.22 * Math.sin(t * 1.2 + i);
        ctx.strokeStyle = `rgba(200,230,255,${a})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.stroke();
      }
      // drifting marine snow
      for (let i = 0; i < 60; i++) {
        const x = ((i * 149 + Math.sin(t * 0.3 + i) * 30) % B.SW + B.SW) % B.SW;
        const y = ((i * 83 + t * (10 + (i % 4) * 5)) % (B.SH - 330)) + 330;
        B.dot(ctx, x, y, 0.8 + (i % 3) * 0.6, i % 4 ? '#cfd8ff' : '#9affe0', 0.18 + 0.2 * Math.sin(t * 1.1 + i));
      }
      // sinking silhouettes
      for (let i = 0; i < 3; i++) {
        const ph = (t * 0.045 + i * 0.37) % 1;
        const x = 980 + i * 220 - ph * 160;
        const y = 420 + ph * 420;
        const a = Math.sin(ph * Math.PI) * 0.42;
        B.silFish(ctx, x, y, 1.5 - i * 0.3, 0.55 + Math.sin(t * 0.4 + i) * 0.08, '#08061e', a, t * 2 + i);
      }
      // pulsing sickly glow on the reef
      B.glow(ctx, 1300, 700, 300 + Math.sin(t * 0.6) * 40, '#a88aff', 0.07);
      // light shafts fading in and out
      B.rays(ctx, 1300, 250, 600, 5, 0.5, '#ffb8c8', 0.05 + 0.03 * Math.sin(t * 0.5), 0.05);
      // faint drifting spores
      for (let i = 0; i < 26; i++) {
        const x = (i * 197 + Math.sin(t * 0.35 + i * 1.3) * 44) % B.SW;
        const y = 380 + ((i * 127 + t * (8 + (i % 3) * 4)) % 520);
        const tw = 0.5 + 0.5 * Math.sin(t * 1.2 + i * 2.1);
        B.glow(ctx, x, y, 8 + (i % 3) * 4, '#b48aff', 0.18 + tw * 0.16);
        B.dot(ctx, x, y, 1 + (i % 2) * 0.5, '#e6d8ff', 0.25 + tw * 0.35);
      }
    },
  });
})();
