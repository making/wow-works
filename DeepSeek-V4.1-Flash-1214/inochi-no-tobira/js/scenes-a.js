/* Cover, endpapers, title spread, and the first four eras. */
(function () {
  const B = window.B;
  const TAU = Math.PI * 2;
  B.scenes = [];
  B.defScene = (o) => B.scenes.push(o);

  const GOLD = '#ffd98a';
  const GOLD2 = '#fff1c4';

  function goldGrad(ctx, y0, y1) {
    return B.vgrad(ctx, y0, y1, [
      [0, '#fff3c9'],
      [0.25, '#e9bd68'],
      [0.5, '#fff0be'],
      [0.75, '#c38f3f'],
      [1, '#ffe3a0'],
    ]);
  }

  function archPath(ctx, cx, springY, r, bottom) {
    ctx.beginPath();
    ctx.moveTo(cx - r, bottom);
    ctx.lineTo(cx - r, springY);
    ctx.arc(cx, springY, r, Math.PI, 0);
    ctx.lineTo(cx + r, bottom);
    ctx.closePath();
  }

  /* ---------------------------------------------------------------- COVER */
  B.art = B.art || {};
  B.art.cover = function (ctx) {
    const W = 840, H = 1040, rnd = B.rng(101);
    ctx.fillStyle = B.vgrad(ctx, 0, H, [
      [0, '#0a1138'],
      [0.4, '#101c52'],
      [0.75, '#0a1238'],
      [1, '#050920'],
    ]);
    ctx.fillRect(0, 0, W, H);
    B.glow(ctx, 420, 560, 520, '#3448a8', 0.4);
    B.glow(ctx, 420, 600, 330, '#ff9d55', 0.14);

    // velvet weave
    ctx.save();
    for (let i = 0; i < 2600; i++) {
      const x = rnd() * W, y = rnd() * H;
      ctx.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.07)';
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.restore();

    // tiny background stars and orbit rings
    B.stars(ctx, rnd, 70, 70, W - 140, H - 140, 90, { maxR: 1.1, alpha: 0.45, sparkle: 0.03 });
    ctx.save();
    ctx.strokeStyle = 'rgba(255,220,150,0.14)';
    ctx.lineWidth = 1;
    for (const r of [250, 315, 385]) {
      ctx.beginPath();
      ctx.ellipse(420, 560, r, r * 0.42, -0.5, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();

    // gold frame
    const gold = goldGrad(ctx, 30, H - 30);
    ctx.save();
    ctx.strokeStyle = gold;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(34, 34, W - 68, H - 68, 28);
    ctx.stroke();
    ctx.lineWidth = 1.2;
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.roundRect(48, 48, W - 96, H - 96, 20);
    ctx.stroke();
    ctx.restore();
    // corner stars
    for (const [x, y] of [[70, 70], [770, 70], [70, 970], [770, 970]]) {
      B.sparkle(ctx, x, y, 9, '#ffe6a6', 0.9);
    }
    // corner flourishes
    ctx.save();
    ctx.strokeStyle = 'rgba(255,225,160,0.55)';
    ctx.lineWidth = 1.4;
    for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      const ox = 420 + sx * 386, oy = 520 + sy * 486;
      ctx.beginPath();
      ctx.moveTo(ox - sx * 70, oy);
      ctx.quadraticCurveTo(ox - sx * 22, oy - sy * 4, ox - sx * 14, oy - sy * 34);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ox, oy - sy * 54);
      ctx.quadraticCurveTo(ox - sx * 4, oy - sy * 20, ox - sx * 30, oy - sy * 12);
      ctx.stroke();
    }
    ctx.restore();

    // ---- portal arch
    const cx = 420, r = 150, springY = 498, bottom = 792;
    ctx.save();
    archPath(ctx, cx, springY, r, bottom);
    ctx.clip();
    ctx.fillStyle = B.vgrad(ctx, 340, 800, [
      [0, '#120a44'],
      [0.28, '#3b1a6b'],
      [0.52, '#93336f'],
      [0.74, '#f27a55'],
      [1, '#ffd684'],
    ]);
    ctx.fillRect(250, 330, 340, 480);
    B.softBlob(ctx, 340, 470, 130, 100, '#4b7cff', 0.5, 'screen');
    B.softBlob(ctx, 500, 520, 120, 90, '#ff5f8f', 0.45, 'screen');
    B.softBlob(ctx, 420, 640, 150, 100, '#ffbe5c', 0.55, 'screen');
    B.stars(ctx, rnd, 270, 340, 300, 330, 90, { maxR: 1.5, alpha: 0.9, sparkle: 0.06 });
    // radiant star
    B.glow(ctx, 420, 600, 150, '#fff1c9', 0.85);
    B.sparkle(ctx, 420, 600, 34, '#fffbe8', 1, 0);
    // rays upward
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 11; i++) {
      const a = Math.PI + 0.25 + (i / 10) * (Math.PI - 0.5);
      const g = ctx.createLinearGradient(420, 720, 420 + Math.cos(a) * 280, 720 + Math.sin(a) * 280);
      g.addColorStop(0, 'rgba(255,236,180,0.4)');
      g.addColorStop(1, 'rgba(255,200,120,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(420, 720);
      ctx.lineTo(420 + Math.cos(a - 0.045) * 330, 720 + Math.sin(a - 0.045) * 330);
      ctx.lineTo(420 + Math.cos(a + 0.045) * 330, 720 + Math.sin(a + 0.045) * 330);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    // hills inside portal
    B.fillPath(ctx, [[240, 800], [270, 742], [330, 752], [390, 726], [450, 750], [520, 730], [590, 756], [620, 800]], B.vgrad(ctx, 720, 800, [[0, '#2a1650'], [1, '#140b34']]));
    // tiny travellers silhouettes in the portal
    ctx.save();
    ctx.fillStyle = '#1b1038';
    ctx.strokeStyle = '#1b1038';
    B.icon(ctx, 'mammoth', 322, 726, 26, '#1b1038', 1);
    B.icon(ctx, 'brachio', 512, 716, 30, '#1b1038', 1);
    B.icon(ctx, 'human', 420, 720, 30, '#1b1038', 1);
    B.glow(ctx, 440, 712, 16, '#ffe9a8', 0.95);
    B.dot(ctx, 441, 712, 3, '#fff8dd', 1);
    ctx.restore();
    ctx.restore();

    // glowing door light spilling on floor
    B.glow(ctx, 420, 792, 150, '#ffcf7a', 0.35);

    // gold arch frame
    ctx.save();
    archPath(ctx, cx, springY, r, bottom);
    ctx.strokeStyle = 'rgba(4,7,24,0.7)';
    ctx.lineWidth = 18;
    ctx.stroke();
    ctx.strokeStyle = gold;
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,250,224,0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx - r - 7, bottom - 4);
    ctx.lineTo(cx - r - 7, springY);
    ctx.arc(cx, springY, r + 7, Math.PI, Math.PI * 1.55);
    ctx.stroke();
    // inner thin arch
    archPath(ctx, cx, springY, r - 12, bottom - 10);
    ctx.strokeStyle = 'rgba(255,232,170,0.4)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();

    // keystone star above arch
    B.sparkle(ctx, cx, springY - r - 18, 11, GOLD2, 0.95);
    // side pillar dots
    for (let i = 0; i < 4; i++) {
      B.dot(ctx, cx - r - 26, 540 + i * 62, 2.4, GOLD, 0.7);
      B.dot(ctx, cx + r + 26, 540 + i * 62, 2.4, GOLD, 0.7);
    }

    // frieze of eras
    const kinds = ['spark', 'cell', 'charnia', 'trilobite', 'anomalo', 'raptor', 'brachio', 'mammoth', 'human'];
    ctx.save();
    ctx.strokeStyle = 'rgba(255,220,150,0.4)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(128, 872);
    ctx.lineTo(712, 872);
    ctx.stroke();
    ctx.restore();
    kinds.forEach((k, i) => {
      const x = 152 + i * 67;
      B.glow(ctx, x, 866, 24, '#ffcf7a', 0.22);
      B.icon(ctx, k, x, 864, 22, i === kinds.length - 1 ? GOLD2 : '#f7d48f', 0.95);
    });
    // little diamonds between
    for (let i = 0; i < 8; i++) {
      B.dot(ctx, 185.5 + i * 67, 872, 2, GOLD, 0.9);
    }
    for (const x of [128, 712]) B.sparkle(ctx, x, 872, 6, GOLD2, 0.9);

    B.finish(ctx, { grain: 0.26, vignette: 0.5, seed: 3 });
  };

  /* -------------------------------------------------------------- ENDPAPER */
  B.art.endpaper = function (ctx, seed) {
    const W = 840, H = 1040, rnd = B.rng(seed || 404);
    ctx.fillStyle = B.vgrad(ctx, 0, H, [
      [0, '#0b143e'],
      [0.5, '#0e1a4a'],
      [1, '#070c2c'],
    ]);
    ctx.fillRect(0, 0, W, H);
    B.glow(ctx, 420, 500, 420, '#2e45a0', 0.35);
    // faint celestial grid
    ctx.save();
    ctx.strokeStyle = 'rgba(255,225,165,0.09)';
    ctx.lineWidth = 1;
    for (let r = 80; r <= 520; r += 80) {
      ctx.beginPath();
      ctx.arc(420, 480, r, 0, TAU);
      ctx.stroke();
    }
    for (let a = 0; a < 12; a++) {
      ctx.beginPath();
      ctx.moveTo(420 + Math.cos((a / 12) * TAU) * 60, 480 + Math.sin((a / 12) * TAU) * 60);
      ctx.lineTo(420 + Math.cos((a / 12) * TAU) * 540, 480 + Math.sin((a / 12) * TAU) * 540);
      ctx.stroke();
    }
    ctx.restore();
    B.stars(ctx, rnd, 60, 60, W - 120, H - 120, 260, { maxR: 1.6, alpha: 0.85, sparkle: 0.05 });

    // constellations
    const cons = [
      [[120, 170], [178, 128], [236, 160], [300, 132], [356, 188], [330, 250]],
      [[520, 110], [580, 156], [650, 132], [706, 190], [668, 252], [596, 232]],
      [[110, 790], [166, 742], [232, 770], [268, 836], [204, 884]],
      [[590, 780], [648, 742], [716, 782], [704, 858], [630, 878], [576, 836]],
    ];
    for (const c of cons) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,222,160,0.42)';
      ctx.lineWidth = 1.2;
      B.path(ctx, c, false);
      ctx.stroke();
      ctx.restore();
      for (const p of c) {
        B.glow(ctx, p[0], p[1], 12, '#ffe2a0', 0.4);
        B.dot(ctx, p[0], p[1], 2.6, '#fff0c4', 0.95);
      }
    }
    // compass rose
    ctx.save();
    ctx.translate(420, 300);
    ctx.strokeStyle = 'rgba(255,222,160,0.5)';
    ctx.fillStyle = 'rgba(255,222,160,0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, 54, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 40, 0, TAU);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU, l = i % 2 ? 28 : 46, w = i % 2 ? 5 : 8;
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(0, -l);
      ctx.lineTo(w, 0);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    // border
    ctx.strokeStyle = 'rgba(255,222,160,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(30, 30, W - 60, H - 60, 24);
    ctx.stroke();
    B.sparkle(ctx, 420, 300, 10, '#fff1c9', 0.9);
    B.finish(ctx, { grain: 0.28, vignette: 0.55, seed: seed || 404 });
  };

  /* ------------------------------------------------------------- BACK COVER */
  B.art.backcover = function (ctx) {
    const W = 840, H = 1040, rnd = B.rng(777);
    ctx.fillStyle = B.vgrad(ctx, 0, H, [[0, '#0a1238'], [0.45, '#0f1b50'], [1, '#060a24']]);
    ctx.fillRect(0, 0, W, H);
    B.glow(ctx, 420, 390, 380, '#3a48b0', 0.4);
    B.glow(ctx, 420, 390, 180, '#ffbf6a', 0.2);
    B.stars(ctx, rnd, 60, 60, W - 120, H - 120, 220, { maxR: 1.6, alpha: 0.8, sparkle: 0.05 });
    // celestial rings
    ctx.save();
    ctx.strokeStyle = 'rgba(255,222,160,0.28)';
    ctx.lineWidth = 1.4;
    for (const r of [110, 170, 235]) {
      ctx.beginPath();
      ctx.arc(420, 390, r, 0, TAU);
      ctx.stroke();
    }
    ctx.setLineDash([3, 12]);
    ctx.strokeStyle = 'rgba(255,232,190,0.4)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(420, 390, 200, 0, TAU);
    ctx.stroke();
    ctx.restore();
    // central star
    B.glow(ctx, 420, 390, 200, '#ffcf80', 0.45);
    B.sparkle(ctx, 420, 390, 54, '#fff6d8', 1);
    B.sparkle(ctx, 420, 390, 26, '#ffffff', 1, 0.5);
    // constellation arc
    const arc = [[120, 690], [190, 640], [268, 660], [330, 590], [410, 600], [480, 560], [560, 590], [640, 540], [712, 566]];
    ctx.save();
    ctx.strokeStyle = 'rgba(255,222,160,0.4)';
    ctx.lineWidth = 1.3;
    B.path(ctx, arc, false);
    ctx.stroke();
    ctx.restore();
    for (const p of arc) {
      B.glow(ctx, p[0], p[1], 12, '#ffe2a0', 0.4);
      B.dot(ctx, p[0], p[1], 2.6, '#fff0c4', 0.95);
    }
    // gold frame
    ctx.save();
    ctx.strokeStyle = goldGrad(ctx, 30, H - 30);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(36, 36, W - 72, H - 72, 26);
    ctx.stroke();
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(50, 50, W - 100, H - 100, 18);
    ctx.stroke();
    ctx.restore();
    for (const [x, y] of [[72, 72], [768, 72], [72, 968], [768, 968]]) B.sparkle(ctx, x, y, 8, '#ffe6a6', 0.9);
    B.finish(ctx, { grain: 0.26, vignette: 0.5, seed: 777 });
  };

  /* ------------------------------------------------------------ TITLE PAGE S0 */
  B.defScene({
    id: 'title',
    special: 'title',
    kind: 'title',
    side: 'right',
    title: '138億年の とびら',
    draw(ctx) {
      const W = 1680, H = 1040, rnd = B.rng(6);
      ctx.fillStyle = B.vgrad(ctx, 0, H, [
        [0, '#040720'],
        [0.5, '#0c1140'],
        [1, '#070a26'],
      ]);
      ctx.fillRect(0, 0, W, H);
      // dreamy nebula
      B.softBlob(ctx, 1580, 240, 420, 320, '#4a3fb0', 0.4, 'screen');
      B.softBlob(ctx, 900, 760, 360, 280, '#7b3a8f', 0.28, 'screen');
      B.softBlob(ctx, 1280, 540, 480, 400, '#ff9c52', 0.16, 'screen');
      B.stars(ctx, rnd, 840, 0, 840, H, 380, { maxR: 1.7, alpha: 0.85, sparkle: 0.05 });
      B.stars(ctx, rnd, 0, 0, 840, H, 160, { maxR: 1.4, alpha: 0.5 });

      const dx = 1262, springY = 500, r = 92, bottom = 772;
      // gold floor path spilling out of the door
      const pathPts = [[dx, 766], [1330, 802], [1420, 852], [1492, 912], [1548, 992]];
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(255,220,140,0.22)';
      ctx.lineWidth = 58;
      ctx.lineCap = 'round';
      B.path(ctx, pathPts, false);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,236,180,0.35)';
      ctx.lineWidth = 16;
      B.path(ctx, pathPts, false);
      ctx.stroke();
      ctx.restore();
      // path sparkles
      for (let i = 0; i < 46; i++) {
        const t = rnd(), seg = Math.min(3, Math.floor(t * 4)), f = t * 4 - seg;
        const p0 = pathPts[seg], p1 = pathPts[seg + 1];
        const x = B.lerp(p0[0], p1[0], f) + (rnd() - 0.5) * 54 * (0.4 + t);
        const y = B.lerp(p0[1], p1[1], f) + (rnd() - 0.5) * 22;
        B.dot(ctx, x, y, 1 + rnd() * 2.2, '#ffe9b0', 0.35 + rnd() * 0.5);
      }

      // door frame glow
      B.glow(ctx, dx, 600, 330, '#ffbf6a', 0.3);
      B.glow(ctx, dx, 600, 170, '#ffe6aa', 0.35);

      // walls around door: two stone pillars / night wall
      ctx.save();
      // left door leaf (slightly ajar)
      archPath(ctx, dx, springY, r - 10, bottom);
      ctx.fillStyle = B.vgrad(ctx, 400, 780, [
        [0, '#1b2a5c'],
        [0.5, '#16214c'],
        [1, '#0d1436'],
      ]);
      ctx.fill();
      // glowing interior slit on right side
      ctx.save();
      archPath(ctx, dx, springY, r - 10, bottom);
      ctx.clip();
      const g = B.vgrad(ctx, 400, 790, [
        [0, '#fffbe8'],
        [0.4, '#ffe8a8'],
        [0.75, '#ffb75e'],
        [1, '#ff8a4c'],
      ]);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(dx + 22, 400);
      ctx.quadraticCurveTo(dx + 62, 420, dx + 66, 470);
      ctx.lineTo(dx + 70, 780);
      ctx.lineTo(dx + 22, 780);
      ctx.closePath();
      ctx.fill();
      // door leaf with panels
      ctx.fillStyle = B.vgrad(ctx, 400, 780, [
        [0, '#263c7c'],
        [0.45, '#1a2c62'],
        [1, '#101a44'],
      ]);
      ctx.beginPath();
      ctx.moveTo(dx - 82, 780);
      ctx.lineTo(dx - 82, 500);
      ctx.arc(dx, 500, 82, Math.PI, Math.PI * 1.72);
      ctx.lineTo(dx + 22, 438);
      ctx.lineTo(dx + 22, 780);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,220,150,0.55)';
      ctx.lineWidth = 2;
      ctx.stroke();
      // panels
      ctx.strokeStyle = 'rgba(255,220,150,0.3)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(dx - 66, 486, 70, 110, 10);
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(dx - 66, 616, 70, 130, 10);
      ctx.stroke();
      // handle
      B.glow(ctx, dx + 6, 600, 14, '#ffe5a0', 0.8);
      B.dot(ctx, dx + 6, 600, 4.5, '#ffe9b4', 1);
      ctx.restore();
      // arch frame
      archPath(ctx, dx, springY, r, bottom);
      ctx.strokeStyle = goldGrad(ctx, 380, 800);
      ctx.lineWidth = 7;
      ctx.stroke();
      archPath(ctx, dx, springY, r + 11, bottom + 10);
      ctx.strokeStyle = 'rgba(255,220,150,0.35)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
      B.sparkle(ctx, dx, springY - r - 16, 12, GOLD2, 0.95);

      // threshold steps
      ctx.save();
      ctx.fillStyle = B.vgrad(ctx, 768, 800, [[0, '#243670'], [1, '#0e1638']]);
      ctx.beginPath();
      ctx.roundRect(dx - 122, 768, 244, 16, 6);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,220,150,0.5)';
      ctx.fillRect(dx - 118, 768, 236, 2);
      ctx.restore();

      // little procession walking out along the path
      const walkers = [
        { k: 'spark', x: 1284, y: 782, s: 12, a: 1 },
        { k: 'fish', x: 1322, y: 806, s: 20, a: 0.95, r: 0.2 },
        { k: 'trilobite', x: 1368, y: 828, s: 21, a: 0.95, r: 0.4 },
        { k: 'charnia', x: 1408, y: 850, s: 24, a: 0.95 },
        { k: 'raptor', x: 1448, y: 872, s: 26, a: 0.95, r: 0.15 },
        { k: 'mammoth', x: 1492, y: 906, s: 30, a: 1 },
        { k: 'human', x: 1536, y: 956, s: 36, a: 1 },
      ];
      for (const w of walkers) {
        const fl = Math.sin(w.x * 0.11) * 1.5;
        B.glow(ctx, w.x, w.y + fl, w.s * 1.5, '#ffd27a', 0.28);
        B.icon(ctx, w.k, w.x, w.y + fl, w.s, GOLD, w.a, w.r || 0);
      }
      B.sparkle(ctx, 1528, 928, 7, '#fff6da', 0.95);

      // floating motes
      for (let i = 0; i < 60; i++) {
        const x = 860 + rnd() * 800, y = 60 + rnd() * 900;
        B.dot(ctx, x, y, 0.8 + rnd() * 2.2, rnd() < 0.5 ? '#ffe6b0' : '#bfe0ff', 0.25 + rnd() * 0.5);
      }
      B.finish(ctx, { grain: 0.2, vignette: 0.35, seed: 6 });
    },
    fx(ctx, t) {
      ctx.clearRect(0, 0, B.SW, B.SH);
      B.shootingStar(ctx, t, 7.5, 0.15, [1560, 60], [1260, 190], 150, '#fff2cc', 0.8);
      B.shootingStar(ctx, t, 9.0, 0.62, [980, 40], [860, 120], 90, '#cfe6ff', 0.6);
      const dx = 1262;
      const pulse = 0.5 + 0.5 * Math.sin(t * 1.6);
      B.glow(ctx, dx + 44, 590, 130 + pulse * 26, '#ffe2a0', 0.16 + pulse * 0.1);
      // rising motes from the door
      for (let i = 0; i < 26; i++) {
        const sp = 0.018 + (i % 5) * 0.006;
        const ph = (t * sp + i * 0.137) % 1;
        const x = dx + Math.sin(i * 2.3 + ph * 6.5) * (40 + (i % 4) * 26) - ph * 130;
        const y = 760 - ph * 360;
        const a = Math.sin(ph * Math.PI) * 0.8;
        B.glow(ctx, x, y, 7 + (i % 3) * 4, '#ffe6a8', a * 0.5);
        B.dot(ctx, x, y, 1.6 + (i % 3) * 0.6, '#fff6dc', a);
      }
      // twinkles along path
      for (let i = 0; i < 10; i++) {
        const ph = (t * 0.5 + i * 0.17) % 1;
        const x = 1300 + i * 26 + Math.sin(t + i) * 8;
        const y = 790 + Math.pow(i / 10, 1.5) * 190;
        B.sparkle(ctx, x, y, 3 + 3 * Math.sin(ph * Math.PI), '#fff0c8', 0.5 * Math.sin(ph * Math.PI));
      }
    },
  });

  /* ------------------------------------------------------------- S1 BIG BANG */
  B.defScene({
    id: 'bigbang',
    era: '宇宙のはじまり',
    time: '138億年前',
    title: 'はじまりの ひかり',
    text: 'なにも ない、くらい くらい せかい。そこに、まぶしい ひかりの つぶが ひとつ、ポン！と うまれた。ひかりは いっしゅんの あいだに ふくらみ、ひろがり、ちりも ほしも ない せかいに、はじめての「じかん」と「ひかり」を つくった。めまぐるしく うまれる りゅうしと エネルギーの なかから、やがて はじめての ほしが かがやきだす。これが、138億年の おはなしの はじまりだよ。',
    side: 'left',
    accent: '#ffb35e',
    note: 'ビッグバン',
    draw(ctx) {
      const W = 1680, H = 1040, cx = 1030, cy = 430, rnd = B.rng(138);
      ctx.fillStyle = B.vgrad(ctx, 0, H, [[0, '#04030e'], [0.55, '#0a051c'], [1, '#05030f']]);
      ctx.fillRect(0, 0, W, H);
      // distant nebula fields
      B.softBlob(ctx, 300, 230, 420, 300, '#3a2a9a', 0.4, 'screen');
      B.softBlob(ctx, 1480, 760, 380, 320, '#8a2a7a', 0.35, 'screen');
      B.softBlob(ctx, 260, 800, 360, 280, '#1d4d8a', 0.32, 'screen');
      B.stars(ctx, rnd, 0, 0, W, H, 520, { maxR: 1.8, alpha: 0.8, sparkle: 0.05 });

      // huge layered glow
      B.glow(ctx, cx, cy, 880, '#5a2aa8', 0.5);
      B.glow(ctx, cx, cy, 640, '#e8457a', 0.45);
      B.glow(ctx, cx, cy, 430, '#ffa64a', 0.55);
      B.glow(ctx, cx, cy, 240, '#fff0c0', 0.8);

      // galaxy-like swirl of particles
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.22);
      ctx.scale(1, 0.7);
      ctx.globalCompositeOperation = 'lighter';
      const pal = ['#fff3cf', '#ffd27a', '#ff8a6b', '#ff6aa2', '#7fe3ff', '#b48bff'];
      for (let i = 0; i < 1100; i++) {
        const arm = i % 3;
        const rad = 40 + Math.pow(rnd(), 0.72) * 600;
        const ang = arm * ((TAU * 2) / 3) + rad * 0.009 + (rnd() - 0.5) * 0.55;
        const x = Math.cos(ang) * rad + (rnd() - 0.5) * 36;
        const y = Math.sin(ang) * rad * 0.92 + (rnd() - 0.5) * 26;
        const c = pal[(rnd() * pal.length) | 0];
        const r = 0.6 + Math.pow(rnd(), 2) * 2.6;
        ctx.globalAlpha = 0.25 + rnd() * 0.65;
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.fill();
      }
      // spiral filament strokes
      for (let a = 0; a < 3; a++) {
        for (let k = 0; k < 3; k++) {
          ctx.beginPath();
          const pts = [];
          for (let j = 0; j <= 40; j++) {
            const rad = 70 + j * 12 + k * 22;
            const ang = a * ((TAU * 2) / 3) + rad * 0.009; // matches particle arms
            pts.push([Math.cos(ang) * rad, Math.sin(ang) * rad * 0.92]);
          }
          ctx.strokeStyle = ['rgba(255,220,160,0.30)', 'rgba(255,140,150,0.22)', 'rgba(140,210,255,0.20)'][k];
          ctx.lineWidth = [10, 7, 4][k];
          ctx.lineCap = 'round';
          B.path(ctx, pts, false);
          ctx.stroke();
        }
      }
      ctx.restore();

      // radial burst filaments (luminous)
      const cols = ['#ffe6a8', '#ff8f6b', '#ff6aa2', '#6fd6ff', '#b48bff', '#fff6da'];
      for (let i = 0; i < 34; i++) {
        const ang = (i / 34) * TAU + (rnd() - 0.5) * 0.12;
        const len = 220 + rnd() * 430;
        const col = cols[i % cols.length];
        const bend = (rnd() - 0.5) * 0.35;
        const ex = cx + Math.cos(ang) * len, ey = cy + Math.sin(ang) * len;
        const mx = cx + Math.cos(ang + bend) * len * 0.5, my = cy + Math.sin(ang + bend) * len * 0.5;
        const g = ctx.createLinearGradient(cx, cy, ex, ey);
        g.addColorStop(0, B.rgba(col, 0.7));
        g.addColorStop(0.45, B.rgba(col, 0.28));
        g.addColorStop(1, B.rgba(col, 0));
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = g;
        ctx.lineWidth = 2 + rnd() * 9;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * 30, cy + Math.sin(ang) * 30);
        ctx.quadraticCurveTo(mx, my, ex, ey);
        ctx.stroke();
        ctx.restore();
      }

      // layered blast lobes (luminous petals of the explosion)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const lobeCols = [['#fff2c8', '#ffb86a'], ['#ffd6a0', '#ff6a7a'], ['#ff9ac8', '#8a5aff'], ['#9fe6ff', '#4a8aff']];
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU + 0.17, len = 330 + (i % 4) * 62, w = 0.17 + (i % 3) * 0.035;
        const c1 = lobeCols[i % 4][0], c2 = lobeCols[i % 4][1];
        const g = ctx.createRadialGradient(cx, cy, 40, cx, cy, len);
        g.addColorStop(0, B.rgba(c1, 0.44));
        g.addColorStop(0.45, B.rgba(c2, 0.22));
        g.addColorStop(1, B.rgba(c2, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.quadraticCurveTo(cx + Math.cos(a - w * 1.6) * len * 0.55, cy + Math.sin(a - w * 1.6) * len * 0.55, cx + Math.cos(a) * len, cy + Math.sin(a) * len);
        ctx.quadraticCurveTo(cx + Math.cos(a + w * 1.6) * len * 0.55, cy + Math.sin(a + w * 1.6) * len * 0.55, cx, cy);
        ctx.fill();
      }
      // flying debris streaks
      ctx.lineCap = 'round';
      for (let i = 0; i < 170; i++) {
        const a = rnd() * TAU, r0 = 90 + Math.pow(rnd(), 0.8) * 520, l = 10 + rnd() * 46 * (0.4 + r0 / 520);
        const col = pal[(rnd() * pal.length) | 0];
        const g = ctx.createLinearGradient(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, cx + Math.cos(a) * (r0 + l), cy + Math.sin(a) * (r0 + l));
        g.addColorStop(0, B.rgba(col, 0));
        g.addColorStop(1, B.rgba(col, 0.75));
        ctx.strokeStyle = g;
        ctx.lineWidth = 1 + rnd() * 2.6;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
        ctx.lineTo(cx + Math.cos(a) * (r0 + l), cy + Math.sin(a) * (r0 + l));
        ctx.stroke();
      }
      ctx.restore();

      // shock rings
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const [rr, lw, col, al] of [[160, 3, '#fff0c4', 0.5], [255, 2.4, '#ffb86a', 0.38], [370, 3.4, '#ff7aa2', 0.28], [500, 2.2, '#8fd4ff', 0.22], [640, 1.8, '#b48bff', 0.16]]) {
        ctx.strokeStyle = B.rgba(col, al);
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.arc(cx, cy, rr, 0, TAU);
        ctx.stroke();
      }
      ctx.setLineDash([2, 16]);
      for (const [rr, col, al] of [[210, '#ffe6b0', 0.5], [315, '#ff9f8a', 0.4], [440, '#9fdcff', 0.35]]) {
        ctx.strokeStyle = B.rgba(col, al);
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(cx, cy, rr, 0.4, 5.2);
        ctx.stroke();
      }
      ctx.restore();

      // blazing core
      B.glow(ctx, cx, cy, 190, '#fff7e0', 0.95);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const [ang, len, w, al] of [[0, 620, 10, 0.7], [Math.PI / 2, 460, 8, 0.6], [Math.PI / 4, 300, 5, 0.45], [-Math.PI / 4, 300, 5, 0.45], [Math.PI / 12, 380, 3, 0.35], [-Math.PI / 12, 380, 3, 0.35]]) {
        const g = ctx.createLinearGradient(cx - Math.cos(ang) * len, cy - Math.sin(ang) * len, cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        g.addColorStop(0, 'rgba(255,240,200,0)');
        g.addColorStop(0.5, `rgba(255,250,228,${al})`);
        g.addColorStop(1, 'rgba(255,240,200,0)');
        ctx.strokeStyle = g;
        ctx.lineWidth = w;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx - Math.cos(ang) * len, cy - Math.sin(ang) * len);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
      B.sparkle(ctx, cx, cy, 62, '#fffdf2', 1);
      B.sparkle(ctx, cx, cy, 28, '#ffffff', 1, 0.6);

      // scattered little galaxies
      for (const [gx, gy, gr] of [[310, 190, 26], [1500, 220, 20], [1420, 780, 30], [230, 640, 18]]) {
        B.glow(ctx, gx, gy, gr * 2.4, '#ffd9a0', 0.35);
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(rnd() * 3);
        ctx.strokeStyle = 'rgba(255,236,200,0.6)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, gr, gr * 0.36, 0, 0, TAU);
        ctx.stroke();
        ctx.restore();
        B.sparkle(ctx, gx, gy, gr * 0.5, '#fff3d4', 0.9);
      }

      // paper-cut dark cosmic clouds framing bottom
      B.ridge(ctx, {
        base: 980, amp: 150, freq: 0.003, seed: 17, depth: 200,
        stops: [[0, '#1a1048'], [0.45, '#0d0a2c'], [1, '#05040f']],
        rim: 'rgba(190,150,255,0.35)', rimW: 2.4, shadow: 'rgba(0,0,0,0.6)', shadowBlur: 40, shadowY: -16,
      });
      B.softBlob(ctx, 1000, 830, 420, 130, '#5a2a8a', 0.35, 'screen');
      B.softBlob(ctx, 1380, 890, 360, 120, '#b8427a', 0.28, 'screen');

      // spark foreground motes
      for (let i = 0; i < 70; i++) {
        const x = rnd() * W, y = rnd() * H;
        B.sparkle(ctx, x, y, 2 + rnd() * 4, i % 3 ? '#ffe8b8' : '#bfe3ff', 0.5 + rnd() * 0.4, rnd());
      }
      B.finish(ctx, { grain: 0.22, vignette: 0.42, seed: 138 });
    },
    fx(ctx, t) {
      ctx.clearRect(0, 0, B.SW, B.SH);
      const cx = 1030, cy = 430;
      const cyc = 3.4, ph = (t % cyc) / cyc;
      const beat = Math.pow(Math.max(0, 1 - ph * 2.6), 2);
      const basePulse = 0.5 + 0.5 * Math.sin(t * 1.6);
      // core flare
      B.glow(ctx, cx, cy, 200 + basePulse * 55 + beat * 170, '#fff0c0', 0.22 + basePulse * 0.12 + beat * 0.35);
      B.glow(ctx, cx, cy, 90 + beat * 70, '#ffffff', 0.35 + beat * 0.45);
      // rotating burst rays
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.06);
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * TAU, len = 170 + ((i * 97) % 230) + Math.sin(t * 2.2 + i * 1.7) * 40 + beat * 140;
        const w = 3 + (i % 3) * 2.4;
        const g = ctx.createLinearGradient(Math.cos(a) * 40, Math.sin(a) * 40, Math.cos(a) * len, Math.sin(a) * len);
        g.addColorStop(0, 'rgba(255,244,214,0.85)');
        g.addColorStop(0.4, i % 3 === 0 ? 'rgba(255,170,190,0.45)' : 'rgba(255,220,150,0.45)');
        g.addColorStop(1, 'rgba(255,170,120,0)');
        ctx.strokeStyle = g;
        ctx.lineWidth = w;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 44, Math.sin(a) * 44);
        ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
        ctx.stroke();
      }
      ctx.restore();
      // expanding shock rings
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 3; k++) {
        const q = (ph + k / 3) % 1;
        const rr = 80 + Math.pow(q, 0.65) * 620;
        ctx.strokeStyle = `rgba(255,230,180,${(1 - q) * 0.34})`;
        ctx.lineWidth = 1.5 + (1 - q) * 5;
        ctx.beginPath();
        ctx.arc(cx, cy, rr, 0, TAU);
        ctx.stroke();
        if (k === 0) {
          ctx.strokeStyle = `rgba(255,150,210,${(1 - q) * 0.24})`;
          ctx.lineWidth = 10 * (1 - q) + 2;
          ctx.beginPath();
          ctx.arc(cx, cy, rr * 0.86, 0, TAU);
          ctx.stroke();
        }
      }
      if (ph < 0.42) {
        const q = ph / 0.42;
        ctx.strokeStyle = `rgba(255,250,232,${(1 - q) * 0.62})`;
        ctx.lineWidth = 2 + (1 - q) * 8;
        ctx.beginPath();
        ctx.arc(cx, cy, 70 + q * 650, 0, TAU);
        ctx.stroke();
      }
      ctx.restore();
      // outward-flying debris particles with short trails
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      const cols = ['#fff3cf', '#ffd27a', '#ff8a6b', '#ff6aa2', '#7fe3ff', '#b48bff'];
      for (let i = 0; i < 150; i++) {
        const speed = 0.085 + (i % 7) * 0.017;
        const p = ((t * speed + i * 0.137) % 1 + 1) % 1;
        const ang = i * 2.39996 + p * (i % 2 ? 0.8 : -0.5) + t * 0.05;
        const r = 34 + Math.pow(p, 0.62) * 690;
        const pr = 34 + Math.pow(Math.max(0, p - 0.045), 0.62) * 690;
        const x = cx + Math.cos(ang) * r, y = cy + Math.sin(ang) * r * 0.82;
        const x0 = cx + Math.cos(ang) * pr, y0 = cy + Math.sin(ang) * pr * 0.82;
        const a = Math.sin(Math.min(1, p * 6) * Math.PI * 0.5) * (1 - p) * 0.95;
        const col = cols[i % cols.length];
        ctx.strokeStyle = B.rgba(col, a * 0.7);
        ctx.lineWidth = 1 + (i % 3) * 0.9;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x, y);
        ctx.stroke();
        B.dot(ctx, x, y, 1.1 + (i % 4) * 0.7, col, a);
        if (i % 5 === 0) B.glow(ctx, x, y, 12 + (i % 3) * 5, col, a * 0.5);
      }
      // slow orbiting embers
      for (let i = 0; i < 34; i++) {
        const sp = 0.14 + (i % 6) * 0.04;
        const ang = t * sp * (i % 2 ? 1 : -1) + i * 1.93;
        const rad = 110 + ((i * 53) % 430) + Math.sin(t * 0.7 + i) * 16;
        const x = cx + Math.cos(ang) * rad, y = cy + Math.sin(ang) * rad * 0.72;
        const tw = 0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.7);
        ctx.fillStyle = `rgba(255,${220 + (i % 3) * 10},${170 + (i % 4) * 20},${0.3 + tw * 0.5})`;
        ctx.beginPath();
        ctx.arc(x, y, 1.2 + (i % 3) * 0.8 + tw, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
      // huge cross flare
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const fl = 200 + basePulse * 60 + beat * 210;
      for (const [ang, len, w, al] of [[0, fl, 8, 0.75], [Math.PI / 2, fl * 0.7, 6, 0.65], [Math.PI / 4, fl * 0.42, 4, 0.5], [-Math.PI / 4, fl * 0.42, 4, 0.5]]) {
        const g = ctx.createLinearGradient(cx - Math.cos(ang) * len, cy - Math.sin(ang) * len, cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        g.addColorStop(0, 'rgba(255,236,190,0)');
        g.addColorStop(0.5, `rgba(255,250,232,${al})`);
        g.addColorStop(1, 'rgba(255,236,190,0)');
        ctx.strokeStyle = g;
        ctx.lineWidth = w + beat * 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx - Math.cos(ang) * len, cy - Math.sin(ang) * len);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
      B.sparkle(ctx, cx, cy, 60 + basePulse * 16 + beat * 46, '#fffdf2', 0.7 + basePulse * 0.25 + beat * 0.3);
      // far twinkles
      for (let i = 0; i < 14; i++) {
        const x = (i * 211) % 1640 + 20, y = (i * 137) % 280 + 20;
        const tw = Math.pow(0.5 + 0.5 * Math.sin(t * (0.8 + (i % 4) * 0.3) + i * 2.1), 3);
        if (tw > 0.25) B.sparkle(ctx, x, y, 4 + tw * 6, '#fff1cf', tw * 0.8);
      }
    },
  });

  /* ------------------------------------------------- S2 SOLAR SYSTEM & EARTH */
  B.defScene({
    id: 'solar',
    era: '太陽系と 地球の たんじょう',
    time: '46億年前',
    title: 'たいようの まわりで',
    text: 'ひかりは ふくらみながら、たくさんの ほしを うんでいった。ぐるぐる まわる ちりと ガスの なかから、まっかに もえる わかいい ちきゅうが うまれる。うちゅうを とんできた おおきな いわが ぶつかると、くだけた かけらは ちきゅうの まわりを ぐるりと まわり、やがて やさしい おつきさまに なったんだ。たいようの ひかりを あびて、わかいい ちきゅうは すこしずつ ひえていくよ。',
    side: 'left',
    accent: '#ff9d5c',
    note: '太陽系・地球',
    draw(ctx) {
      const W = 1680, H = 1040, rnd = B.rng(4600);
      const sx = 1195, sy = 305;
      ctx.fillStyle = B.vgrad(ctx, 0, H, [[0, '#04051a'], [0.45, '#0f0b34'], [1, '#07071c']]);
      ctx.fillRect(0, 0, W, H);
      B.softBlob(ctx, 320, 250, 420, 300, '#3a2a9a', 0.4, 'screen');
      B.softBlob(ctx, 1450, 840, 400, 300, '#7a2a70', 0.3, 'screen');
      B.softBlob(ctx, 780, 620, 420, 300, '#a8483a', 0.22, 'screen');
      B.stars(ctx, rnd, 0, 0, W, H, 460, { maxR: 1.8, alpha: 0.8, sparkle: 0.045 });

      // protoplanetary disk (elliptical)
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(-0.18);
      // soft dust glow
      ctx.save();
      ctx.scale(1, 0.36);
      B.glow(ctx, 0, 0, 700, '#ff8f5c', 0.35);
      B.glow(ctx, 0, 0, 520, '#ffd08a', 0.3);
      ctx.restore();
      // broad bands
      const bands = [[300, 34, '#ff8a6b', 0.16], [360, 26, '#ffcf80', 0.18], [420, 30, '#ff6aa2', 0.14], [480, 22, '#7fe0e0', 0.14], [540, 26, '#b48bff', 0.12], [600, 16, '#ffd27a', 0.12], [650, 12, '#ff8a8a', 0.1]];
      ctx.globalCompositeOperation = 'lighter';
      for (const [rx, lw, col, al] of bands) {
        ctx.strokeStyle = B.rgba(col, al);
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, rx * 0.36, 0, 0, TAU);
        ctx.stroke();
      }
      // fine orbit lines
      for (let k = 0; k < 7; k++) {
        const rx = 250 + k * 66;
        ctx.strokeStyle = `rgba(255,235,200,${0.16 - k * 0.012})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, rx * 0.36, 0, 0, TAU);
        ctx.stroke();
      }
      // dust particles
      const dcols = ['#fff3d0', '#ffd27a', '#ff9a7a', '#ff7ab0', '#8fe6ff', '#c7a6ff'];
      for (let i = 0; i < 1500; i++) {
        const rx = 190 + Math.pow(rnd(), 0.8) * 540;
        const a = rnd() * TAU;
        const wob = (rnd() - 0.5) * 34;
        const x = Math.cos(a) * rx + (rnd() - 0.5) * 14;
        const y = Math.sin(a) * rx * 0.36 + wob * 0.35 + (rnd() - 0.5) * 8;
        ctx.globalAlpha = 0.18 + rnd() * 0.55;
        ctx.fillStyle = dcols[(rnd() * dcols.length) | 0];
        ctx.beginPath();
        ctx.arc(x, y, 0.5 + Math.pow(rnd(), 2) * 2.6, 0, TAU);
        ctx.fill();
      }
      ctx.restore();

      // small distant planets in disk
      const diskPt = (rx, a) => {
        const x0 = Math.cos(a) * rx, y0 = Math.sin(a) * rx * 0.36;
        const c = Math.cos(-0.18), s = Math.sin(-0.18);
        return [sx + x0 * c - y0 * s, sy + x0 * s + y0 * c];
      };
      const planets = [
        [290, 3.6, 9, '#c9b8ff', '#6b5bd0'],
        [380, 0.7, 13, '#ffd9a0', '#c96a4a'],
        [470, 5.2, 15, '#a8f0ff', '#2a7ab0'],
        [560, 2.1, 19, '#ffc2d6', '#a04a9a'],
      ];
      for (const [rx, a, r, c1, c2] of planets) {
        const [px, py] = diskPt(rx, a);
        B.glow(ctx, px, py, r * 3, c1, 0.3);
        ctx.fillStyle = B.rgrad(ctx, px - r * 0.35, py - r * 0.35, r * 0.1, px, py, r, [[0, c1], [0.6, c2], [1, '#1a0e2a']]);
        ctx.beginPath();
        ctx.arc(px, py, r, 0, TAU);
        ctx.fill();
      }

      // ---- baby Sun
      B.glow(ctx, sx, sy, 430, '#ff9a45', 0.55);
      B.glow(ctx, sx, sy, 260, '#ffd27a', 0.7);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * TAU + 0.1;
        const l0 = 168, l1 = 224 + (i % 3) * 24;
        const g = ctx.createLinearGradient(sx + Math.cos(a) * l0, sy + Math.sin(a) * l0, sx + Math.cos(a) * l1, sy + Math.sin(a) * l1);
        g.addColorStop(0, 'rgba(255,220,150,0.55)');
        g.addColorStop(1, 'rgba(255,140,80,0)');
        ctx.strokeStyle = g;
        ctx.lineWidth = 4 + (i % 3) * 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(sx + Math.cos(a) * l0, sy + Math.sin(a) * l0);
        ctx.quadraticCurveTo(sx + Math.cos(a + 0.06) * (l0 + 30), sy + Math.sin(a + 0.06) * (l0 + 30), sx + Math.cos(a) * l1, sy + Math.sin(a) * l1);
        ctx.stroke();
      }
      ctx.restore();
      const sg = B.rgrad(ctx, sx - 40, sy - 46, 10, sx, sy, 142, [[0, '#fffbe6'], [0.35, '#ffe38a'], [0.7, '#ffab4a'], [1, '#e85f34']]);
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sx, sy, 142, 0, TAU);
      ctx.fill();
      // sun surface swirls
      ctx.save();
      ctx.beginPath();
      ctx.arc(sx, sy, 140, 0, TAU);
      ctx.clip();
      for (let i = 0; i < 14; i++) {
        const yy = sy - 110 + i * 17 + Math.sin(i * 1.7) * 8;
        ctx.strokeStyle = i % 2 ? 'rgba(255,250,220,0.35)' : 'rgba(210,80,30,0.25)';
        ctx.lineWidth = 5 + (i % 3) * 4;
        ctx.beginPath();
        ctx.moveTo(sx - 150, yy);
        ctx.bezierCurveTo(sx - 50, yy - 16, sx + 50, yy + 18, sx + 150, yy - 4);
        ctx.stroke();
      }
      for (const [mx0, my0, mr] of [[-46, -28, 18], [38, 42, 13], [66, -50, 9], [-20, 62, 8]]) {
        B.softBlob(ctx, sx + mx0, sy + my0, mr * 1.8, mr * 1.3, '#b83a20', 0.4);
      }
      ctx.restore();
      // front dust arcs crossing the sun's lower edge
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(-0.18);
      ctx.globalCompositeOperation = 'lighter';
      for (const [rx, lw, col, al] of [[320, 16, '#ffb36b', 0.28], [400, 10, '#ff7a9a', 0.22], [480, 8, '#8fe6ff', 0.16]]) {
        ctx.strokeStyle = B.rgba(col, al);
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, rx * 0.36, 0, 0.15, Math.PI - 0.15);
        ctx.stroke();
      }
      ctx.restore();

      // ---- proto-Earth and impact
      const ex = 1330, ey = 660, er = 92;
      B.glow(ctx, ex, ey, 250, '#ff8a3a', 0.45);
      // debris ring around Earth
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(-0.4);
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(255,190,120,0.45)';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.ellipse(0, 0, 172, 44, 0, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,236,200,0.5)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, 185, 49, 0, 0.3, TAU - 0.4);
      ctx.stroke();
      for (let i = 0; i < 90; i++) {
        const a = rnd() * TAU, rx = 150 + rnd() * 60;
        B.dot(ctx, Math.cos(a) * rx, Math.sin(a) * rx * 0.26, 1 + rnd() * 3.2, i % 3 ? '#ffcf8a' : '#ff8a5c', 0.4 + rnd() * 0.5);
      }
      ctx.restore();
      // magma Earth
      ctx.fillStyle = B.rgrad(ctx, ex - 32, ey - 38, 6, ex, ey, er, [[0, '#ffe7a0'], [0.25, '#ff9a3c'], [0.6, '#d43c28'], [0.86, '#5e1424'], [1, '#250a1c']]);
      ctx.beginPath();
      ctx.arc(ex, ey, er, 0, TAU);
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.arc(ex, ey, er - 1, 0, TAU);
      ctx.clip();
      // lava cracks
      ctx.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 7; k++) {
        let px = ex + (rnd() - 0.5) * er * 1.4, py = ey + (rnd() - 0.5) * er * 1.4;
        ctx.beginPath();
        ctx.moveTo(px, py);
        for (let j = 0; j < 5; j++) {
          px += (rnd() - 0.5) * 50;
          py += (rnd() - 0.35) * 44;
          ctx.lineTo(px, py);
        }
        ctx.strokeStyle = 'rgba(255,232,150,0.85)';
        ctx.lineWidth = 2.2;
        ctx.shadowColor = '#ffb04a';
        ctx.shadowBlur = 12;
        ctx.stroke();
      }
      ctx.restore();
      // rim light (cool ocean beginning)
      ctx.save();
      ctx.strokeStyle = 'rgba(160,230,255,0.55)';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.arc(ex, ey, er - 2, Math.PI * 1.05, Math.PI * 1.55);
      ctx.stroke();
      ctx.restore();
      // impact flash (upper right)
      const ix = ex + 96, iy = ey - 78;
      B.glow(ctx, ix, iy, 120, '#fff0c0', 0.85);
      B.sparkle(ctx, ix, iy, 24, '#fffbe8', 1);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 16; i++) {
        const a = -1.3 + (rnd() - 0.5) * 2.2, l = 60 + rnd() * 130;
        ctx.strokeStyle = `rgba(255,${200 + (i % 3) * 15},${140 + (i % 2) * 40},${0.5 - i * 0.02})`;
        ctx.lineWidth = 2 + rnd() * 3;
        ctx.beginPath();
        ctx.moveTo(ix, iy);
        ctx.lineTo(ix + Math.cos(a) * l, iy + Math.sin(a) * l);
        ctx.stroke();
      }
      ctx.restore();

      // forming Moon
      const mx = 1530, my = 468;
      B.glow(ctx, mx, my, 72, '#ffd9c8', 0.45);
      ctx.fillStyle = B.rgrad(ctx, mx - 8, my - 9, 2, mx, my, 30, [[0, '#fff4e8'], [0.5, '#e0b8b0'], [1, '#6e4a6a']]);
      ctx.beginPath();
      ctx.arc(mx, my, 28, 0, TAU);
      ctx.fill();
      B.dot(ctx, mx - 8, my + 4, 5, 'rgba(120,80,100,0.35)', 1);
      B.dot(ctx, mx + 9, my - 8, 3.4, 'rgba(120,80,100,0.3)', 1);

      // gas giant & icy planet
      const drawsPlanet = (x, y, r, cols, ring) => {
        B.glow(ctx, x, y, r * 2.6, ring ? '#ffcf9a' : '#9fe0ff', 0.22);
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.clip();
        ctx.fillStyle = B.rgrad(ctx, x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r * 1.1, cols);
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
        for (let i = -2; i <= 2; i++) {
          ctx.strokeStyle = i % 2 ? 'rgba(255,240,220,0.25)' : 'rgba(80,30,80,0.25)';
          ctx.lineWidth = r * 0.16;
          ctx.beginPath();
          ctx.ellipse(x, y + i * r * 0.3, r * 1.1, r * 0.18, -0.1, 0, TAU);
          ctx.stroke();
        }
        ctx.restore();
        if (ring) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(-0.35);
          ctx.strokeStyle = 'rgba(255,220,180,0.5)';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.ellipse(0, 0, r * 1.8, r * 0.5, 0, 0, TAU);
          ctx.stroke();
          ctx.restore();
        }
      };
      drawsPlanet(470, 250, 64, [[0, '#ffe0c0'], [0.4, '#ff9a8a'], [0.75, '#a85aa8'], [1, '#3a2060']], true);
      drawsPlanet(660, 590, 34, [[0, '#d8fbff'], [0.5, '#5ab8e0'], [1, '#1a3a70']], false);
      drawsPlanet(880, 210, 20, [[0, '#fff0d0'], [1, '#b06a5a']], false);

      // comet (a soft brush-stroke tail, not a solid wedge)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (const [ox, oy, w, al] of [[-36, -22, 9, 0.35], [0, 0, 13, 0.6], [28, 18, 7, 0.3]]) {
        const g = ctx.createLinearGradient(820, 140, 1080, 40);
        g.addColorStop(0, 'rgba(190,236,255,0)');
        g.addColorStop(0.55, `rgba(200,240,255,${al * 0.45})`);
        g.addColorStop(1, `rgba(255,255,255,${al + 0.25})`);
        ctx.strokeStyle = g;
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(820 + ox, 132 + oy);
        ctx.quadraticCurveTo(960 + ox * 0.4, 78 + oy * 0.4, 1080, 40);
        ctx.stroke();
      }
      ctx.restore();
      B.sparkle(ctx, 1080, 40, 11, '#e6f6ff', 1);

      // foreground dust sweeps
      B.softBlob(ctx, 120, 940, 420, 180, '#1d2b7a', 0.4, 'screen');
      B.finish(ctx, { grain: 0.22, vignette: 0.4, seed: 46 });
    },
    fx(ctx, t) {
      ctx.clearRect(0, 0, B.SW, B.SH);
      const sunX = 1195, sunY = 305;
      const disk = (rx, a) => {
        const x0 = Math.cos(a) * rx, y0 = Math.sin(a) * rx * 0.36;
        const c = Math.cos(-0.18), sn = Math.sin(-0.18);
        return [sunX + x0 * c - y0 * sn, sunY + x0 * sn + y0 * c];
      };
      // slowly turning sun flares
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(sunX, sunY);
      ctx.rotate(t * 0.08);
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * TAU, len = 185 + ((i * 53) % 120) + Math.sin(t * 1.3 + i) * 18;
        const g = ctx.createLinearGradient(Math.cos(a) * 150, Math.sin(a) * 150, Math.cos(a) * len, Math.sin(a) * len);
        g.addColorStop(0, 'rgba(255,236,180,0.5)');
        g.addColorStop(1, 'rgba(255,170,90,0)');
        ctx.strokeStyle = g;
        ctx.lineWidth = 5 + (i % 3) * 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 150, Math.sin(a) * 150);
        ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
        ctx.stroke();
      }
      ctx.restore();
      // protoplanets gliding around the baby sun
      const orbiters = [[430, 0.36, 13, '#ffd0a0', '#ff8a5a', 1], [560, -0.22, 17, '#c8f2ff', '#4a9ad8', -1], [330, 0.55, 9, '#e6d4ff', '#8a6ae0', 1]];
      for (const [rx, a0, r, c1, c2, dir] of orbiters) {
        const a = a0 + dir * t * (0.32 - rx * 0.00028);
        const p = disk(rx, a);
        const q = disk(rx, a - dir * 0.16);
        B.glow(ctx, p[0], p[1], r * 5, c1, 0.4);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createLinearGradient(p[0], p[1], q[0], q[1]);
        g.addColorStop(0, B.rgba(c1, 0.55));
        g.addColorStop(1, B.rgba(c1, 0));
        ctx.strokeStyle = g;
        ctx.lineWidth = r * 0.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p[0], p[1]);
        ctx.lineTo(q[0], q[1]);
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = B.rgrad(ctx, p[0] - r * 0.35, p[1] - r * 0.35, r * 0.1, p[0], p[1], r, [[0, '#fffbe8'], [0.45, c1], [1, c2]]);
        ctx.beginPath();
        ctx.arc(p[0], p[1], r, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,250,230,0.7)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      // comet streaking across the top
      B.shootingStar(ctx, t, 6.5, 0.5, [1660, 70], [1120, 250], 240, '#dff2ff', 0.9);
      const sx = 1195, sy = 305;
      const p = 0.5 + 0.5 * Math.sin(t * 1.1);
      B.glow(ctx, sx, sy, 230 + p * 34, '#ffd88a', 0.13 + p * 0.08);
      // orbiting dust
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 70; i++) {
        const rx = 230 + ((i * 71) % 500);
        const sp = 0.22 - rx * 0.00022;
        const a = t * sp * (i % 5 === 0 ? -1 : 1) + i * 0.39;
        const x0 = Math.cos(a) * rx, y0 = Math.sin(a) * rx * 0.36;
        const c = Math.cos(-0.18), s = Math.sin(-0.18);
        const x = sx + x0 * c - y0 * s, y = sy + x0 * s + y0 * c + Math.sin(t * 0.8 + i) * 3;
        const tw = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.3);
        ctx.fillStyle = i % 3 === 0 ? `rgba(255,236,190,${0.35 + tw * 0.5})` : `rgba(255,170,140,${0.2 + tw * 0.45})`;
        ctx.beginPath();
        ctx.arc(x, y, 1 + (i % 3) * 0.7, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
      // impact shimmer
      const ix = 1330 + 96, iy = 660 - 78;
      B.sparkle(ctx, ix, iy, 16 + p * 8, '#fff5d6', 0.5 + p * 0.4, t * 0.3);
      // earth glow breathing
      B.glow(ctx, 1330, 660, 120 + p * 16, '#ff9a4a', 0.12 + p * 0.06);
      // drifting embers
      for (let i = 0; i < 24; i++) {
        const ph = (t * (0.03 + (i % 4) * 0.012) + i * 0.197) % 1;
        const x = 180 + ((i * 263) % 1300) + Math.sin(t + i) * 20;
        const y = 1020 - ph * 560;
        B.dot(ctx, x, y, 1.2 + (i % 2), i % 3 ? '#ffcf8a' : '#ff9a7a', Math.sin(ph * Math.PI) * 0.55);
      }
    },
  });

  /* ------------------------------------------------------ S3 ORIGIN OF LIFE */
  function drawCell(ctx, x, y, r, pal, seed, alpha) {
    const rnd = B.rng(seed);
    alpha = alpha === undefined ? 1 : alpha;
    ctx.save();
    ctx.globalAlpha = alpha;
    B.glow(ctx, x, y, r * 2.6, pal.glow, 0.5);
    // membrane
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.05, x, y, r);
    g.addColorStop(0, pal.inner);
    g.addColorStop(0.62, pal.mid);
    g.addColorStop(0.9, pal.rim);
    g.addColorStop(1, pal.edge);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = pal.rim;
    ctx.lineWidth = Math.max(1.6, r * 0.055);
    ctx.stroke();
    // inner rim highlight
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = Math.max(1, r * 0.04);
    ctx.beginPath();
    ctx.arc(x, y, r * 0.84, Math.PI * 0.95, Math.PI * 1.55);
    ctx.stroke();
    // nucleus / inner vesicles
    ctx.fillStyle = pal.nucleus || 'rgba(255,240,200,0.75)';
    ctx.beginPath();
    ctx.arc(x - r * 0.16, y + r * 0.06, r * 0.26, 0, TAU);
    ctx.fill();
    for (let i = 0; i < 5; i++) {
      const a = rnd() * TAU, rr = r * (0.35 + rnd() * 0.3);
      B.dot(ctx, x + Math.cos(a) * rr, y + Math.sin(a) * rr, r * 0.04 + rnd() * r * 0.05, '#fff8e0', 0.55 + rnd() * 0.35);
    }
    ctx.restore();
  }

  function drawChimney(ctx, x, baseY, h, w, lean, seed) {
    const rnd = B.rng(seed);
    ctx.save();
    // main stack polygon with lumpy edges
    const pts = [[x - w, baseY + 10]];
    const n = 6;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      pts.push([x - w * (1 - t * 0.55) + lean * t + (rnd() - 0.5) * 7, baseY - h * t]);
    }
    for (let i = n; i >= 0; i--) {
      const t = i / n;
      pts.push([x + w * (1 - t * 0.55) + lean * t + (rnd() - 0.5) * 7, baseY - h * t]);
    }
    pts.push([x + w * 1.15, baseY + 10]);
    ctx.fillStyle = B.vgrad(ctx, baseY - h, baseY, [[0, '#241c30'], [0.5, '#151524'], [1, '#0a0e1a']]);
    B.path(ctx, pts, true, 0.5);
    ctx.fill();
    // warm rim on right side
    ctx.strokeStyle = 'rgba(255,140,70,0.4)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.9 + lean * 0.2, baseY - h * 0.15);
    ctx.quadraticCurveTo(x + w * 0.6 + lean * 0.6, baseY - h * 0.55, x + w * 0.42 + lean, baseY - h * 0.94);
    ctx.stroke();
    // glowing cracks
    for (let i = 0; i < 4; i++) {
      let px = x + (rnd() - 0.4) * w, py = baseY - h * (0.15 + rnd() * 0.6);
      ctx.beginPath();
      ctx.moveTo(px, py);
      for (let j = 0; j < 3; j++) {
        px += (rnd() - 0.5) * 16;
        py -= 6 + rnd() * 12;
        ctx.lineTo(px, py);
      }
      ctx.strokeStyle = 'rgba(255,150,70,0.75)';
      ctx.lineWidth = 2.2;
      ctx.shadowColor = '#ff8a3a';
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
    // mouth glow
    const tx = x + lean, ty = baseY - h;
    B.glow(ctx, tx, ty + 4, w * 2.2 + 20, '#ff8a3a', 0.55);
    B.glow(ctx, tx, ty + 2, w * 0.9 + 8, '#ffd98a', 0.7);
    // smoke plume
    for (let i = 0; i < 8; i++) {
      const t = i / 8;
      const sxp = tx + lean * t * 2.4 + Math.sin(i * 1.3 + seed) * 14 * t + t * t * 40;
      const syp = ty - 14 - t * 240;
      B.softBlob(ctx, sxp, syp, 40 + t * 90, 30 + t * 60, i % 2 ? '#120e22' : '#3a2420', 0.5 - t * 0.25, 'source-over');
      B.softBlob(ctx, sxp + 8, syp + 6, 26 + t * 50, 20 + t * 32, '#ff7a3a', 0.16 * (1 - t), 'screen');
    }
    ctx.restore();
  }

  B.defScene({
    id: 'life',
    era: 'いのちの たんじょう',
    time: '38億年前',
    title: 'うみの なかで',
    text: 'あつかった うみは、ながい じかんを かけて すこしずつ ぬるくなった。くらい うみの そこで、あつい みずが わきでる ちかくで、いのちの たねが ぽつんと めを さました。めに みえないほど ちいさな からだの なかには、いきるための ひかりが やどっている。その ひかりは、うみの そこから ゆっくり ふえはじめたよ。',
    side: 'left',
    accent: '#ffcf7a',
    note: '生命の誕生',
    draw(ctx) {
      const W = 1680, H = 1040, rnd = B.rng(3800);
      ctx.fillStyle = B.vgrad(ctx, 0, H, [[0, '#052136'], [0.3, '#07394a'], [0.62, '#062b3a'], [1, '#020c18']]);
      ctx.fillRect(0, 0, W, H);
      B.glow(ctx, 1120, 20, 520, '#4fb8c8', 0.3);
      // surface shimmer
      B.softBlob(ctx, 1100, 40, 520, 110, '#bff4ff', 0.4, 'screen');
      B.rays(ctx, 1120, -40, 980, 7, 0.72, '#bff6ff', 0.12, 0.05);
      // water motes
      for (let i = 0; i < 140; i++) {
        const x = rnd() * W, y = rnd() * 760;
        B.dot(ctx, x, y, 0.8 + rnd() * 1.8, '#9fe6f0', 0.1 + rnd() * 0.3);
      }
      // distant sea floor ridges
      B.ridge(ctx, {
        base: 800, amp: 120, freq: 0.0026, seed: 31, depth: 260,
        stops: [[0, '#0f3a4a'], [0.45, '#082534'], [1, '#03101e']],
        rim: 'rgba(120,220,235,0.28)', rimW: 2, shadow: 'rgba(0,0,0,0.5)', shadowBlur: 30, shadowY: -12,
      });
      // glowing magma cracks on the sea floor (left-center)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 7; i++) {
        const x0 = 320 + i * 130, y0 = 880 + (i % 3) * 46;
        ctx.strokeStyle = 'rgba(255,130,60,0.55)';
        ctx.lineWidth = 6 - (i % 3) * 1.5;
        ctx.shadowColor = '#ff7a3a';
        ctx.shadowBlur = 26;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(x0 + 60, y0 - 16, x0 + 120, y0 + 12);
        ctx.stroke();
      }
      ctx.restore();

      // vents right side
      B.softBlob(ctx, 1300, 840, 420, 200, '#ff7a3a', 0.18, 'screen');
      drawChimney(ctx, 1095, 910, 150, 32, -16, 3);
      drawChimney(ctx, 1230, 920, 270, 46, 22, 5);
      drawChimney(ctx, 1405, 925, 330, 52, -24, 8);
      drawChimney(ctx, 1560, 915, 205, 38, 18, 11);

      // foreground sea floor
      B.ridge(ctx, {
        base: 985, amp: 80, freq: 0.004, seed: 59, depth: 120,
        stops: [[0, '#0d2c3a'], [0.4, '#071a28'], [1, '#020a14']],
        rim: 'rgba(255,150,90,0.25)', rimW: 2.2, shadow: 'rgba(0,0,0,0.5)', shadowBlur: 26, shadowY: -10,
      });
      // glowing mineral spires at the vent mouths
      const spire = (x, y, h, lean) => {
        const tx0 = x + lean, ty0 = y - h;
        ctx.fillStyle = B.vgrad(ctx, ty0, y, [[0, '#3a5a68'], [0.5, '#243a48'], [1, '#101c28']]);
        ctx.beginPath();
        ctx.moveTo(x - h * 0.12, y);
        ctx.quadraticCurveTo(x - h * 0.05, y - h * 0.55, tx0 - 3, ty0);
        ctx.lineTo(tx0 + 3, ty0);
        ctx.quadraticCurveTo(x + h * 0.08, y - h * 0.5, x + h * 0.12, y);
        ctx.closePath();
        ctx.fill();
        B.glow(ctx, tx0, ty0, 16, '#ff8a4a', 0.55);
        B.dot(ctx, tx0, ty0, 3.4, '#ffd08a', 0.95);
      };
      for (const [x, y, h, l] of [[1005, 880, 46, -10], [1022, 884, 62, 8], [1040, 880, 38, 14], [1488, 900, 54, 10], [1506, 902, 40, -8], [1150, 900, 34, -6]]) spire(x, y, h, l);

      // glowing first cells — the spark of life
      const cells = [
        { x: 1035, y: 520, r: 58, pal: { glow: '#ffc45c', inner: 'rgba(255,245,200,0.92)', mid: 'rgba(255,185,90,0.75)', rim: 'rgba(255,230,170,0.95)', edge: 'rgba(255,140,60,0.6)', nucleus: 'rgba(255,250,220,0.85)' } },
        { x: 960, y: 442, r: 34, pal: { glow: '#7fe8ff', inner: 'rgba(230,252,255,0.9)', mid: 'rgba(110,220,245,0.6)', rim: 'rgba(190,245,255,0.95)', edge: 'rgba(60,160,220,0.55)', nucleus: 'rgba(240,255,255,0.85)' } },
        { x: 1136, y: 430, r: 42, pal: { glow: '#ff9a7a', inner: 'rgba(255,238,226,0.9)', mid: 'rgba(255,150,130,0.6)', rim: 'rgba(255,210,190,0.95)', edge: 'rgba(220,90,110,0.55)', nucleus: 'rgba(255,245,235,0.85)' } },
        { x: 1214, y: 560, r: 30, pal: { glow: '#ffc45c', inner: 'rgba(255,246,205,0.9)', mid: 'rgba(255,196,100,0.62)', rim: 'rgba(255,232,170,0.95)', edge: 'rgba(240,150,70,0.55)', nucleus: 'rgba(255,250,225,0.85)' } },
        { x: 886, y: 566, r: 24, pal: { glow: '#9affd0', inner: 'rgba(232,255,245,0.9)', mid: 'rgba(120,240,190,0.55)', rim: 'rgba(200,255,230,0.95)', edge: 'rgba(60,180,150,0.55)', nucleus: 'rgba(240,255,250,0.85)' } },
        { x: 1082, y: 350, r: 20, pal: { glow: '#b8a6ff', inner: 'rgba(245,240,255,0.9)', mid: 'rgba(170,150,255,0.55)', rim: 'rgba(220,210,255,0.95)', edge: 'rgba(110,90,220,0.55)', nucleus: 'rgba(250,246,255,0.85)' } },
        { x: 1262, y: 668, r: 22, pal: { glow: '#7fe8ff', inner: 'rgba(230,252,255,0.9)', mid: 'rgba(110,220,245,0.6)', rim: 'rgba(190,245,255,0.95)', edge: 'rgba(60,160,220,0.55)', nucleus: 'rgba(240,255,255,0.85)' } },
        { x: 900, y: 650, r: 16, pal: { glow: '#ffc45c', inner: 'rgba(255,246,205,0.9)', mid: 'rgba(255,196,100,0.62)', rim: 'rgba(255,232,170,0.95)', edge: 'rgba(240,150,70,0.55)', nucleus: 'rgba(255,250,225,0.85)' } },
      ];
      // halo behind cluster
      B.glow(ctx, 1040, 500, 290, '#ffc86a', 0.28);
      B.glow(ctx, 1040, 500, 130, '#fff0c0', 0.22);
      // connecting thread of light
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(255,236,180,0.4)';
      ctx.lineWidth = 2;
      ctx.setLineDash([3, 9]);
      B.path(ctx, [[778, 720], [870, 650], [915, 560], [1005, 452], [1090, 360], [1190, 410], [1215, 555]], false);
      ctx.stroke();
      ctx.restore();
      // trailing bubbles from the vent up to the cells
      for (let i = 0; i < 26; i++) {
        const t = i / 26;
        const bx = 1180 + Math.sin(i * 1.9) * 90 * (1 - t) + t * -60 + (rnd() - 0.5) * 60;
        const by = 600 - t * 300 + (rnd() - 0.5) * 30;
        ctx.strokeStyle = 'rgba(190,240,255,0.55)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(bx, by, 3 + rnd() * 8, 0, TAU);
        ctx.stroke();
        B.dot(ctx, bx - 2, by - 2, 1.2, '#e8fbff', 0.7);
      }
      for (const c of cells) drawCell(ctx, c.x, c.y, c.r, c.pal, Math.round(c.x + c.y), 1);

      // big soft bokeh bubbles
      for (let i = 0; i < 12; i++) {
        const x = 850 + rnd() * 760, y = 120 + rnd() * 660, r = 8 + rnd() * 22;
        ctx.strokeStyle = 'rgba(180,240,255,0.22)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.stroke();
      }
      B.softBlob(ctx, 1040, 290, 280, 120, '#ffcf7a', 0.14, 'screen');
      B.finish(ctx, { grain: 0.24, vignette: 0.48, seed: 38 });
    },
    fx(ctx, t) {
      ctx.clearRect(0, 0, B.SW, B.SH);
      // drifting young cells carried by warm currents
      const drift = [[1080, 500, 70, 20, '#ffd27a'], [980, 600, 90, 15, '#8feaff'], [1150, 560, 80, 24, '#ffb08a'], [900, 480, 60, 13, '#9affd0'], [1200, 430, 110, 16, '#c8b8ff'], [1040, 640, 120, 18, '#ffd27a']];
      drift.forEach(([cx0, cy0, rad, r, col], idx) => {
        const a = t * (0.35 + idx * 0.05) * (idx % 2 ? -1 : 1) + idx * 1.7;
        const x = cx0 + Math.cos(a) * rad;
        const y = cy0 + Math.sin(a * 1.3 + idx) * rad * 0.45;
        const pulse = 0.7 + 0.3 * Math.sin(t * 2 + idx);
        B.glow(ctx, x, y, r * 3.4, col, 0.35 * pulse);
        ctx.fillStyle = B.rgba(col, 0.2);
        ctx.strokeStyle = B.rgba(col, 0.92);
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.fill();
        ctx.stroke();
        B.dot(ctx, x - r * 0.2, y + r * 0.1, r * 0.3, '#fffbe8', 0.8);
        B.dot(ctx, x + r * 0.3, y - r * 0.25, r * 0.13, '#ffffff', 0.85);
        for (let j = 1; j <= 3; j++) B.dot(ctx, x - Math.sin(a) * j * 9, y + j * 11, 2.2 - j * 0.4, col, 0.5 - j * 0.1);
      });
      // vent mouths breathing warm light
      for (const [vx, vy, r] of [[1079, 760, 60], [1252, 650, 80], [1381, 595, 90], [1578, 710, 60]]) {
        const p = 0.5 + 0.5 * Math.sin(t * 1.4 + vx * 0.01);
        B.glow(ctx, vx, vy, r * (1 + p * 0.35), '#ff8a3a', 0.14 + p * 0.16);
      }
      // drifting shafts of surface light
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 3; k++) {
        const x0 = 1060 + k * 90 + Math.sin(t * 0.3 + k * 1.4) * 50;
        const g = ctx.createLinearGradient(x0, 0, x0 - 220, 820);
        g.addColorStop(0, 'rgba(180,246,255,0.11)');
        g.addColorStop(1, 'rgba(180,246,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(x0, 0);
        ctx.lineTo(x0 + 56, 0);
        ctx.lineTo(x0 - 170, 820);
        ctx.lineTo(x0 - 300, 820);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      // glowing cells breathing
      const cells = [[1035, 520, 58, '#ffc45c'], [960, 442, 34, '#7fe8ff'], [1136, 430, 42, '#ff9a7a'], [1214, 560, 30, '#ffc45c'], [886, 566, 24, '#9affd0'], [1082, 350, 20, '#b8a6ff'], [1262, 668, 22, '#7fe8ff'], [900, 650, 16, '#ffc45c']];
      cells.forEach((c, i) => {
        const p = 0.5 + 0.5 * Math.sin(t * 1.3 + i * 1.4);
        B.glow(ctx, c[0] + Math.sin(t * 0.5 + i) * 4, c[1] + Math.cos(t * 0.4 + i) * 4, c[2] * (1.9 + p * 0.5), c[3], 0.14 + p * 0.12);
      });
      // bubbles rising from vents
      ctx.save();
      for (let i = 0; i < 34; i++) {
        const sp = 0.035 + (i % 5) * 0.012;
        const ph = (t * sp + i * 0.173) % 1;
        const bx0 = 1080 + ((i * 97) % 520);
        const x = bx0 + Math.sin(t * 1.6 + i * 2.1) * (14 + ph * 26) + ph * 30;
        const y = 880 - ph * 820;
        const r = 2 + (i % 4) * 2.2 + ph * 3;
        const a = Math.sin(ph * Math.PI) * 0.75;
        ctx.strokeStyle = `rgba(190,240,255,${a * 0.6})`;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.stroke();
        ctx.fillStyle = `rgba(240,252,255,${a * 0.75})`;
        ctx.beginPath();
        ctx.arc(x - r * 0.3, y - r * 0.3, Math.max(0.7, r * 0.22), 0, TAU);
        ctx.fill();
      }
      ctx.restore();
      // drifting luminous plankton
      for (let i = 0; i < 40; i++) {
        const x = 60 + ((i * 211) % 1560) + Math.sin(t * 0.4 + i * 1.7) * 30;
        const y = 100 + ((i * 157) % 820) + Math.cos(t * 0.33 + i * 2.3) * 24;
        const tw = 0.5 + 0.5 * Math.sin(t * 1.4 + i * 1.9);
        B.dot(ctx, x, y, 1 + (i % 3) * 0.7, i % 2 ? '#ffe6a8' : '#9feaff', 0.15 + tw * 0.5);
      }
      // vent smoke shimmer
      for (let i = 0; i < 12; i++) {
        const ph = (t * 0.05 + i * 0.091) % 1;
        const x = 1240 + Math.sin(i * 2.2 + t * 0.5) * 30 + ph * 160;
        const y = 640 - ph * 340;
        B.softBlob(ctx, x, y, 70 + ph * 90, 46 + ph * 50, '#ff9a5a', 0.07 * Math.sin(ph * Math.PI), 'lighter');
      }
    },
  });

  /* -------------------------------------------------------- S4 PROTEROZOIC */
  function drawCharnia(ctx, x, baseY, h, lean, pal, seed, alpha) {
    const rnd = B.rng(seed);
    alpha = alpha === undefined ? 1 : alpha;
    ctx.save();
    ctx.globalAlpha = alpha;
    const N = 30;
    const stem = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const sway = Math.sin(t * 3.2 + seed * 0.3) * h * 0.04;
      stem.push([x + lean * t * t * 0.9 + sway * t, baseY - h * t]);
    }
    // soft glow behind
    B.glow(ctx, x + lean * 0.5, baseY - h * 0.52, h * 0.52, pal.glow, 0.28 * alpha);
    // stalk
    ctx.strokeStyle = pal.stem;
    ctx.lineWidth = Math.max(3, h * 0.022);
    ctx.lineCap = 'round';
    B.path(ctx, stem, false);
    ctx.stroke();
    // leaflets
    const pairs = 17;
    for (let i = 1; i <= pairs; i++) {
      const t = i / (pairs + 1);
      const pt = stem[Math.round(t * N)];
      const env = Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.06)), 0.75);
      const len = h * 0.24 * env + 6;
      for (const side of [-1, 1]) {
        const off = side === 1 ? 0.03 : 0.06;
        const p0 = stem[Math.round(Math.min(1, Math.max(0, t + off)) * N)] || pt;
        const ex = p0[0] + side * len * 0.86;
        const ey = p0[1] - len * 0.42 + (side === 1 ? 2 : 0);
        const cx = p0[0] + side * len * 0.52;
        const cy = p0[1] - len * 0.06;
        ctx.beginPath();
        ctx.moveTo(p0[0], p0[1]);
        ctx.quadraticCurveTo(cx, cy, ex, ey);
        ctx.quadraticCurveTo(p0[0] + side * len * 0.34, p0[1] - len * 0.46, p0[0], p0[1] + 2);
        ctx.closePath();
        const g = ctx.createLinearGradient(p0[0], p0[1], ex, ey);
        g.addColorStop(0, pal.leafA);
        g.addColorStop(1, pal.leafB);
        ctx.fillStyle = g;
        ctx.fill();
        ctx.strokeStyle = pal.rim;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawDickinsonia(ctx, x, y, rx, ry, rot, pal, seed) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    B.glow(ctx, 0, 0, rx * 1.5, pal.glow, 0.25);
    ctx.fillStyle = B.rgrad(ctx, -rx * 0.2, -ry * 0.3, 4, 0, 0, rx, [[0, pal.a], [0.6, pal.b], [1, pal.c]]);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = pal.rim;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    // quilted ribs
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, rx - 2, ry - 2, 0, 0, TAU);
    ctx.clip();
    const n = 15;
    for (let i = -n; i <= n; i++) {
      const xx = (i / n) * rx;
      ctx.strokeStyle = i % 2 ? 'rgba(40,20,70,0.4)' : 'rgba(255,240,190,0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(xx, -ry);
      ctx.quadraticCurveTo(xx + rx * 0.14, 0, xx - rx * 0.02, ry);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(40,20,70,0.35)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-rx, 0);
    ctx.lineTo(rx, 0);
    ctx.stroke();
    ctx.restore();
    // highlight
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx - 6, ry - 5, 0, Math.PI * 1.02, Math.PI * 1.5);
    ctx.stroke();
    ctx.restore();
  }

  function drawCombJelly(ctx, x, y, s, t0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    B.glow(ctx, 0, 10, 120, '#9fe6ff', 0.35);
    // bell
    const g = ctx.createLinearGradient(0, -70, 0, 50);
    g.addColorStop(0, 'rgba(255,235,250,0.65)');
    g.addColorStop(0.5, 'rgba(190,160,255,0.5)');
    g.addColorStop(1, 'rgba(120,220,255,0.28)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-52, 26);
    ctx.bezierCurveTo(-66, -30, -34, -72, 0, -74);
    ctx.bezierCurveTo(36, -72, 66, -30, 52, 26);
    ctx.bezierCurveTo(28, 44, -28, 44, -52, 26);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(230,245,255,0.75)';
    ctx.lineWidth = 2;
    ctx.stroke();
    // rainbow comb rows
    const cols = ['#ff8ac8', '#ffc86a', '#8affc8', '#7fd8ff', '#b08aff'];
    for (let r = 0; r < 5; r++) {
      const yy = -56 + r * 18;
      ctx.strokeStyle = B.rgba(cols[r % 5], 0.85);
      ctx.lineWidth = 3;
      ctx.setLineDash([3, 6]);
      ctx.beginPath();
      ctx.moveTo(-40 + r * 4, yy + 14);
      ctx.quadraticCurveTo(0, yy - 10, 40 - r * 4, yy + 14);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    // trailing tentacles
    for (let i = -2; i <= 2; i++) {
      const pts = [];
      for (let j = 0; j <= 6; j++) pts.push([i * 14 + Math.sin(j * 1.2 + i) * 10, 34 + j * 22]);
      ctx.strokeStyle = 'rgba(200,230,255,0.4)';
      ctx.lineWidth = 2;
      B.path(ctx, pts, false);
      ctx.stroke();
    }
    ctx.restore();
  }

  B.defScene({
    id: 'proterozoic',
    era: '原生代',
    time: '25億〜5億3900万年前',
    title: 'ゆっくり めざめる',
    text: 'いのちは、ながい ながい じかんを かけて、すこしずつ かたちを かえた。うみの そこには、はっぱのような チャルニアや、ふとんのような ディッキンソニアが、ゆらゆら ゆれている。からだに かたい ほねは ないけれど、ひかりを あびて、みずの ながれに みを まかせて、ただ しずかに いきている。だれも まだ しらない、しずかな うみの じかんだよ。',
    side: 'left',
    accent: '#d9a0ff',
    note: 'エディアカラ生物群',
    draw(ctx) {
      const W = 1680, H = 1040, WL = 318, rnd = B.rng(2700);
      // sky
      ctx.fillStyle = B.vgrad(ctx, 0, WL, [[0, '#120a3e'], [0.4, '#3a2478'], [0.72, '#93549e'], [1, '#ffbf9e']]);
      ctx.fillRect(0, 0, W, WL);
      B.stars(ctx, rnd, 0, 0, W, 190, 150, { maxR: 1.5, alpha: 0.75, sparkle: 0.05 });
      // moon
      B.glow(ctx, 1300, 96, 120, '#fff0d0', 0.4);
      ctx.fillStyle = B.rgrad(ctx, 1292, 88, 2, 1300, 96, 38, [[0, '#fffdf2'], [0.7, '#ffe9c4'], [1, '#e8b48a']]);
      ctx.beginPath();
      ctx.arc(1300, 96, 36, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,240,220,0)';
      // aurora in sky
      B.aurora(ctx, { x0: -60, x1: 980, y: 80, amp: 34, f: 0.006, ph: 0.4, width: 126, colA: '#7fffd4', colB: '#8a7bff', alpha: 0.5, rays: 28, step: 10 });
      B.aurora(ctx, { x0: 520, x1: 1760, y: 106, amp: 38, f: 0.005, ph: 2.3, width: 140, colA: '#8affc8', colB: '#c86aff', alpha: 0.46, rays: 36, step: 10 });
      B.aurora(ctx, { x0: 1000, x1: 1760, y: 150, amp: 26, f: 0.007, ph: 4.1, width: 92, colA: '#ff9ad8', colB: '#7fd8ff', alpha: 0.3, rays: 20, step: 10 });
      // horizon glow
      B.glow(ctx, 800, WL, 520, '#ffb48a', 0.35, 'screen');
      // water
      ctx.fillStyle = B.vgrad(ctx, WL, H, [[0, '#3a2f86'], [0.22, '#254a8e'], [0.55, '#163468'], [1, '#081232']]);
      ctx.fillRect(0, WL, W, H - WL);
      // surface glints
      ctx.save();
      for (let i = 0; i < 40; i++) {
        const x = rnd() * W, w = 20 + rnd() * 90, y = WL + 4 + rnd() * 14;
        ctx.strokeStyle = `rgba(255,220,200,${0.14 + rnd() * 0.28})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + w, y);
        ctx.stroke();
      }
      ctx.restore();
      // light shafts from surface
      B.rays(ctx, 900, WL - 100, 780, 6, 0.62, '#ffc9d6', 0.12, 0.045);
      B.glow(ctx, 820, WL + 40, 420, '#ff9ab0', 0.18, 'screen');

      // distant sea-floor rocks
      B.ridge(ctx, {
        base: 748, amp: 110, freq: 0.0028, seed: 12, depth: 300,
        stops: [[0, '#2c3a86'], [0.35, '#1d2a6a'], [1, '#0a1238']],
        rim: 'rgba(220,180,255,0.3)', rimW: 2, shadow: 'rgba(0,0,0,0.4)', shadowBlur: 30, shadowY: -12,
      });
      // stromatolites left
      const stroma = (x, y, w, h, seed) => {
        ctx.save();
        B.glow(ctx, x, y - h * 0.5, w * 1.1, '#b8ffd0', 0.16);
        ctx.fillStyle = B.vgrad(ctx, y - h, y, [[0, '#6a9a7a'], [0.45, '#3a6e6e'], [1, '#1a2e52']]);
        ctx.beginPath();
        ctx.moveTo(x - w / 2, y);
        ctx.bezierCurveTo(x - w / 2, y - h * 0.7, x - w * 0.24, y - h, x, y - h);
        ctx.bezierCurveTo(x + w * 0.24, y - h, x + w / 2, y - h * 0.7, x + w / 2, y);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(200,255,220,0.4)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(x - w / 2, y);
        ctx.bezierCurveTo(x - w / 2, y - h * 0.7, x - w * 0.24, y - h, x, y - h);
        ctx.bezierCurveTo(x + w * 0.24, y - h, x + w / 2, y - h * 0.7, x + w / 2, y);
        ctx.closePath();
        ctx.clip();
        for (let i = 1; i < 6; i++) {
          const yy = y - h + (h * i) / 6;
          ctx.strokeStyle = i % 2 ? 'rgba(230,255,210,0.3)' : 'rgba(20,30,70,0.35)';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.ellipse(x, yy, w * 0.7, h * 0.1, 0, 0, Math.PI);
          ctx.stroke();
        }
        ctx.restore();
        ctx.restore();
      };
      stroma(250, 742, 150, 92, 1);
      stroma(380, 756, 110, 70, 2);
      stroma(170, 760, 96, 54, 3);
      stroma(1540, 740, 130, 80, 4);

      // charnia fronds (heroes on the right)
      drawCharnia(ctx, 1285, 782, 470, 60, { glow: '#ff9ad8', stem: 'rgba(255,220,240,0.8)', leafA: 'rgba(240,160,230,0.75)', leafB: 'rgba(170,130,255,0.45)', rim: 'rgba(255,225,250,0.85)' }, 11, 1);
      drawCharnia(ctx, 1480, 812, 540, 90, { glow: '#b08aff', stem: 'rgba(235,220,255,0.8)', leafA: 'rgba(200,170,255,0.72)', leafB: 'rgba(120,190,255,0.42)', rim: 'rgba(235,230,255,0.85)' }, 14, 1);
      drawCharnia(ctx, 1148, 742, 320, -30, { glow: '#ffb0c8', stem: 'rgba(255,225,235,0.75)', leafA: 'rgba(255,180,200,0.62)', leafB: 'rgba(190,140,255,0.4)', rim: 'rgba(255,235,245,0.8)' }, 17, 0.92);
      drawCharnia(ctx, 1010, 706, 210, 16, { glow: '#9fd8ff', stem: 'rgba(220,240,255,0.6)', leafA: 'rgba(160,210,255,0.45)', leafB: 'rgba(150,140,255,0.3)', rim: 'rgba(220,240,255,0.6)' }, 23, 0.78);
      drawCharnia(ctx, 1620, 800, 360, -40, { glow: '#ff9ad8', stem: 'rgba(255,220,240,0.7)', leafA: 'rgba(230,150,230,0.55)', leafB: 'rgba(140,120,255,0.4)', rim: 'rgba(255,225,250,0.75)' }, 29, 0.9);

      // sea floor foreground
      B.ridge(ctx, {
        base: 870, amp: 94, freq: 0.0034, seed: 44, depth: 180,
        stops: [[0, '#243a7e'], [0.4, '#15255c'], [1, '#070f2c']],
        rim: 'rgba(230,190,255,0.32)', rimW: 2.4, shadow: 'rgba(0,0,0,0.5)', shadowBlur: 26, shadowY: -12,
      });
      // dickinsonia on the sea floor
      drawDickinsonia(ctx, 880, 880, 112, 64, -0.22, { glow: '#ffe2a0', a: '#ffe9a8', b: '#e0b86a', c: '#8a5a4a', rim: 'rgba(255,240,190,0.8)' }, 5);
      drawDickinsonia(ctx, 1105, 930, 74, 42, 0.16, { glow: '#ffd28a', a: '#ffe0a0', b: '#d8a860', c: '#7a4e46', rim: 'rgba(255,236,180,0.75)' }, 6);
      drawDickinsonia(ctx, 682, 754, 78, 44, -0.1, { glow: '#ffe2a0', a: '#ffecb8', b: '#e2be78', c: '#8a6250', rim: 'rgba(255,240,190,0.7)' }, 7);
      drawDickinsonia(ctx, 1425, 948, 88, 48, 0.3, { glow: '#ffd28a', a: '#ffe2a6', b: '#d8ac68', c: '#7a5048', rim: 'rgba(255,236,184,0.7)' }, 8);

      // comb jellies floating
      drawCombJelly(ctx, 960, 452, 1.05);
      drawCombJelly(ctx, 690, 560, 0.55);
      drawCombJelly(ctx, 1560, 560, 0.48);

      // tiny drifting specks
      for (let i = 0; i < 70; i++) {
        const x = rnd() * W, y = WL + 30 + rnd() * 640;
        B.dot(ctx, x, y, 0.8 + rnd() * 1.8, i % 3 ? '#bff2ff' : '#ffd6f0', 0.2 + rnd() * 0.45);
      }
      B.finish(ctx, { grain: 0.24, vignette: 0.45, seed: 25 });
    },
    fx(ctx, t) {
      ctx.clearRect(0, 0, B.SW, B.SH);
      // comb jellies drifting and pulsing through the water
      const jelly = (cx, cy, ph, sc) => {
        const x = cx + Math.sin(t * 0.25 + ph) * 46, y = cy + Math.sin(t * 0.5 + ph) * 18;
        const pulse = 0.5 + 0.5 * Math.sin(t * 1.6 + ph);
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(sc * (1 + pulse * 0.08), sc * (1 - pulse * 0.06));
        B.glow(ctx, 0, 10, 110, '#9fe6ff', 0.35);
        const g = ctx.createLinearGradient(0, -64, 0, 44);
        g.addColorStop(0, 'rgba(255,235,250,0.72)');
        g.addColorStop(0.5, 'rgba(190,160,255,0.55)');
        g.addColorStop(1, 'rgba(120,220,255,0.3)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(-46, 22);
        ctx.bezierCurveTo(-58, -26, -30, -64, 0, -66);
        ctx.bezierCurveTo(32, -64, 58, -26, 46, 22);
        ctx.bezierCurveTo(26, 40, -26, 40, -46, 22);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(235,245,255,0.8)';
        ctx.lineWidth = 2;
        ctx.stroke();
        const cols = ['#ff8ac8', '#ffc86a', '#8affc8', '#7fd8ff', '#b08aff'];
        for (let r = 0; r < 5; r++) {
          const yy = -50 + r * 16 + pulse * 3;
          ctx.strokeStyle = B.rgba(cols[(r + ((t * 1.2) | 0)) % 5], 0.9);
          ctx.lineWidth = 2.8;
          ctx.setLineDash([3, 6]);
          ctx.beginPath();
          ctx.moveTo(-36 + r * 4, yy + 12);
          ctx.quadraticCurveTo(0, yy - 8, 36 - r * 4, yy + 12);
          ctx.stroke();
        }
        ctx.setLineDash([]);
        for (let i = -2; i <= 2; i++) {
          const pts = [];
          for (let j = 0; j <= 5; j++) pts.push([i * 12 + Math.sin(j * 1.1 + t * 2 + i) * 10, 30 + j * 20]);
          ctx.strokeStyle = 'rgba(200,230,255,0.45)';
          ctx.lineWidth = 2;
          B.path(ctx, pts, false);
          ctx.stroke();
        }
        ctx.restore();
      };
      jelly(1010, 440, 0.4, 0.82);
      jelly(1560, 470, 2.4, 0.7);
      jelly(860, 560, 4.1, 0.5);
      B.shootingStar(ctx, t, 6.8, 0.25, [1060, 30], [760, 130], 150, '#fff2d8', 0.85);
      B.shootingStar(ctx, t, 8.4, 0.72, [520, 36], [260, 120], 110, '#cfe6ff', 0.7);
      const WL = 318;
      // moving caustic ribbons
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        for (let x = 0; x <= B.SW; x += 40) {
          const y = WL + 60 + k * 70 + Math.sin(x * 0.008 + t * 0.5 + k * 1.7) * 26 + Math.sin(x * 0.019 - t * 0.3 + k) * 10;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(200,220,255,${0.06 + 0.03 * Math.sin(t * 0.7 + k)})`;
        ctx.lineWidth = 26;
        ctx.stroke();
      }
      ctx.restore();
      // bioluminescent specks
      for (let i = 0; i < 46; i++) {
        const x = (i * 233) % 1640 + 20 + Math.sin(t * 0.3 + i * 1.3) * 26;
        const y = WL + 40 + ((i * 179 + t * (6 + (i % 4) * 3)) % 640);
        const tw = 0.5 + 0.5 * Math.sin(t * 1.5 + i * 2.1);
        B.glow(ctx, x, y, 9 + (i % 3) * 5, i % 3 ? '#9fe8ff' : '#ffb8ec', 0.18 + tw * 0.32);
        B.dot(ctx, x, y, 1.2 + (i % 3) * 0.5, '#ffffff', 0.4 + tw * 0.5);
      }
      // jelly pulses
      B.glow(ctx, 960, 452, 120 + Math.sin(t * 1.2) * 16, '#9fe6ff', 0.09);
      B.glow(ctx, 690, 560, 60 + Math.sin(t * 1.4 + 1) * 8, '#c8a8ff', 0.09);
      // sparkle dust near charnia
      for (let i = 0; i < 8; i++) {
        const tw = Math.pow(0.5 + 0.5 * Math.sin(t * 1.1 + i * 1.9), 3);
        const x = 1040 + ((i * 89) % 560), y = 430 + ((i * 61) % 340);
        if (tw > 0.3) B.sparkle(ctx, x, y, 3 + tw * 4, '#ffe6fa', tw * 0.75);
      }
    },
  });
})();
