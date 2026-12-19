/* Carboniferous, Permian, Triassic, Jurassic. */
(function () {
  const B = window.B;
  const TAU = Math.PI * 2;
  const C = B.creatures;

  /* ======================================================= S9 CARBONIFEROUS */
  C.scaleTree = function (ctx, x, baseY, topY, w, lean, pal, seed) {
    const rnd = B.rng(seed || 3);
    const h = baseY - topY;
    const topX = x + lean;
    const ptAt = (t) => {
      // t 0 base .. 1 top
      const cx = B.lerp(x, topX, t) + Math.sin(t * 2.4 + seed) * w * 0.18;
      return [cx, B.lerp(baseY, topY, t)];
    };
    const wAt = (t) => w * (1 - t * 0.42) * (1 + 0.12 * Math.sin(t * 9 + seed));
    // roots
    ctx.save();
    for (let i = 0; i < 5; i++) {
      const side = i < 2 ? -1 : 1;
      const ex = x + side * (w * 1.5 + rnd() * w * 1.4), ey = baseY + 14 + rnd() * 18;
      ctx.strokeStyle = pal.root || pal.dark;
      ctx.lineWidth = w * 0.28;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + side * w * 0.2, baseY - 10);
      ctx.quadraticCurveTo(x + side * w * 0.9, baseY + 4, ex, ey);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,230,160,0.22)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + side * w * 0.2, baseY - 14);
      ctx.quadraticCurveTo(x + side * w * 0.9, baseY, ex, ey - 6);
      ctx.stroke();
    }
    // silhouette
    const N = 26;
    const L = [], R = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const p = ptAt(t), hw = wAt(t) / 2;
      L.push([p[0] - hw, p[1]]);
      R.push([p[0] + hw, p[1]]);
    }
    ctx.beginPath();
    ctx.moveTo(L[0][0], L[0][1]);
    for (let i = 1; i <= N; i++) ctx.lineTo(L[i][0], L[i][1]);
    for (let i = N; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
    ctx.closePath();
    const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2 + lean, 0);
    g.addColorStop(0, pal.dark);
    g.addColorStop(0.55, pal.mid);
    g.addColorStop(0.88, pal.lit);
    g.addColorStop(1, pal.rim);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.save();
    ctx.clip();
    // diamond leaf-scar pattern
    const rows = Math.floor(h / (w * 0.34));
    for (let r = 0; r < rows; r++) {
      const t = (r + 0.5) / rows;
      const p = ptAt(t), hw = wAt(t) / 2;
      ctx.strokeStyle = r % 2 ? 'rgba(6,20,18,0.38)' : 'rgba(255,236,180,0.13)';
      ctx.lineWidth = 2.4;
      const step = w * 0.28;
      for (let k = -Math.ceil(hw / step) - 1; k <= Math.ceil(hw / step) + 1; k++) {
        const cx = p[0] + k * step + (r % 2) * step * 0.5;
        ctx.beginPath();
        ctx.moveTo(cx, p[1] - w * 0.17);
        ctx.lineTo(cx + step * 0.46, p[1]);
        ctx.lineTo(cx, p[1] + w * 0.17);
        ctx.lineTo(cx - step * 0.46, p[1]);
        ctx.closePath();
        ctx.stroke();
      }
    }
    // rim light strip
    ctx.strokeStyle = 'rgba(255,238,180,0.5)';
    ctx.lineWidth = w * 0.12;
    ctx.beginPath();
    ctx.moveTo(R[0][0] - w * 0.08, R[0][1]);
    for (let i = 1; i <= N; i++) ctx.lineTo(R[i][0] - w * 0.1, R[i][1]);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
    return ptAt(1);
  };

  C.cycad = function (ctx, x, y, s, pal, seed, flip) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale((flip ? -1 : 1) * s, s);
    // trunk
    ctx.fillStyle = B.vgrad(ctx, -60, 0, [[0, pal.trunkA], [1, pal.trunkB]]);
    ctx.beginPath();
    ctx.moveTo(-15, 4);
    ctx.quadraticCurveTo(-12, -34, -9, -58);
    ctx.lineTo(9, -58);
    ctx.quadraticCurveTo(12, -34, 15, 4);
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = 'rgba(20,20,20,0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-13 + i, -10 - i * 10);
      ctx.quadraticCurveTo(0, -6 - i * 10, 13 - i, -10 - i * 10);
      ctx.stroke();
    }
    // crown fronds
    const n = 11;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI * 1.02 + (i / (n - 1)) * Math.PI * 1.04 + (flip ? 0 : 0);
      const l = 92 + (i % 3) * 14;
      const bend = (i < n / 2 ? -1 : 1) * 0.55;
      C.fern(ctx, 0, -58, l, a, bend, pal.leafA, pal.leafB, (seed || 1) * 13 + i, 0.95, 3.4);
    }
    ctx.restore();
  };

  C.horsetail = function (ctx, x, y, h, lean, col, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha === undefined ? 1 : alpha;
    ctx.strokeStyle = col;
    ctx.lineWidth = 4.4;
    ctx.lineCap = 'round';
    const tx = x + lean, ty = y - h;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + lean * 0.3, y - h * 0.5, tx, ty);
    ctx.stroke();
    const nodes = Math.floor(h / 34);
    for (let i = 1; i <= nodes; i++) {
      const t = i / (nodes + 1);
      const px = B.lerp(x, tx, t) + Math.sin(t * Math.PI) * lean * 0.16, py = y - h * t;
      ctx.strokeStyle = 'rgba(20,40,30,0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px - 4, py);
      ctx.lineTo(px + 4, py);
      ctx.stroke();
      const wl = 22 * (1 - t * 0.5);
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.8;
      for (let j = -2; j <= 2; j++) {
        const a = -Math.PI / 2 + j * 0.42;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + Math.cos(a) * wl, py + Math.sin(a) * wl * 0.85 + 4);
        ctx.stroke();
      }
    }
    ctx.restore();
  };

  C.mushroom = function (ctx, x, y, s, color, glow) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    B.glow(ctx, 0, -10, 46, glow, 0.45);
    ctx.fillStyle = 'rgba(230,240,220,0.85)';
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.quadraticCurveTo(-6, -14, -3, -22);
    ctx.lineTo(3, -22);
    ctx.quadraticCurveTo(6, -14, 4, 0);
    ctx.closePath();
    ctx.fill();
    const g = B.vgrad(ctx, -40, -18, [[0, color], [1, 'rgba(255,255,255,0.5)']]);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-22, -20);
    ctx.bezierCurveTo(-22, -44, 22, -44, 22, -20);
    ctx.quadraticCurveTo(0, -14, -22, -20);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    for (const [dx, dy] of [[-8, -28], [4, -33], [10, -25], [-2, -24]]) B.dot(ctx, dx, dy, 1.8, 'rgba(255,255,255,0.85)', 0.9);
    ctx.restore();
  };

  function drawMeganeuraBody(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    // legs
    ctx.strokeStyle = '#1c4a44';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      for (const sd of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(-14 + i * 9, 6);
        ctx.quadraticCurveTo(-20 + i * 9, 26, -34 + i * 12, 34 + (sd > 0 ? 0 : 6));
        ctx.stroke();
      }
    }
    // long segmented abdomen (to the right)
    const segs = 11;
    for (let i = segs - 1; i >= 0; i--) {
      const t = i / (segs - 1);
      const ax = 26 + t * 168;
      const ay = 2 + Math.sin(t * 2.2) * 10 + t * 16;
      const r = 12 * (1 - t * 0.62);
      B.glow(ctx, ax, ay, r * 2.4, i % 2 ? '#7fe6d0' : '#ffd27a', 0.2);
      ctx.fillStyle = B.rgrad(ctx, ax - r * 0.3, ay - r * 0.4, 1, ax, ay, r * 1.2, [[0, '#d8fff0'], [0.4, i % 2 ? '#4ab8b0' : '#e8b45a'], [1, '#143e4a']]);
      ctx.beginPath();
      ctx.ellipse(ax, ay, r * 1.15, r, 0.15, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(10,36,44,0.65)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,240,190,0.6)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(ax, ay - 1, r * 0.7, r * 0.44, 0.15, Math.PI * 1.05, Math.PI * 1.85);
      ctx.stroke();
    }
    // thorax
    ctx.fillStyle = B.rgrad(ctx, -12, -10, 2, 0, 0, 30, [[0, '#e8ffd0'], [0.35, '#6ab89a'], [0.8, '#266a68'], [1, '#103a44']]);
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 20, -0.1, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,235,170,0.75)';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    // head with huge eyes
    B.glow(ctx, -48, 4, 46, '#ffd27a', 0.35);
    ctx.fillStyle = '#25656a';
    ctx.beginPath();
    ctx.ellipse(-44, 4, 18, 16, 0, 0, TAU);
    ctx.fill();
    for (const [ex, ey, r] of [[-56, -6, 14], [-42, 2, 15]]) {
      ctx.fillStyle = B.rgrad(ctx, ex - 4, ey - 4, 1, ex, ey, r, [[0, '#fffbe0'], [0.4, '#ffd062'], [0.8, '#e06a4a'], [1, '#6a2a2a']]);
      ctx.beginPath();
      ctx.arc(ex, ey, r, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#1c3038';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      B.dot(ctx, ex - 4, ey - 5, 3.4, '#ffffff', 0.92);
    }
    // antennae
    ctx.strokeStyle = '#1c4a44';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-56, -8);
    ctx.quadraticCurveTo(-74, -28, -86, -24);
    ctx.stroke();
    ctx.restore();
  }

  function drawAnomaloWing(ctx, px, py, ang, len, wid, t, phase) {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(ang + Math.sin(t * 7 + phase) * 0.055);
    // wing extends along +x
    const g = ctx.createLinearGradient(0, -wid, len, 0);
    g.addColorStop(0, 'rgba(130,230,220,0.55)');
    g.addColorStop(0.45, 'rgba(255,190,225,0.42)');
    g.addColorStop(1, 'rgba(255,232,150,0.52)');
    B.glow(ctx, len * 0.6, 0, len * 0.5, '#bfefff', 0.16);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -wid * 0.16);
    ctx.bezierCurveTo(len * 0.25, -wid * 1.1, len * 0.78, -wid * 0.85, len, 0);
    ctx.bezierCurveTo(len * 0.78, wid * 0.72, len * 0.25, wid * 0.9, 0, wid * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,70,72,0.85)';
    ctx.lineWidth = 3;
    ctx.stroke();
    // veins
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, -wid * 0.16);
    ctx.bezierCurveTo(len * 0.25, -wid * 1.1, len * 0.78, -wid * 0.85, len, 0);
    ctx.bezierCurveTo(len * 0.78, wid * 0.72, len * 0.25, wid * 0.9, 0, wid * 0.16);
    ctx.closePath();
    ctx.clip();
    ctx.strokeStyle = 'rgba(14,58,62,0.55)';
    ctx.lineWidth = 1.8;
    // leading vein
    ctx.beginPath();
    ctx.moveTo(0, -wid * 0.12);
    ctx.bezierCurveTo(len * 0.3, -wid * 0.72, len * 0.78, -wid * 0.56, len * 0.97, -wid * 0.02);
    ctx.stroke();
    ctx.lineWidth = 1.3;
    for (let i = 1; i < 15; i++) {
      const u = i / 15;
      const x0 = len * u;
      ctx.beginPath();
      ctx.moveTo(x0, -wid * (0.85 - Math.abs(u - 0.5) * 0.25) * Math.sin(Math.PI * Math.min(1, u * 1.1)));
      ctx.quadraticCurveTo(x0 + len * 0.035, 0, x0 - len * 0.01, wid * 0.6 * Math.sin(Math.PI * Math.min(1, u * 1.05)));
      ctx.stroke();
    }
    // shimmering wing highlight
    ctx.strokeStyle = 'rgba(255,255,240,0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(len * 0.1, -wid * 0.35);
    ctx.quadraticCurveTo(len * 0.5, -wid * 0.62, len * 0.86, -wid * 0.14);
    ctx.stroke();
    ctx.restore();
    // pterostigma
    B.dot(ctx, len * 0.72, -wid * 0.38, 4, '#ffe9a8', 0.95);
    ctx.restore();
  }

  B.defScene({
    id: 'carboniferous',
    era: '石炭紀',
    time: '3億5900万〜2億9900万年前',
    title: 'おおきな もりの おと',
    text: 'しげみの もりは、しんと くらい。でも みあげると、メガネウラが ひらひら、おおきな トンボの はねが きんいろの ひかりを うけている。おちばの うえを あるくのは、アースロプレウラ。ながい からだに たくさんの あしが、さらさら うごいていた。この じだいの もりは、いまより ずっと あつくて、くうきの なかに たくさんの さんそが あったんだ。だから、むしも こんなに おおきく なれたんだね。',
    side: 'left',
    accent: '#ffe08a',
    note: 'メガネウラと アースロプレウラ',
    draw(ctx) {
      const W = 1680, H = 1040, rnd = B.rng(3590);
      ctx.fillStyle = B.vgrad(ctx, 0, H, [[0, '#04191a'], [0.3, '#0b352a'], [0.6, '#155038'], [0.85, '#0b2e26'], [1, '#04161a']]);
      ctx.fillRect(0, 0, W, H);
      // golden light clearing behind trees
      B.glow(ctx, 1160, 300, 560, '#ffe89a', 0.5);
      B.glow(ctx, 1160, 260, 260, '#fff6d0', 0.55);
      // far mist layers / distant trees
      B.ridge(ctx, {
        base: 660, amp: 130, freq: 0.004, seed: 5, depth: 300,
        stops: [[0, 'rgba(120,190,150,0.5)'], [0.4, '#1e5a42'], [1, '#0a3028']],
        rim: 'rgba(240,255,190,0.35)', rimW: 2, shadow: 'rgba(0,20,16,0.4)', shadowBlur: 26, shadowY: -10,
      });
      for (let i = 0; i < 10; i++) {
        const tx = 60 + i * 170 + (i % 3) * 26;
        ctx.fillStyle = `rgba(18,72,54,${0.35 + (i % 3) * 0.08})`;
        ctx.beginPath();
        ctx.moveTo(tx - 12, 720);
        ctx.lineTo(tx - 7, 60);
        ctx.lineTo(tx + 7, 60);
        ctx.lineTo(tx + 12, 720);
        ctx.closePath();
        ctx.fill();
        // far crown
        for (let j = -2; j <= 2; j++) {
          C.fern(ctx, tx, 80 + (i % 3) * 20, 80, j * 0.5 + Math.PI / 2, j * 0.3, 'rgba(30,96,70,0.6)', 'rgba(120,170,110,0.4)', i * 7 + j, 0.5, 2);
        }
      }
      // deep mist
      B.mist(ctx, 500, 640, 520, 140, '#bfe8b0', 0.22, 'screen');
      B.mist(ctx, 1250, 600, 480, 130, '#ffe9a8', 0.2, 'screen');

      // giant scale trees
      const trunkPal = { dark: '#0c2a24', mid: '#1e4c3a', lit: '#3f7a4c', rim: 'rgba(255,232,160,0.75)', root: '#102c28' };
      C.scaleTree(ctx, 395, 880, -40, 66, -14, trunkPal, 3);
      C.scaleTree(ctx, 900, 870, -50, 98, 20, trunkPal, 7);
      C.scaleTree(ctx, 1300, 900, 120, 116, -8, trunkPal, 11);
      C.scaleTree(ctx, 1590, 890, -40, 80, 18, trunkPal, 15);
      // crown fronds at top of visible trunk 1300
      for (let i = 0; i < 8; i++) {
        C.fern(ctx, 1292, 150, 150 + (i % 3) * 30, Math.PI + (i / 7) * Math.PI, (i - 3.5) * 0.12, 'rgba(40,110,72,0.85)', 'rgba(190,230,130,0.6)', 30 + i, 0.85, 4);
      }
      // arching giant ferns
      for (let i = 0; i < 6; i++) {
        C.fern(ctx, 960, 760, 330 + (i % 3) * 40, -2.05 + i * 0.16, 0.6, '#2f8a5a', 'rgba(190,240,140,0.8)', 50 + i, 0.92, 6);
      }
      for (let i = 0; i < 5; i++) {
        C.fern(ctx, 1180, 800, 250 + i * 24, -1.1 - i * 0.13, -0.55, '#3a9a62', 'rgba(210,245,150,0.78)', 70 + i, 0.9, 5);
      }
      // forest floor
      B.ridge(ctx, {
        base: 848, amp: 90, freq: 0.0038, seed: 23, depth: 200,
        stops: [[0, '#1e5a40'], [0.45, '#0e3a2e'], [1, '#041a1c']],
        rim: 'rgba(220,250,170,0.4)', rimW: 2.4, shadow: 'rgba(0,10,10,0.5)', shadowBlur: 28, shadowY: -12,
      });
      // tiny distant trees & puddles on floor
      for (const [px, py, w] of [[700, 880, 120], [1180, 900, 90], [430, 840, 80]]) {
        B.softBlob(ctx, px, py, w, 22, '#ffe9a0', 0.25, 'screen');
      }
      // giant horsetails (Calamites) at the clearing's edge
      for (const [hx, hy, hh, ln, col] of [[826, 882, 250, -14, '#2f7a54'], [858, 884, 300, 10, '#3a8a5e'], [892, 884, 230, -8, '#39925f'], [922, 884, 280, 16, '#2f7a54'], [950, 884, 190, -12, '#4a9a68']]) {
        C.horsetail(ctx, hx, hy, hh, ln, col, 0.95);
      }

      // ---- Meganeura body (wings are drawn in FX)
      drawMeganeuraBody(ctx, 1222, 336, 1.16);

      // ---- fallen mossy log with Arthropleura (lower right)
      const logPts = [[1040, 790], [1120, 742], [1300, 722], [1500, 728], [1660, 760], [1680, 830], [1500, 812], [1300, 808], [1120, 826], [1050, 836]];
      B.fillPath(ctx, logPts, B.vgrad(ctx, 720, 840, [[0, '#4a7a4a'], [0.4, '#2a4a36'], [1, '#10241e']]), { stroke: 'rgba(220,250,170,0.35)', lw: 2.4 });
      // moss patches
      for (let i = 0; i < 9; i++) {
        B.softBlob(ctx, 1100 + i * 60, 748 + (i % 3) * 10, 34, 15, '#9fd05a', 0.4);
      }
      // Arthropleura
      ctx.save();
      const ax0 = 1128, ay0 = 752;
      // legs
      ctx.strokeStyle = '#c88a4a';
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      for (let i = 0; i < 22; i++) {
        const t = i / 21;
        const lx = 1140 + t * 372;
        const ly = 776 - Math.sin(t * Math.PI) * 22 + t * 8;
        ctx.beginPath();
        ctx.moveTo(lx, ly + 10);
        ctx.quadraticCurveTo(lx - 6, ly + 26, lx - 14, ly + 34 + (i % 2) * 4);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,236,180,0.5)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(lx, ly + 12);
        ctx.quadraticCurveTo(lx - 6, ly + 26, lx - 14, ly + 32 + (i % 2) * 4);
        ctx.stroke();
        ctx.strokeStyle = '#c88a4a';
        ctx.lineWidth = 4.2;
      }
      // antennae
      ctx.strokeStyle = '#e0a060';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(1118, 760);
      ctx.quadraticCurveTo(1086, 738, 1070, 750);
      ctx.moveTo(1116, 768);
      ctx.quadraticCurveTo(1076, 764, 1062, 782);
      ctx.stroke();
      // body plates
      for (let i = 0; i < 17; i++) {
        const t = i / 16;
        const px = 1114 + t * 398;
        const py = 770 - Math.sin(t * Math.PI) * 22 + t * 6;
        const w = 22 - (i === 0 || i === 16 ? 6 : 0);
        const rot = -0.1 + t * 0.14;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(rot);
        B.glow(ctx, 0, -4, 34, '#ffd27a', 0.12);
        const g = B.vgrad(ctx, -24, 16, [[0, '#e8c878'], [0.28, '#8a9a4a'], [0.7, '#3a5a3a'], [1, '#152a24']]);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(-w, -20);
        ctx.quadraticCurveTo(0, -34, w, -20);
        ctx.quadraticCurveTo(w + 8, -4, w, 16);
        ctx.quadraticCurveTo(0, 26, -w, 16);
        ctx.quadraticCurveTo(-w - 8, -4, -w, -20);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(10,26,22,0.65)';
        ctx.lineWidth = 2.4;
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,244,196,0.7)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-w + 3, -16);
        ctx.quadraticCurveTo(0, -29, w - 3, -16);
        ctx.stroke();
        ctx.restore();
      }
      // head
      ctx.fillStyle = B.rgrad(ctx, 1106, 756, 2, 1118, 766, 22, [[0, '#ffe0a0'], [0.5, '#a87a4a'], [1, '#3a3028']]);
      ctx.beginPath();
      ctx.ellipse(1116, 764, 20, 16, -0.15, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,240,190,0.7)';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      B.dot(ctx, 1108, 758, 3.4, '#fffbe0', 0.95);
      B.dot(ctx, 1108, 758, 1.6, '#1c1410', 0.95);
      ctx.restore();

      // glowing mushrooms
      const mus = [[985, 828, 1.1, '#5fe6d8', '#5fe6d8'], [1012, 846, 0.8, '#ffe08a', '#ffe08a'], [1026, 824, 0.65, '#5fe6d8', '#5fe6d8'], [1640, 846, 0.95, '#5fe6d8', '#5fe6d8'], [1610, 862, 0.7, '#ffd27a', '#ffd27a'], [900, 836, 0.7, '#ffd27a', '#ffd27a']];
      for (const m of mus) C.mushroom(ctx, m[0], m[1], m[2], m[3], m[4]);

      // foreground dark ferns framing corners
      for (let i = 0; i < 6; i++) {
        C.fern(ctx, 40 + i * 14, 1050, 240 + (i % 3) * 50, -1.05 - i * 0.09, 0.5, '#0a2a24', 'rgba(30,80,60,0.8)', 80 + i, 0.95, 6);
      }
      for (let i = 0; i < 4; i++) {
        C.fern(ctx, 1660 - i * 12, 1050, 200 + (i % 2) * 60, -Math.PI + 0.65 + i * 0.1, -0.5, '#081f1c', 'rgba(26,66,50,0.8)', 90 + i, 0.95, 6);
      }
      // light rays
      B.rays(ctx, 1180, -60, 1100, 8, 0.8, '#fff0b0', 0.12, 0.045);
      // dust & spores
      for (let i = 0; i < 110; i++) {
        const x = rnd() * W, y = rnd() * 860;
        B.dot(ctx, x, y, 0.8 + rnd() * 2.4, i % 3 ? '#fff0b0' : '#b8ffd8', 0.15 + rnd() * 0.5);
      }
      B.softBlob(ctx, 900, 1000, 520, 120, '#04151a', 0.4);
      B.finish(ctx, { grain: 0.24, vignette: 0.45, seed: 359 });
    },
    fx(ctx, t) {
      ctx.clearRect(0, 0, B.SW, B.SH);
      // a second, smaller Meganeura dancing through the left clearing
      {
        const m2x = 360 + Math.sin(t * 0.23) * 170 + Math.sin(t * 0.71) * 26;
        const m2y = 250 + Math.cos(t * 0.31) * 74 + Math.sin(t * 0.9) * 16;
        const vx = Math.cos(t * 0.23) * 170 * 0.23 + Math.cos(t * 0.71) * 26 * 0.71;
        const vy = -Math.sin(t * 0.31) * 74 * 0.31 + Math.cos(t * 0.9) * 16 * 0.9;
        const tilt = Math.atan2(vy, vx);
        const flip = vx > 0 ? -1 : 1;
        ctx.save();
        ctx.translate(m2x, m2y);
        ctx.rotate(-tilt * 0.3 * flip);
        ctx.scale(flip * 0.58, 0.58);
        drawAnomaloWing(ctx, -24, -24, -1.98, 236, 48, t, 1.1);
        drawAnomaloWing(ctx, -6, -26, -1.36, 248, 52, t, 1.9);
        drawAnomaloWing(ctx, -22, 10, 2.02, 228, 46, t, 2.7);
        drawAnomaloWing(ctx, -6, 12, 1.34, 240, 50, t, 3.3);
        for (let i = 10; i >= 0; i--) {
          const tt = i / 10, ax = 30 + tt * 160, ay = 2 + Math.sin(tt * 2.2) * 9 + tt * 14, r = 11 * (1 - tt * 0.62);
          ctx.fillStyle = i % 2 ? '#3fa9a0' : '#e0aa56';
          ctx.beginPath();
          ctx.ellipse(ax, ay, r * 1.15, r, 0.15, 0, TAU);
          ctx.fill();
          ctx.strokeStyle = 'rgba(10,36,44,0.6)';
          ctx.lineWidth = 1.8;
          ctx.stroke();
        }
        ctx.fillStyle = B.rgrad(ctx, -12, -10, 2, 0, 0, 28, [[0, '#e8ffd0'], [0.4, '#6ab89a'], [1, '#1e5a62']]);
        ctx.beginPath();
        ctx.ellipse(0, 0, 25, 19, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = B.rgrad(ctx, -56, -8, 1, -50, 2, 13, [[0, '#fffbe0'], [0.5, '#ffd062'], [1, '#c85a3a']]);
        ctx.beginPath();
        ctx.arc(-50, 2, 12, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = '#1c3038';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }
      // glowing mushrooms breathe softly
      for (const [gx, gy, col] of [[985, 806, '#5fe6d8'], [1012, 826, '#ffe08a'], [1640, 822, '#5fe6d8'], [1610, 842, '#ffd27a']]) {
        const gp = 0.5 + 0.5 * Math.sin(t * 1.8 + gx * 0.01);
        B.glow(ctx, gx, gy, 34 + gp * 16, col, 0.18 + gp * 0.18);
      }
      // Meganeura wings flapping
      const ox = 1222, oy = 336, sc = 1.16;
      drawAnomaloWing(ctx, ox - 24, oy - 24, -1.98 + Math.sin(t * 0.6) * 0.03, 236, 48, t, 0);
      drawAnomaloWing(ctx, ox - 6, oy - 26, -1.36 + Math.sin(t * 0.6 + 0.4) * 0.03, 248, 52, t, 0.8);
      drawAnomaloWing(ctx, ox - 22, oy + 10, 2.02 + Math.sin(t * 0.6 + 1.2) * 0.03, 228, 46, t, 1.6);
      drawAnomaloWing(ctx, ox - 6, oy + 12, 1.34 + Math.sin(t * 0.6 + 1.8) * 0.03, 240, 50, t, 2.2);
      // glowing spores / fireflies
      for (let i = 0; i < 46; i++) {
        const x = 60 + ((i * 197) % 1560) + Math.sin(t * 0.45 + i * 1.7) * 36;
        const y = 80 + ((i * 131 + Math.sin(t * 0.3 + i) * 40 - t * (10 + (i % 4) * 5)) % 840 + 840) % 840;
        const tw = 0.5 + 0.5 * Math.sin(t * (1.2 + (i % 3) * 0.3) + i * 2.1);
        const col = i % 3 === 0 ? '#b8ffd8' : '#ffe9a0';
        B.glow(ctx, x, y, 10 + (i % 4) * 4, col, 0.14 + tw * 0.3);
        B.dot(ctx, x, y, 1.3 + (i % 3) * 0.6, '#fffce6', 0.25 + tw * 0.6);
      }
      // shafts of golden light breathing
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 4; k++) {
        const x0 = 1100 + k * 70;
        ctx.fillStyle = `rgba(255,240,170,${0.035 + 0.03 * Math.sin(t * 0.5 + k * 1.5)})`;
        ctx.beginPath();
        ctx.moveTo(x0, -5);
        ctx.lineTo(x0 + 80, -5);
        ctx.lineTo(x0 - 300, 860);
        ctx.lineTo(x0 - 470, 860);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      // wing sparkles
      for (let i = 0; i < 8; i++) {
        const tw = Math.pow(0.5 + 0.5 * Math.sin(t * 1.4 + i * 1.7), 3);
        if (tw > 0.3) B.sparkle(ctx, 1100 + ((i * 67) % 320), 230 + ((i * 53) % 170), 3 + tw * 4, '#fff6d0', tw * 0.7);
      }
    },
  });

  /* ============================================================== S10 PERMIAN */
  function drawSailSynapsid(ctx, x, y, s, opt) {
    const pal = opt.pal;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale((opt.flip ? -1 : 1) * s, s);
    B.glow(ctx, 0, -60, 300, pal.glow, 0.25);
    // ---- sail (behind body)
    const sail = () => {
      ctx.beginPath();
      ctx.moveTo(-118, -18);
      ctx.bezierCurveTo(-136, -120, -78, -204, -4, -214);
      ctx.bezierCurveTo(74, -222, 140, -152, 152, -70);
      ctx.quadraticCurveTo(158, -36, 146, -14);
      ctx.closePath();
    };
    if (opt.sail === 'fan') {
      sail();
      const sg = B.vgrad(ctx, -220, -10, [[0, '#ffe09a'], [0.25, '#ff9a4a'], [0.55, '#e0452f'], [0.85, '#8a1f3a'], [1, '#4a1230']]);
      ctx.fillStyle = sg;
      ctx.fill();
      ctx.save();
      sail();
      ctx.clip();
      // backlight glow inside the sail
      B.glow(ctx, -10, -150, 160, '#fff0b0', 0.4);
      // rays / spines
      const n = 15;
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1);
        const bx = -112 + t * 250;
        const by = -18;
        const tx = -108 + t * 250 + Math.sin(t * Math.PI) * 10 - 6;
        const ty = -205 + Math.pow(Math.abs(t - 0.45), 1.5) * 190;
        ctx.strokeStyle = 'rgba(70,12,30,0.6)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.quadraticCurveTo(B.lerp(bx, tx, 0.5) + 14, B.lerp(by, ty, 0.5), tx, ty);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,228,160,0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bx + 3, by);
        ctx.quadraticCurveTo(B.lerp(bx, tx, 0.5) + 17, B.lerp(by, ty, 0.5), tx + 3, ty + 4);
        ctx.stroke();
      }
      ctx.restore();
      sail();
      ctx.strokeStyle = 'rgba(255,226,160,0.85)';
      ctx.lineWidth = 4;
      ctx.stroke();
    } else {
      // knobby sail (Edaphosaurus)
      ctx.beginPath();
      ctx.moveTo(-104, -22);
      ctx.bezierCurveTo(-112, -92, -66, -136, -4, -142);
      ctx.bezierCurveTo(58, -146, 104, -104, 112, -48);
      ctx.quadraticCurveTo(116, -30, 108, -16);
      ctx.closePath();
      const sg = B.vgrad(ctx, -146, -10, [[0, '#ffe6a8'], [0.35, '#f0a25a'], [0.7, '#a85a4a'], [1, '#4a2a3a']]);
      ctx.fillStyle = sg;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,232,170,0.8)';
      ctx.lineWidth = 3.4;
      ctx.stroke();
      for (let i = 0; i < 11; i++) {
        const t = i / 10;
        const bx = -96 + t * 196, tx = -94 + t * 196, ty = -128 + Math.pow(Math.abs(t - 0.45), 1.5) * 110;
        ctx.strokeStyle = 'rgba(60,24,36,0.55)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(bx, -20);
        ctx.lineTo(tx, ty);
        ctx.stroke();
        // knobs
        for (let j = 1; j <= 3; j++) {
          const u = j / 3.4;
          B.dot(ctx, B.lerp(bx, tx, u), B.lerp(-20, ty, u), 5.5, 'rgba(255,226,160,0.85)', 0.9);
        }
      }
    }
    // ---- tail
    const tail = () => {
      ctx.beginPath();
      ctx.moveTo(96, -30);
      ctx.quadraticCurveTo(190, -26, 286, 14 + (opt.flip ? -8 : 0));
      ctx.quadraticCurveTo(200, 14, 98, 30);
      ctx.closePath();
    };
    tail();
    ctx.fillStyle = B.vgrad(ctx, -32, 32, [[0, pal.top], [0.5, pal.mid], [1, pal.belly]]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(40,14,24,0.5)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    // tail stripes
    for (let i = 0; i < 5; i++) {
      const tx = 126 + i * 28;
      ctx.strokeStyle = pal.stripe;
      ctx.lineWidth = 8 - i;
      ctx.beginPath();
      ctx.moveTo(tx, -22 + i * 4);
      ctx.quadraticCurveTo(tx + 8, 0, tx - 4, 20 + i * 2);
      ctx.stroke();
    }
    // ---- far legs
    ctx.fillStyle = pal.farLeg;
    for (const lx of opt.sail === 'fan' ? [-96, 72] : [-82, 62]) {
      ctx.beginPath();
      ctx.moveTo(lx - 20, 20);
      ctx.quadraticCurveTo(lx - 34, 66, lx - 14, 104);
      ctx.lineTo(lx + 12, 104);
      ctx.quadraticCurveTo(lx + 6, 62, lx + 22, 30);
      ctx.closePath();
      ctx.fill();
    }
    // ---- body
    const body = () => {
      ctx.beginPath();
      ctx.moveTo(-128, 6);
      ctx.bezierCurveTo(-134, -34, -80, -52, -10, -50);
      ctx.bezierCurveTo(60, -48, 114, -34, 118, 4);
      ctx.bezierCurveTo(120, 38, 66, 54, -6, 54);
      ctx.bezierCurveTo(-76, 54, -124, 42, -128, 6);
      ctx.closePath();
    };
    body();
    ctx.fillStyle = B.vgrad(ctx, -52, 56, [[0, pal.top], [0.45, pal.mid], [0.82, pal.belly], [1, pal.belly2]]);
    ctx.fill();
    ctx.save();
    body();
    ctx.clip();
    // back stripes
    for (let i = 0; i < 7; i++) {
      const sx = -104 + i * 34;
      ctx.fillStyle = pal.stripe;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.moveTo(sx, -54);
      ctx.quadraticCurveTo(sx + 16, -14, sx + 2, 26);
      ctx.quadraticCurveTo(sx - 8, 0, sx - 14, -54);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // top rim light
    ctx.strokeStyle = 'rgba(255,232,170,0.65)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-116, -16);
    ctx.bezierCurveTo(-76, -52, 40, -54, 110, -22);
    ctx.stroke();
    // belly lighter
    B.softBlob(ctx, 0, 58, 110, 26, '#ffe0a8', 0.35);
    ctx.restore();
    body();
    ctx.strokeStyle = 'rgba(40,14,24,0.55)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // ---- near legs
    const leg = (lx, rx, fx, fy) => {
      ctx.beginPath();
      ctx.moveTo(lx - 26, 16);
      ctx.quadraticCurveTo(rx - 22, 60, fx - 16, fy - 12);
      ctx.quadraticCurveTo(fx - 20, fy, fx - 28, fy + 2);
      ctx.lineTo(fx + 24, fy + 2);
      ctx.quadraticCurveTo(fx + 18, fy - 12, fx + 10, fy - 16);
      ctx.quadraticCurveTo(rx + 14, 56, lx + 20, 24);
      ctx.closePath();
      ctx.fillStyle = B.vgrad(ctx, 10, fy + 4, [[0, pal.mid], [0.6, pal.mid2 || pal.belly], [1, pal.farLeg]]);
      ctx.fill();
      ctx.strokeStyle = 'rgba(30,12,22,0.55)';
      ctx.lineWidth = 2.6;
      ctx.stroke();
      // claws
      ctx.fillStyle = '#ffe6b8';
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(fx + i * 14 - 4, fy + 2);
        ctx.lineTo(fx + i * 14 + 2, fy + 10);
        ctx.lineTo(fx + i * 14 + 6, fy + 2);
        ctx.closePath();
        ctx.fill();
      }
    };
    if (opt.sail === 'fan') {
      leg(-84, -108, -112, 104);
      leg(68, 82, 58, 108);
    } else {
      leg(-74, -96, -96, 102);
      leg(58, 70, 52, 104);
    }

    // ---- head
    ctx.save();
    ctx.translate(-124, 2);
    // lower jaw
    ctx.fillStyle = B.vgrad(ctx, 18, 44, [[0, pal.belly], [1, pal.belly2]]);
    ctx.beginPath();
    ctx.moveTo(-8, 16);
    ctx.lineTo(-104, 22);
    ctx.quadraticCurveTo(-116, 30, -104, 38);
    ctx.quadraticCurveTo(-50, 46, 4, 40);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,12,22,0.55)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    // mouth interior
    ctx.fillStyle = '#3a0f1c';
    ctx.beginPath();
    ctx.moveTo(-100, 16);
    ctx.lineTo(-10, 12);
    ctx.lineTo(-8, 26);
    ctx.lineTo(-102, 24);
    ctx.closePath();
    ctx.fill();
    // teeth
    ctx.fillStyle = '#fff2d4';
    for (let i = 0; i < 7; i++) {
      const tx = -98 + i * 13;
      ctx.beginPath();
      ctx.moveTo(tx, 14);
      ctx.lineTo(tx + 5, 24 + (i % 2) * 3);
      ctx.lineTo(tx + 9, 14);
      ctx.closePath();
      ctx.fill();
    }
    // upper skull
    const skull = [[12, -34], [-30, -50], [-84, -40], [-124, -22], [-138, -4], [-128, 12], [-58, 12], [12, 10]];
    B.path(ctx, skull, true, 0.8);
    ctx.fillStyle = B.vgrad(ctx, -50, 14, [[0, pal.top], [0.5, pal.mid], [1, pal.belly]]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,12,22,0.6)';
    ctx.lineWidth = 2.8;
    ctx.stroke();
    // upper teeth
    ctx.fillStyle = '#fff2d4';
    for (let i = 0; i < 7; i++) {
      const tx = -100 + i * 13;
      ctx.beginPath();
      ctx.moveTo(tx, 14);
      ctx.lineTo(tx + 4, 25 + (i % 2) * 2);
      ctx.lineTo(tx + 9, 14);
      ctx.closePath();
      ctx.fill();
    }
    // eye
    B.glow(ctx, -62, -18, 22, '#ffe08a', 0.5);
    ctx.fillStyle = B.rgrad(ctx, -65, -21, 1, -62, -18, 9, [[0, '#fffbe4'], [0.5, '#ffd062'], [1, '#a8562a']]);
    ctx.beginPath();
    ctx.ellipse(-62, -18, 9, 8, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#1c0c14';
    ctx.beginPath();
    ctx.ellipse(-63, -18, 2.6, 6, 0, 0, TAU);
    ctx.fill();
    B.dot(ctx, -65, -21, 2.2, '#ffffff', 0.95);
    // brow
    ctx.strokeStyle = 'rgba(40,14,24,0.55)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-78, -26);
    ctx.quadraticCurveTo(-62, -32, -46, -24);
    ctx.stroke();
    // nostril + highlight
    B.dot(ctx, -126, -8, 2.6, '#3a1820', 0.8);
    ctx.strokeStyle = 'rgba(255,236,180,0.6)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-44, -46);
    ctx.quadraticCurveTo(-94, -38, -126, -18);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  B.defScene({
    id: 'permian',
    era: 'ペルム紀',
    time: '2億9900万〜2億5200万年前',
    title: 'あつい かぜの なかで',
    text: 'もりは かわき、あつい かぜが ふいた。せなかに おおきな ほのおのような ひれを もつ ディメトロドンが、ゆっくり あるいていく。その ひれは、あさひを うけて まっかに かがやく。ひれを ひろげて ひを あつめたり、からだの おんどを たかめたり していたのかも しれない。みずが すくなくても、いのちは たくましく いきているよ。',
    side: 'left',
    accent: '#ff8a5a',
    note: 'ディメトロドンと エダフォサウルス',
    draw(ctx) {
      const W = 1680, H = 1040, rnd = B.rng(2990);
      // sky
      ctx.fillStyle = B.vgrad(ctx, 0, 640, [[0, '#20103a'], [0.28, '#5c2046'], [0.55, '#b5433c'], [0.78, '#f08a3e'], [1, '#ffd27a']]);
      ctx.fillRect(0, 0, W, 660);
      // sun
      const sx = 1120, sy = 520;
      B.glow(ctx, sx, sy, 560, '#ff9a4a', 0.55);
      B.glow(ctx, sx, sy, 240, '#fff0c0', 0.75);
      ctx.fillStyle = B.rgrad(ctx, sx - 20, sy - 20, 6, sx, sy, 96, [[0, '#fffbe8'], [0.5, '#ffe09a'], [1, '#ff8a4a']]);
      ctx.beginPath();
      ctx.arc(sx, sy, 92, 0, TAU);
      ctx.fill();
      // glowing cloud bands
      for (const [cx, cy, w, h, col, a] of [[300, 150, 340, 44, '#c8608a', 0.4], [760, 110, 380, 40, '#ff7a6a', 0.34], [1320, 170, 360, 50, '#ffb06a', 0.45], [1480, 290, 300, 40, '#ff8a5a', 0.4], [560, 250, 340, 38, '#ff9a6a', 0.36], [920, 330, 260, 30, '#ffe0a0', 0.4], [150, 320, 280, 34, '#d86a7a', 0.35]]) {
        B.softBlob(ctx, cx, cy, w, h, col, a, 'screen');
        B.softBlob(ctx, cx + w * 0.34, cy - 8, w * 0.56, h * 0.8, col, a * 0.8, 'screen');
      }
      // paper-cut cloud banks in plum with gold rims
      const cloudBank = (cy, seed, col, alpha) => {
        const r = B.rng(seed);
        const puffs = [];
        for (let i = 0; i < 16; i++) {
          const cx = -30 + i * 112 + (r() - 0.5) * 50;
          puffs.push([cx, cy + (r() - 0.5) * 18, 74 + r() * 84, 12 + r() * 22]);
        }
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = col;
        for (const p of puffs) {
          ctx.beginPath();
          ctx.ellipse(p[0], p[1], p[2], p[3], 0, 0, TAU);
          ctx.fill();
        }
        ctx.globalAlpha = alpha * 0.9;
        ctx.strokeStyle = 'rgba(255,200,130,0.6)';
        ctx.lineWidth = 3.4;
        for (const p of puffs) {
          ctx.beginPath();
          ctx.ellipse(p[0], p[1] - 2, p[2] * 0.94, p[3] * 0.92, 0, Math.PI * 1.08, Math.PI * 1.92);
          ctx.stroke();
        }
        ctx.restore();
      };
      cloudBank(210, 3, '#5a2048', 0.72);
      cloudBank(330, 9, '#7a2c48', 0.55);
      cloudBank(420, 15, '#8a3550', 0.42);
      // volcano far left
      ctx.save();
      B.fillPath(ctx, [[360, 610], [470, 450], [492, 428], [520, 424], [548, 434], [574, 456], [700, 610]], B.vgrad(ctx, 420, 620, [[0, '#6a2a4a'], [0.5, '#4a2040'], [1, '#351838']]), { stroke: 'rgba(255,170,110,0.5)', lw: 2.4 });
      B.glow(ctx, 520, 430, 90, '#ff9a4a', 0.6);
      // lava
      ctx.strokeStyle = '#ffb04a';
      ctx.lineWidth = 5;
      ctx.shadowColor = '#ff7a3a';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.moveTo(520, 430);
      ctx.quadraticCurveTo(500, 480, 536, 516);
      ctx.quadraticCurveTo(552, 548, 520, 588);
      ctx.stroke();
      ctx.shadowBlur = 0;
      // smoke
      for (let i = 0; i < 7; i++) {
        const t = i / 7;
        B.softBlob(ctx, 520 + t * 260 + Math.sin(i * 1.7) * 18, 410 - t * 160 + Math.sin(i) * 12, 46 + t * 100, 34 + t * 58, i % 2 ? '#3a1838' : '#6a2a48', 0.42 - t * 0.2);
        B.softBlob(ctx, 528 + t * 260, 416 - t * 160, 30 + t * 60, 20 + t * 34, '#ff9a5a', 0.12 * (1 - t), 'screen');
      }
      ctx.restore();
      // far mesa ridge
      B.ridge(ctx, {
        base: 640, amp: 110, freq: 0.0032, seed: 11, depth: 180, stretch: 0.7,
        stops: [[0, '#8a3450'], [0.5, '#62264a'], [1, '#3e1a3e']],
        rim: 'rgba(255,170,120,0.55)', rimW: 2.4, shadow: 'rgba(40,10,30,0.3)', shadowBlur: 20, shadowY: -8,
      });
      // middle mesas
      const mesa = (pts, c1, c2, rim) => {
        B.fillPath(ctx, pts, B.vgrad(ctx, 480, 760, [[0, c1], [0.5, c2], [1, '#3a162c']]), { stroke: rim, lw: 2.6 });
      };
      mesa([[40, 700], [64, 588], [100, 560], [360, 548], [420, 570], [452, 700]], '#b84a34', '#7a2c34', 'rgba(255,180,110,0.6)');
      mesa([[1360, 700], [1390, 590], [1428, 564], [1640, 552], [1690, 574], [1700, 700]], '#a84234', '#6a2834', 'rgba(255,180,110,0.55)');
      // strata lines on mesas
      for (let i = 0; i < 5; i++) {
        ctx.strokeStyle = i % 2 ? 'rgba(255,190,120,0.25)' : 'rgba(60,20,36,0.3)';
        ctx.lineWidth = 3;
        const yy = 590 + i * 20;
        ctx.beginPath();
        ctx.moveTo(86 + i * 6, yy);
        ctx.lineTo(400 - i * 4, yy + 4);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(1400 + i * 4, yy + 2);
        ctx.lineTo(1660 - i * 6, yy);
        ctx.stroke();
      }
      // near ridge
      B.ridge(ctx, {
        base: 744, amp: 84, freq: 0.004, seed: 27, depth: 160,
        stops: [[0, '#c85a2e'], [0.35, '#8e3a2c'], [1, '#4a1c2c']],
        rim: 'rgba(255,206,130,0.8)', rimW: 3, shadow: 'rgba(40,10,24,0.4)', shadowBlur: 26, shadowY: -12,
      });
      // desert floor
      ctx.fillStyle = B.vgrad(ctx, 760, 1040, [[0, '#7a3028'], [0.35, '#4e1e2c'], [1, '#241022']]);
      ctx.fillRect(0, 800, W, 240);
      // ground glow bands
      B.softBlob(ctx, 1120, 810, 460, 60, '#ff9a4a', 0.25, 'screen');
      // cracks
      ctx.save();
      ctx.strokeStyle = 'rgba(30,10,20,0.45)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 10; i++) {
        let x = 100 + i * 160 + rnd() * 40, y = 840 + rnd() * 120;
        ctx.beginPath();
        ctx.moveTo(x, y);
        for (let j = 0; j < 4; j++) {
          x += 20 + rnd() * 40;
          y += (rnd() - 0.5) * 26;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();

      // Edaphosaurus (mid-left, smaller) — faces right toward the Dimetrodon
      drawSailSynapsid(ctx, 590, 640, 0.78, {
        sail: 'knob', flip: true,
        pal: { glow: '#ffcf8a', top: '#bfe0b0', mid: '#6a9a8a', belly: '#e8d8a0', belly2: '#7a5a4a', stripe: 'rgba(40,70,70,0.55)', farLeg: '#2a3a44', mid2: '#4a6a6a' },
      });

      // Dimetrodon (hero right) — faces left
      drawSailSynapsid(ctx, 1215, 630, 1.08, {
        sail: 'fan', flip: false,
        pal: { glow: '#ffb05a', top: '#f0b060', mid: '#c0703c', belly: '#f4d090', belly2: '#8a4a3a', stripe: 'rgba(90,34,24,0.6)', farLeg: '#4a2424', mid2: '#a05a34' },
      });

      // dry foreground plants & rocks
      const rk = (x, y, w, h, seed) => {
        const pts = [];
        for (let i = 0; i <= 8; i++) {
          const a = Math.PI + (i / 8) * Math.PI;
          pts.push([x + Math.cos(a) * w * (0.85 + 0.2 * Math.sin(seed + i * 1.9)), y + Math.sin(a) * h * (0.85 + 0.2 * Math.cos(seed * 2 + i * 2.3))]);
        }
        B.path(ctx, pts, true);
        ctx.fillStyle = B.vgrad(ctx, y - h, y + 8, [[0, '#a04a36'], [0.5, '#5e2630'], [1, '#2a1226']]);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,190,120,0.6)';
        ctx.lineWidth = 2.4;
        ctx.stroke();
      };
      rk(920, 850, 90, 46, 3);
      rk(1500, 880, 130, 60, 6);
      rk(760, 870, 70, 34, 9);
      // dry cycads
      C.cycad(ctx, 1600, 880, 1.15, { trunkA: '#b8683a', trunkB: '#5a2a2a', leafA: '#e8a04a', leafB: 'rgba(255,210,130,0.8)' }, 4, true);
      C.cycad(ctx, 880, 860, 0.9, { trunkA: '#a85a36', trunkB: '#4a2228', leafA: '#d08a48', leafB: 'rgba(255,200,120,0.75)' }, 7, false);
      for (let i = 0; i < 7; i++) {
        C.fern(ctx, 1640 - i * 16, 1020, 160 + (i % 3) * 30, -1.85 + i * 0.07, 0.5, '#4a2230', 'rgba(160,70,50,0.75)', 80 + i, 0.9, 4);
      }
      for (let i = 0; i < 5; i++) {
        C.fern(ctx, 40 + i * 18, 1020, 170 + i * 20, -1.2 - i * 0.08, 0.5, '#3a1c2a', 'rgba(140,60,48,0.75)', 90 + i, 0.9, 4);
      }
      // dust & ash motes
      for (let i = 0; i < 110; i++) {
        const x = rnd() * W, y = 100 + rnd() * 880;
        B.dot(ctx, x, y, 0.8 + rnd() * 2.4, i % 3 ? '#ffd6a0' : '#ff9a6a', 0.15 + rnd() * 0.45);
      }
      B.softBlob(ctx, 880, 1000, 520, 110, '#22102a', 0.4);
      B.finish(ctx, { grain: 0.25, vignette: 0.44, seed: 299 });
    },
    fx(ctx, t) {
      ctx.clearRect(0, 0, B.SW, B.SH);
      // little whirlwinds spinning across the dry plain
      const whirl = (speed, off, h, yy, alpha) => {
        const span = 1900;
        const wx = ((t * speed + off) % 1) * span - 110;
        const spin = t * 5 + off * 30;
        ctx.save();
        ctx.translate(wx, yy);
        B.softBlob(ctx, 0, -h * 0.35, h * 0.55, h * 0.6, '#ffcf90', 0.16 * alpha, 'lighter');
        ctx.lineCap = 'round';
        for (let i = 0; i < 5; i++) {
          ctx.beginPath();
          for (let j = 0; j <= 22; j++) {
            const u = j / 22;
            const rad = (1 - u * 0.72) * h * 0.16 + Math.sin(u * Math.PI) * h * 0.06;
            const a = spin + u * 6.5 + i * 1.26;
            const x = Math.cos(a) * rad, y = -u * h + Math.sin(a) * rad * 0.34;
            if (j === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = i % 2 ? `rgba(255,206,140,${0.55 * alpha})` : `rgba(255,236,190,${0.5 * alpha})`;
          ctx.lineWidth = 2.6;
          ctx.stroke();
        }
        ctx.restore();
        for (let j = 0; j < 4; j++) {
          const phj = (t * 1.6 + j * 0.25 + off) % 1;
          B.softBlob(ctx, wx - phj * 60 - 10, yy + 4 - Math.sin(phj * Math.PI) * 12, 14 + phj * 26, 8 + phj * 10, '#ffd8a0', (1 - phj) * 0.22 * alpha, 'lighter');
        }
      };
      whirl(0.05, 0.2, 96, 856, 0.95);
      whirl(0.038, 0.62, 128, 882, 1);
      whirl(0.062, 0.86, 68, 840, 0.75);
      // volcano smoke drifting and rising
      for (let i = 0; i < 5; i++) {
        const ph = (t * 0.07 + i * 0.2) % 1;
        B.softBlob(ctx, 532 + ph * 300 + Math.sin(i * 2 + t * 0.4) * 20, 400 - ph * 120 - Math.sin(ph * Math.PI) * 40, 34 + ph * 82, 24 + ph * 48, i % 2 ? '#5a2a4a' : '#ff9a6a', 0.22 * (1 - ph) * (i % 2 ? 1 : 0.7), i % 2 ? 'source-over' : 'lighter');
      }
      // embers drifting
      for (let i = 0; i < 38; i++) {
        const x = 80 + ((i * 211) % 1520) + Math.sin(t * 0.6 + i * 1.7) * 34;
        const y = 960 - ((i * 89 + t * (24 + (i % 4) * 10)) % 900);
        const tw = 0.5 + 0.5 * Math.sin(t * (2 + (i % 3) * 0.6) + i * 2.1);
        const col = i % 3 ? '#ffb05a' : '#ff7a5a';
        B.glow(ctx, x, y, 8 + tw * 8, col, 0.15 + tw * 0.3);
        B.dot(ctx, x, y, 1 + tw * 1.6, '#fff0c0', 0.3 + tw * 0.6);
      }
      // heat pulsing sun halo
      const p = 0.5 + 0.5 * Math.sin(t * 0.8);
      B.glow(ctx, 1120, 520, 260 + p * 40, '#ffd08a', 0.08 + p * 0.06);
      // sail backlight breathing
      B.glow(ctx, 1180, 440, 200 + p * 30, '#ffb86a', 0.05 + p * 0.05);
      // wind-blown dust streaks
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 6; i++) {
        const ph = (t * (0.05 + i * 0.008) + i * 0.21) % 1;
        const x = 200 + ph * 1500, y = 360 + i * 62 + Math.sin(ph * 6 + i) * 16;
        const g = ctx.createLinearGradient(x - 220, y, x, y);
        g.addColorStop(0, 'rgba(255,200,130,0)');
        g.addColorStop(1, `rgba(255,210,150,${0.12 * Math.sin(ph * Math.PI)})`);
        ctx.strokeStyle = g;
        ctx.lineWidth = 3 + i;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x - 220, y - 8);
        ctx.quadraticCurveTo(x - 110, y, x, y + 4);
        ctx.stroke();
      }
      ctx.restore();
      // smoke shimmer above volcano
      for (let i = 0; i < 6; i++) {
        const ph = (t * 0.04 + i * 0.16) % 1;
        B.softBlob(ctx, 560 + ph * 260 + Math.sin(i * 2 + t * 0.5) * 20, 380 - ph * 120, 60 + ph * 70, 40 + ph * 40, '#ffb080', 0.06 * Math.sin(ph * Math.PI), 'lighter');
      }
    },
  });

  /* ============================================================== S11 TRIASSIC */
  C.raptor = function (ctx, x, y, s, pal, phase, flip) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale((flip ? -1 : 1) * s, s);
    B.glow(ctx, 0, 0, 190, pal.glow, 0.22);
    const ph = phase || 0;
    // colors: top teal-green, cream belly, dark stripes
    const skin = (y0, y1) => B.vgrad(ctx, y0, y1, [[0, pal.top], [0.45, pal.mid], [0.8, pal.belly], [1, pal.belly2 || '#b88a5a']]);
    // --- tail
    const tailPts = [[-24, -6], [-72, -4], [-120, -18], [-164, -34], [-190, -30], [-162, -12], [-118, 2], [-70, 16], [-22, 16]];
    B.path(ctx, tailPts, true, 0.8);
    ctx.fillStyle = skin(-36, 18);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,40,44,0.5)';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    // tail stripes
    for (let i = 0; i < 5; i++) {
      const tx = -56 - i * 26;
      ctx.strokeStyle = pal.stripe;
      ctx.lineWidth = 6 - i * 0.7;
      ctx.beginPath();
      ctx.moveTo(tx, -16 - i * 3);
      ctx.lineTo(tx - 12, 8 - i * 2);
      ctx.stroke();
    }
    // --- far leg
    const legFar = ph < 0.5
      ? [[-4, 12], [-34, 42], [-54, 72], [-36, 84], [-18, 84]]
      : [[-2, 12], [26, 42], [-4, 72], [22, 88], [40, 88]];
    // draw far leg as thick tapered limb pieces
    const drawLeg = (pts, col, col2, w0, w1) => {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const p3 = pts[3] || [pts[2][0] + 10, pts[2][1]];
      ctx.strokeStyle = col;
      ctx.lineWidth = w0;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      ctx.lineTo(pts[1][0], pts[1][1]);
      ctx.stroke();
      ctx.strokeStyle = col2;
      ctx.lineWidth = w1;
      ctx.beginPath();
      ctx.moveTo(pts[1][0], pts[1][1]);
      ctx.lineTo(pts[2][0], pts[2][1]);
      ctx.stroke();
      // foot + toes
      ctx.strokeStyle = col2;
      ctx.lineWidth = w1 * 0.9;
      ctx.beginPath();
      ctx.moveTo(pts[2][0], pts[2][1]);
      ctx.lineTo(p3[0], p3[1]);
      ctx.stroke();
      if (pts[3]) {
        ctx.strokeStyle = '#ffe2a8';
        ctx.lineWidth = 4;
        for (let i = 0; i < 3; i++) {
          const a = 0.15 + i * 0.42;
          ctx.beginPath();
          ctx.moveTo(p3[0], p3[1]);
          ctx.lineTo(p3[0] + Math.cos(a) * 20, p3[1] + Math.sin(a) * 8 + 4);
          ctx.stroke();
        }
      } else {
        ctx.fillStyle = '#ffe2a8';
        for (let i = 0; i < 2; i++) {
          ctx.beginPath();
          ctx.moveTo(pts[2][0], pts[2][1] - 3);
          ctx.lineTo(pts[2][0] + 11, pts[2][1] + 2 + i * 5);
          ctx.lineTo(pts[2][0], pts[2][1] + 3);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.restore();
    };
    drawLeg(legFar, pal.dark, pal.dark, 24, 11);

    // --- body
    const bodyPts = [[-34, 4], [-20, -26], [16, -34], [48, -26], [58, -4], [46, 22], [10, 32], [-24, 24]];
    B.path(ctx, bodyPts, true);
    ctx.fillStyle = skin(-34, 34);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,40,44,0.5)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    // body stripes
    ctx.save();
    B.path(ctx, bodyPts, true);
    ctx.clip();
    for (let i = 0; i < 4; i++) {
      ctx.strokeStyle = pal.stripe;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-24 + i * 22, -40);
      ctx.quadraticCurveTo(-12 + i * 22, -8, -26 + i * 22, 14);
      ctx.stroke();
    }
    // highlight
    ctx.strokeStyle = 'rgba(255,240,190,0.55)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-22, -22);
    ctx.quadraticCurveTo(8, -34, 40, -24);
    ctx.stroke();
    ctx.restore();

    // --- neck + head
    const neckPts = [[26, -22], [42, -56], [62, -78], [82, -72], [74, -44], [62, -20], [44, -6]];
    B.path(ctx, neckPts, true, 0.9);
    ctx.fillStyle = skin(-80, -4);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,40,44,0.5)';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    // neck stripe
    ctx.strokeStyle = pal.stripe;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(44, -50);
    ctx.quadraticCurveTo(58, -42, 72, -46);
    ctx.stroke();
    // head
    const headPts = [[70, -84], [96, -92], [124, -82], [132, -72], [112, -66], [88, -66], [72, -70]];
    B.path(ctx, headPts, true, 0.8);
    ctx.fillStyle = skin(-94, -64);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,40,44,0.55)';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    // lower jaw
    ctx.strokeStyle = 'rgba(20,40,44,0.6)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(126, -71);
    ctx.quadraticCurveTo(106, -64, 84, -66);
    ctx.stroke();
    // tiny teeth
    ctx.fillStyle = '#fff2d4';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(116 - i * 8, -69);
      ctx.lineTo(112 - i * 8, -63);
      ctx.lineTo(108 - i * 8, -69);
      ctx.closePath();
      ctx.fill();
    }
    // eye
    B.glow(ctx, 99, -82, 18, '#ffe08a', 0.5);
    ctx.fillStyle = B.rgrad(ctx, 97, -84, 1, 99, -82, 7, [[0, '#fffbe4'], [0.5, '#ffd062'], [1, '#a8562a']]);
    ctx.beginPath();
    ctx.arc(99, -82, 6.6, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#1c0c14';
    ctx.beginPath();
    ctx.ellipse(100, -82, 2.2, 4.4, 0, 0, TAU);
    ctx.fill();
    B.dot(ctx, 97, -85, 1.8, '#ffffff', 0.95);
    // little arms
    const armPts = ph < 0.5 ? [[46, 6], [62, 14], [72, 24]] : [[46, 6], [66, 2], [78, 10]];
    drawLeg(armPts, pal.mid, pal.mid, 11, 6);
    // --- near leg
    const legNear = ph < 0.5
      ? [[2, 14], [32, 44], [6, 74], [34, 90], [52, 90]]
      : [[2, 14], [-30, 40], [-44, 72], [-14, 86], [8, 88]];
    // thigh muscle
    ctx.fillStyle = B.vgrad(ctx, -6, 52, [[0, pal.top], [0.55, pal.mid], [1, pal.dark]]);
    if (ph < 0.5) {
      B.fillPath(ctx, [[-22, 4], [12, -2], [44, 24], [40, 52], [20, 56], [0, 36]], B.vgrad(ctx, 0, 56, [[0, pal.mid], [1, pal.dark]]), { stroke: 'rgba(20,40,44,0.5)', lw: 2.4 });
    } else {
      B.fillPath(ctx, [[-22, 4], [12, -2], [26, 28], [6, 54], [-16, 48], [-22, 28]], B.vgrad(ctx, 0, 56, [[0, pal.mid], [1, pal.dark]]), { stroke: 'rgba(20,40,44,0.5)', lw: 2.4 });
    }
    drawLeg(legNear, pal.mid, pal.mid2 || pal.mid, 26, 12);
    // thigh stripe
    ctx.strokeStyle = pal.stripe;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-12, 4);
    ctx.quadraticCurveTo(8, 22, 4, 40);
    ctx.stroke();
    ctx.restore();
  };

  B.defScene({
    id: 'permian-ext',
    era: 'ペルム紀末の 大量絶滅',
    time: '約2億5200万年前',
    title: 'やまが もえ、そらが くろくなった',
    text: 'だいちの そこから おおきな かざんが つぎつぎと ふんかした。はいが たいようを かくし、うみは あつく、すっぱくなった。おおくの いきものが さよならを いった、いちばん おおきな ぜつめつ。それでも、ちいさな なかまたちが どこかで いきのびていたんだ。',
    side: 'right',
    accent: '#ff8a5a',
    note: 'ビッグファイブ ③ ペルム紀末',
    draw(ctx) {
      const W = 1680, H = 1040, rnd = B.rng(2521);
      // smoke-choked sky
      ctx.fillStyle = B.vgrad(ctx, 0, 660, [[0, '#120608'], [0.3, '#32100e'], [0.62, '#7a280e'], [0.84, '#d85a20'], [0.95, '#ffb050'], [1, '#ffe0a0']]);
      ctx.fillRect(0, 0, W, 662);
      // ash cloud bank
      for (let i = 0; i < 26; i++) {
        const cx = rnd() * W, cy = rnd() * 300, rx = 110 + rnd() * 190;
        B.softBlob(ctx, cx, cy, rx, rx * 0.5, i % 3 ? '#1a0a0c' : '#3a140e', 0.45 + rnd() * 0.2);
        if (i % 4 === 0) B.softBlob(ctx, cx, cy + rx * 0.35, rx * 0.8, rx * 0.25, '#ff7a3a', 0.14, 'lighter');
      }
      const volcano = (cx, baseY, w, topY, seed) => {
        const r = B.rng(seed);
        const top = baseY - topY;
        const pts = [[cx - w, baseY], [cx - w * 0.35, baseY - top * 0.55], [cx - w * 0.14, topY], [cx + w * 0.12, topY], [cx + w * 0.32, baseY - top * 0.52], [cx + w, baseY]];
        B.fillPath(ctx, pts, B.vgrad(ctx, topY, baseY, [[0, '#1a0a12'], [0.5, '#2a1014'], [1, '#160808']]), { tension: 0.35 });
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = 'rgba(255,130,60,0.45)';
        ctx.lineWidth = 3;
        B.path(ctx, [[cx - w * 0.14, topY], [cx - w * 0.35, topY + top * 0.45], [cx - w, baseY]], false, 0.35);
        ctx.stroke();
        B.glow(ctx, cx, topY, w * 0.5, '#ff7a30', 0.5);
        ctx.restore();
        for (let k = 0; k < 3; k++) {
          const side = k % 2 ? 1 : -1;
          const off = (r() - 0.5) * w * 0.3;
          const ptsL = [[cx + off, topY + 6], [cx + off + side * w * 0.14, topY + top * 0.38], [cx + off + side * w * 0.3 + (r() - 0.5) * 40, baseY - 6]];
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = 'rgba(255,140,50,0.75)';
          ctx.lineWidth = 3.4;
          ctx.lineCap = 'round';
          B.path(ctx, ptsL, false, 0.7);
          ctx.stroke();
          B.glow(ctx, ptsL[1][0], ptsL[1][1], 46, '#ff8a3a', 0.3);
          ctx.restore();
        }
      };
      volcano(1180, 620, 260, 250, 3);
      volcano(1480, 620, 320, 180, 9);
      volcano(1660, 620, 200, 320, 5);
      volcano(360, 660, 400, 190, 11);
      // ground plain
      ctx.fillStyle = B.vgrad(ctx, 650, H, [[0, '#2a1210'], [0.32, '#1a0b0c'], [0.7, '#0e0608'], [1, '#060304']]);
      ctx.fillRect(0, 654, W, H - 654);
      // glowing lava cracks on the plain
      const cracks = [
        [[30, 792], [110, 774], [176, 796], [260, 776], [330, 800]],
        [[360, 742], [420, 730], [482, 748], [540, 736]],
        [[90, 866], [160, 850], [230, 872], [300, 858]],
        [[560, 818], [626, 806], [688, 824], [750, 810]],
      ];
      for (const pts of cracks) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = 'rgba(255,110,40,0.32)';
        ctx.lineWidth = 12;
        B.path(ctx, pts, false, 0.8);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,190,90,0.9)';
        ctx.lineWidth = 2.6;
        B.path(ctx, pts, false, 0.8);
        ctx.stroke();
        ctx.restore();
      }
      // fleeing sail-backs
      const sail = (sx, sy, s, flip) => {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.scale((flip ? -1 : 1) * s, s);
        ctx.fillStyle = '#0c0508';
        ctx.beginPath();
        ctx.ellipse(0, 0, 46, 20, 0, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-30, -12);
        ctx.quadraticCurveTo(0, -80, 34, -12);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(42, -8);
        ctx.lineTo(78, -2);
        ctx.lineTo(76, 12);
        ctx.lineTo(40, 12);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-42, -4);
        ctx.quadraticCurveTo(-92, 4, -110, 20);
        ctx.quadraticCurveTo(-76, 16, -40, 10);
        ctx.closePath();
        ctx.fill();
        for (const lx of [-26, 10]) {
          ctx.beginPath();
          ctx.moveTo(lx, 14);
          ctx.lineTo(lx - 6, 44);
          ctx.lineTo(lx + 8, 44);
          ctx.lineTo(lx + 12, 14);
          ctx.closePath();
          ctx.fill();
        }
        ctx.strokeStyle = 'rgba(255,130,60,0.7)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-28, -12);
        ctx.quadraticCurveTo(0, -78, 32, -12);
        ctx.stroke();
        ctx.restore();
      };
      sail(210, 706, 1.15, false);
      sail(520, 690, 0.78, false);
      sail(690, 768, 0.95, false);
      // charred plants
      for (const [px, py, s] of [[70, 810, 0.9], [610, 850, 0.7], [760, 700, 0.7]]) {
        ctx.save();
        ctx.translate(px, py);
        ctx.scale(s, s);
        ctx.strokeStyle = '#0e0608';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        for (let k = -2; k <= 2; k++) {
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(k * 18, -40, k * 46, -66 + Math.abs(k) * 14);
          ctx.stroke();
        }
        ctx.restore();
      }
      B.finish(ctx, { grain: 0.26, vignette: 0.46, seed: 252 });
    },
    fx(ctx, t) {
      ctx.clearRect(0, 0, B.SW, B.SH);
      // hero eruption column
      for (let i = 0; i < 16; i++) {
        const ph = (t * 0.07 + i * 0.083) % 1;
        const x = 360 + Math.sin(ph * 5 + i * 1.3) * (20 + ph * 90) + ph * 110;
        const y = 196 - ph * 360 + Math.sin(ph * 7 + i) * 18;
        const r = 28 + ph * 90;
        B.softBlob(ctx, x, y, r, r * 0.8, ph < 0.25 ? '#5a2010' : '#1c0c0e', (0.55 - ph * 0.3) * Math.sin(Math.min(1, ph * 5) * Math.PI * 0.5 + 0.2));
        if (ph < 0.3) B.glow(ctx, x, y, r * 1.2, '#ff7a30', 0.22 * (1 - ph * 3));
      }
      // lava bombs from the craters
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 38; i++) {
        const per = 2.4 + (i % 5) * 0.5;
        const ph = ((t / per + i * 0.173) % 1);
        const vx = ((i % 2 ? 1 : -1) * (40 + (i % 7) * 34)) + ((i * 37) % 80 - 40);
        const vy = 250 + (i % 6) * 52;
        const x = 360 + vx * ph;
        const y = 194 - vy * ph + 330 * ph * ph;
        const a = Math.max(0, 1 - ph * 1.05);
        if (y > 660) continue;
        const tx = x - vx * 0.05, ty = y - (-vy + 660 * ph) * 0.05;
        ctx.strokeStyle = `rgba(255,150,60,${a * 0.7})`;
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(tx, ty);
        ctx.stroke();
        B.glow(ctx, x, y, 14 + (i % 3) * 5, '#ff9a4a', a * 0.55);
        B.dot(ctx, x, y, 2.4 + (i % 2), '#fff0c0', a);
      }
      for (let i = 0; i < 16; i++) {
        const per = 2.8 + (i % 4) * 0.45;
        const ph = ((t / per + i * 0.231) % 1);
        const vx = (i % 2 ? 1 : -1) * (30 + (i % 5) * 28);
        const vy = 190 + (i % 4) * 44;
        const x = 1480 + vx * ph;
        const y = 174 - vy * ph + 280 * ph * ph;
        const a = Math.max(0, 1 - ph * 1.05);
        B.glow(ctx, x, y, 12, '#ff8a3a', a * 0.5);
        B.dot(ctx, x, y, 2.2, '#ffe6b0', a);
      }
      ctx.restore();
      // embers rising
      for (let i = 0; i < 80; i++) {
        const ph = ((t * (0.05 + (i % 5) * 0.02) + i * 0.127) % 1);
        const x = ((i * 211 + Math.sin(ph * 9 + i) * 50 + ph * 60) % B.SW + B.SW) % B.SW;
        const y = 690 - ph * 640;
        const a = Math.sin(ph * Math.PI) * (0.35 + 0.35 * Math.sin(t * 3 + i));
        B.glow(ctx, x, y, 8 + (i % 3) * 4, '#ff8a3a', a * 0.6);
        B.dot(ctx, x, y, 1.2 + (i % 2) * 0.7, '#ffe0a0', a);
      }
      // ash flakes drifting
      for (let i = 0; i < 60; i++) {
        const x = ((i * 167 + t * (16 + (i % 3) * 8)) % (B.SW + 80)) - 40;
        const y = ((i * 101 + t * (26 + (i % 4) * 10)) % (B.SH + 40)) - 20;
        B.dot(ctx, x, y, 1.2 + (i % 3) * 0.7, i % 4 ? '#3a2622' : '#ffb070', 0.3 + 0.2 * Math.sin(t + i));
      }
      // ground fissure pulse
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const pulse = 0.55 + 0.45 * Math.sin(t * 2.1);
      for (const [gx, gy] of [[200, 786], [450, 740], [660, 814], [180, 862]]) B.glow(ctx, gx, gy, 90, '#ff6a2a', 0.16 + pulse * 0.14);
      ctx.restore();
      // heat haze over the plain
      B.softBlob(ctx, 420 + Math.sin(t * 0.4) * 40, 660, 420, 26, '#ff9a4a', 0.12 + 0.05 * Math.sin(t * 1.3), 'lighter');
      // distant lightning in the ash cloud
      const bolt = (t0, x0, y0, x1, y1, seed) => {
        const f = ((t % t0) + t0) % t0;
        if (f > 0.2) return;
        const a = Math.sin((f / 0.2) * Math.PI);
        const r = B.rng(seed);
        const pts = [];
        for (let i = 0; i <= 7; i++) {
          const u = i / 7;
          pts.push([B.lerp(x0, x1, u) + (r() - 0.5) * 34, B.lerp(y0, y1, u) + (r() - 0.5) * 12]);
        }
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        B.glow(ctx, (x0 + x1) / 2, (y0 + y1) / 2, 180, '#ffd0a0', a * 0.35);
        ctx.strokeStyle = `rgba(255,240,220,${a * 0.9})`;
        ctx.lineWidth = 2.6;
        B.path(ctx, pts, false, 0.1);
        ctx.stroke();
        ctx.restore();
      };
      bolt(5.5, 940, 110, 1060, 300, 4);
      bolt(7.8, 1400, 80, 1310, 250, 9);
    },
  });

  B.defScene({
    id: 'triassic',
    era: '三畳紀',
    time: '2億5200万〜2億100万年前',
    title: 'あたらしい あさ',
    text: 'あさひが のぼる。ちいさな きょうりゅう、コエロフィシスたちが、ちょこちょこ はしりだした。からだは かるく、うしろあしで しっかり たって、ながい しっぽで バランスを とる。いけの なかからは、おおきな りょうせいるいが かおを だす。ちいさな きょうりゅうたちは、これから ながい じかんを かけて、もっと おおきく、もっと いろいろに かわっていくんだ。',
    side: 'left',
    accent: '#ffb07a',
    note: 'コエロフィシス',
    draw(ctx) {
      const W = 1680, H = 1040, rnd = B.rng(2520);
      // sky
      ctx.fillStyle = B.vgrad(ctx, 0, 630, [[0, '#221e5e'], [0.25, '#523a84'], [0.5, '#b8608e'], [0.72, '#f0947e'], [0.9, '#ffc996'], [1, '#ffe2b0']]);
      ctx.fillRect(0, 0, W, 640);
      B.stars(ctx, rnd, 0, 0, W, 150, 60, { maxR: 1.2, alpha: 0.45 });
      // rising sun
      const sx = 1140, sy = 566;
      B.glow(ctx, sx, sy, 560, '#ffb47a', 0.55);
      B.glow(ctx, sx, sy, 250, '#fff0c8', 0.75);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 12; i++) {
        const a = Math.PI + 0.15 + (i / 11) * (Math.PI - 0.3);
        const g = ctx.createLinearGradient(sx, sy, sx + Math.cos(a) * 520, sy + Math.sin(a) * 520);
        g.addColorStop(0, 'rgba(255,230,170,0.32)');
        g.addColorStop(1, 'rgba(255,190,140,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + Math.cos(a - 0.045) * 560, sy + Math.sin(a - 0.045) * 560);
        ctx.lineTo(sx + Math.cos(a + 0.045) * 560, sy + Math.sin(a + 0.045) * 560);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      ctx.fillStyle = B.rgrad(ctx, sx - 24, sy - 24, 8, sx, sy, 106, [[0, '#fffbe8'], [0.5, '#ffe29a'], [1, '#ff9a6a']]);
      ctx.beginPath();
      ctx.arc(sx, sy, 102, 0, TAU);
      ctx.fill();
      // clouds
      for (const [cx, cy, w, h, col, a] of [[320, 170, 300, 38, '#ff9ab0', 0.42], [720, 120, 280, 32, '#d08ac8', 0.36], [1420, 190, 300, 40, '#ffb08a', 0.45], [240, 330, 260, 34, '#ffb89a', 0.4], [1540, 360, 240, 34, '#ffc49a', 0.4], [880, 300, 220, 26, '#ffd6b0', 0.4]]) {
        B.softBlob(ctx, cx, cy, w, h, col, a, 'screen');
        B.softBlob(ctx, cx + w * 0.3, cy + 4, w * 0.6, h * 0.7, col, a * 0.8, 'screen');
      }
      // far volcanoes (jagged profiles, glowing craters, drifting smoke)
      for (const [vx, vy, vw, vh, dir] of [[300, 600, 112, 130, 1], [1530, 592, 126, 150, -1]]) {
        const peakY = vy - vh;
        B.fillPath(ctx, [[vx - vw, 612], [vx - vw * 0.46, peakY + 64], [vx - vw * 0.22, peakY + 28], [vx - vw * 0.09, peakY + 12], [vx, peakY], [vx + vw * 0.1, peakY + 14], [vx + vw * 0.44, peakY + 70], [vx + vw, 612]], B.vgrad(ctx, peakY, 612, [[0, '#9a5a9c'], [0.45, '#6e4488'], [1, '#4e3470']]), { stroke: 'rgba(255,196,150,0.62)', lw: 2.4 });
        B.fillPath(ctx, [[vx, peakY], [vx + vw * 0.1, peakY + 14], [vx + vw * 0.44, peakY + 70], [vx + vw, 612], [vx + vw * 0.38, 612], [vx + vw * 0.16, peakY + 58]], 'rgba(50,30,86,0.42)');
        B.glow(ctx, vx, peakY + 6, 48, '#ffb06a', 0.65);
        B.dot(ctx, vx, peakY + 2, 5, '#ffe2a0', 0.95);
        for (let i = 0; i < 8; i++) {
          const t = i / 7;
          B.softBlob(ctx, vx + dir * (t * 190 + Math.sin(i * 1.7) * 14), peakY - 14 - t * 130 + Math.sin(i) * 10, 34 + t * 78, 24 + t * 46, i % 2 ? '#6a4a8a' : '#b07aa6', 0.4 - t * 0.18);
          B.softBlob(ctx, vx + dir * (4 + t * 190), peakY - 6 - t * 130, 24 + t * 50, 16 + t * 28, '#ffb080', 0.14 * (1 - t), 'screen');
        }
      }
      // distant mountain layers
      B.ridge(ctx, {
        base: 624, amp: 110, freq: 0.003, seed: 31, depth: 130, stretch: 0.8,
        stops: [[0, '#8a5a9a'], [0.5, '#6a4688'], [1, '#523878']],
        rim: 'rgba(255,190,160,0.6)', rimW: 2.2, shadow: 'rgba(40,20,70,0.25)', shadowBlur: 18, shadowY: -8,
      });
      // lake
      ctx.fillStyle = B.vgrad(ctx, 630, 740, [[0, '#ffb894'], [0.25, '#e88a96'], [0.55, '#7a5a9a'], [1, '#3a3270']]);
      ctx.fillRect(0, 628, W, 120);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 22; i++) {
        const yy = 636 + i * 4.2;
        const w = 50 + i * 9 + (rnd() - 0.5) * 30;
        ctx.strokeStyle = `rgba(255,226,170,${0.45 - i * 0.018})`;
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(sx - w + rnd() * 20, yy);
        ctx.lineTo(sx + w - rnd() * 20, yy + 1);
        ctx.stroke();
      }
      ctx.restore();
      // midground bank with cycads & horsetails
      B.ridge(ctx, {
        base: 724, amp: 60, freq: 0.0045, seed: 51, depth: 180,
        stops: [[0, '#5a4a7a'], [0.4, '#3a3264'], [1, '#221e4a']],
        rim: 'rgba(255,196,150,0.65)', rimW: 2.6, shadow: 'rgba(20,10,50,0.4)', shadowBlur: 24, shadowY: -10,
      });
      // cycad grove left & right
      const cycPal = { trunkA: '#6a5a7a', trunkB: '#322a52', leafA: '#4a7a8a', leafB: 'rgba(180,220,170,0.8)' };
      C.cycad(ctx, 128, 742, 1.25, cycPal, 1, true);
      C.cycad(ctx, 250, 752, 1.0, cycPal, 3, false);
      C.cycad(ctx, 1520, 736, 1.35, cycPal, 5, false);
      C.cycad(ctx, 1610, 752, 0.95, cycPal, 7, true);
      C.cycad(ctx, 830, 736, 0.8, cycPal, 9, true);
      for (let i = 0; i < 8; i++) {
        const hx = 660 + i * 16;
        C.horsetail(ctx, hx, 730, 70 + (i % 3) * 24, (i % 2 ? 1 : -1) * 8, i % 2 ? '#3a685e' : '#4a7a6a', 0.9);
      }
      C.horsetail(ctx, 420, 736, 96, 8, '#3a685e', 0.9);
      C.horsetail(ctx, 444, 738, 78, -6, '#4a7a6a', 0.9);

      // foreground bank (runners on this)
      B.ridge(ctx, {
        base: 820, amp: 74, freq: 0.0036, seed: 67, depth: 220,
        stops: [[0, '#4a3a6c'], [0.35, '#2e2652'], [1, '#131032']],
        rim: 'rgba(255,200,150,0.7)', rimW: 3, shadow: 'rgba(15,8,40,0.45)', shadowBlur: 26, shadowY: -12,
      });
      // small puddle + Mastodonsaurus head peeking
      ctx.save();
      ctx.fillStyle = 'rgba(255,190,160,0.3)';
      ctx.beginPath();
      ctx.ellipse(650, 676, 130, 22, -0.03, 0, TAU);
      ctx.fill();
      // head
      ctx.translate(690, 664);
      B.glow(ctx, 0, -6, 100, '#b8d88a', 0.25);
      const hd = [[-62, 10], [-56, -16], [-26, -28], [16, -30], [54, -20], [72, -4], [60, 10], [20, 18], [-30, 18]];
      B.path(ctx, hd, true, 0.9);
      ctx.fillStyle = B.vgrad(ctx, -30, 18, [[0, '#8aa06a'], [0.5, '#5a7258'], [1, '#2e3e4a']]);
      ctx.fill();
      ctx.strokeStyle = 'rgba(20,30,30,0.6)';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      // eyes on top
      for (const ex of [-18, 26]) {
        B.glow(ctx, ex, -28, 16, '#ffe08a', 0.45);
        ctx.fillStyle = B.rgrad(ctx, ex - 2, -31, 1, ex, -28, 8, [[0, '#fffbe0'], [0.5, '#ffd062'], [1, '#8a4a2a']]);
        ctx.beginPath();
        ctx.arc(ex, -28, 7.4, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#1c1410';
        ctx.beginPath();
        ctx.ellipse(ex, -28, 2.4, 5, 0, 0, TAU);
        ctx.fill();
      }
      // mouth line & spots
      ctx.strokeStyle = 'rgba(20,26,30,0.65)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-56, 4);
      ctx.quadraticCurveTo(0, 12, 64, 2);
      ctx.stroke();
      for (const [bx, by] of [[-34, -8], [8, -12], [40, -8], [-8, 2]]) B.dot(ctx, bx, by, 4, 'rgba(40,50,40,0.35)', 1);
      // ripples
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = `rgba(255,230,210,${0.4 - i * 0.1})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(-8, 18, 86 + i * 22, 14 + i * 4, 0, 0, Math.PI);
        ctx.stroke();
      }
      ctx.restore();

      // running Coelophysis
      C.raptor(ctx, 1430, 606, 0.84, { glow: '#ffcf8a', top: '#bfe6c8', mid: '#4aa99a', belly: '#ffe6b0', dark: '#1e5a66', stripe: 'rgba(20,74,84,0.6)', mid2: '#3a8a8a' }, 1.6, true);
      C.raptor(ctx, 1140, 606, 1.14, { glow: '#ffcf8a', top: '#c8f0d0', mid: '#4fb0a0', belly: '#ffe6b0', dark: '#1e5a66', stripe: 'rgba(20,74,84,0.6)', mid2: '#3a8a8a' }, 0.2, true);
      // dust puffs behind runners
      for (const [px, py, sz] of [[1040, 700, 46], [1012, 690, 32], [1330, 690, 36], [1306, 682, 24]]) {
        B.softBlob(ctx, px, py, sz, sz * 0.6, '#ffd0a8', 0.35, 'screen');
      }

      // foreground ferns & rocks
      const rk = (x, y, w, h, seed) => {
        const pts = [];
        for (let i = 0; i <= 8; i++) {
          const a = Math.PI + (i / 8) * Math.PI;
          pts.push([x + Math.cos(a) * w * (0.85 + 0.2 * Math.sin(seed + i * 1.9)), y + Math.sin(a) * h * (0.85 + 0.2 * Math.cos(seed * 2 + i * 2.3))]);
        }
        B.path(ctx, pts, true);
        ctx.fillStyle = B.vgrad(ctx, y - h, y + 8, [[0, '#5a4a82'], [0.5, '#33295e'], [1, '#18143c']]);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,196,150,0.65)';
        ctx.lineWidth = 2.4;
        ctx.stroke();
      };
      rk(930, 840, 100, 46, 3);
      rk(1560, 856, 120, 56, 6);
      rk(480, 850, 80, 36, 9);
      for (let i = 0; i < 7; i++) {
        C.fern(ctx, 1620 - i * 18, 1010, 160 + (i % 3) * 30, -1.85 + i * 0.07, 0.55, '#26305a', 'rgba(120,150,180,0.7)', 80 + i, 0.92, 4);
      }
      for (let i = 0; i < 5; i++) {
        C.fern(ctx, 30 + i * 18, 1010, 160 + i * 18, -1.25 - i * 0.07, -0.5, '#222a54', 'rgba(110,140,170,0.7)', 90 + i, 0.92, 4);
      }
      // warm particles
      for (let i = 0; i < 90; i++) {
        const x = rnd() * W, y = 80 + rnd() * 850;
        B.dot(ctx, x, y, 0.8 + rnd() * 2.2, i % 3 ? '#ffe2b8' : '#ffc2a8', 0.15 + rnd() * 0.45);
      }
      B.softBlob(ctx, 880, 1010, 520, 110, '#100c30', 0.4);
      B.finish(ctx, { grain: 0.24, vignette: 0.44, seed: 252 });
    },
    fx(ctx, t) {
      ctx.clearRect(0, 0, B.SW, B.SH);
      // early pterosaurs wheeling around the morning sun
      const ptero = (cx, cy, rx, ry, sp, ph, sc) => {
        const a = t * sp + ph;
        const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
        const fl = Math.sin(t * 6 + ph * 2);
        const dir = Math.sin(a) < 0 ? -1 : 1;
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(dir * sc, sc);
        const g2 = ctx.createLinearGradient(0, -20, 0, 14);
        g2.addColorStop(0, '#6a4a92');
        g2.addColorStop(1, '#3c2a68');
        ctx.fillStyle = g2;
        for (const sd of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(sd * 26, -18 - fl * 16, sd * 62, -4 - fl * 22);
          ctx.quadraticCurveTo(sd * 36, 2, sd * 22, 10);
          ctx.quadraticCurveTo(sd * 8, 8, 0, 5);
          ctx.closePath();
          ctx.fill();
        }
        ctx.beginPath();
        ctx.ellipse(0, 2, 10, 6, 0, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-6, 0);
        ctx.lineTo(-34, 4);
        ctx.lineTo(-8, 6);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-8, -2);
        ctx.lineTo(8, -20);
        ctx.lineTo(0, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      };
      ptero(1100, 400, 210, 74, 0.24, 0.4, 0.62);
      ptero(1160, 380, 280, 96, -0.18, 2.6, 0.5);
      ptero(1040, 430, 150, 54, 0.3, 4.4, 0.42);
      // ripples spreading from the pond
      for (let k = 0; k < 2; k++) {
        const q = (t * 0.35 + k * 0.5) % 1;
        ctx.strokeStyle = `rgba(255,230,210,${(1 - q) * 0.5})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(720, 682, 70 + q * 80, 12 + q * 12, 0, 0, TAU);
        ctx.stroke();
      }
      // a little fish leaps in the lake
      {
        const ph = (t * 0.27 + 0.2) % 1;
        if (ph < 0.22) {
          const u = ph / 0.22;
          const jx = 1040 + u * 70, jy = 666 - Math.sin(u * Math.PI) * 42;
          ctx.save();
          ctx.translate(jx, jy);
          ctx.rotate(-0.9 + u * 1.5);
          B.silFish(ctx, 0, 0, 0.7, 0, '#ffd9a0', Math.sin(u * Math.PI), 0.8);
          ctx.restore();
          ctx.strokeStyle = `rgba(255,235,220,${(1 - u) * 0.5})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(1040, 668, 12 + u * 22, 4 + u * 4, 0, 0, TAU);
          ctx.stroke();
        }
      }
      // dust puffs pulsing
      for (const [px, py, r] of [[1040, 702, 44], [1008, 692, 30], [1330, 690, 34]]) {
        B.softBlob(ctx, px + Math.sin(t * 0.8 + px) * 8, py - ((t * 10 + px) % 24), r, r * 0.6, '#ffd8b0', 0.12 + 0.06 * Math.sin(t * 1.5 + px), 'lighter');
      }
      // dragonflies
      for (let i = 0; i < 2; i++) {
        const cx = (i ? 520 : 1380) + Math.sin(t * 0.6 + i * 2) * 90;
        const cy = (i ? 470 : 400) + Math.cos(t * 0.8 + i) * 34;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(Math.sin(t + i) * 0.2);
        const fl = Math.sin(t * 26 + i) * 0.2;
        ctx.fillStyle = 'rgba(230,250,255,0.55)';
        for (const sd of [-1, 1]) {
          ctx.save();
          ctx.rotate(sd * 0.5 + fl * sd);
          ctx.beginPath();
          ctx.ellipse(0, -9 * sd - 6, 5, 11, 0, 0, TAU);
          ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = '#3a6a8a';
        ctx.beginPath();
        ctx.ellipse(0, 0, 2.4, 8, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
      // sun glow pulse
      B.glow(ctx, 1140, 566, 240 + 26 * Math.sin(t * 0.7), '#ffd6a0', 0.08);
      // drifting warm motes
      for (let i = 0; i < 34; i++) {
        const x = 60 + ((i * 199) % 1560) + Math.sin(t * 0.4 + i * 1.6) * 28;
        const y = 100 + ((i * 137 - t * (12 + (i % 3) * 5)) % 800 + 800) % 800;
        const tw = 0.5 + 0.5 * Math.sin(t * 1.5 + i * 2.2);
        B.glow(ctx, x, y, 8 + (i % 3) * 4, '#ffe2b0', 0.1 + tw * 0.22);
        B.dot(ctx, x, y, 1.2 + (i % 2) * 0.6, '#fff6e0', 0.2 + tw * 0.55);
      }
      // lake shimmer
      for (let i = 0; i < 12; i++) {
        const tw = Math.pow(0.5 + 0.5 * Math.sin(t * (1.6 + (i % 3) * 0.4) + i * 1.8), 3);
        if (tw > 0.25) B.sparkle(ctx, 1010 + ((i * 37) % 260), 640 + ((i * 13) % 70), 3 + tw * 4, '#fff0d0', tw * 0.8);
      }
    },
  });

  /* ============================================================== S12 JURASSIC */
  C.brachio = function (ctx, x, y, s, pal, flip) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale((flip ? -1 : 1) * s, s);
    B.glow(ctx, -10, -40, 300, pal.glow, 0.2);
    // tail (left)
    const tail = [[-90, -14], [-150, -4], [-210, -22], [-268, -54], [-314, -64], [-286, -40], [-232, -2], [-160, 24], [-92, 28]];
    B.path(ctx, tail, true, 0.9);
    ctx.fillStyle = B.vgrad(ctx, -64, 30, [[0, pal.top], [0.4, pal.mid], [1, pal.dark]]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(10,40,40,0.5)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    // far legs
    ctx.fillStyle = pal.dark;
    for (const [lx, ly, w] of [[-44, 48, 34], [86, 42, 30]]) {
      ctx.beginPath();
      ctx.roundRect(lx, ly, w, 128, 14);
      ctx.fill();
    }
    // body
    const body = [[-130, 10], [-114, -50], [-58, -88], [20, -96], [84, -74], [116, -24], [112, 36], [70, 68], [0, 76], [-74, 66], [-122, 42]];
    B.path(ctx, body, true);
    ctx.fillStyle = B.vgrad(ctx, -96, 78, [[0, pal.top], [0.35, pal.mid], [0.72, pal.mid2], [1, pal.belly]]);
    ctx.fill();
    ctx.save();
    B.path(ctx, body, true);
    ctx.clip();
    // belly sheen
    B.softBlob(ctx, 0, 74, 130, 34, '#fff0c0', 0.4);
    // spots
    const rnd = B.rng(77);
    for (let i = 0; i < 16; i++) {
      const bx = -100 + rnd() * 200, by = -70 + rnd() * 80;
      ctx.fillStyle = 'rgba(255,240,190,0.28)';
      ctx.beginPath();
      ctx.ellipse(bx, by, 10 + rnd() * 12, 6 + rnd() * 8, rnd(), 0, TAU);
      ctx.fill();
    }
    // top rim light
    ctx.strokeStyle = 'rgba(255,236,170,0.7)';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(-110, -48);
    ctx.bezierCurveTo(-60, -96, 50, -102, 108, -38);
    ctx.stroke();
    ctx.restore();
    B.path(ctx, body, true);
    ctx.strokeStyle = 'rgba(10,40,40,0.55)';
    ctx.lineWidth = 3;
    ctx.stroke();
    // near legs (pillars)
    const leg = (lx, ly, w, h, footDx) => {
      const pts = [[lx - w * 0.52, ly], [lx + w * 0.52, ly], [lx + w * 0.42 + footDx, ly + h], [lx - w * 0.42 + footDx, ly + h]];
      B.path(ctx, pts, true, 0.45);
      ctx.fillStyle = B.vgrad(ctx, ly, ly + h, [[0, pal.mid], [0.55, pal.mid2], [1, pal.dark]]);
      ctx.fill();
      ctx.strokeStyle = 'rgba(10,40,40,0.5)';
      ctx.lineWidth = 2.8;
      ctx.stroke();
      // rim light on front edge
      ctx.strokeStyle = 'rgba(255,236,170,0.55)';
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(lx + w * 0.44, ly + 6);
      ctx.lineTo(lx + w * 0.34 + footDx, ly + h - 10);
      ctx.stroke();
      // toenails
      ctx.fillStyle = '#fff0d0';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.ellipse(lx - w * 0.3 + footDx + i * w * 0.3, ly + h + 2, w * 0.13, 5, 0, 0, TAU);
        ctx.fill();
      }
    };
    leg(-92, 46, 44, 146, -6);
    leg(62, 44, 46, 144, 4);
    // neck: series of segments along a curve rising to the right
    const neckPts = [[76, -48], [100, -110], [140, -180], [196, -250], [262, -306], [312, -334]];
    const neckW = [74, 66, 58, 50, 42, 36];
    // sample smooth curve (Catmull-like via de Casteljau on quadratic pieces)
    const samples = [];
    for (let i = 0; i < neckPts.length - 1; i++) {
      const p0 = neckPts[i], p1 = neckPts[i + 1];
      for (let j = 0; j < 6; j++) {
        const t = j / 6;
        const x0 = B.lerp(p0[0], p1[0], t), y0 = B.lerp(p0[1], p1[1], t);
        const w0 = B.lerp(neckW[i], neckW[i + 1], t);
        samples.push([x0, y0, w0]);
      }
    }
    samples.push([neckPts[5][0], neckPts[5][1], 34]);
    // smooth neck ribbon
    const nTop = [], nBot = [];
    for (let i = 0; i < samples.length; i++) {
      const p = samples[i];
      const q = samples[Math.min(samples.length - 1, i + 1)];
      const tx = q[0] - p[0], ty = q[1] - p[1];
      const tl = Math.hypot(tx, ty) || 1;
      // normal pointing up-left (toward light)
      const nx = -ty / tl, ny = tx / tl;
      nTop.push([p[0] + nx * p[2] * 0.5, p[1] + ny * p[2] * 0.5]);
      nBot.push([p[0] - nx * p[2] * 0.5, p[1] - ny * p[2] * 0.5]);
    }
    ctx.beginPath();
    const nAll = nTop.concat(nBot.slice().reverse());
    B.path(ctx, nAll, true, 0.8);
    const ng = ctx.createLinearGradient(70, -60, 280, -330);
    ng.addColorStop(0, pal.mid);
    ng.addColorStop(0.45, pal.top);
    ng.addColorStop(1, pal.neckTop || pal.top);
    ctx.fillStyle = ng;
    ctx.fill();
    ctx.save();
    B.path(ctx, nAll, true, 0.8);
    ctx.clip();
    // neck rim light & shading
    B.strokePath(ctx, nTop.map((p) => [p[0] - 3, p[1] + 5]), 'rgba(255,238,170,0.75)', 9);
    B.strokePath(ctx, nBot.map((p) => [p[0] - 8, p[1] - 2]), 'rgba(20,70,70,0.35)', 14);
    for (let i = 0; i < 7; i++) {
      const p = samples[2 + i * 4];
      ctx.fillStyle = 'rgba(255,240,190,0.25)';
      ctx.beginPath();
      ctx.ellipse(p[0], p[1], 12, 8, 0.8, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    B.path(ctx, nAll, true, 0.8);
    ctx.strokeStyle = 'rgba(10,40,40,0.5)';
    ctx.lineWidth = 2.8;
    ctx.stroke();
    // head
    ctx.save();
    ctx.translate(318, -338);
    ctx.rotate(-0.1);
    // neck-head blend
    ctx.fillStyle = pal.top;
    ctx.beginPath();
    ctx.ellipse(-14, 8, 28, 23, 0.5, 0, TAU);
    ctx.fill();
    const hd = [[-22, 4], [-16, -16], [8, -26], [38, -22], [56, -8], [50, 4], [24, 12], [0, 18], [-16, 16]];
    B.path(ctx, hd, true, 0.85);
    ctx.fillStyle = B.vgrad(ctx, -26, 18, [[0, pal.top], [0.55, pal.mid], [1, pal.belly]]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(10,40,40,0.55)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    // mouth
    ctx.strokeStyle = 'rgba(10,40,40,0.6)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(52, 2);
    ctx.quadraticCurveTo(24, 10, -4, 10);
    ctx.stroke();
    // eye
    B.glow(ctx, 4, -10, 16, '#ffe08a', 0.4);
    ctx.fillStyle = B.rgrad(ctx, 2, -12, 1, 4, -10, 6.5, [[0, '#fffbe4'], [0.5, '#ffd062'], [1, '#8a4a2a']]);
    ctx.beginPath();
    ctx.arc(4, -10, 6, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#1c1410';
    ctx.beginPath();
    ctx.ellipse(5, -10, 2, 3.8, 0, 0, TAU);
    ctx.fill();
    B.dot(ctx, 2.4, -12.6, 1.7, '#ffffff', 0.95);
    // nostril + crest
    B.dot(ctx, 46, -9, 2.4, '#2a3c30', 0.8);
    ctx.strokeStyle = 'rgba(255,238,170,0.7)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-12, -20);
    ctx.quadraticCurveTo(12, -30, 40, -24);
    ctx.stroke();
    ctx.restore();
    // tiny sparkle near mouth (leaf)
    ctx.restore();
  };

  C.stego = function (ctx, x, y, s, pal) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    B.glow(ctx, 0, -20, 210, pal.glow, 0.2);
    // tail with spikes (left)
    const tail = [[-90, -8], [-144, 0], [-188, -8], [-212, -24], [-190, -18], [-180, 2], [-204, 22], [-168, 16], [-140, 22], [-92, 28]];
    B.path(ctx, tail, true, 0.85);
    ctx.fillStyle = B.vgrad(ctx, -26, 30, [[0, pal.top], [0.5, pal.mid], [1, pal.belly]]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,26,24,0.55)';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    // tail spikes (thagomizer)
    for (const [bx, by, tx, ty] of [[-196, -4, -232, -44], [-186, 8, -232, 4], [-178, 16, -210, 46], [-160, -12, -186, -54]]) {
      ctx.fillStyle = B.vgrad(ctx, ty, by, [[0, '#fff0c8'], [1, '#c8864a']]);
      ctx.beginPath();
      ctx.moveTo(bx - 6, by - 4);
      ctx.lineTo(tx, ty);
      ctx.lineTo(bx + 7, by + 4);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(60,30,20,0.6)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    // back plates (behind body)
    const plate = (bx, by, w, h, tilt, colA, colB) => {
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(tilt);
      B.glow(ctx, 0, -h * 0.5, w * 2.2, '#ffb86a', 0.28);
      ctx.beginPath();
      ctx.moveTo(-w * 0.5, 0);
      ctx.quadraticCurveTo(-w * 0.72, -h * 0.6, 0, -h);
      ctx.quadraticCurveTo(w * 0.72, -h * 0.6, w * 0.5, 0);
      ctx.closePath();
      const g = B.vgrad(ctx, -h, 0, [[0, colA], [0.55, colB], [1, '#8a3028']]);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,224,170,0.85)';
      ctx.lineWidth = 3;
      ctx.stroke();
      // veins
      ctx.strokeStyle = 'rgba(90,26,24,0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -h);
      ctx.lineTo(0, 0);
      ctx.moveTo(0, -h * 0.55);
      ctx.lineTo(-w * 0.34, -h * 0.16);
      ctx.moveTo(0, -h * 0.55);
      ctx.lineTo(w * 0.34, -h * 0.16);
      ctx.stroke();
      ctx.restore();
    };
    const plates = [[-92, -32, 42, 82, -0.34], [-58, -52, 48, 100, -0.2], [-20, -64, 54, 112, -0.06], [20, -62, 52, 106, 0.06], [58, -48, 48, 94, 0.18], [92, -30, 40, 78, 0.3], [118, -16, 32, 58, 0.42]];
    for (const p of plates) plate(p[0], p[1], p[2], p[3], p[4], '#ffe6a0', '#ff8a4a');
    // legs far
    ctx.fillStyle = pal.dark;
    for (const lx of [-58, 68]) {
      ctx.beginPath();
      ctx.roundRect(lx, 14, 26, 66, 10);
      ctx.fill();
    }
    // body
    const body = [[-112, 6], [-90, -26], [-30, -54], [36, -56], [92, -36], [128, -10], [140, 12], [120, 32], [60, 44], [-20, 48], [-84, 40], [-112, 26]];
    B.path(ctx, body, true, 0.95);
    ctx.fillStyle = B.vgrad(ctx, -56, 48, [[0, pal.top], [0.45, pal.mid], [0.82, pal.belly], [1, pal.belly2]]);
    ctx.fill();
    ctx.save();
    B.path(ctx, body, true, 0.95);
    ctx.clip();
    B.softBlob(ctx, 10, 48, 100, 24, '#fff0c0', 0.35);
    ctx.strokeStyle = 'rgba(255,240,190,0.65)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-88, -22);
    ctx.quadraticCurveTo(-20, -64, 80, -36);
    ctx.stroke();
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = 'rgba(90,50,30,0.25)';
      ctx.beginPath();
      ctx.ellipse(-70 + i * 38, -6 + (i % 2) * 14, 14, 8, 0.2, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    B.path(ctx, body, true, 0.95);
    ctx.strokeStyle = 'rgba(30,26,24,0.55)';
    ctx.lineWidth = 2.8;
    ctx.stroke();
    // near legs
    const leg = (lx, w, h) => {
      ctx.beginPath();
      ctx.roundRect(lx - w / 2, 20, w, h, 12);
      ctx.fillStyle = B.vgrad(ctx, 20, 20 + h, [[0, pal.mid], [1, pal.dark]]);
      ctx.fill();
      ctx.strokeStyle = 'rgba(30,26,24,0.5)';
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.fillStyle = '#fff0d0';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.ellipse(lx - w * 0.3 + i * w * 0.3, 20 + h + 1, w * 0.14, 4.4, 0, 0, TAU);
        ctx.fill();
      }
    };
    leg(-52, 34, 84);
    leg(84, 30, 82);
    // small head (right)
    const neckPts = [[100, 4], [128, 10], [152, 16], [166, 22], [158, 34], [132, 34], [108, 28]];
    B.path(ctx, neckPts, true, 0.9);
    ctx.fillStyle = B.vgrad(ctx, 0, 36, [[0, pal.top], [1, pal.mid]]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,26,24,0.55)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    // beak + eye
    B.dot(ctx, 166, 24, 4, '#3a2a22', 0.8);
    ctx.strokeStyle = 'rgba(30,26,24,0.6)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(164, 30);
    ctx.lineTo(142, 31);
    ctx.stroke();
    B.glow(ctx, 138, 16, 12, '#ffe08a', 0.4);
    ctx.fillStyle = B.rgrad(ctx, 137, 14, 1, 139, 16, 5, [[0, '#fffbe4'], [0.5, '#ffd062'], [1, '#8a4a2a']]);
    ctx.beginPath();
    ctx.arc(139, 16, 4.8, 0, TAU);
    ctx.fill();
    B.dot(ctx, 140, 16, 2, '#1c1410', 0.95);
    ctx.restore();
  };

  function drawConifer(ctx, x, baseY, topY, w, lean, pal, seed) {
    const rnd = B.rng(seed || 2);
    const tx = x + lean;
    // trunk
    ctx.beginPath();
    ctx.moveTo(x - w * 0.62, baseY);
    ctx.quadraticCurveTo(x - w * 0.3 + lean * 0.4, (baseY + topY) / 2, tx - w * 0.3, topY);
    ctx.lineTo(tx + w * 0.3, topY);
    ctx.quadraticCurveTo(x + w * 0.32 + lean * 0.4, (baseY + topY) / 2, x + w * 0.62, baseY);
    ctx.closePath();
    const g = ctx.createLinearGradient(x - w * 0.6, 0, x + w * 0.6, 0);
    g.addColorStop(0, pal.dark);
    g.addColorStop(0.55, pal.mid);
    g.addColorStop(0.9, pal.lit);
    g.addColorStop(1, pal.rim);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.save();
    ctx.clip();
    for (let i = 0; i < 26; i++) {
      const yy = baseY - (baseY - topY) * (i / 26);
      ctx.strokeStyle = i % 2 ? 'rgba(8,30,28,0.32)' : 'rgba(255,236,170,0.12)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(x - w, yy);
      ctx.quadraticCurveTo(x + w * 0.2, yy - 12, x + w, yy - 4);
      ctx.stroke();
    }
    ctx.restore();
    // branches / tufts at top
    const r = B.rng((seed || 1) * 5 + 1);
    for (let i = 0; i < 7; i++) {
      const yy = topY + 30 + i * 46 + r() * 20;
      if (yy > baseY - 150) break;
      const side = i % 2 ? 1 : -1;
      const len = 120 + r() * 90;
      for (let k = 0; k < 3; k++) {
        C.fern(ctx, B.lerp(x, tx, (baseY - yy) / (baseY - topY)) + side * (w * 0.25), yy, len * (0.7 + k * 0.12), side > 0 ? -0.25 + k * 0.12 : Math.PI + 0.25 - k * 0.12, side > 0 ? -0.35 : 0.35, pal.leafA, pal.leafB, seed * 31 + i * 7 + k, 0.92, 4.4);
      }
    }
  }

  B.defScene({
    id: 'triassic-ext',
    era: '三畳紀末の 大量絶滅',
    time: '約2億100万年前',
    title: 'だいちが さけて、あさが くる',
    text: 'だいちが ぱっくり さけて、おおきな かざんが ふんかした。くびの ながい はちゅうるいや、うみの おおきな なかまたちが すがたを けした。でも、ちいさな ふたあしの きょうりゅうたちは いきのこり、やがて せかいの あるじに なっていくんだ。',
    side: 'left',
    accent: '#ffb07a',
    note: 'ビッグファイブ ④ 三畳紀末',
    draw(ctx) {
      const W = 1680, H = 1040, rnd = B.rng(2011);
      // volcanic twilight sky
      ctx.fillStyle = B.vgrad(ctx, 0, 650, [[0, '#100a2a'], [0.34, '#321440'], [0.62, '#7a2638'], [0.82, '#d86a3e'], [0.94, '#ffb060'], [1, '#ffe2a8']]);
      ctx.fillRect(0, 0, W, 652);
      B.stars(ctx, rnd, 0, 0, W, 180, 70, { maxR: 1.2, alpha: 0.5 });
      // pale ringed sun behind ash
      B.glow(ctx, 1280, 190, 260, '#ffb070', 0.3);
      ctx.strokeStyle = 'rgba(255,200,140,0.55)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(1280, 190, 52, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,190,120,0.35)';
      ctx.beginPath();
      ctx.arc(1280, 190, 42, 0, TAU);
      ctx.fill();
      // ash cloud bank
      for (let i = 0; i < 18; i++) {
        const cx = rnd() * W, cy = 60 + rnd() * 230, rx = 120 + rnd() * 200;
        B.softBlob(ctx, cx, cy, rx, rx * 0.42, i % 3 ? '#1a0c1e' : '#3a1420', 0.36 + rnd() * 0.18);
        if (i % 4 === 0) B.softBlob(ctx, cx, cy + rx * 0.25, rx * 0.7, rx * 0.2, '#ff8a4a', 0.13, 'lighter');
      }
      // far ridge with volcanoes
      B.ridge(ctx, { base: 652, amp: 90, freq: 0.0025, seed: 41, depth: 120, stops: [[0, '#2a1226'], [0.5, '#1a0c1a'], [1, '#0e0610']], rim: 'rgba(255,130,70,0.35)', rimW: 2.4 });
      const cone = (cx, baseY, w, topY) => {
        const top = baseY - topY;
        const pts = [[cx - w, baseY], [cx - w * 0.32, baseY - top * 0.55], [cx - w * 0.12, topY], [cx + w * 0.14, topY], [cx + w * 0.34, baseY - top * 0.5], [cx + w, baseY]];
        B.fillPath(ctx, pts, B.vgrad(ctx, topY, baseY, [[0, '#1c0a18'], [0.55, '#2e1220'], [1, '#140810']]), { tension: 0.3 });
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        B.glow(ctx, cx, topY, w * 0.55, '#ff7a36', 0.55);
        ctx.strokeStyle = 'rgba(255,140,70,0.55)';
        ctx.lineWidth = 3;
        B.path(ctx, [[cx - w * 0.12, topY], [cx - w * 0.32, topY + top * 0.45], [cx - w, baseY]], false, 0.3);
        ctx.stroke();
        ctx.restore();
        for (let k = 0; k < 2; k++) {
          const sd = k ? 1 : -1;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = 'rgba(255,150,60,0.8)';
          ctx.lineWidth = 3.2;
          ctx.lineCap = 'round';
          B.path(ctx, [[cx + sd * 10, topY + 6], [cx + sd * w * 0.22, topY + top * 0.45], [cx + sd * w * 0.4, baseY - 4]], false, 0.6);
          ctx.stroke();
          ctx.restore();
        }
      };
      cone(900, 650, 210, 340);
      cone(1140, 650, 260, 250);
      cone(1400, 650, 300, 200);
      cone(1630, 650, 220, 330);
      // glowing rift splitting the horizon
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const riftPts = [[680, 656], [820, 670], [960, 660], [1100, 682], [1240, 668], [1400, 684], [1560, 672], [1700, 684]];
      B.glow(ctx, 1150, 668, 420, '#ff6a2a', 0.4);
      ctx.strokeStyle = 'rgba(255,190,90,0.85)';
      ctx.lineWidth = 4;
      B.path(ctx, riftPts, false, 0.7);
      ctx.stroke();
      ctx.restore();
      // ground
      ctx.fillStyle = B.vgrad(ctx, 650, H, [[0, '#241018'], [0.35, '#160a12'], [0.75, '#0c060c'], [1, '#050308']]);
      ctx.fillRect(0, 656, W, H - 656);
      B.ridge(ctx, { base: 760, amp: 40, freq: 0.004, seed: 63, depth: 300, stops: [[0, '#2a1220'], [0.45, '#180c16'], [1, '#08040a']], rim: 'rgba(255,130,70,0.3)', rimW: 2.2 });
      for (const pts of [
        [[860, 812], [940, 796], [1010, 818], [1090, 800]],
        [[1180, 842], [1260, 828], [1350, 848], [1440, 832]],
        [[960, 892], [1050, 878], [1130, 898], [1230, 884]],
      ]) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = 'rgba(255,100,40,0.3)';
        ctx.lineWidth = 10;
        B.path(ctx, pts, false, 0.8);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,180,90,0.88)';
        ctx.lineWidth = 2.4;
        B.path(ctx, pts, false, 0.8);
        ctx.stroke();
        ctx.restore();
      }
      // running small dinosaurs
      const pal = { glow: '#ffb060', top: '#3a1a22', mid: '#2a1018', belly: '#ffb87a', dark: '#12070c', stripe: 'rgba(255,140,70,0.35)', mid2: '#241018' };
      C.raptor(ctx, 1010, 728, 0.78, pal, 0.4, true);
      C.raptor(ctx, 1210, 742, 1.02, pal, 1.5, true);
      C.raptor(ctx, 1410, 700, 0.66, pal, 0.9, true);
      // cycad silhouettes
      ctx.save();
      ctx.globalAlpha = 0.85;
      C.cycad(ctx, 1610, 790, 1.2, { trunkA: '#1c0c18', trunkB: '#0e0610', leafA: '#2a1018', leafB: 'rgba(255,140,70,0.45)' }, 4, true);
      C.cycad(ctx, 840, 760, 0.8, { trunkA: '#1c0c18', trunkB: '#0e0610', leafA: '#2a1018', leafB: 'rgba(255,140,70,0.45)' }, 7, false);
      ctx.restore();
      B.ridge(ctx, { base: 902, amp: 54, freq: 0.004, seed: 77, depth: 180, stops: [[0, '#160a14'], [0.5, '#0c060c'], [1, '#050308']], rim: 'rgba(255,120,60,0.22)', rimW: 2 });
      B.finish(ctx, { grain: 0.26, vignette: 0.46, seed: 201 });
    },
    fx(ctx, t) {
      ctx.clearRect(0, 0, B.SW, B.SH);
      // smoke plumes from the rift volcanoes
      for (const [cx, cy, per, seed] of [[900, 344, 0.07, 1], [1140, 254, 0.06, 2], [1400, 204, 0.065, 3], [1630, 334, 0.075, 4]]) {
        for (let i = 0; i < 8; i++) {
          const ph = (t * per + i * 0.125 + seed * 0.1) % 1;
          const x = cx + Math.sin(ph * 5 + seed + i) * (14 + ph * 70) + ph * 90;
          const y = cy - ph * 280;
          const r = 20 + ph * 70;
          B.softBlob(ctx, x, y, r, r * 0.8, ph < 0.25 ? '#4a1a1c' : '#1c0c1a', 0.42 * Math.sin(Math.min(1, ph * 1.1) * Math.PI));
          if (ph < 0.22) B.glow(ctx, x, y, r * 1.2, '#ff7a36', 0.2 * (1 - ph * 4));
        }
      }
      // lava fountains along the rift
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const vents = [[900, 342], [1140, 252], [1400, 202], [1630, 332]];
      for (let v = 0; v < vents.length; v++) {
        const cx = vents[v][0], cy = vents[v][1];
        B.glow(ctx, cx, cy, 120 + Math.sin(t * 3 + v) * 18, '#ff7a30', 0.3);
        for (let i = 0; i < 14; i++) {
          const per = 1.6 + (i % 4) * 0.35;
          const ph = ((t / per + i * 0.193 + v * 0.31) % 1);
          const vx = (i % 2 ? 1 : -1) * (20 + (i % 5) * 24);
          const vy = 150 + (i % 4) * 44;
          const x = cx + vx * ph;
          const y = cy - vy * ph + 220 * ph * ph;
          const a = Math.max(0, 1 - ph);
          if (y > 660) continue;
          ctx.strokeStyle = `rgba(255,150,60,${a * 0.6})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x - vx * 0.06, y - (-vy + 440 * ph) * 0.06);
          ctx.stroke();
          B.glow(ctx, x, y, 11, '#ff9a4a', a * 0.5);
          B.dot(ctx, x, y, 2, '#fff0c0', a);
        }
      }
      ctx.restore();
      // pulsing rift glow at the horizon
      const rp = 0.6 + 0.4 * Math.sin(t * 1.8);
      B.softBlob(ctx, 1180, 668, 460, 46, '#ff6a2a', 0.16 + rp * 0.12, 'lighter');
      // embers
      for (let i = 0; i < 64; i++) {
        const ph = ((t * (0.05 + (i % 5) * 0.018) + i * 0.137) % 1);
        const x = ((i * 197 + Math.sin(ph * 8 + i) * 44) % B.SW + B.SW) % B.SW;
        const y = 820 - ph * 720;
        const a = Math.sin(ph * Math.PI) * (0.3 + 0.3 * Math.sin(t * 2.6 + i));
        B.glow(ctx, x, y, 7 + (i % 3) * 4, '#ff8a3a', a * 0.55);
        B.dot(ctx, x, y, 1.2 + (i % 2) * 0.6, '#ffe0a0', a);
      }
      // ash falling
      for (let i = 0; i < 54; i++) {
        const x = ((i * 151 + Math.sin(t * 0.4 + i) * 30 + t * 12) % (B.SW + 80)) - 40;
        const y = ((i * 89 + t * (22 + (i % 4) * 9)) % (B.SH + 40)) - 20;
        B.dot(ctx, x, y, 1 + (i % 3) * 0.7, i % 5 ? '#2a1a22' : '#ffb070', 0.3 + 0.2 * Math.sin(t + i));
      }
      // ground fissure pulse
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const gp = 0.5 + 0.5 * Math.sin(t * 2.2 + 1);
      for (const [gx, gy] of [[980, 806], [1300, 838], [1080, 884]]) B.glow(ctx, gx, gy, 90, '#ff6a2a', 0.12 + gp * 0.13);
      ctx.restore();
      // lightning
      const bolt = (t0, x0, y0, x1, y1, seed) => {
        const f = ((t % t0) + t0) % t0;
        if (f > 0.18) return;
        const a = Math.sin((f / 0.18) * Math.PI);
        const r = B.rng(seed);
        const pts = [];
        for (let i = 0; i <= 7; i++) {
          const u = i / 7;
          pts.push([B.lerp(x0, x1, u) + (r() - 0.5) * 32, B.lerp(y0, y1, u) + (r() - 0.5) * 12]);
        }
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        B.glow(ctx, (x0 + x1) / 2, (y0 + y1) / 2, 170, '#ffd0a0', a * 0.3);
        ctx.strokeStyle = `rgba(255,244,228,${a * 0.9})`;
        ctx.lineWidth = 2.4;
        B.path(ctx, pts, false, 0.1);
        ctx.stroke();
        ctx.restore();
      };
      bolt(4.7, 1080, 90, 1210, 280, 3);
      bolt(7.3, 1520, 70, 1430, 240, 8);
      // first glow of a new dawn on the left horizon
      B.softBlob(ctx, 140, 600, 260, 60, '#ffe0a0', 0.12 + 0.05 * Math.sin(t * 0.8), 'lighter');
    },
  });

  B.defScene({
    id: 'jurassic',
    era: 'ジュラ紀',
    time: '2億100万〜1億4500万年前',
    title: 'きょだいな ゆめ',
    text: 'くもの うえまで くびを のばして、ブラキオサウルスが はっぱを たべる。おやこの となりでは、ステゴサウルスが せなかの おおきな いたを ひからせている。そらを くぐる のは、はねを もった ちいさな アルケオプテリクス。とりに ちかい なかまの からだに うもうが はえ、それが やがて とりの はねに なっていったのかもしれない。ゆめみたいな じかんだね。',
    side: 'left',
    accent: '#ffe08a',
    note: 'ブラキオサウルスと ステゴサウルス',
    draw(ctx) {
      const W = 1680, H = 1040, rnd = B.rng(2100);
      ctx.fillStyle = B.vgrad(ctx, 0, H, [[0, '#072a30'], [0.3, '#124a48'], [0.58, '#2a7058'], [0.82, '#1c4e42'], [1, '#082a2a']]);
      ctx.fillRect(0, 0, W, H);
      // golden clearing light
      B.glow(ctx, 800, 270, 560, '#ffe89a', 0.5);
      B.glow(ctx, 800, 250, 250, '#fff6d4', 0.6);
      B.rays(ctx, 810, 60, 1100, 10, 1.15, '#ffecb0', 0.14, 0.045);
      // distant canopy silhouettes
      B.ridge(ctx, {
        base: 640, amp: 150, freq: 0.004, seed: 11, depth: 260,
        stops: [[0, 'rgba(150,210,160,0.55)'], [0.4, '#1c5a4a'], [1, '#0a3330']],
        rim: 'rgba(250,255,200,0.35)', rimW: 2, shadow: 'rgba(0,20,20,0.35)', shadowBlur: 24, shadowY: -10,
      });
      // far conifer silhouettes
      for (let i = 0; i < 9; i++) {
        const tx = 60 + i * 190 + (i % 3) * 30;
        ctx.fillStyle = `rgba(14,64,56,${0.4 + (i % 3) * 0.1})`;
        ctx.beginPath();
        ctx.moveTo(tx - 9, 690);
        ctx.lineTo(tx - 4, 120 + (i % 3) * 40);
        ctx.lineTo(tx + 4, 120 + (i % 3) * 40);
        ctx.lineTo(tx + 9, 690);
        ctx.closePath();
        ctx.fill();
        for (let j = -2; j <= 2; j++) C.fern(ctx, tx, 150 + (i % 3) * 40, 66, -Math.PI / 2 + j * 0.5, j * 0.35, 'rgba(26,90,70,0.6)', 'rgba(120,180,110,0.35)', i * 9 + j, 0.5, 2.2);
      }
      // mist
      B.mist(ctx, 420, 620, 520, 130, '#d8f0c0', 0.24, 'screen');
      B.mist(ctx, 1280, 600, 560, 150, '#fff0c0', 0.24, 'screen');

      // big conifers
      const conPal = { dark: '#0c2e2a', mid: '#1e5244', lit: '#3f7a56', rim: 'rgba(255,236,160,0.75)', leafA: '#246a52', leafB: 'rgba(190,230,130,0.7)' };
      drawConifer(ctx, 150, 860, -60, 64, -12, conPal, 2);
      drawConifer(ctx, 560, 850, -40, 74, 14, conPal, 5);
      drawConifer(ctx, 980, 840, -80, 62, -10, { dark: '#1a5044', mid: '#2a6a52', lit: '#5a9a62', rim: 'rgba(255,240,170,0.7)', leafA: '#3a8a62', leafB: 'rgba(220,240,150,0.7)' }, 8);
      // light shafts overlay
      B.rays(ctx, 810, 100, 880, 6, 1.0, '#fff0b8', 0.12, 0.04);

      // forest floor
      B.ridge(ctx, {
        base: 822, amp: 80, freq: 0.0036, seed: 31, depth: 220,
        stops: [[0, '#3a8a5a'], [0.4, '#1c5a44'], [1, '#082a2a']],
        rim: 'rgba(240,255,180,0.55)', rimW: 2.6, shadow: 'rgba(0,16,16,0.45)', shadowBlur: 26, shadowY: -12,
      });

      // ---- Brachiosaurus family (right)
      // ground shadow
      B.softBlob(ctx, 1215, 742, 220, 30, '#04181a', 0.5);
      C.brachio(ctx, 1225, 560, 0.94, { glow: '#ffe0a0', top: '#c8ecb8', mid: '#5a9e90', mid2: '#3f8080', dark: '#215a62', belly: '#f4ecc8', neckTop: '#e4f4c0' }, false);
      // baby brachiosaurus
      B.softBlob(ctx, 905, 742, 80, 14, '#04181a', 0.45);
      C.brachio(ctx, 905, 662, 0.36, { glow: '#ffe6b0', top: '#d8f4c0', mid: '#6aac98', mid2: '#4a8a86', dark: '#2a646a', belly: '#fff4d0', neckTop: '#ecf8c8' }, false);

      // ---- Stegosaurus (left)
      B.softBlob(ctx, 400, 744, 190, 26, '#04181a', 0.48);
      C.stego(ctx, 400, 640, 0.98, { glow: '#ffcf8a', top: '#f0e0a0', mid: '#b8a05a', belly: '#ffe9b0', belly2: '#8a6a44', dark: '#5a4630' });

      // cycads & ferns on floor
      C.cycad(ctx, 760, 830, 1.0, { trunkA: '#5a7a4a', trunkB: '#22423a', leafA: '#35945c', leafB: 'rgba(210,245,150,0.8)' }, 3, false);
      C.cycad(ctx, 1450, 838, 1.15, { trunkA: '#4a6e46', trunkB: '#1e3c36', leafA: '#2f8a56', leafB: 'rgba(200,240,140,0.8)' }, 6, true);
      for (let i = 0; i < 5; i++) C.fern(ctx, 1020 + i * 20, 850, 130 + i * 22, -2.1 + i * 0.2, 0.5, '#3a9a62', 'rgba(210,245,150,0.8)', 40 + i, 0.92, 4);
      // fallen mossy log bottom right
      B.fillPath(ctx, [[1330, 884], [1400, 852], [1560, 844], [1680, 864], [1680, 910], [1540, 896], [1400, 900], [1340, 912]], B.vgrad(ctx, 844, 912, [[0, '#4a7a4a'], [0.5, '#244836'], [1, '#0e2826']]), { stroke: 'rgba(220,250,170,0.4)', lw: 2.4 });
      C.mushroom(ctx, 1450, 880, 0.9, '#ffd27a', '#ffd27a');
      C.mushroom(ctx, 1482, 888, 0.7, '#5fe6d8', '#5fe6d8');
      // foreground dark ferns
      for (let i = 0; i < 6; i++) C.fern(ctx, 30 + i * 15, 1050, 230 + (i % 3) * 44, -1.08 - i * 0.09, 0.5, '#072622', 'rgba(26,80,60,0.8)', 80 + i, 0.95, 6);
      for (let i = 0; i < 5; i++) C.fern(ctx, 1668 - i * 13, 1050, 200 + (i % 2) * 50, -Math.PI + 0.7 + i * 0.1, -0.5, '#06201e', 'rgba(24,70,54,0.8)', 90 + i, 0.95, 6);
      // floating fluff & pollen
      for (let i = 0; i < 110; i++) {
        const x = rnd() * W, y = rnd() * 860;
        if (i % 4 === 0) {
          B.glow(ctx, x, y, 9, '#fff6d0', 0.25);
          B.dot(ctx, x, y, 2.2, '#fffbe6', 0.75);
        } else B.dot(ctx, x, y, 0.8 + rnd() * 2.2, i % 3 ? '#fff2c0' : '#c8ffd8', 0.15 + rnd() * 0.45);
      }
      B.softBlob(ctx, 880, 1000, 520, 120, '#04181a', 0.4);
      B.finish(ctx, { grain: 0.24, vignette: 0.44, seed: 210 });
    },
    fx(ctx, t) {
      ctx.clearRect(0, 0, B.SW, B.SH);
      // pterosaurs wheeling high above the clearing
      const pteroJ = (cx, cy, rx, ry, sp, ph, sc) => {
        const a = t * sp + ph;
        const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
        const fl = Math.sin(t * 5 + ph * 2);
        const dir = Math.sin(a) < 0 ? -1 : 1;
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(dir * sc, sc);
        ctx.fillStyle = 'rgba(22,76,82,0.8)';
        for (const sd of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(sd * 26, -18 - fl * 16, sd * 64, -4 - fl * 22);
          ctx.quadraticCurveTo(sd * 36, 2, sd * 22, 10);
          ctx.quadraticCurveTo(sd * 8, 8, 0, 5);
          ctx.closePath();
          ctx.fill();
        }
        ctx.beginPath();
        ctx.ellipse(0, 2, 10, 6, 0, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-6, 0);
        ctx.lineTo(-36, 4);
        ctx.lineTo(-8, 6);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-8, -2);
        ctx.lineTo(6, -22);
        ctx.lineTo(0, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      };
      pteroJ(640, 240, 170, 54, 0.22, 0.4, 0.56);
      pteroJ(850, 170, 210, 62, -0.18, 2.7, 0.48);
      pteroJ(760, 330, 130, 40, 0.28, 4.6, 0.4);
      // drifting light blooms across the forest floor
      for (let k = 0; k < 3; k++) {
        const ph = (t * 0.06 + k * 0.33) % 1;
        B.softBlob(ctx, 560 + ph * 980, 820 - Math.sin(ph * Math.PI) * 60, 190, 42, '#ffe9a8', 0.1 * Math.sin(ph * Math.PI), 'lighter');
      }
      // ---- Archaeopteryx gliding across the clearing
      const bx = 850 + Math.sin(t * 0.32) * 66;
      const by = 350 + Math.cos(t * 0.45) * 14;
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(-0.14 + Math.sin(t * 0.5) * 0.05);
      const flap = Math.sin(t * 3.2) * 0.2;
      B.glow(ctx, 0, 0, 130, '#ffe6a8', 0.22);
      // long feathered tail streaming left
      for (let i = -2; i <= 2; i++) {
        ctx.save();
        ctx.rotate(Math.PI + i * 0.085 + Math.sin(t * 2.2 + i) * 0.035);
        const g = ctx.createLinearGradient(30, 0, 138, 0);
        g.addColorStop(0, '#1c3a56');
        g.addColorStop(0.55, '#2a6a7a');
        g.addColorStop(1, '#ffe0a0');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(30, -5.5);
        ctx.quadraticCurveTo(86, -12, 136, 0);
        ctx.quadraticCurveTo(86, 12, 30, 5.5);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,236,190,0.65)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
      }
      // two feathered wings raised in a V
      for (const sd of [-1, 1]) {
        ctx.save();
        ctx.translate(-2, -4);
        const baseAng = sd < 0 ? -2.28 : -0.86;
        const ang = baseAng + (sd < 0 ? flap : -flap);
        const armLen = 62;
        const wx = Math.cos(ang) * armLen, wy = Math.sin(ang) * armLen;
        // long primaries fanning from the wrist
        for (let i = 0; i < 8; i++) {
          const u = i / 7;
          const fa = ang + (-0.06 + u * 1.05);
          const fl = 64 + 44 * Math.sin(Math.PI * (0.18 + u * 0.72));
          const cx0 = wx + Math.cos(fa) * fl * 0.56, cy0 = wy + Math.sin(fa) * fl * 0.56;
          const g = ctx.createLinearGradient(wx, wy, wx + Math.cos(fa) * fl * 1.05, wy + Math.sin(fa) * fl * 1.05);
          g.addColorStop(0, '#1a3a58');
          g.addColorStop(0.55, '#2f7288');
          g.addColorStop(0.88, '#ffd98a');
          g.addColorStop(1, '#fff2c8');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.ellipse(cx0, cy0, fl * 0.54, 9.2 - u * 1.4, fa, 0, TAU);
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,240,200,0.6)';
          ctx.lineWidth = 1.6;
          ctx.stroke();
          // white wing bar
          ctx.strokeStyle = 'rgba(255,250,232,0.85)';
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.moveTo(wx + Math.cos(fa) * fl * 0.34 - Math.sin(fa) * 5, wy + Math.sin(fa) * fl * 0.34 + Math.cos(fa) * 5);
          ctx.lineTo(wx + Math.cos(fa) * fl * 0.34 + Math.sin(fa) * 5, wy + Math.sin(fa) * fl * 0.34 - Math.cos(fa) * 5);
          ctx.stroke();
        }
        // shorter secondaries along the arm
        for (let i = 0; i < 6; i++) {
          const tt = 0.12 + i * 0.15;
          const sx0 = wx * tt, sy0 = wy * tt;
          const fa = ang + 0.62;
          const fl = 34 + i * 3;
          const g = ctx.createLinearGradient(sx0, sy0, sx0 + Math.cos(fa) * fl, sy0 + Math.sin(fa) * fl);
          g.addColorStop(0, '#24506a');
          g.addColorStop(0.7, '#3a8a96');
          g.addColorStop(1, '#ffe4a4');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.ellipse(sx0 + Math.cos(fa) * fl * 0.55, sy0 + Math.sin(fa) * fl * 0.55, fl * 0.52, 7.4, fa, 0, TAU);
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,240,200,0.5)';
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
        // arm bone
        ctx.strokeStyle = '#2a6a7a';
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(wx, wy);
        ctx.stroke();
        ctx.restore();
      }
      // body
      ctx.fillStyle = B.vgrad(ctx, -16, 16, [[0, '#3a8a9a'], [0.5, '#1c4a68'], [1, '#102a46']]);
      ctx.beginPath();
      ctx.ellipse(0, 0, 30, 15, -0.1, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,236,190,0.65)';
      ctx.lineWidth = 2;
      ctx.stroke();
      // head
      ctx.fillStyle = '#2c7a8a';
      ctx.beginPath();
      ctx.ellipse(-36, -6, 17, 12, -0.2, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,236,190,0.6)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      // beak + eye
      ctx.fillStyle = '#ffd98a';
      ctx.beginPath();
      ctx.moveTo(-50, -8);
      ctx.lineTo(-66, -3);
      ctx.lineTo(-50, 2);
      ctx.closePath();
      ctx.fill();
      B.glow(ctx, -40, -9, 8, '#fff0b0', 0.5);
      B.dot(ctx, -40, -9, 3, '#fffbe4', 1);
      B.dot(ctx, -40.5, -9, 1.5, '#1c1410', 1);
      // tucked feet
      ctx.strokeStyle = '#ffd98a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(12, 12);
      ctx.lineTo(24, 24);
      ctx.stroke();
      ctx.restore();

      // floating seeds / fluff
      for (let i = 0; i < 40; i++) {
        const x = 40 + ((i * 199) % 1600) + Math.sin(t * 0.42 + i * 1.7) * 40;
        const y = 60 + ((i * 149 + Math.cos(t * 0.33 + i) * 30 + t * (6 + (i % 3) * 3)) % 860);
        const tw = 0.5 + 0.5 * Math.sin(t * 1.3 + i * 2.1);
        if (i % 4 === 0) {
          B.glow(ctx, x, y, 12, '#fff2c0', 0.14 + tw * 0.22);
          ctx.strokeStyle = `rgba(255,250,230,${0.3 + tw * 0.45})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(x - 5, y + 3);
          ctx.quadraticCurveTo(x, y - 4, x + 6, y - 2);
          ctx.stroke();
        } else {
          B.dot(ctx, x, y, 1 + (i % 3) * 0.6, '#fff6d8', 0.15 + tw * 0.5);
        }
      }
      // mist drifting
      B.softBlob(ctx, 500 + Math.sin(t * 0.15) * 60, 640, 420, 70, '#e8f8c8', 0.07, 'lighter');
      B.softBlob(ctx, 1250 + Math.sin(t * 0.12 + 2) * 60, 620, 400, 70, '#fff0c8', 0.07, 'lighter');
      // light pulse
      B.glow(ctx, 800, 260, 240 + Math.sin(t * 0.7) * 28, '#fff0b8', 0.07);
    },
  });
})();
