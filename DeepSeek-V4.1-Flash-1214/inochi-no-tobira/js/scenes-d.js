/* Cretaceous, Paleogene, Neogene, Quaternary, and the final page. */
(function () {
  const B = window.B;
  const TAU = Math.PI * 2;
  const C = B.creatures;

  /* ============================================================ S13 CRETACEOUS */
  C.blossom = function (ctx, x, y, r, rot, pal, seed) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    B.glow(ctx, 0, 0, r * 2.4, pal.glow || '#ffb8d8', 0.4);
    const n = 5;
    for (let i = 0; i < n; i++) {
      ctx.save();
      ctx.rotate((i / n) * TAU + 0.25);
      const g = ctx.createLinearGradient(0, 0, r, 0);
      g.addColorStop(0, pal.a);
      g.addColorStop(0.65, pal.b);
      g.addColorStop(1, pal.c);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(r * 0.4, -r * 0.62, r * 1.05, -r * 0.46, r * 1.08, 0);
      ctx.bezierCurveTo(r * 1.05, r * 0.46, r * 0.4, r * 0.62, 0, 0);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,240,245,0.6)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(200,90,130,0.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(r * 0.1, 0);
      ctx.lineTo(r * 0.82, 0);
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = pal.center || '#ffe6a0';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.24, 0, TAU);
    ctx.fill();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      B.dot(ctx, Math.cos(a) * r * 0.34, Math.sin(a) * r * 0.34, r * 0.05, '#fff6d0', 0.95);
    }
    ctx.restore();
  };

  function floweringBranch(ctx, pts, rnd, pal, opt) {
    opt = opt || {};
    ctx.save();
    ctx.strokeStyle = opt.branch || '#2a1a34';
    ctx.lineWidth = opt.w || 12;
    ctx.lineCap = 'round';
    B.path(ctx, pts, false);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,196,170,0.4)';
    ctx.lineWidth = 3;
    B.path(ctx, pts.map((p) => [p[0], p[1] - 4]), false);
    ctx.stroke();
    // twigs + blossoms along
    const count = opt.count || 12;
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      const f = t * (pts.length - 1), idx = Math.min(pts.length - 2, Math.floor(f)), u = f - idx;
      const bx = B.lerp(pts[idx][0], pts[idx + 1][0], u) + (rnd() - 0.5) * 46;
      const by = B.lerp(pts[idx][1], pts[idx + 1][1], u) + (rnd() - 0.3) * 52;
      const r = (opt.r || 20) * (0.7 + rnd() * 0.7);
      // twig
      ctx.strokeStyle = opt.branch || '#2a1a34';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(B.lerp(pts[idx][0], pts[idx + 1][0], u), B.lerp(pts[idx][1], pts[idx + 1][1], u));
      ctx.lineTo(bx, by);
      ctx.stroke();
      // leaves
      for (let k = 0; k < 2; k++) {
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(rnd() * TAU);
        ctx.fillStyle = B.rgba(opt.leaf || '#2f6a52', 0.9);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(r * 1.1, -r * 0.5, r * 2.2, 0);
        ctx.quadraticCurveTo(r * 1.1, r * 0.5, 0, 0);
        ctx.fill();
        ctx.strokeStyle = 'rgba(220,245,180,0.4)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
      }
      C.blossom(ctx, bx, by, r, rnd() * TAU, pal);
    }
    ctx.restore();
  }

  function drawPterosaur(ctx, x, y, s, rot, color, alpha, flap) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    ctx.scale(s, s);
    ctx.globalAlpha *= alpha === undefined ? 1 : alpha;
    ctx.fillStyle = color;
    const f = (flap === undefined ? 0 : flap) * 0.35;
    // wings
    for (const sd of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(sd * 34, -30 - f * 20, sd * 92, -8 - f * 26);
      ctx.quadraticCurveTo(sd * 56, 4, sd * 40, 14);
      ctx.quadraticCurveTo(sd * 18, 10, 0, 8);
      ctx.closePath();
      ctx.fill();
    }
    // body
    ctx.beginPath();
    ctx.ellipse(0, 2, 12, 7, 0, 0, TAU);
    ctx.fill();
    // head + crest + beak (facing left)
    ctx.beginPath();
    ctx.moveTo(-8, -2);
    ctx.lineTo(-40, 2);
    ctx.lineTo(-10, 6);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-12, -4);
    ctx.lineTo(10, -24);
    ctx.lineTo(-4, -2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  C.triceratops = function (ctx, x, y, s, pal, flip) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale((flip ? -1 : 1) * s, s);
    B.glow(ctx, 0, 0, 260, pal.glow, 0.2);
    // tail
    const tail = [[-128, -4], [-176, -8], [-220, 6], [-248, 26], [-212, 22], [-176, 26], [-132, 28]];
    B.path(ctx, tail, true, 0.85);
    ctx.fillStyle = B.vgrad(ctx, -10, 30, [[0, pal.top], [0.5, pal.mid], [1, pal.dark]]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,30,24,0.55)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    // far legs
    ctx.fillStyle = pal.dark;
    for (const lx of [-72, 64]) {
      ctx.beginPath();
      ctx.roundRect(lx, 18, 34, 104, 12);
      ctx.fill();
    }
    // frill
    ctx.save();
    ctx.translate(78, -32);
    B.glow(ctx, 14, -14, 150, '#ffb0c0', 0.3);
    const frillPts = [];
    const N = 13;
    for (let i = 0; i <= N; i++) {
      const a = -2.55 + (i / N) * 2.65;
      const rr = i % 2 ? 96 : 112;
      frillPts.push([Math.cos(a) * rr + 10, Math.sin(a) * rr * 1.06 - 4]);
    }
    frillPts.push([96, 30], [64, 40], [20, 52], [-18, 44]);
    B.path(ctx, frillPts, true, 0.75);
    const fg = B.rgrad(ctx, 20, 0, 6, 30, -20, 128, [[0, '#ffd8a8'], [0.4, '#ff9aa8'], [0.78, '#e0557e'], [1, '#8a2a58']]);
    ctx.fillStyle = fg;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,236,180,0.9)';
    ctx.lineWidth = 5;
    ctx.stroke();
    // frill rays and spots
    for (let i = 0; i < 9; i++) {
      const a = -2.4 + (i / 8) * 2.35;
      ctx.strokeStyle = 'rgba(120,26,64,0.35)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(28, -14);
      ctx.lineTo(Math.cos(a) * 88 + 10, Math.sin(a) * 88 * 1.06 - 4);
      ctx.stroke();
      const sx = Math.cos(a) * 62 + 16, sy = Math.sin(a) * 62 * 1.06 - 6;
      B.dot(ctx, sx, sy, 7, i % 2 ? '#ffe08a' : '#7fe0d0', 0.85);
      B.dot(ctx, sx - 1.5, sy - 1.5, 2.4, '#ffffff', 0.7);
    }
    ctx.restore();

    // body
    const body = [[-152, 14], [-130, -40], [-64, -68], [6, -66], [68, -50], [102, -18], [98, 34], [58, 64], [-20, 72], [-102, 64], [-142, 46]];
    B.path(ctx, body, true);
    ctx.fillStyle = B.vgrad(ctx, -68, 72, [[0, pal.top], [0.35, pal.mid], [0.72, pal.mid2], [1, pal.belly]]);
    ctx.fill();
    ctx.save();
    B.path(ctx, body, true);
    ctx.clip();
    B.softBlob(ctx, -20, 70, 130, 34, '#fff0c0', 0.4);
    // rose patches & stripes
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = 'rgba(200,80,100,0.28)';
      ctx.beginPath();
      ctx.ellipse(-110 + i * 38, -36 + (i % 2) * 26, 20, 12, 0.3, 0, TAU);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255,236,170,0.75)';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(-128, -36);
    ctx.bezierCurveTo(-64, -78, 40, -70, 94, -28);
    ctx.stroke();
    ctx.restore();
    B.path(ctx, body, true);
    ctx.strokeStyle = 'rgba(30,30,24,0.55)';
    ctx.lineWidth = 3;
    ctx.stroke();
    // near legs
    const leg = (lx, w, h) => {
      B.fillPath(ctx, [[lx - w * 0.55, 20], [lx + w * 0.58, 20], [lx + w * 0.42, 20 + h], [lx - w * 0.46, 20 + h]], B.vgrad(ctx, 20, 20 + h, [[0, pal.mid], [0.5, pal.mid2], [1, pal.dark]]), { stroke: 'rgba(30,30,24,0.5)', lw: 2.8, tension: 0.4 });
      ctx.fillStyle = '#fff0d0';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.ellipse(lx - w * 0.3 + i * w * 0.3, 20 + h + 2, w * 0.14, 5, 0, 0, TAU);
        ctx.fill();
      }
    };
    leg(-88, 48, 110);
    leg(46, 46, 108);
    // head / face
    const face = [[96, -38], [128, -58], [170, -64], [212, -42], [246, -8], [262, 16], [246, 40], [224, 58], [196, 40], [150, 34], [108, 24], [92, -6]];
    B.path(ctx, face, true, 0.85);
    ctx.fillStyle = B.vgrad(ctx, -64, 58, [[0, pal.top], [0.45, pal.mid], [0.82, pal.mid2], [1, pal.belly]]);
    ctx.fill();
    ctx.save();
    B.path(ctx, face, true, 0.85);
    ctx.clip();
    // beak gradient tip
    B.softBlob(ctx, 246, 36, 50, 36, '#ffe6b8', 0.65);
    ctx.strokeStyle = 'rgba(30,30,24,0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(254, 24);
    ctx.quadraticCurveTo(206, 22, 150, 22);
    ctx.stroke();
    ctx.restore();
    B.path(ctx, face, true, 0.85);
    ctx.strokeStyle = 'rgba(30,30,24,0.55)';
    ctx.lineWidth = 2.8;
    ctx.stroke();
    // cheek plate
    ctx.fillStyle = 'rgba(255,180,150,0.4)';
    ctx.beginPath();
    ctx.ellipse(136, 6, 22, 18, -0.3, 0, TAU);
    ctx.fill();
    // nose horn
    const horn = (pts, w0) => {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1] - w0);
      ctx.quadraticCurveTo(pts[1][0], pts[1][1] - w0 * 0.5, pts[2][0], pts[2][1]);
      ctx.quadraticCurveTo(pts[1][0] + w0 * 0.5, pts[1][1] + w0 * 0.6, pts[0][0] + w0 * 1.2, pts[0][1] + w0 * 0.8);
      ctx.closePath();
      ctx.fillStyle = B.vgrad(ctx, pts[2][1], pts[0][1], [[0, '#fffbe8'], [0.5, '#ffe4b0'], [1, '#b8885a']]);
      ctx.fill();
      ctx.strokeStyle = 'rgba(60,36,24,0.6)';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    };
    horn([[202, -30], [212, -70], [224, -92]], 9);
    horn([[158, -50], [206, -102], [262, -124]], 13);
    horn([[184, -44], [246, -88], [300, -90]], 11);
    // eye
    B.glow(ctx, 164, -34, 22, '#ffe08a', 0.45);
    ctx.fillStyle = B.rgrad(ctx, 161, -37, 1, 164, -34, 9, [[0, '#fffbe4'], [0.5, '#ffd062'], [1, '#8a4a2a']]);
    ctx.beginPath();
    ctx.ellipse(164, -34, 9, 8, -0.15, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#1c1410';
    ctx.beginPath();
    ctx.ellipse(165, -34, 3, 5.6, -0.1, 0, TAU);
    ctx.fill();
    B.dot(ctx, 161.5, -37.5, 2.4, '#ffffff', 0.95);
    ctx.strokeStyle = 'rgba(30,30,24,0.6)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(150, -44);
    ctx.quadraticCurveTo(166, -50, 180, -42);
    ctx.stroke();
    // nostril
    B.dot(ctx, 242, 0, 3, 'rgba(40,30,24,0.7)', 1);
    ctx.restore();
  };

  C.trex = function (ctx, x, y, s, pal) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    B.glow(ctx, 0, -20, 300, pal.glow, 0.2);
    // tail
    const tail = [[-54, -26], [-120, -32], [-190, -24], [-256, -4], [-312, 30], [-262, 24], [-196, 26], [-128, 36], [-64, 30]];
    B.path(ctx, tail, true, 0.9);
    ctx.fillStyle = B.vgrad(ctx, -34, 36, [[0, pal.top], [0.45, pal.mid], [1, pal.dark]]);
    ctx.fill();
    ctx.save();
    B.path(ctx, tail, true, 0.9);
    ctx.clip();
    ctx.strokeStyle = 'rgba(255,190,130,0.65)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-70, -28);
    ctx.bezierCurveTo(-150, -32, -230, -12, -306, 28);
    ctx.stroke();
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = pal.stripe;
      ctx.beginPath();
      ctx.moveTo(-96 - i * 40, -34);
      ctx.lineTo(-110 - i * 40, 12);
      ctx.lineTo(-126 - i * 40, 30);
      ctx.lineTo(-128 - i * 40, -20);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    B.path(ctx, tail, true, 0.9);
    ctx.strokeStyle = 'rgba(12,20,30,0.6)';
    ctx.lineWidth = 2.8;
    ctx.stroke();
    // far leg
    ctx.save();
    ctx.fillStyle = pal.dark;
    B.fillPath(ctx, [[-36, 16], [14, 16], [44, 78], [6, 104], [-8, 164], [-46, 166], [-30, 100], [-48, 62]], pal.dark, { stroke: 'rgba(8,14,24,0.6)', lw: 2.4 });
    ctx.beginPath();
    ctx.moveTo(-44, 166);
    ctx.lineTo(2, 176);
    ctx.lineTo(22, 172);
    ctx.lineTo(-4, 162);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // body
    const body = [[-72, -26], [-44, -82], [22, -104], [84, -88], [120, -46], [112, 12], [62, 46], [-10, 46], [-58, 16]];
    B.path(ctx, body, true, 0.95);
    ctx.fillStyle = B.vgrad(ctx, -104, 48, [[0, pal.top], [0.4, pal.mid], [0.82, pal.mid2], [1, pal.belly]]);
    ctx.fill();
    ctx.save();
    B.path(ctx, body, true, 0.95);
    ctx.clip();
    // stripes on back
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = pal.stripe;
      ctx.beginPath();
      ctx.moveTo(-46 + i * 34, -110);
      ctx.quadraticCurveTo(-26 + i * 34, -56, -48 + i * 34, -18);
      ctx.quadraticCurveTo(-60 + i * 34, -56, -66 + i * 34, -110);
      ctx.closePath();
      ctx.fill();
    }
    // rim light
    ctx.strokeStyle = 'rgba(255,200,130,0.8)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(-50, -76);
    ctx.bezierCurveTo(-10, -108, 56, -104, 108, -52);
    ctx.stroke();
    B.softBlob(ctx, 24, 54, 100, 26, '#ffe2b0', 0.35);
    ctx.restore();
    B.path(ctx, body, true, 0.95);
    ctx.strokeStyle = 'rgba(12,20,30,0.6)';
    ctx.lineWidth = 3;
    ctx.stroke();
    // neck
    const neck = [[56, -76], [96, -112], [132, -148], [172, -160], [182, -116], [140, -84], [104, -38], [72, -20]];
    B.path(ctx, neck, true, 0.9);
    ctx.fillStyle = B.vgrad(ctx, -160, -20, [[0, pal.top], [0.5, pal.mid], [1, pal.mid2]]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(12,20,30,0.6)';
    ctx.lineWidth = 2.8;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,200,130,0.7)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(80, -100);
    ctx.quadraticCurveTo(126, -156, 172, -160);
    ctx.stroke();
    // tiny arm
    ctx.strokeStyle = pal.mid;
    ctx.lineCap = 'round';
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(88, -6);
    ctx.lineTo(112, 4);
    ctx.stroke();
    ctx.strokeStyle = pal.mid2;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(112, 4);
    ctx.lineTo(124, -4);
    ctx.stroke();
    ctx.fillStyle = '#fff0d0';
    for (const [cx, cy] of [[126, -8], [124, 2]]) {
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, TAU);
      ctx.fill();
    }
    // near leg
    const thigh = [[-44, 0], [4, -12], [44, 14], [56, 62], [30, 92], [-8, 80], [-36, 48]];
    B.path(ctx, thigh, true, 0.9);
    ctx.fillStyle = B.vgrad(ctx, -10, 92, [[0, pal.mid], [0.5, pal.mid2], [1, pal.dark]]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(12,20,30,0.6)';
    ctx.lineWidth = 2.8;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,200,130,0.5)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-30, -2);
    ctx.quadraticCurveTo(18, 6, 44, 44);
    ctx.stroke();
    // shin + foot
    B.fillPath(ctx, [[8, 82], [44, 76], [20, 144], [-4, 148]], B.vgrad(ctx, 76, 148, [[0, pal.mid2], [1, pal.dark]]), { stroke: 'rgba(12,20,30,0.6)', lw: 2.6, tension: 0.4 });
    const foot = [[-10, 146], [18, 138], [36, 156], [88, 168], [96, 180], [60, 182], [20, 174], [-16, 170]];
    B.path(ctx, foot, true, 0.7);
    ctx.fillStyle = B.vgrad(ctx, 136, 184, [[0, pal.mid2], [1, pal.dark]]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(12,20,30,0.6)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    // claws
    ctx.fillStyle = '#2a2430';
    for (const [tx, ty] of [[90, 174], [74, 180], [48, 180]]) {
      ctx.beginPath();
      ctx.moveTo(tx - 8, ty - 4);
      ctx.lineTo(tx + 12, ty + 6);
      ctx.lineTo(tx - 6, ty + 5);
      ctx.closePath();
      ctx.fill();
    }
    // ---- head (roaring)
    ctx.save();
    ctx.translate(172, -152);
    ctx.rotate(0.1);
    // lower jaw (open)
    ctx.save();
    ctx.translate(-8, 2);
    ctx.rotate(0.34);
    const jaw = [[-24, 0], [40, 2], [94, 10], [108, 22], [92, 34], [40, 36], [-10, 30], [-30, 16]];
    B.path(ctx, jaw, true, 0.8);
    ctx.fillStyle = B.vgrad(ctx, 0, 38, [[0, pal.mid], [0.6, pal.mid2], [1, pal.belly]]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(12,20,30,0.65)';
    ctx.lineWidth = 2.8;
    ctx.stroke();
    // lower teeth
    ctx.fillStyle = '#fff4d8';
    for (let i = 0; i < 8; i++) {
      const tx = 6 + i * 12;
      const th = 12 + (i % 3 === 1 ? 6 : 0);
      ctx.beginPath();
      ctx.moveTo(tx, 2);
      ctx.lineTo(tx + 5, -th);
      ctx.lineTo(tx + 11, 2);
      ctx.closePath();
      ctx.fill();
    }
    // tongue hint
    ctx.fillStyle = '#b84a5a';
    ctx.beginPath();
    ctx.moveTo(20, 14);
    ctx.quadraticCurveTo(56, 8, 86, 16);
    ctx.quadraticCurveTo(56, 24, 20, 22);
    ctx.fill();
    ctx.restore();
    // mouth interior
    ctx.fillStyle = '#3a0f1e';
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.lineTo(96, 16);
    ctx.lineTo(70, 46);
    ctx.lineTo(8, 34);
    ctx.closePath();
    ctx.fill();
    // upper skull
    const skull = [[-34, -26], [-14, -70], [34, -82], [80, -64], [116, -36], [132, -12], [124, 10], [86, 12], [36, 10], [-6, 6], [-32, 0]];
    B.path(ctx, skull, true, 0.85);
    ctx.fillStyle = B.vgrad(ctx, -82, 14, [[0, pal.top], [0.45, pal.mid], [1, pal.mid2]]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(12,20,30,0.65)';
    ctx.lineWidth = 3;
    ctx.stroke();
    // upper teeth
    ctx.fillStyle = '#fff4d8';
    for (let i = 0; i < 8; i++) {
      const tx = 44 + i * 11;
      const th = 13 + (i % 3 === 0 ? 6 : 0);
      ctx.beginPath();
      ctx.moveTo(tx, 9);
      ctx.lineTo(tx + 5, 9 + th);
      ctx.lineTo(tx + 10, 9 - (i % 2));
      ctx.closePath();
      ctx.fill();
    }
    // brow & eye
    B.glow(ctx, 38, -46, 24, '#ffb04a', 0.55);
    ctx.fillStyle = B.rgrad(ctx, 35, -49, 1, 38, -46, 9, [[0, '#fffbe0'], [0.5, '#ffd062'], [1, '#a04a20']]);
    ctx.beginPath();
    ctx.ellipse(38, -46, 9, 7, -0.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#1c0c10';
    ctx.beginPath();
    ctx.ellipse(39, -46, 2.6, 5.4, 0, 0, TAU);
    ctx.fill();
    B.dot(ctx, 35.6, -49, 2.2, '#ffffff', 0.95);
    // brow ridge
    ctx.strokeStyle = 'rgba(10,18,28,0.7)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(14, -58);
    ctx.quadraticCurveTo(38, -64, 58, -52);
    ctx.stroke();
    // nostril & scales
    B.dot(ctx, 112, -26, 4, 'rgba(8,14,24,0.7)', 1);
    ctx.strokeStyle = 'rgba(255,200,130,0.75)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-24, -56);
    ctx.bezierCurveTo(12, -84, 68, -76, 112, -36);
    ctx.stroke();
    // small scars / stripes
    ctx.strokeStyle = pal.stripe;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-4, -66);
    ctx.quadraticCurveTo(-14, -40, -6, -14);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  };

  B.defScene({
    id: 'cretaceous',
    era: '白亜紀',
    time: '1億4500万〜6600万年前',
    title: 'はなと つばさの じだい',
    text: 'あざやかな はなが さいて、トリケラトプスが あるく。ティラノサウルスは おおきな こえで よるを よんだ。けれど、だれも まだ しらない。はるか そらを わたる ひとつの ほしが、この にぎやかな せかいに おおきな さよならを つれてくることを。きょうりゅうたちの じだいは、こうして まぶしく かがやきながら、しずかに おわりに ちかづいていたんだ。',
    side: 'right',
    accent: '#ff9ac8',
    note: 'トリケラトプスと ティラノサウルス',
    draw(ctx) {
      const W = 1680, H = 1040, rnd = B.rng(6600);
      // sky
      ctx.fillStyle = B.vgrad(ctx, 0, 650, [[0, '#16123e'], [0.22, '#3f2074'], [0.45, '#8a3785'], [0.65, '#d95f83'], [0.82, '#f59070'], [0.94, '#ffc27a'], [1, '#ffe2a8']]);
      ctx.fillRect(0, 0, W, 660);
      B.stars(ctx, rnd, 0, 0, W, 260, 100, { maxR: 1.4, alpha: 0.6, sparkle: 0.04 });
      // low sun (left)
      const sx = 505, sy = 566;
      B.glow(ctx, sx, sy, 560, '#ffb070', 0.6);
      B.glow(ctx, sx, sy, 240, '#fff0c8', 0.78);
      ctx.fillStyle = B.rgrad(ctx, sx - 20, sy - 20, 8, sx, sy, 104, [[0, '#fffbe8'], [0.5, '#ffe09a'], [1, '#ff9060']]);
      ctx.beginPath();
      ctx.arc(sx, sy, 100, 0, TAU);
      ctx.fill();
      // clouds
      for (const [cx, cy, w, h, col, a] of [[240, 150, 300, 40, '#ff8aaa', 0.4], [700, 130, 320, 36, '#c86ab8', 0.36], [1300, 200, 340, 44, '#ff9a8a', 0.42], [1500, 330, 280, 36, '#ffb88a', 0.42], [900, 320, 260, 28, '#ffc49a', 0.38], [280, 380, 260, 30, '#ffb090', 0.38]]) {
        B.softBlob(ctx, cx, cy, w, h, col, a, 'screen');
        B.softBlob(ctx, cx + w * 0.32, cy + 4, w * 0.6, h * 0.7, col, a * 0.8, 'screen');
      }
      // asteroid streak (upper right, quiet omen)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const ax = 1260, ay = 178;
      const g = ctx.createLinearGradient(1680, 8, ax, ay);
      g.addColorStop(0, 'rgba(255,160,120,0)');
      g.addColorStop(0.55, 'rgba(255,190,150,0.35)');
      g.addColorStop(1, 'rgba(255,250,230,0.95)');
      ctx.strokeStyle = g;
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(1670, 12);
      ctx.quadraticCurveTo(1460, 86, ax, ay);
      ctx.stroke();
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(255,240,210,0.7)';
      ctx.beginPath();
      ctx.moveTo(1670, 16);
      ctx.lineTo(ax, ay);
      ctx.stroke();
      ctx.restore();
      B.glow(ctx, ax, ay, 90, '#ffd6a0', 0.65);
      B.sparkle(ctx, ax, ay, 18, '#fffbe8', 1);

      // far volcano right
      B.fillPath(ctx, [[1370, 640], [1464, 530], [1494, 510], [1520, 512], [1548, 530], [1650, 640]], B.vgrad(ctx, 510, 640, [[0, '#6e346e'], [0.6, '#4e2860'], [1, '#3c2256']]), { stroke: 'rgba(255,180,140,0.5)', lw: 2.2 });
      B.glow(ctx, 1508, 512, 60, '#ff9a5a', 0.55);
      for (let i = 0; i < 6; i++) {
        const t = i / 6;
        B.softBlob(ctx, 1510 + t * 130, 498 - t * 120, 36 + t * 74, 26 + t * 44, i % 2 ? '#5a346e' : '#8a4a86', 0.34 - t * 0.16);
      }
      // pterosaurs
      drawPterosaur(ctx, 300, 250, 1.05, -0.2, '#3a1e50', 0.82, 0.5);
      drawPterosaur(ctx, 430, 190, 0.72, -0.1, '#3a1e50', 0.72, -0.3);
      drawPterosaur(ctx, 170, 340, 0.6, -0.28, '#3a1e50', 0.6, 0.2);
      drawPterosaur(ctx, 980, 220, 0.55, -0.1, '#4a2660', 0.55, 0.4);

      // distant ridges
      B.ridge(ctx, {
        base: 636, amp: 100, freq: 0.003, seed: 11, depth: 140, stretch: 0.8,
        stops: [[0, '#9a4a8a'], [0.5, '#74408a'], [1, '#5a3478']],
        rim: 'rgba(255,196,170,0.65)', rimW: 2.2, shadow: 'rgba(50,20,70,0.25)', shadowBlur: 18, shadowY: -8,
      });
      // river reflecting the sun
      ctx.fillStyle = B.vgrad(ctx, 624, 690, [[0, '#ffbe94'], [0.4, '#e88a98'], [0.8, '#8a5aa8'], [1, '#4a3a82']]);
      ctx.beginPath();
      ctx.moveTo(380, 636);
      ctx.quadraticCurveTo(520, 660, 620, 676);
      ctx.quadraticCurveTo(760, 690, 900, 668);
      ctx.quadraticCurveTo(760, 650, 660, 640);
      ctx.closePath();
      ctx.fill();
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 16; i++) {
        const yy = 640 + i * 2.6, w = 40 + i * 6;
        ctx.strokeStyle = `rgba(255,230,180,${0.42 - i * 0.022})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(500 - w + rnd() * 16, yy);
        ctx.lineTo(500 + w - rnd() * 16, yy + 1);
        ctx.stroke();
      }
      ctx.restore();
      // midground valley ridge
      B.ridge(ctx, {
        base: 696, amp: 66, freq: 0.0042, seed: 23, depth: 190,
        stops: [[0, '#5e3a72'], [0.4, '#3c2c5e'], [1, '#241e48']],
        rim: 'rgba(255,190,160,0.7)', rimW: 2.6, shadow: 'rgba(24,12,50,0.4)', shadowBlur: 22, shadowY: -10,
      });
      // distant magnolia trees (right)
      const treePal = { glow: '#ffb8d8', a: '#fff0f6', b: '#ffc2dc', c: '#ff8ab8', center: '#ffe6a0' };
      ctx.save();
      ctx.strokeStyle = '#3a2246';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(1370, 720);
      ctx.quadraticCurveTo(1410, 600, 1396, 470);
      ctx.lineTo(1350, 400);
      ctx.moveTo(1396, 500);
      ctx.lineTo(1460, 430);
      ctx.stroke();
      for (let i = 0; i < 16; i++) {
        const bx = 1310 + rnd() * 200, by = 380 + rnd() * 130;
        C.blossom(ctx, bx, by, 15 + rnd() * 15, rnd() * TAU, treePal);
      }
      ctx.restore();

      // ---- Triceratops (left)
      B.softBlob(ctx, 430, 770, 200, 28, '#1a0e2a', 0.5);
      C.triceratops(ctx, 430, 652, 1.08, { glow: '#ffcf8a', top: '#f0e2a4', mid: '#c8a86a', mid2: '#9a7a52', belly: '#fff0c4', dark: '#5e4a3c' }, false);

      // ---- T. rex (right)
      B.softBlob(ctx, 1120, 722, 210, 26, '#1a0e2a', 0.5);
      C.trex(ctx, 1100, 520, 1.0, { glow: '#ffb07a', top: '#5a9a8a', mid: '#2e6470', mid2: '#244a5e', belly: '#c8a070', dark: '#162a40', stripe: 'rgba(12,34,44,0.55)' });

      // foreground ground & plants
      B.ridge(ctx, {
        base: 840, amp: 70, freq: 0.004, seed: 41, depth: 200,
        stops: [[0, '#3c2a5a'], [0.35, '#2a1e44'], [1, '#130e2c']],
        rim: 'rgba(255,196,150,0.65)', rimW: 3, shadow: 'rgba(30,10,40,0.4)', shadowBlur: 24, shadowY: -12,
      });
      C.cycad(ctx, 870, 850, 1.05, { trunkA: '#6a466a', trunkB: '#34244c', leafA: '#2f7a6a', leafB: 'rgba(200,240,170,0.8)' }, 4, false);
      C.cycad(ctx, 1640, 860, 1.2, { trunkA: '#5e3e62', trunkB: '#2e2046', leafA: '#2a7466', leafB: 'rgba(190,235,165,0.8)' }, 7, true);
      // ferns
      for (let i = 0; i < 7; i++) C.fern(ctx, 680 + i * 24, 870, 120 + (i % 3) * 24, -2.0 + i * 0.14, 0.5, '#2f6e62', 'rgba(180,225,160,0.78)', 40 + i, 0.92, 4);
      for (let i = 0; i < 6; i++) C.fern(ctx, 60 + i * 20, 1030, 200 + (i % 3) * 40, -1.15 - i * 0.08, 0.5, '#241a44', 'rgba(110,90,150,0.8)', 60 + i, 0.95, 5);
      // foreground magnolia branch (top-left)
      floweringBranch(ctx, [[-20, 60], [90, 96], [190, 100], [300, 150], [380, 160]], rnd, treePal, { w: 16, count: 9, r: 24, leaf: '#2a4e56' });
      // foreground branch (top-right)
      floweringBranch(ctx, [[1700, 50], [1600, 86], [1520, 82], [1440, 120]], rnd, treePal, { w: 13, count: 7, r: 21, leaf: '#2a4e56' });
      // petals on ground
      for (let i = 0; i < 34; i++) {
        const x = 60 + rnd() * 1560, y = 760 + rnd() * 250;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rnd() * 3);
        ctx.fillStyle = B.rgba(i % 3 ? '#ffb8d8' : '#fff0f6', 0.55);
        ctx.beginPath();
        ctx.ellipse(0, 0, 7 + rnd() * 5, 3.5, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
      // particles
      for (let i = 0; i < 90; i++) {
        const x = rnd() * W, y = 60 + rnd() * 860;
        B.dot(ctx, x, y, 0.8 + rnd() * 2.2, i % 3 ? '#ffe2c8' : '#ffc8e0', 0.15 + rnd() * 0.45);
      }
      B.softBlob(ctx, 860, 1010, 520, 110, '#120c2c', 0.4);
      B.finish(ctx, { grain: 0.24, vignette: 0.44, seed: 660 });
    },
    fx(ctx, t) {
      ctx.clearRect(0, 0, B.SW, B.SH);
      // pterosaurs flapping across the flowering evening
      const fptero = (cx, cy, rx, ry, sp, ph, sc) => {
        const a = t * sp + ph;
        const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
        const fl = Math.sin(t * 5.5 + ph * 2);
        const dir = Math.sin(a) < 0 ? -1 : 1;
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(dir * sc, sc);
        ctx.fillStyle = 'rgba(42,22,62,0.85)';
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
      fptero(760, 250, 230, 50, 0.22, 0.3, 0.75);
      fptero(820, 300, 180, 44, -0.18, 2.2, 0.6);
      fptero(560, 210, 150, 36, 0.26, 4.4, 0.48);
      // the T. rex's call rippling out across the valley
      for (let k = 0; k < 3; k++) {
        const q = (t * 0.45 + k / 3) % 1;
        ctx.strokeStyle = `rgba(255,224,170,${(1 - q) * 0.42})`;
        ctx.lineWidth = 3.6 * (1 - q) + 1;
        ctx.beginPath();
        ctx.arc(1360, 378, 34 + q * 150, -0.55, 0.55);
        ctx.stroke();
      }
      // butterflies dancing among the magnolia blossoms
      const bf3 = [[240 + Math.sin(t * 0.6) * 60, 170 + Math.cos(t * 0.8) * 26, 0.9, '#ffd0e6', 0.2], [1510 + Math.sin(t * 0.5 + 2) * 44, 150 + Math.cos(t * 0.7 + 1) * 24, 0.8, '#ffe2a0', 2.4], [1400 + Math.sin(t * 0.7 + 4) * 54, 400 + Math.cos(t * 0.9 + 3) * 30, 0.75, '#ffb8d8', 4.1]];
      bf3.forEach(([bx, by, sc, col, ph]) => {
        B.butterfly(ctx, bx + Math.sin(t * 2.1 + ph) * 10, by + Math.cos(t * 2.6 + ph) * 8, sc, Math.sin(t * 17 + ph), col, 0.95, Math.sin(t * 0.7 + ph) * 0.3);
      });
      // falling petals
      for (let i = 0; i < 44; i++) {
        const sp = 0.035 + (i % 5) * 0.012;
        const ph = (t * sp + i * 0.137) % 1;
        const x = 40 + ((i * 197) % 1600) + Math.sin(t * 0.7 + i * 1.9) * 50 - ph * 40;
        const y = -20 + ph * 1040;
        const rot = t * (0.6 + (i % 3) * 0.4) + i;
        const a = Math.sin(ph * Math.PI) * 0.85;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.scale(1, 0.5 + 0.5 * Math.abs(Math.sin(rot * 1.4)));
        ctx.fillStyle = B.rgba(i % 3 ? '#ffb4d6' : '#fff0f6', a * 0.85);
        ctx.beginPath();
        ctx.ellipse(0, 0, 7 + (i % 3) * 2, 4, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
      // asteroid shimmer
      const p = 0.5 + 0.5 * Math.sin(t * 1.6);
      B.glow(ctx, 1260, 178, 60 + p * 30, '#ffe0b0', 0.18 + p * 0.16);
      B.sparkle(ctx, 1260, 178, 14 + p * 8, '#fffbe8', 0.55 + p * 0.4, t * 0.2);
      // sun glow pulse
      B.glow(ctx, 505, 566, 230 + Math.sin(t * 0.7) * 26, '#ffd6a0', 0.08);
      // drifting pollen
      for (let i = 0; i < 28; i++) {
        const x = 60 + ((i * 211) % 1560) + Math.sin(t * 0.4 + i * 1.6) * 30;
        const y = 120 + ((i * 151 - t * (10 + (i % 3) * 4)) % 760 + 760) % 760;
        const tw = 0.5 + 0.5 * Math.sin(t * 1.4 + i * 2.2);
        B.glow(ctx, x, y, 8 + (i % 3) * 4, '#ffe6c0', 0.1 + tw * 0.2);
        B.dot(ctx, x, y, 1.2 + (i % 2) * 0.6, '#fff8e8', 0.2 + tw * 0.5);
      }
    },
  });

  /* ============================================================= S14 PALEOGENE */
  C.gastornis = function (ctx, x, y, s, pal) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    B.glow(ctx, 0, -20, 260, pal.glow, 0.22);
    // tail feathers (right)
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.translate(66, -6);
      ctx.rotate(0.12 + i * 0.12);
      const g = ctx.createLinearGradient(0, 0, 110, 0);
      g.addColorStop(0, '#6a3a2a');
      g.addColorStop(1, '#d89a5a');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.quadraticCurveTo(60, -18, 110, -4);
      ctx.quadraticCurveTo(64, 12, 0, 10);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,230,170,0.55)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
    // far leg
    const leg = (hx, fx, colA, colB, alpha) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      // feathered thigh
      ctx.fillStyle = colA;
      ctx.beginPath();
      ctx.moveTo(hx - 26, 24);
      ctx.quadraticCurveTo(hx - 22, 60, fx - 10, 88);
      ctx.lineTo(fx + 18, 86);
      ctx.quadraticCurveTo(hx + 22, 56, hx + 26, 24);
      ctx.closePath();
      ctx.fill();
      // tarsus
      ctx.strokeStyle = '#c89a5a';
      ctx.lineWidth = 13;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(fx, 86);
      ctx.lineTo(fx + 4, 142);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,236,190,0.6)';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(fx - 4, 88);
      ctx.lineTo(fx, 140);
      ctx.stroke();
      // toes
      ctx.strokeStyle = '#d8a868';
      ctx.lineWidth = 11;
      for (const [dx, dy] of [[38, 8], [14, 14], [-22, 10]]) {
        ctx.beginPath();
        ctx.moveTo(fx + 4, 142);
        ctx.quadraticCurveTo(fx + 4 + dx * 0.6, 142 + dy * 0.4 + 4, fx + 4 + dx, 148 + dy);
        ctx.stroke();
      }
      // claws
      ctx.fillStyle = '#4a3428';
      for (const [dx, dy] of [[38, 8], [14, 14], [-22, 10]]) {
        ctx.beginPath();
        ctx.arc(fx + 4 + dx, 150 + dy, 6, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    };
    leg(8, 26, '#7a4a34', '#5a3428', 0.9);
    // body (fluffy)
    const body = [[-66, -46], [-20, -78], [44, -72], [86, -36], [90, 14], [56, 56], [0, 68], [-50, 50], [-74, 4]];
    B.path(ctx, body, true, 0.95);
    ctx.fillStyle = B.rgrad(ctx, -30, -50, 8, 0, 0, 130, [[0, '#ffe6b0'], [0.3, '#d89a62'], [0.65, '#9a5a3e'], [1, '#4a2c2a']]);
    ctx.fill();
    ctx.save();
    B.path(ctx, body, true, 0.95);
    ctx.clip();
    // feather texture
    const rnd = B.rng(44);
    for (let i = 0; i < 60; i++) {
      const fx0 = -60 + rnd() * 140, fy0 = -70 + rnd() * 130;
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(255,236,190,0.4)' : i % 3 === 1 ? 'rgba(80,40,30,0.32)' : 'rgba(230,170,100,0.4)';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(fx0, fy0);
      ctx.quadraticCurveTo(fx0 - 10, fy0 + 12, fx0 - 4, fy0 + 24);
      ctx.stroke();
    }
    // rim light
    ctx.strokeStyle = 'rgba(255,236,180,0.72)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-62, -44);
    ctx.quadraticCurveTo(-10, -84, 60, -64);
    ctx.stroke();
    ctx.restore();
    B.path(ctx, body, true, 0.95);
    ctx.strokeStyle = 'rgba(40,22,22,0.55)';
    ctx.lineWidth = 2.8;
    ctx.stroke();
    // small wing
    const wing = [[-4, -26], [44, -34], [70, -8], [48, 30], [8, 28], [-12, 2]];
    B.path(ctx, wing, true, 0.9);
    ctx.fillStyle = B.vgrad(ctx, -34, 30, [[0, '#e8b070'], [0.5, '#9a5a3a'], [1, '#4a2a28']]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,230,170,0.55)';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      ctx.strokeStyle = 'rgba(60,30,24,0.4)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(4 + i * 12, -22 + i * 4);
      ctx.quadraticCurveTo(30 + i * 8, -2 + i * 4, 52 + i * 3, 26 - i * 6);
      ctx.stroke();
    }
    // near leg
    leg(8, -6, '#a86a44', '#6a3a2a', 1);
    // neck
    const neck = [[-44, -46], [-66, -86], [-86, -124], [-104, -140], [-64, -150], [-36, -126], [-18, -84], [-10, -56]];
    B.path(ctx, neck, true, 0.9);
    ctx.fillStyle = B.vgrad(ctx, -150, -46, [[0, '#ffe0a8'], [0.4, '#d8945c'], [1, '#8a503a']]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(40,22,22,0.55)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      ctx.strokeStyle = 'rgba(90,50,34,0.4)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-40 - i * 12, -62 - i * 18);
      ctx.quadraticCurveTo(-54 - i * 12, -68 - i * 18, -64 - i * 10, -60 - i * 18);
      ctx.stroke();
    }
    // head
    ctx.save();
    ctx.translate(-92, -142);
    // crest feathers
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate(-1.9 - i * 0.24);
      ctx.fillStyle = i % 2 ? '#ffd08a' : '#d8945a';
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.quadraticCurveTo(28, -10, 46, 0);
      ctx.quadraticCurveTo(28, 8, 0, 6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    // head base
    ctx.fillStyle = B.rgrad(ctx, -8, -12, 3, 0, 0, 40, [[0, '#ffe8b8'], [0.5, '#d89860'], [1, '#8a523c']]);
    ctx.beginPath();
    ctx.ellipse(0, 0, 36, 32, -0.1, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(40,22,22,0.55)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    // lower mandible
    ctx.save();
    ctx.translate(-26, 12);
    ctx.rotate(0.12);
    const low = [[-6, -10], [-64, -2], [-96, 8], [-82, 24], [-40, 30], [0, 24]];
    B.path(ctx, low, true, 0.75);
    ctx.fillStyle = B.vgrad(ctx, -10, 30, [[0, '#f0b888'], [0.5, '#d8845e'], [1, '#7a3a32']]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(60,26,26,0.65)';
    ctx.lineWidth = 2.8;
    ctx.stroke();
    ctx.restore();
    // upper beak — huge deep hooked parrot-like beak
    const beak = [[-16, -24], [-56, -26], [-102, -14], [-126, 8], [-128, 34], [-112, 58], [-102, 30], [-74, 12], [-30, 4], [-10, -2]];
    B.path(ctx, beak, true, 0.8);
    const bg = B.vgrad(ctx, -28, 60, [[0, '#fff2d0'], [0.3, '#ffd48a'], [0.62, '#f09a5a'], [0.86, '#b8543a'], [1, '#5a2a2a']]);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.strokeStyle = 'rgba(50,24,24,0.65)';
    ctx.lineWidth = 3;
    ctx.stroke();
    // beak highlight & ridge
    ctx.strokeStyle = 'rgba(255,250,230,0.8)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-28, -20);
    ctx.quadraticCurveTo(-76, -20, -112, 8);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(90,40,30,0.4)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-34, -6);
    ctx.quadraticCurveTo(-84, -4, -116, 22);
    ctx.stroke();
    B.dot(ctx, -116, 48, 3, 'rgba(50,24,24,0.6)', 1);
    // eye with lashes
    B.glow(ctx, -4, -8, 20, '#ffe08a', 0.5);
    ctx.fillStyle = B.rgrad(ctx, -7, -11, 1, -4, -8, 10, [[0, '#fffbe4'], [0.5, '#ffd062'], [1, '#8a4a2a']]);
    ctx.beginPath();
    ctx.arc(-4, -8, 9.4, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#3a221c';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.fillStyle = '#1c1010';
    ctx.beginPath();
    ctx.arc(-5, -8, 4.2, 0, TAU);
    ctx.fill();
    B.dot(ctx, -8, -11.4, 2.6, '#ffffff', 0.95);
    ctx.strokeStyle = '#3a221c';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-12 + i * 7, -16 - (i === 1 ? 2 : 0));
      ctx.lineTo(-16 + i * 8, -25 - (i === 1 ? 3 : 0));
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  };

  C.eohippus = function (ctx, x, y, s, pal) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    B.glow(ctx, 0, 0, 140, pal.glow, 0.22);
    // legs (far pair)
    const leg = (pts, col, lw) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      B.path(ctx, pts, false);
      ctx.stroke();
    };
    // tail
    const tail = [[-66, -12], [-92, -4], [-104, 16], [-98, 32], [-110, 22], [-114, 4], [-98, -16], [-70, -22]];
    B.path(ctx, tail, true, 0.9);
    ctx.fillStyle = pal.mane;
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,50,30,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
    // far legs
    leg([[-38, 18], [-44, 44], [-38, 64]], pal.dark, 13);
    leg([[42, 18], [40, 46], [46, 64]], pal.dark, 13);
    // body
    const body = [[-72, -4], [-58, -36], [-14, -44], [36, -38], [66, -16], [62, 14], [34, 34], [-16, 36], [-56, 28], [-74, 14]];
    B.path(ctx, body, true, 0.95);
    ctx.fillStyle = B.vgrad(ctx, -44, 36, [[0, pal.top], [0.45, pal.mid], [1, pal.belly]]);
    ctx.fill();
    ctx.save();
    B.path(ctx, body, true, 0.95);
    ctx.clip();
    // cream spots / stripes
    for (const [sx, sy, r] of [[-46, -18, 11], [-20, -26, 9], [10, -24, 10], [36, -14, 8], [-30, 4, 8], [8, 2, 7]]) {
      ctx.fillStyle = 'rgba(255,240,205,0.6)';
      ctx.beginPath();
      ctx.ellipse(sx, sy, r, r * 0.72, 0.3, 0, TAU);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255,236,180,0.7)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-66, -22);
    ctx.quadraticCurveTo(-10, -50, 56, -22);
    ctx.stroke();
    ctx.restore();
    B.path(ctx, body, true, 0.95);
    ctx.strokeStyle = 'rgba(60,34,26,0.55)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    // near legs (with toes)
    const nearLeg = (pts) => {
      leg(pts, pal.mid, 16);
      leg(pts, pal.mid2, 2.4);
      // toes
      ctx.fillStyle = '#3a2a26';
      ctx.beginPath();
      ctx.ellipse(pts[2][0] + 4, pts[2][1] + 2, 10, 6, 0.1, 0, TAU);
      ctx.fill();
    };
    nearLeg([[-46, 20], [-54, 46], [-46, 66]]);
    nearLeg([[34, 22], [34, 48], [40, 66]]);
    // neck + head
    const neck = [[38, -26], [58, -52], [72, -72], [94, -64], [90, -38], [76, -12], [54, -6]];
    B.path(ctx, neck, true, 0.9);
    ctx.fillStyle = B.vgrad(ctx, -74, -6, [[0, pal.top], [0.6, pal.mid], [1, pal.belly]]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(60,34,26,0.55)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    // mane tufts
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = pal.mane;
      ctx.beginPath();
      ctx.moveTo(50 + i * 6, -46 - i * 9);
      ctx.quadraticCurveTo(38 + i * 6, -54 - i * 9, 40 + i * 6, -38 - i * 9);
      ctx.closePath();
      ctx.fill();
    }
    // head
    const head = [[74, -76], [92, -90], [112, -82], [128, -62], [132, -48], [118, -40], [98, -44], [80, -52]];
    B.path(ctx, head, true, 0.85);
    ctx.fillStyle = B.vgrad(ctx, -90, -40, [[0, pal.top], [0.6, pal.mid], [1, pal.belly]]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(60,34,26,0.55)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    // ears
    for (const [ex, ey, rot] of [[84, -86, -0.3], [94, -84, 0.1]]) {
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(rot);
      ctx.fillStyle = pal.mid;
      ctx.beginPath();
      ctx.moveTo(-6, 4);
      ctx.quadraticCurveTo(-4, -18, 4, -24);
      ctx.quadraticCurveTo(10, -10, 8, 4);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(60,34,26,0.55)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
    // eye
    B.glow(ctx, 100, -68, 16, '#ffe08a', 0.45);
    ctx.fillStyle = B.rgrad(ctx, 98, -70, 1, 100, -68, 8, [[0, '#fffbe4'], [0.45, '#ffd062'], [1, '#3a221c']]);
    ctx.beginPath();
    ctx.arc(100, -68, 7.6, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#1c1010';
    ctx.beginPath();
    ctx.arc(100, -68, 4, 0, TAU);
    ctx.fill();
    B.dot(ctx, 97.6, -70.6, 2.2, '#ffffff', 0.95);
    // nostril + mouth
    B.dot(ctx, 126, -54, 2.2, 'rgba(40,24,20,0.7)', 1);
    ctx.strokeStyle = 'rgba(40,24,20,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(128, -48);
    ctx.quadraticCurveTo(114, -42, 100, -46);
    ctx.stroke();
    ctx.restore();
  };

  function drawPrimate(ctx, x, y, s, rnd) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    B.glow(ctx, 0, 0, 50, '#ffe0a0', 0.25);
    // tail curling
    B.strokePath(ctx, [[16, 8], [44, 14], [58, 34], [44, 52], [26, 44]], '#8a6a56', 8);
    // body
    ctx.fillStyle = B.vgrad(ctx, -20, 26, [[0, '#c8a488'], [0.5, '#8a6a58'], [1, '#4a3a3a']]);
    ctx.beginPath();
    ctx.ellipse(0, 4, 20, 26, -0.25, 0, TAU);
    ctx.fill();
    // limbs gripping branch
    B.strokePath(ctx, [[-8, 14], [-22, 22], [-26, 16]], '#8a6a58', 7);
    B.strokePath(ctx, [[10, 12], [6, 24], [-4, 22]], '#7a5a4c', 7);
    // head
    ctx.fillStyle = B.rgrad(ctx, -6, -32, 2, 0, -26, 24, [[0, '#e8c8a8'], [0.6, '#a8846a'], [1, '#5a443c']]);
    ctx.beginPath();
    ctx.arc(0, -26, 21, 0, TAU);
    ctx.fill();
    // ears
    for (const sd of [-1, 1]) {
      ctx.fillStyle = '#a8846a';
      ctx.beginPath();
      ctx.arc(sd * 20, -32, 9, 0, TAU);
      ctx.fill();
    }
    // eyes huge
    for (const sd of [-1, 1]) {
      B.glow(ctx, sd * 9, -28, 14, '#ffe6a0', 0.5);
      ctx.fillStyle = B.rgrad(ctx, sd * 9 - 2, -30, 1, sd * 9, -28, 8, [[0, '#fffbe4'], [0.5, '#ffc85a'], [1, '#6a3a1a']]);
      ctx.beginPath();
      ctx.arc(sd * 9, -28, 7.6, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#1c1010';
      ctx.beginPath();
      ctx.arc(sd * 9, -28, 4, 0, TAU);
      ctx.fill();
      B.dot(ctx, sd * 9 - 2.4, -30.6, 2, '#ffffff', 0.95);
    }
    B.dot(ctx, 0, -20, 2.2, '#3a2a26', 0.8);
    ctx.strokeStyle = 'rgba(40,24,20,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-5, -17);
    ctx.quadraticCurveTo(0, -13, 5, -17);
    ctx.stroke();
    ctx.restore();
  }

  B.defScene({
    id: 'cretaceous-ext',
    era: '白亜紀末の 大量絶滅',
    time: '約6600万年前',
    title: 'ほしが おちた よる',
    text: 'よるの そらから、おおきな ほしが おちてきた。ひかりが せかいを つつみ、まいあがった ちりが たいようを かくす。きょうりゅうたちの じだいは、ここで おわった。でも、ちいさな けものたちや、うみの いきものが いきのこり、あたらしい あさを まっていたんだ。',
    side: 'left',
    accent: '#ffd27a',
    note: 'ビッグファイブ ⑤ 白亜紀末',
    draw(ctx) {
      const W = 1680, H = 1040, rnd = B.rng(6600);
      const ix = 1230, iy = 486;
      // night sky
      ctx.fillStyle = B.vgrad(ctx, 0, 600, [[0, '#04051a'], [0.4, '#0e0c30'], [0.7, '#2a163e'], [0.9, '#7a2e32'], [1, '#c85a34']]);
      ctx.fillRect(0, 0, W, 602);
      B.stars(ctx, rnd, 0, 0, W, 430, 200, { maxR: 1.7, alpha: 0.85, sparkle: 0.05 });
      // milky way haze
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 5; i++) B.softBlob(ctx, 420 + i * 60, 120 + i * 45, 230, 70, '#8a7ad8', 0.07, 'lighter');
      ctx.restore();
      // incoming streak from upper right
      const trailG = ctx.createLinearGradient(1660, 20, ix, iy);
      trailG.addColorStop(0, 'rgba(255,220,160,0)');
      trailG.addColorStop(0.45, 'rgba(255,190,110,0.45)');
      trailG.addColorStop(1, 'rgba(255,250,225,0.95)');
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = trailG;
      ctx.lineWidth = 16;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(1660, 20);
      ctx.lineTo(ix, iy);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,240,0.9)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(1580, 70);
      ctx.lineTo(ix, iy);
      ctx.stroke();
      ctx.restore();
      // sea
      ctx.fillStyle = B.vgrad(ctx, 600, H, [[0, '#3a1a2c'], [0.25, '#1c1228'], [0.6, '#0e0a1c'], [1, '#05040e']]);
      ctx.fillRect(0, 600, W, H - 600);
      // far shore silhouette
      B.ridge(ctx, { base: 602, amp: 52, freq: 0.004, seed: 21, depth: 110, stops: [[0, '#1e0e1e'], [1, '#0e0612']], rim: 'rgba(255,140,70,0.4)', rimW: 2.2 });
      // fire reflection on the water
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 26; i++) {
        const y = 616 + i * 14;
        const w = 60 + i * 9 + Math.sin(i * 1.7) * 26;
        ctx.strokeStyle = `rgba(255,150,70,${0.32 - i * 0.01})`;
        ctx.lineWidth = 3 + (i % 3);
        ctx.beginPath();
        ctx.moveTo(ix - w + Math.sin(i) * 20, y);
        ctx.lineTo(ix + w + Math.cos(i) * 20, y);
        ctx.stroke();
      }
      ctx.restore();
      // impact fireball
      B.glow(ctx, ix, iy, 420, '#ffb050', 0.55);
      B.glow(ctx, ix, iy, 200, '#fff0c0', 0.8);
      ctx.fillStyle = B.rgrad(ctx, ix - 10, iy - 10, 2, ix, iy, 92, [[0, '#ffffff'], [0.4, '#fff4c8'], [0.75, '#ffb050'], [1, 'rgba(255,110,40,0.2)']]);
      ctx.beginPath();
      ctx.arc(ix, iy, 92, 0, TAU);
      ctx.fill();
      // shock ring
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(255,220,170,0.5)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(ix, iy, 270, 70, 0, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,170,110,0.32)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(ix, iy, 380, 100, 0, 0, TAU);
      ctx.stroke();
      ctx.restore();
      // near shore with fleeing silhouettes
      B.ridge(ctx, { base: 760, amp: 70, freq: 0.0034, seed: 57, depth: 300, stops: [[0, '#22101e'], [0.45, '#12081a'], [1, '#06040e']], rim: 'rgba(255,160,80,0.45)', rimW: 2.4 });
      const dino = (dx, dy, sc) => {
        ctx.save();
        ctx.translate(dx, dy);
        ctx.scale(-sc, sc);
        ctx.fillStyle = '#0a0614';
        ctx.beginPath();
        ctx.ellipse(0, 0, 58, 30, -0.1, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(30, -16);
        ctx.lineTo(66, -52);
        ctx.lineTo(92, -46);
        ctx.lineTo(76, -34);
        ctx.lineTo(50, -2);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-48, -4);
        ctx.quadraticCurveTo(-114, -18, -150, 8);
        ctx.quadraticCurveTo(-104, 6, -44, 16);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-24, 22);
        ctx.lineTo(-42, 62);
        ctx.lineTo(-22, 62);
        ctx.lineTo(-6, 26);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(24, 20);
        ctx.lineTo(14, 62);
        ctx.lineTo(36, 62);
        ctx.lineTo(44, 18);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(26, -4);
        ctx.lineTo(44, 22);
        ctx.lineTo(28, 26);
        ctx.lineTo(12, 6);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,170,90,0.85)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(30, -16);
        ctx.lineTo(66, -52);
        ctx.lineTo(92, -46);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-48, -4);
        ctx.quadraticCurveTo(-114, -18, -150, 8);
        ctx.stroke();
        ctx.restore();
      };
      dino(1120, 696, 0.95);
      dino(1500, 720, 0.62);
      // flyers escaping across the glow
      for (const [bx, by, bs, fl] of [[900, 230, 0.9, 0.4], [760, 170, 0.6, -0.3], [1600, 180, 0.7, 0.2]]) {
        B.bird(ctx, bx, by, bs, fl, '#0a0614', 0.85, -0.25);
      }
      // foreground dark shore silhouette
      B.ridge(ctx, { base: 962, amp: 60, freq: 0.004, seed: 91, depth: 150, stops: [[0, '#120a1a'], [0.5, '#0a0612'], [1, '#04030a']], rim: 'rgba(255,140,70,0.3)', rimW: 2.2 });
      // dust veil beginning to rise on the horizon
      B.softBlob(ctx, 1320, 560, 420, 110, '#2a1420', 0.36);
      B.finish(ctx, { grain: 0.26, vignette: 0.46, seed: 66 });
    },
    fx(ctx, t) {
      ctx.clearRect(0, 0, B.SW, B.SH);
      const ix = 1230, iy = 486;
      // pulsing fireball core + rotating rays
      const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
      B.glow(ctx, ix, iy, 360 + pulse * 60, '#ffb050', 0.34 + pulse * 0.14);
      B.glow(ctx, ix, iy, 140 + pulse * 30, '#fff2c8', 0.5);
      B.rays(ctx, ix, iy, 760, 20, TAU, '#ffd08a', 0.13 + pulse * 0.05, 0.055);
      // expanding shockwave rings
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 3; k++) {
        const ph = ((t * 0.26 + k / 3) % 1);
        const r = 110 + ph * 880;
        const a = (1 - ph) * (1 - ph) * 0.55;
        ctx.strokeStyle = `rgba(255,214,160,${a})`;
        ctx.lineWidth = 5 - k * 1.2;
        ctx.beginPath();
        ctx.ellipse(ix, iy, r, r * 0.3, 0, 0, TAU);
        ctx.stroke();
      }
      ctx.restore();
      // burning ejecta arcing out of the impact
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 52; i++) {
        const per = 2.6 + (i % 5) * 0.55;
        const ph = ((t / per + i * 0.137) % 1);
        const ang = (i / 52) * TAU + 0.2;
        const reach = 0.45 + ((i * 29) % 55) / 100;
        const arc = (i % 2 ? 1 : 0.4);
        const x = ix + Math.cos(ang) * (50 + ph * 620 * reach);
        const y = iy + Math.sin(ang) * (30 + ph * 330 * reach) - 170 * Math.sin(ph * Math.PI) * arc;
        const a = Math.sin(ph * Math.PI);
        if (y > 1040) continue;
        const ph2 = Math.max(0, ph - 0.045);
        const px = ix + Math.cos(ang) * (50 + ph2 * 620 * reach);
        const py = iy + Math.sin(ang) * (30 + ph2 * 330 * reach) - 170 * Math.sin(ph2 * Math.PI) * arc;
        ctx.strokeStyle = `rgba(255,150,70,${a * 0.65})`;
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(px, py);
        ctx.stroke();
        B.glow(ctx, x, y, 16 + (i % 3) * 6, '#ff9a4a', a * 0.5);
        B.dot(ctx, x, y, 2.2 + (i % 2), '#fff0c8', a);
      }
      // meteors streaking down across the sky
      for (let i = 0; i < 12; i++) {
        const per = 3.4 + (i % 4) * 0.8;
        const ph = ((t / per + i * 0.171) % 1);
        if (ph > 0.22) continue;
        const u = ph / 0.22;
        const sx = 1660 - (i % 5) * 90, sy = -20 + (i % 3) * 60;
        const ex = 1080 - (i % 5) * 70, ey = 520 + (i % 3) * 30;
        const x = B.lerp(sx, ex, u), y = B.lerp(sy, ey, u);
        const a = Math.sin(u * Math.PI);
        const g = ctx.createLinearGradient(x, y, x + 70, y - 36);
        g.addColorStop(0, `rgba(255,224,160,${a * 0.9})`);
        g.addColorStop(1, 'rgba(255,150,70,0)');
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = g;
        ctx.lineWidth = 3.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 70, y - 36);
        ctx.stroke();
        B.sparkle(ctx, x, y, 6 + a * 4, '#fff2c8', a, 0);
        ctx.restore();
      }
      ctx.restore();
      // embers drifting up & ash falling
      for (let i = 0; i < 60; i++) {
        const ph = ((t * (0.05 + (i % 5) * 0.02) + i * 0.131) % 1);
        const x = ((i * 199 + Math.sin(ph * 7 + i) * 46) % B.SW + B.SW) % B.SW;
        const y = 860 - ph * 780;
        const a = Math.sin(ph * Math.PI) * (0.3 + 0.3 * Math.sin(t * 2.8 + i));
        B.glow(ctx, x, y, 8 + (i % 3) * 4, '#ff9a4a', a * 0.55);
        B.dot(ctx, x, y, 1.2 + (i % 2) * 0.6, '#ffe6b0', a);
      }
      for (let i = 0; i < 48; i++) {
        const x = ((i * 157 + Math.sin(t * 0.3 + i) * 30 + t * 14) % (B.SW + 80)) - 40;
        const y = ((i * 97 + t * (20 + (i % 4) * 8)) % (B.SH + 40)) - 20;
        B.dot(ctx, x, y, 1 + (i % 3) * 0.7, i % 4 ? '#2a1a26' : '#ffb070', 0.28 + 0.2 * Math.sin(t + i));
      }
      // rolling dust veil along the horizon
      for (let k = 0; k < 5; k++) {
        const dx = ((t * (16 + k * 5) + k * 380) % (B.SW + 300)) - 150;
        B.softBlob(ctx, dx, 560 - k * 16, 260, 70, '#2a1420', 0.24 + 0.06 * Math.sin(t * 0.5 + k));
        B.softBlob(ctx, dx + 60, 570 - k * 14, 160, 40, '#ff8a4a', 0.06 + 0.03 * Math.sin(t * 0.8 + k), 'lighter');
      }
      // sea reflection flicker
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 10; i++) {
        const y = 640 + i * 34 + Math.sin(t * 1.4 + i) * 3;
        const w = 70 + i * 10 + Math.sin(t * 2 + i * 1.9) * 26;
        ctx.strokeStyle = `rgba(255,160,80,${0.1 + 0.08 * Math.sin(t * 1.7 + i)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(ix - w, y);
        ctx.lineTo(ix + w, y);
        ctx.stroke();
      }
      ctx.restore();
      B.shootingStar(ctx, t, 8.8, 0.3, [520, 40], [260, 140], 140, '#fff0d8', 0.8);
    },
  });

  B.defScene({
    id: 'paleogene',
    era: '古第三紀',
    time: '6600万〜2300万年前',
    title: 'あたらしい めざめ',
    text: 'ほしが おちた あとの せかいは、しずかだった。でも、ちいさな けものたちが めを さます。おおきな とり、ガストルニスが はやしを あるき、いぬくらいの エオヒップスが みどりの なかで かけまわる。ちいさな からだで くらしていた けものたちは、だれも いなくなった せかいを、ゆっくり あたらしい すみかに かえていった。いのちは、また ゼロから はじまったんだ。',
    side: 'left',
    accent: '#ffd08a',
    note: 'ガストルニスと エオヒップス',
    draw(ctx) {
      const W = 1680, H = 1040, rnd = B.rng(6601);
      // dawn sky
      ctx.fillStyle = B.vgrad(ctx, 0, 460, [[0, '#221d5c'], [0.3, '#5f3a88'], [0.58, '#c46a8c'], [0.82, '#f8a488'], [1, '#ffdcae']]);
      ctx.fillRect(0, 0, W, 470);
      B.stars(ctx, rnd, 0, 0, W, 140, 60, { maxR: 1.2, alpha: 0.45 });
      // sun through clearing
      const sx = 900, sy = 310;
      B.glow(ctx, sx, sy, 600, '#ffd090', 0.55);
      B.glow(ctx, sx, sy, 260, '#fff4d4', 0.75);
      // far violet forest layers
      B.ridge(ctx, {
        base: 480, amp: 150, freq: 0.004, seed: 13, depth: 220,
        stops: [[0, '#7a5a9a'], [0.4, '#4c3c80'], [1, '#2c2a60']],
        rim: 'rgba(255,210,170,0.5)', rimW: 2, shadow: 'rgba(30,20,60,0.25)', shadowBlur: 20, shadowY: -8,
      });
      // misty far tree trunks
      for (let i = 0; i < 11; i++) {
        const tx = 40 + i * 160 + (i % 3) * 30, th = 330 + (i % 4) * 50;
        ctx.fillStyle = `rgba(44,40,96,${0.35 + (i % 3) * 0.1})`;
        ctx.beginPath();
        ctx.moveTo(tx - 12, 620);
        ctx.quadraticCurveTo(tx - 6, 620 - th * 0.5, tx - 5, 620 - th);
        ctx.lineTo(tx + 5, 620 - th);
        ctx.quadraticCurveTo(tx + 6, 620 - th * 0.5, tx + 12, 620);
        ctx.closePath();
        ctx.fill();
        // layered canopy: soft mass plus arching fronds
        for (let j = 0; j < 3; j++) {
          B.softBlob(ctx, tx + (j - 1) * 26, 620 - th - 6 + (j % 2) * 14, 74, 46, i % 2 ? '#5a5a9a' : '#4a7a8a', 0.3, 'source-over');
        }
        for (let j = 0; j < 6; j++) {
          const a = -Math.PI + 0.45 + j * 0.45 + (i % 2) * 0.1;
          C.fern(ctx, tx, 620 - th + 6, 78 + (j % 3) * 18, a, (j - 2.5) * 0.14, 'rgba(84,96,158,0.72)', 'rgba(160,198,180,0.5)', i * 11 + j, 0.8, 3);
        }
      }
      // god rays
      B.rays(ctx, 900, 240, 900, 10, 1.05, '#ffe2b0', 0.2, 0.04);
      // mid waterfall/cliff hint left
      B.mist(ctx, 600, 600, 460, 120, '#ffe6c8', 0.32, 'screen');
      B.mist(ctx, 1340, 580, 460, 130, '#e8d8ff', 0.24, 'screen');

      // lush foreground ground
      B.ridge(ctx, {
        base: 740, amp: 84, freq: 0.0038, seed: 29, depth: 260,
        stops: [[0, '#3f8a62'], [0.35, '#246248'], [0.72, '#143e3c'], [1, '#0a2428']],
        rim: 'rgba(255,240,180,0.6)', rimW: 3, shadow: 'rgba(10,30,30,0.4)', shadowBlur: 26, shadowY: -12,
      });
      // little pond left-mid
      B.softBlob(ctx, 300, 800, 190, 34, '#ffd9a0', 0.35, 'screen');
      ctx.save();
      ctx.fillStyle = B.vgrad(ctx, 786, 830, [[0, '#ffd0a0'], [0.4, '#8ab8a8'], [1, '#1c4a56']]);
      ctx.beginPath();
      ctx.ellipse(300, 804, 170, 26, -0.03, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,240,200,0.5)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.ellipse(300, 804, 80 + i * 34, 9 + i * 4, 0, 0, Math.PI);
        ctx.stroke();
      }
      ctx.restore();
      // giant lush plants & ferns
      C.cycad(ctx, 760, 810, 1.15, { trunkA: '#4a6a52', trunkB: '#1a3a36', leafA: '#2f9a68', leafB: 'rgba(210,250,170,0.85)' }, 3, false);
      for (let i = 0; i < 6; i++) C.fern(ctx, 790 + i * 22, 820, 150 + (i % 3) * 30, -2.05 + i * 0.16, 0.55, '#359a68', 'rgba(215,250,170,0.82)', 50 + i, 0.95, 4.4);
      // big elephant-ear leaves right foreground
      const bigLeaf = (x, y, ang, len, w, colA, colB) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(ang);
        ctx.strokeStyle = colA;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(len * 0.5, -len * 0.3, len, -len * 0.06);
        ctx.stroke();
        const g = ctx.createLinearGradient(0, 0, len, 0);
        g.addColorStop(0, colA);
        g.addColorStop(1, colB);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(len * 0.1, 0);
        ctx.bezierCurveTo(len * 0.34, -w, len * 0.86, -w * 0.8, len, -len * 0.06);
        ctx.bezierCurveTo(len * 0.8, w * 0.7, len * 0.34, w * 0.7, len * 0.1, 0);
        ctx.fill();
        ctx.strokeStyle = 'rgba(230,255,190,0.55)';
        ctx.lineWidth = 2;
        ctx.stroke();
        // veins
        ctx.strokeStyle = 'rgba(220,250,180,0.45)';
        ctx.lineWidth = 2;
        for (let i = 1; i < 7; i++) {
          const u = i / 7;
          ctx.beginPath();
          ctx.moveTo(len * u, -len * 0.06 * u);
          ctx.lineTo(len * (u + 0.08), -w * 0.62 * Math.sin(u * Math.PI));
          ctx.moveTo(len * u, -len * 0.06 * u);
          ctx.lineTo(len * (u + 0.08), w * 0.55 * Math.sin(u * Math.PI));
          ctx.stroke();
        }
        ctx.restore();
      };
      bigLeaf(1680, 1010, -2.25, 300, 96, '#1e5a4a', '#3a9a6a');
      bigLeaf(1660, 1030, -1.8, 280, 90, '#1a4e44', '#2f8a62');
      bigLeaf(1690, 990, -2.6, 240, 76, '#226650', '#46a878');
      // flowers cluster right-mid
      const fpal = { glow: '#ffd0e0', a: '#fff4f8', b: '#ffd0e4', c: '#ff9ac8', center: '#ffe08a' };
      for (const [fx0, fy0, fr] of [[1020, 800, 16], [1054, 782, 13], [992, 774, 11], [1520, 800, 17], [1556, 782, 12]]) {
        ctx.strokeStyle = '#2f7a5a';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(fx0, fy0 + 30);
        ctx.quadraticCurveTo(fx0 + 4, fy0 + 12, fx0, fy0);
        ctx.stroke();
        C.blossom(ctx, fx0, fy0, fr, rnd() * 3, fpal);
      }
      // tree branch upper-right with little primate
      ctx.save();
      ctx.strokeStyle = '#3a2a44';
      ctx.lineCap = 'round';
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(1700, 250);
      ctx.quadraticCurveTo(1560, 270, 1450, 300);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,220,170,0.4)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(1700, 242);
      ctx.quadraticCurveTo(1560, 262, 1450, 292);
      ctx.stroke();
      // leaves hanging
      for (let i = 0; i < 5; i++) bigLeaf(1600 - i * 40, 260 + i * 8, 1.9 + i * 0.2, 90, 34, '#2a6a56', '#5aaa70');
      ctx.restore();
      drawPrimate(ctx, 1486, 274, 1.05, rnd);

      // ---- Eohippus (left-mid)
      B.softBlob(ctx, 566, 702, 110, 16, '#061c1c', 0.45);
      C.eohippus(ctx, 566, 648, 1.02, { glow: '#ffd08a', top: '#e8b074', mid: '#b0704a', mid2: '#8a5038', belly: '#ffe2b4', mane: '#ffe0a8', dark: '#6a4034' });

      // ---- Gastornis (hero right)
      B.softBlob(ctx, 1240, 722, 160, 24, '#061c1c', 0.5);
      C.gastornis(ctx, 1240, 566, 1.06, { glow: '#ffcf8a' });

      // foreground leaves bottom-left & ferns
      bigLeaf(-10, 1040, -0.55, 250, 86, '#18463e', '#2f8862');
      bigLeaf(40, 1050, -0.95, 220, 74, '#143e3a', '#287a5a');
      for (let i = 0; i < 5; i++) C.fern(ctx, 880 + i * 18, 1020, 150 + i * 20, -1.95 + i * 0.14, 0.5, '#123e36', 'rgba(80,160,120,0.8)', 70 + i, 0.9, 4);
      // floating dust & pollen
      for (let i = 0; i < 110; i++) {
        const x = rnd() * W, y = rnd() * 860;
        B.dot(ctx, x, y, 0.8 + rnd() * 2.4, i % 3 ? '#fff0c8' : '#ffd6e8', 0.15 + rnd() * 0.5);
      }
      B.softBlob(ctx, 860, 1010, 520, 110, '#071e22', 0.4);
      B.finish(ctx, { grain: 0.24, vignette: 0.44, seed: 6601 });
    },
    fx(ctx, t) {
      ctx.clearRect(0, 0, B.SW, B.SH);
      // a flock of birds crossing the dawn sky
      {
        const baseX = -260 + ((t * 95) % 2000);
        const baseY = 168 + Math.sin(t * 0.3) * 16;
        for (let i = 0; i < 7; i++) {
          const row = Math.ceil(i / 2), side = i % 2 ? 1 : -1;
          const bx = baseX - row * 44, by = baseY + side * row * 20 + Math.sin(t * 0.6 + i) * 5;
          B.bird(ctx, bx, by, 0.9 - row * 0.04, Math.sin(t * 6.5 + i * 1.1), 'rgba(46,32,88,0.82)', 1, -0.05);
        }
      }
      // extra butterflies fluttering near the clearing
      const bflies = [[860, 470, 0.75, '#ffd27a', 0.3], [1180, 300, 0.65, '#8fe0ff', 2.4], [1510, 360, 0.7, '#ffb0d8', 4.1]];
      bflies.forEach(([cx, cy, sc, col, ph]) => {
        B.butterfly(ctx, cx + Math.sin(t * 0.7 + ph) * 46 + Math.sin(t * 1.9 + ph) * 12, cy + Math.cos(t * 0.9 + ph * 1.3) * 28 + Math.sin(t * 2.3 + ph) * 8, sc, Math.sin(t * 16 + ph), col, 0.95, Math.sin(t * 0.6 + ph) * 0.3);
      });
      // big leaves tumbling on the breeze
      for (let i = 0; i < 5; i++) {
        const ph = (t * (0.035 + i * 0.008) + i * 0.21) % 1;
        const lx = 1660 - ph * 1100 + Math.sin(t * 0.8 + i * 1.7) * 46;
        const ly = 140 + ph * 720 + Math.sin(t * 1.1 + i) * 30;
        const rot = t * (0.8 + i * 0.15) + i;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(rot);
        ctx.scale(1, 0.45 + 0.55 * Math.abs(Math.sin(rot * 0.9)));
        const g = ctx.createLinearGradient(-18, 0, 18, 0);
        g.addColorStop(0, '#2f8a68');
        g.addColorStop(1, '#8fd08a');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(-20, 0);
        ctx.quadraticCurveTo(0, -13, 20, 0);
        ctx.quadraticCurveTo(0, 13, -20, 0);
        ctx.fill();
        ctx.strokeStyle = 'rgba(240,255,210,0.6)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-18, 0);
        ctx.lineTo(18, 0);
        ctx.stroke();
        ctx.restore();
      }
      // butterflies
      const bf = (cx, cy, sc, col, ph) => {
        const x = cx + Math.sin(t * 0.5 + ph) * 70;
        const y = cy + Math.cos(t * 0.7 + ph * 1.3) * 34;
        const flap = Math.abs(Math.sin(t * 7 + ph));
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.sin(t * 0.6 + ph) * 0.3);
        ctx.scale(sc, sc);
        B.glow(ctx, 0, 0, 30, col, 0.35);
        for (const sd of [-1, 1]) {
          ctx.save();
          ctx.scale(sd * (0.25 + flap * 0.75), 1);
          const g = ctx.createLinearGradient(0, 0, 22, 0);
          g.addColorStop(0, col);
          g.addColorStop(1, '#fff6d8');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.bezierCurveTo(8, -18, 26, -18, 24, -4);
          ctx.bezierCurveTo(22, 4, 10, 6, 0, 2);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(0, 2);
          ctx.bezierCurveTo(12, 4, 20, 12, 14, 18);
          ctx.bezierCurveTo(8, 20, 2, 12, 0, 4);
          ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = '#3a2a30';
        ctx.beginPath();
        ctx.ellipse(0, 2, 2, 8, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      };
      bf(720, 440, 1.1, '#7fd8ff', 0.3);
      bf(1080, 380, 0.9, '#ffd27a', 2.1);
      bf(500, 560, 0.8, '#ff9ad0', 4.0);
      bf(1420, 470, 0.85, '#b8a0ff', 5.2);
      // falling petals / drifting seeds
      for (let i = 0; i < 34; i++) {
        const ph = (t * (0.03 + (i % 4) * 0.01) + i * 0.171) % 1;
        const x = 60 + ((i * 199) % 1560) + Math.sin(t * 0.6 + i * 1.7) * 44;
        const y = -10 + ph * 900;
        const tw = Math.sin(ph * Math.PI);
        if (i % 3 === 0) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(t * 0.8 + i);
          ctx.fillStyle = B.rgba('#ffd6e8', tw * 0.8);
          ctx.beginPath();
          ctx.ellipse(0, 0, 6 + (i % 3) * 2, 3, 0, 0, TAU);
          ctx.fill();
          ctx.restore();
        } else {
          B.glow(ctx, x, y, 9 + (i % 3) * 3, '#fff0c0', 0.12 + tw * 0.22);
          B.dot(ctx, x, y, 1.2 + (i % 2) * 0.6, '#fffbe8', 0.2 + tw * 0.55);
        }
      }
      // light ray shimmer
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 4; k++) {
        const x0 = 760 + k * 80;
        ctx.fillStyle = `rgba(255,232,180,${0.035 + 0.03 * Math.sin(t * 0.5 + k * 1.6)})`;
        ctx.beginPath();
        ctx.moveTo(x0, 240);
        ctx.lineTo(x0 + 70, 240);
        ctx.lineTo(x0 - 280, 900);
        ctx.lineTo(x0 - 450, 900);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      // fireflies
      for (let i = 0; i < 26; i++) {
        const x = 80 + ((i * 211) % 1520) + Math.sin(t * 0.5 + i * 1.9) * 40;
        const y = 360 + ((i * 127 + Math.sin(t * 0.4 + i) * 30) % 560);
        const tw = Math.pow(0.5 + 0.5 * Math.sin(t * 1.6 + i * 2.3), 2);
        B.glow(ctx, x, y, 9 + tw * 8, '#fff0a0', 0.12 + tw * 0.35);
        B.dot(ctx, x, y, 1.4 + tw, '#fffce0', 0.3 + tw * 0.6);
      }
      // sun pulse
      B.glow(ctx, 900, 310, 250 + Math.sin(t * 0.7) * 28, '#ffe2b0', 0.08);
    },
  });

  /* ============================================================== S15 NEOGENE */
  const HORSE_POSES = [
    // 0: extended flight
    { FN: [96, 44, 138, 34], FF: [86, 48, 116, 60], HN: [-108, 34, -170, 42], HF: [-100, 40, -148, 62] },
    // 1: tucked
    { FN: [92, 48, 70, 70], FF: [82, 52, 58, 76], HN: [-80, 42, -46, 66], HF: [-72, 46, -34, 74] },
    // 2: planted / gathered
    { FN: [98, 56, 112, 88], FF: [82, 54, 78, 86], HN: [-58, 46, -26, 80], HF: [-70, 48, -52, 82] },
  ];
  function horseLegPose(phase, key) {
    const raw = (phase + (key === 'FF' ? 0.13 : key === 'HN' ? 0.48 : key === 'HF' ? 0.6 : 0)) % 1;
    const seg = raw * 3, i = Math.floor(seg), f = B.smooth(seg - i);
    const a = HORSE_POSES[i % 3][key], b = HORSE_POSES[(i + 1) % 3][key];
    return [B.lerp(a[0], b[0], f), B.lerp(a[1], b[1], f), B.lerp(a[2], b[2], f), B.lerp(a[3], b[3], f)];
  }

  C.horse = function (ctx, x, y, s, phase, pal) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    B.glow(ctx, 0, 0, 170, pal.glow, 0.22);
    const drawLeg = (ax, ay, pose, colA, colB, w, far) => {
      const [kx, ky, fx, fy] = pose;
      // upper limb
      ctx.strokeStyle = colA;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.quadraticCurveTo(B.lerp(ax, kx, 0.5) + 6, B.lerp(ay, ky, 0.5), kx, ky);
      ctx.stroke();
      // lower limb
      ctx.strokeStyle = colB;
      ctx.lineWidth = w * 0.56;
      ctx.beginPath();
      ctx.moveTo(kx, ky);
      ctx.quadraticCurveTo(B.lerp(kx, fx, 0.4) - 4, B.lerp(ky, fy, 0.5), fx, fy);
      ctx.stroke();
      // hoof
      ctx.fillStyle = far ? '#2a1a1a' : '#3a2420';
      ctx.beginPath();
      ctx.ellipse(fx + 2, fy + 4, 9, 6.4, 0.4, 0, TAU);
      ctx.fill();
      // gold rim on near legs
      if (!far) {
        ctx.strokeStyle = 'rgba(255,226,160,0.55)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(ax, ay - 4);
        ctx.quadraticCurveTo(B.lerp(ax, kx, 0.5) + 4, B.lerp(ay, ky, 0.5) - 4, kx - 2, ky - 5);
        ctx.stroke();
      }
    };
    // far legs
    drawLeg(52, 16, horseLegPose(phase, 'FF'), pal.dark, pal.hoof, 26, true);
    drawLeg(-56, 14, horseLegPose(phase, 'HF'), pal.dark, pal.hoof, 30, true);
    // flowing tail
    const wave = Math.sin(phase * TAU) * 10;
    const tail = [[-74, -22], [-104, -34 - wave * 0.4], [-140, -26 - wave], [-176, -8 - wave * 1.4], [-196, 14 - wave], [-176, 4 - wave * 0.8], [-150, 6 - wave * 0.5], [-116, 6], [-78, -6]];
    B.path(ctx, tail, true, 0.9);
    const tg = ctx.createLinearGradient(-78, 0, -196, 0);
    tg.addColorStop(0, pal.maneA);
    tg.addColorStop(0.6, pal.maneB);
    tg.addColorStop(1, pal.maneC);
    ctx.fillStyle = tg;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,236,190,0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      ctx.strokeStyle = 'rgba(120,60,30,0.3)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-88, -18 + i * 5);
      ctx.quadraticCurveTo(-130, -20 - wave + i * 6, -170, -4 - wave + i * 5);
      ctx.stroke();
    }
    // body
    const body = [[-78, -8], [-62, -38], [-24, -46], [20, -42], [56, -30], [70, -6], [58, 22], [22, 36], [-20, 34], [-58, 24]];
    B.path(ctx, body, true, 0.95);
    ctx.fillStyle = B.vgrad(ctx, -46, 38, [[0, pal.top], [0.4, pal.mid], [0.75, pal.mid2], [1, pal.belly]]);
    ctx.fill();
    ctx.save();
    B.path(ctx, body, true, 0.95);
    ctx.clip();
    // suntouched back
    ctx.strokeStyle = 'rgba(255,236,170,0.85)';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(-68, -28);
    ctx.bezierCurveTo(-30, -52, 26, -48, 64, -22);
    ctx.stroke();
    B.softBlob(ctx, 6, 42, 60, 18, '#ffe8b8', 0.4);
    // dapples
    for (const [dx, dy] of [[-40, -16], [-8, -22], [24, -16], [-22, 4], [16, 6]]) {
      ctx.fillStyle = 'rgba(255,236,190,0.22)';
      ctx.beginPath();
      ctx.ellipse(dx, dy, 9, 6, 0.3, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    B.path(ctx, body, true, 0.95);
    ctx.strokeStyle = 'rgba(50,26,20,0.55)';
    ctx.lineWidth = 2.8;
    ctx.stroke();
    // near legs
    drawLeg(48, 20, horseLegPose(phase, 'FN'), pal.mid, pal.hoof, 28, false);
    drawLeg(-50, 18, horseLegPose(phase, 'HN'), pal.mid2, pal.hoof, 34, false);
    // neck
    const neck = [[36, -26], [54, -56], [74, -82], [102, -82], [108, -56], [90, -24], [62, -4]];
    B.path(ctx, neck, true, 0.9);
    ctx.fillStyle = B.vgrad(ctx, -84, -4, [[0, pal.top], [0.45, pal.mid], [1, pal.mid2]]);
    ctx.fill();
    ctx.save();
    B.path(ctx, neck, true, 0.9);
    ctx.clip();
    ctx.strokeStyle = 'rgba(255,236,170,0.8)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(46, -40);
    ctx.quadraticCurveTo(62, -74, 98, -84);
    ctx.stroke();
    ctx.restore();
    B.path(ctx, neck, true, 0.9);
    ctx.strokeStyle = 'rgba(50,26,20,0.55)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    // flowing mane
    const mane = [[60, -74], [44, -88 - wave * 0.3], [22, -84 - wave * 0.5], [4, -68 - wave * 0.6], [20, -66 - wave * 0.3], [40, -66], [58, -54]];
    B.path(ctx, mane, true, 0.9);
    const mg = ctx.createLinearGradient(60, -84, 0, -66);
    mg.addColorStop(0, pal.maneA);
    mg.addColorStop(0.5, pal.maneB);
    mg.addColorStop(1, pal.maneC);
    ctx.fillStyle = mg;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,236,190,0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
    const mane2 = [[72, -78], [62, -96], [44, -98 - wave * 0.3], [34, -84], [50, -80]];
    B.path(ctx, mane2, true, 0.9);
    ctx.fillStyle = mg;
    ctx.fill();
    // head
    ctx.save();
    ctx.translate(98, -74);
    ctx.rotate(0.42);
    // ear
    ctx.fillStyle = pal.mid;
    ctx.beginPath();
    ctx.moveTo(-8, -8);
    ctx.quadraticCurveTo(-6, -26, 2, -30);
    ctx.quadraticCurveTo(9, -18, 8, -6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(50,26,20,0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
    const head = [[-14, -12], [8, -16], [34, -8], [50, 6], [54, 20], [42, 28], [20, 26], [-4, 18], [-18, 4]];
    B.path(ctx, head, true, 0.85);
    ctx.fillStyle = B.vgrad(ctx, -16, 28, [[0, pal.top], [0.5, pal.mid], [1, pal.belly]]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(50,26,20,0.55)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    // forelock
    ctx.fillStyle = pal.maneB;
    ctx.beginPath();
    ctx.moveTo(-2, -14);
    ctx.quadraticCurveTo(-18, -18, -24, -6);
    ctx.quadraticCurveTo(-12, -10, -2, -6);
    ctx.closePath();
    ctx.fill();
    // eye + nostril
    B.glow(ctx, 12, -2, 14, '#ffe6a0', 0.5);
    ctx.fillStyle = B.rgrad(ctx, 10, -4, 1, 12, -2, 7, [[0, '#fffbe4'], [0.45, '#ffd062'], [1, '#2a1a14']]);
    ctx.beginPath();
    ctx.arc(12, -2, 6.6, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#1c1010';
    ctx.beginPath();
    ctx.arc(12, -2, 3.4, 0, TAU);
    ctx.fill();
    B.dot(ctx, 10, -4.4, 2, '#ffffff', 0.95);
    B.dot(ctx, 46, 14, 2.6, 'rgba(40,24,20,0.75)', 1);
    // bridle-ish highlight line
    ctx.strokeStyle = 'rgba(255,236,190,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, -14);
    ctx.quadraticCurveTo(16, -18, 42, -4);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  };

  function acacia(ctx, x, baseY, h, w, col, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha === undefined ? 1 : alpha;
    const ty = baseY - h;
    ctx.strokeStyle = col;
    ctx.fillStyle = col;
    ctx.lineCap = 'round';
    ctx.lineWidth = w * 0.09;
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x - w * 0.04, baseY - h * 0.5, x - w * 0.02, ty + h * 0.18);
    ctx.moveTo(x - w * 0.02, ty + h * 0.24);
    ctx.lineTo(x - w * 0.3, ty + h * 0.05);
    ctx.moveTo(x - w * 0.02, ty + h * 0.22);
    ctx.lineTo(x + w * 0.3, ty + h * 0.04);
    ctx.moveTo(x - w * 0.02, ty + h * 0.2);
    ctx.lineTo(x + w * 0.06, ty);
    ctx.stroke();
    // flat canopy
    for (let i = 0; i < 9; i++) {
      const u = i / 8;
      const cx = x - w * 0.46 + u * w * 0.94, cy = ty - 4 + Math.sin(u * Math.PI) * -8 + (i % 2) * 5;
      ctx.beginPath();
      ctx.ellipse(cx, cy, w * 0.17, w * 0.07 + (i % 2) * 3, 0, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function deinotherium(ctx, x, y, s, pal) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    B.glow(ctx, 0, -30, 240, pal.glow, 0.25);
    // far legs
    ctx.fillStyle = pal.dark;
    for (const lx of [-40, 52]) ctx.beginPath(), ctx.roundRect(lx, 40, 40, 106, 14), ctx.fill();
    // body
    const body = [[-128, 0], [-112, -58], [-52, -92], [22, -92], [82, -64], [110, -14], [100, 42], [48, 66], [-30, 64], [-98, 46]];
    B.path(ctx, body, true, 0.95);
    ctx.fillStyle = B.vgrad(ctx, -92, 68, [[0, pal.top], [0.45, pal.mid], [1, pal.dark]]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,224,170,0.6)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-100, -52);
    ctx.bezierCurveTo(-50, -98, 34, -94, 92, -50);
    ctx.stroke();
    // near legs
    ctx.fillStyle = B.vgrad(ctx, 40, 150, [[0, pal.mid], [1, pal.dark]]);
    for (const lx of [-76, 30]) {
      ctx.beginPath();
      ctx.roundRect(lx, 42, 46, 108, 14);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,224,170,0.4)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(lx + 44, 48);
      ctx.lineTo(lx + 40, 142);
      ctx.stroke();
      ctx.fillStyle = '#f4e6c8';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.ellipse(lx + 8 + i * 14, 152, 6, 4, 0, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = B.vgrad(ctx, 40, 150, [[0, pal.mid], [1, pal.dark]]);
    }
    // head + trunk + downward tusks
    ctx.save();
    ctx.translate(94, -24);
    ctx.fillStyle = B.rgrad(ctx, 4, -34, 4, 14, -4, 56, [[0, pal.top], [0.5, pal.mid], [1, pal.dark]]);
    ctx.beginPath();
    ctx.ellipse(14, -32, 46, 48, 0.1, 0, TAU);
    ctx.fill();
    // ear
    ctx.fillStyle = pal.mid2 || pal.mid;
    ctx.beginPath();
    ctx.ellipse(-14, -24, 22, 30, -0.3, 0, TAU);
    ctx.fill();
    // trunk
    const trunk = [[44, -8], [72, 8], [86, 46], [82, 88], [64, 108], [68, 84], [66, 50], [52, 20], [30, 8]];
    B.path(ctx, trunk, true, 0.9);
    ctx.fillStyle = B.vgrad(ctx, -10, 108, [[0, pal.mid], [1, pal.dark]]);
    ctx.fill();
    // tusks curving down and back
    for (const [ox, oy, l, w, a] of [[40, 12, 1, 1, 0], [34, 16, 0.86, 0.86, -0.15]]) {
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(0, -w * 10);
      ctx.quadraticCurveTo(l * 60, -w * 4, l * 46, w * 62);
      ctx.quadraticCurveTo(l * 40, w * 92, l * 22, w * 100);
      ctx.quadraticCurveTo(l * 46, w * 62, l * 18, w * 16);
      ctx.quadraticCurveTo(l * 8, -w * 4, 0, w * 4);
      ctx.closePath();
      ctx.fillStyle = B.vgrad(ctx, -10, 100, [[0, '#fff4d8'], [0.6, '#f0d29a'], [1, '#b8905a']]);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,250,230,0.7)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
    // eye
    B.glow(ctx, 24, -38, 14, '#ffe08a', 0.4);
    ctx.fillStyle = B.rgrad(ctx, 22, -40, 1, 24, -38, 6, [[0, '#fffbe4'], [0.5, '#ffd062'], [1, '#5a3420']]);
    ctx.beginPath();
    ctx.arc(24, -38, 5.6, 0, TAU);
    ctx.fill();
    B.dot(ctx, 25, -38, 2.6, '#1c1010', 0.9);
    ctx.restore();
    ctx.restore();
  }

  B.defScene({
    id: 'neogene',
    era: '新第三紀',
    time: '2300万〜258万年前',
    title: 'くさはらの うた',
    text: 'もりが くさはらに かわると、うまの なかまたちが、かぜのように かけぬけた。たてがみを なびかせて、たからかに はしっていく。かたい くさを たべるために、うまの はは だんだん じょうぶに なり、あしも はやく うごくように なった。とおくの やまで ひがしずみ、くさが さらさら うたいだす。かぜの おとが、せかいを ひとつに つないでいくよ。',
    side: 'left',
    accent: '#ffc06a',
    note: 'メリキップスと ディノテリウム',
    draw(ctx) {
      const W = 1680, H = 1040, rnd = B.rng(2300);
      // sunset sky
      ctx.fillStyle = B.vgrad(ctx, 0, 610, [[0, '#1e1848'], [0.24, '#562c68'], [0.48, '#ae445e'], [0.7, '#ea7e4c'], [0.88, '#ffb85e'], [1, '#ffe09a']]);
      ctx.fillRect(0, 0, W, 620);
      // huge setting sun
      const sx = 1140, sy = 548, sr = 150;
      B.glow(ctx, sx, sy, 640, '#ff9a4a', 0.55);
      B.glow(ctx, sx, sy, 300, '#ffe0a0', 0.75);
      ctx.fillStyle = B.rgrad(ctx, sx - 30, sy - 34, 10, sx, sy, sr, [[0, '#fffbe8'], [0.4, '#ffe4a0'], [0.78, '#ffb05a'], [1, '#ff7a4a']]);
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, TAU);
      ctx.fill();
      // sun bands
      ctx.save();
      ctx.beginPath();
      ctx.arc(sx, sy, sr - 2, 0, TAU);
      ctx.clip();
      for (let i = 0; i < 5; i++) {
        ctx.strokeStyle = `rgba(255,130,90,${0.2 + i * 0.06})`;
        ctx.lineWidth = 6 + i * 3;
        ctx.beginPath();
        ctx.moveTo(sx - sr, sy + 10 + i * 24);
        ctx.quadraticCurveTo(sx, sy + 4 + i * 24, sx + sr, sy + 12 + i * 24);
        ctx.stroke();
      }
      ctx.restore();
      // cloud streaks
      for (const [cx, cy, w, h, col, a] of [[280, 170, 330, 40, '#d8668a', 0.42], [760, 120, 360, 38, '#c864a0', 0.38], [1320, 180, 340, 46, '#ff9a6a', 0.48], [1480, 320, 300, 38, '#ffb06a', 0.46], [520, 300, 320, 36, '#ff9a7a', 0.4], [930, 360, 260, 28, '#ffe0a0', 0.42], [140, 380, 260, 32, '#e0768a', 0.38]]) {
        B.softBlob(ctx, cx, cy, w, h, col, a, 'screen');
        B.softBlob(ctx, cx + w * 0.32, cy + 4, w * 0.6, h * 0.7, col, a * 0.8, 'screen');
      }
      // distant volcano left
      B.fillPath(ctx, [[240, 620], [340, 500], [364, 482], [388, 486], [414, 506], [520, 620]], B.vgrad(ctx, 480, 620, [[0, '#6a3a6a'], [0.5, '#53305e'], [1, '#3e2854']]), { stroke: 'rgba(255,180,130,0.5)', lw: 2.2 });
      for (let i = 0; i < 6; i++) {
        const t = i / 6;
        B.softBlob(ctx, 388 + t * 140, 470 - t * 120, 40 + t * 80, 28 + t * 46, i % 2 ? '#5a3466' : '#8a4a7a', 0.32 - t * 0.15);
      }
      // far mountain ridge
      B.ridge(ctx, {
        base: 606, amp: 76, freq: 0.003, seed: 13, depth: 120, stretch: 0.8,
        stops: [[0, '#a04a72'], [0.5, '#7e3c70'], [1, '#64346a']],
        rim: 'rgba(255,200,150,0.6)', rimW: 2.2,
      });
      // acacia silhouettes at horizon
      acacia(ctx, 720, 642, 150, 190, '#5e2c4a', 0.92);
      acacia(ctx, 910, 646, 110, 140, '#6a3252', 0.85);
      acacia(ctx, 1400, 648, 140, 190, '#52264a', 0.95);
      acacia(ctx, 1570, 646, 110, 150, '#5e2c52', 0.9);
      // river glint
      ctx.fillStyle = B.vgrad(ctx, 618, 720, [[0, '#ffd08a'], [0.3, '#ff9a6a'], [0.65, '#b85e6a'], [1, '#6a3a66']]);
      ctx.beginPath();
      ctx.moveTo(980, 628);
      ctx.quadraticCurveTo(1060, 664, 1180, 700);
      ctx.quadraticCurveTo(1250, 722, 1330, 760);
      ctx.lineTo(1180, 760);
      ctx.quadraticCurveTo(1120, 716, 1040, 678);
      ctx.quadraticCurveTo(990, 650, 940, 628);
      ctx.closePath();
      ctx.fill();
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 20; i++) {
        const yy = 632 + i * 6, w = 36 + i * 6;
        const cx = 1000 + i * 11;
        ctx.strokeStyle = `rgba(255,232,170,${0.5 - i * 0.022})`;
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx - w, yy);
        ctx.lineTo(cx + w, yy + 2);
        ctx.stroke();
      }
      ctx.restore();

      // ---- Deinotherium in the haze (left-mid)
      B.softBlob(ctx, 440, 700, 210, 26, '#2a1430', 0.4);
      deinotherium(ctx, 420, 574, 0.98, { glow: '#ffbf7a', top: '#b88a9a', mid: '#7a5a7e', mid2: '#6a4e76', dark: '#3e2c54' });
      // haze over Deinotherium
      B.softBlob(ctx, 430, 640, 260, 90, '#ffb878', 0.16, 'screen');

      // golden grass plain ridges
      B.ridge(ctx, {
        base: 690, amp: 50, freq: 0.005, seed: 21, depth: 120,
        stops: [[0, '#e8a24e'], [0.5, '#b06a3a'], [1, '#6e3a34']],
        rim: 'rgba(255,232,160,0.85)', rimW: 3, shadow: 'rgba(50,20,30,0.35)', shadowBlur: 20, shadowY: -10,
      });
      B.ridge(ctx, {
        base: 756, amp: 56, freq: 0.0045, seed: 33, depth: 160,
        stops: [[0, '#c8803c'], [0.4, '#8a4e32'], [1, '#4a2630']],
        rim: 'rgba(255,226,150,0.8)', rimW: 3, shadow: 'rgba(40,16,26,0.4)', shadowBlur: 22, shadowY: -10,
      });
      // ---- galloping horses
      // trailing horse
      C.horse(ctx, 1000, 662, 0.86, 0.1, { glow: '#ffd08a', top: '#f0c078', mid: '#c47a48', mid2: '#9a5638', belly: '#ffe8bc', dark: '#6e3c30', hoof: '#3a201c', maneA: '#fff2d4', maneB: '#ffd694', maneC: '#e8a25a' });
      // lead horse (far right, smaller for depth)
      C.horse(ctx, 1480, 646, 0.78, 0.42, { glow: '#ffd08a', top: '#e8b070', mid: '#b86e42', mid2: '#8e4e34', belly: '#ffe4b4', dark: '#60342c', hoof: '#33201c', maneA: '#fff0d0', maneB: '#ffd08a', maneC: '#e09a52' });
      // hero horse
      B.softBlob(ctx, 1230, 760, 160, 22, '#2a1424', 0.42);
      C.horse(ctx, 1226, 648, 1.08, 0.72, { glow: '#ffd490', top: '#ffd28a', mid: '#d8864a', mid2: '#a85e3a', belly: '#fff0c8', dark: '#6a3a2e', hoof: '#3a201c', maneA: '#fff6dc', maneB: '#ffdc9a', maneC: '#f0a858' });

      // foreground grass ridge
      B.ridge(ctx, {
        base: 858, amp: 64, freq: 0.004, seed: 47, depth: 200,
        stops: [[0, '#8a4c30'], [0.4, '#5a2e2a'], [1, '#26141e']],
        rim: 'rgba(255,214,130,0.85)', rimW: 3.4, shadow: 'rgba(30,10,20,0.45)', shadowBlur: 24, shadowY: -12,
      });
      // grass blades along foreground
      ctx.save();
      for (let i = 0; i < 150; i++) {
        const gx = rnd() * W, gy = 870 + rnd() * 150;
        const gh = 40 + rnd() * 90 + (gy - 870) * 0.3;
        const sway = (rnd() - 0.3) * 36;
        const g = ctx.createLinearGradient(gx, gy, gx + sway, gy - gh);
        const bright = gy < 960 && gx > 820;
        g.addColorStop(0, bright ? '#7a4228' : '#3e2022');
        g.addColorStop(1, bright ? '#ffe29a' : '#c88a4a');
        ctx.strokeStyle = g;
        ctx.lineWidth = 3 + rnd() * 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.quadraticCurveTo(gx + sway * 0.3, gy - gh * 0.6, gx + sway, gy - gh);
        ctx.stroke();
        if (i % 5 === 0) B.sparkle(ctx, gx + sway, gy - gh, 4, '#fff0c0', 0.7);
      }
      ctx.restore();
      // dust clouds around hooves
      for (const [px, py, sz] of [[960, 716, 46], [1140, 742, 54], [1340, 720, 44], [1420, 730, 36], [1056, 726, 34]]) {
        B.softBlob(ctx, px, py, sz, sz * 0.5, '#ffd8a0', 0.3, 'screen');
      }
      // birds silhouettes
      for (const [bx, by, bs] of [[900, 260, 1], [950, 240, 0.8], [1004, 250, 0.7], [860, 230, 0.65], [1310, 290, 0.8], [1360, 276, 0.62]]) {
        ctx.strokeStyle = 'rgba(50,24,50,0.75)';
        ctx.lineWidth = 3.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(bx - 14 * bs, by - 2 * bs);
        ctx.quadraticCurveTo(bx - 6 * bs, by - 8 * bs, bx, by);
        ctx.quadraticCurveTo(bx + 6 * bs, by - 8 * bs, bx + 14 * bs, by - 2 * bs);
        ctx.stroke();
      }
      // particles
      for (let i = 0; i < 100; i++) {
        const x = rnd() * W, y = 80 + rnd() * 880;
        B.dot(ctx, x, y, 0.8 + rnd() * 2.4, i % 3 ? '#ffe2a8' : '#ffc28a', 0.15 + rnd() * 0.5);
      }
      B.softBlob(ctx, 860, 1010, 520, 110, '#1c0e1e', 0.4);
      B.finish(ctx, { grain: 0.24, vignette: 0.44, seed: 230 });
    },
    fx(ctx, t) {
      ctx.clearRect(0, 0, B.SW, B.SH);
      // dust kicked up by galloping hooves, streaming backwards
      for (let i = 0; i < 14; i++) {
        const ph = (t * (0.55 + (i % 3) * 0.12) + i * 0.173) % 1;
        const hx = 1000 + (i % 4) * 130 - ph * 90;
        const hy = 726 + (i % 3) * 14 - ph * 34;
        const rr = 16 + ph * 42 + (i % 3) * 6;
        B.softBlob(ctx, hx, hy, rr, rr * 0.55, i % 2 ? '#ffe0a8' : '#ffcf90', (1 - ph) * 0.32, 'lighter');
      }
      // wind-combed gold streaks racing over the grass
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (let i = 0; i < 16; i++) {
        const ph = (t * (0.2 + (i % 4) * 0.04) + i * 0.137) % 1;
        const x = 700 + ph * 1000, y = 700 + (i % 5) * 34 + Math.sin(ph * 6 + i) * 10;
        const len = 50 + (i % 3) * 26;
        const g = ctx.createLinearGradient(x - len, y, x, y);
        g.addColorStop(0, 'rgba(255,226,160,0)');
        g.addColorStop(1, `rgba(255,236,180,${0.26 * Math.sin(ph * Math.PI)})`);
        ctx.strokeStyle = g;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(x - len, y - 4);
        ctx.quadraticCurveTo(x - len * 0.4, y + 4, x, y);
        ctx.stroke();
      }
      ctx.restore();
      // a few more birds flapping across the low sun
      for (let i = 0; i < 7; i++) {
        const bx = 760 + ((t * (44 + i * 5) + i * 63) % 820);
        const by = 330 + Math.sin(i * 1.7) * 48 + Math.sin(t * 1.2 + i) * 8;
        B.bird(ctx, bx, by, 0.7 + (i % 3) * 0.14, Math.sin(t * 7 + i * 1.3), 'rgba(56,28,54,0.7)', Math.sin(((bx - 760) / 820) * Math.PI) * 0.9, -0.04);
      }
      // swaying foreground grass on right
      ctx.save();
      const rnd = B.rng(777);
      for (let i = 0; i < 70; i++) {
        const gx = 790 + rnd() * 890, gy = 890 + rnd() * 130;
        const gh = 46 + rnd() * 84 + (gy - 890) * 0.3;
        const sway = (rnd() - 0.3) * 34 + Math.sin(t * 1.3 + gx * 0.02) * 10;
        const g = ctx.createLinearGradient(gx, gy, gx + sway, gy - gh);
        g.addColorStop(0, '#5a2e26');
        g.addColorStop(1, '#ffe09a');
        ctx.strokeStyle = g;
        ctx.lineWidth = 3 + rnd() * 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.quadraticCurveTo(gx + sway * 0.3, gy - gh * 0.6, gx + sway, gy - gh);
        ctx.stroke();
      }
      ctx.restore();
      // dust puffs behind horses
      for (let i = 0; i < 6; i++) {
        const px = 930 + i * 86 + Math.sin(t * 0.6 + i) * 10;
        const py = 724 - ((t * 14 + i * 13) % 34);
        B.softBlob(ctx, px, py, 40 + (i % 3) * 12, 22 + (i % 2) * 8, '#ffd8a4', 0.12 + 0.06 * Math.sin(t * 1.4 + i), 'lighter');
      }
      // birds flapping across the sun
      for (let i = 0; i < 6; i++) {
        const bx = 800 + ((t * (34 + i * 4) + i * 80) % 760);
        const by = 230 + i * 16 + Math.sin(t * 1.4 + i) * 12;
        const fl = Math.sin(t * 6 + i * 1.3) * 8;
        ctx.strokeStyle = `rgba(50,24,50,${0.5})`;
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(bx - 14, by - fl * 0.5);
        ctx.quadraticCurveTo(bx - 6, by - 8 - fl, bx, by);
        ctx.quadraticCurveTo(bx + 6, by - 8 - fl, bx + 14, by - fl * 0.5);
        ctx.stroke();
      }
      // drifting seeds & gold motes
      for (let i = 0; i < 46; i++) {
        const x = 60 + ((i * 193) % 1560) + Math.sin(t * 0.45 + i * 1.6) * 40 + ((t * (16 + (i % 4) * 6)) % 120);
        const y = 120 + ((i * 149 - t * (10 + (i % 3) * 4)) % 760 + 760) % 760;
        const tw = 0.5 + 0.5 * Math.sin(t * (1.4 + (i % 3) * 0.3) + i * 2.2);
        const col = i % 3 ? '#ffe6b0' : '#fff6e0';
        B.glow(ctx, x, y, 8 + (i % 3) * 4, col, 0.12 + tw * 0.24);
        B.dot(ctx, x, y, 1.2 + (i % 2) * 0.7, '#fffbe8', 0.2 + tw * 0.55);
      }
      // sun pulse
      B.glow(ctx, 1140, 548, 290 + Math.sin(t * 0.7) * 30, '#ffd08a', 0.08);
      // glowing grass tips
      for (let i = 0; i < 16; i++) {
        const tw = Math.pow(0.5 + 0.5 * Math.sin(t * 1.6 + i * 1.7), 3);
        if (tw > 0.3) B.sparkle(ctx, 860 + ((i * 53) % 760), 850 + ((i * 17) % 90), 3 + tw * 4, '#fff2c8', tw * 0.75);
      }
    },
  });

  /* ============================================================ S16 QUATERNARY */
  function mountains(ctx, peaks, baseY, stops, rim, shadow) {
    ctx.save();
    if (shadow) {
      ctx.shadowColor = shadow;
      ctx.shadowBlur = 30;
      ctx.shadowOffsetY = -10;
    }
    ctx.beginPath();
    ctx.moveTo(-20, 1080);
    ctx.lineTo(-20, baseY);
    for (let i = 0; i < peaks.length; i++) {
      const p = peaks[i];
      ctx.lineTo(p[0], p[1]);
      if (i < peaks.length - 1) {
        const q = peaks[i + 1];
        const mx = (p[0] + q[0]) / 2, my = Math.max(p[1], q[1]) + 26 + ((i * 37) % 30);
        ctx.lineTo(mx, my);
      }
    }
    ctx.lineTo(1700, baseY);
    ctx.lineTo(1700, 1080);
    ctx.closePath();
    ctx.fillStyle = B.vgrad(ctx, 400, baseY + 60, stops);
    ctx.fill();
    ctx.restore();
    if (rim) {
      ctx.save();
      ctx.strokeStyle = rim;
      ctx.lineWidth = 3;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(peaks[0][0], peaks[0][1]);
      for (let i = 0; i < peaks.length - 1; i++) {
        const p = peaks[i], q = peaks[i + 1];
        ctx.lineTo(p[0], p[1]);
        const mx = (p[0] + q[0]) / 2, my = Math.max(p[1], q[1]) + 26 + ((i * 37) % 30);
        ctx.lineTo(mx, my);
      }
      ctx.lineTo(peaks[peaks.length - 1][0], peaks[peaks.length - 1][1]);
      ctx.stroke();
      ctx.restore();
    }
  }

  C.mammoth = function (ctx, x, y, s, pal) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    B.glow(ctx, 30, -10, 280, pal.glow, 0.22);
    const rnd = B.rng(161);
    // far legs
    ctx.fillStyle = pal.dark;
    for (const lx of [-74, 32]) {
      ctx.beginPath();
      ctx.roundRect(lx, 40, 52, 104, 16);
      ctx.fill();
    }
    // tail
    ctx.strokeStyle = pal.dark;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-132, -22);
    ctx.quadraticCurveTo(-162, -18, -168, 4);
    ctx.stroke();
    // body silhouette (shaggy)
    const bodyPts = [[-144, 6], [-138, -52], [-98, -92], [-34, -108], [36, -112], [92, -96], [128, -64], [136, -18], [122, 30], [84, 58], [14, 64], [-62, 60], [-120, 44]];
    B.path(ctx, bodyPts, true, 0.95);
    ctx.fillStyle = B.vgrad(ctx, -112, 66, [[0, pal.top], [0.35, pal.mid], [0.7, pal.mid2], [1, pal.dark]]);
    ctx.fill();
    // fur fringe along belly
    ctx.save();
    B.path(ctx, bodyPts, true, 0.95);
    ctx.clip();
    for (let i = 0; i < 22; i++) {
      const fx0 = -138 + i * 13;
      const fy0 = 40 + Math.sin(i * 1.3) * 8;
      ctx.fillStyle = i % 2 ? pal.dark : pal.mid2;
      ctx.beginPath();
      ctx.moveTo(fx0 - 8, fy0);
      ctx.lineTo(fx0 + 2, fy0 + 34 + (i % 3) * 10);
      ctx.lineTo(fx0 + 10, fy0 + 2);
      ctx.closePath();
      ctx.fill();
    }
    // cool aurora rim light on top/back
    ctx.strokeStyle = 'rgba(150,235,255,0.65)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(-136, -44);
    ctx.bezierCurveTo(-96, -100, 40, -122, 112, -78);
    ctx.stroke();
    // warm firelight on right/front
    ctx.strokeStyle = 'rgba(255,170,90,0.7)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(128, -56);
    ctx.quadraticCurveTo(146, -14, 118, 34);
    ctx.stroke();
    ctx.restore();
    // shaggy fur strokes (rows)
    for (let r = 0; r < 5; r++) {
      for (let i = 0; i < 14; i++) {
        const fx0 = -126 + i * 19 + (r % 2) * 9 + (rnd() - 0.5) * 8;
        const fy0 = -84 + r * 28 + (rnd() - 0.5) * 10;
        const col = r % 2 ? 'rgba(40,26,22,0.45)' : 'rgba(200,150,100,0.32)';
        ctx.strokeStyle = col;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(fx0, fy0);
        ctx.quadraticCurveTo(fx0 - 4, fy0 + 12, fx0 - 10, fy0 + 22 + (i % 3) * 4);
        ctx.stroke();
      }
    }
    // near legs (shaggy pillars)
    const leg = (lx, w, h, shade) => {
      const pts = [[lx - w * 0.56, 34], [lx + w * 0.56, 34], [lx + w * 0.48, 34 + h], [lx - w * 0.5, 34 + h]];
      B.path(ctx, pts, true, 0.4);
      ctx.fillStyle = B.vgrad(ctx, 34, 34 + h, [[0, shade === 2 ? pal.mid2 : pal.mid], [0.6, pal.mid2], [1, pal.dark]]);
      ctx.fill();
      ctx.strokeStyle = 'rgba(20,14,20,0.5)';
      ctx.lineWidth = 2.6;
      ctx.stroke();
      // shaggy skirt
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = pal.dark;
        ctx.beginPath();
        ctx.moveTo(lx - w * 0.5 + i * w * 0.28, 34 + h * 0.35);
        ctx.lineTo(lx - w * 0.46 + i * w * 0.28, 34 + h * 0.62);
        ctx.lineTo(lx - w * 0.26 + i * w * 0.28, 34 + h * 0.36);
        ctx.closePath();
        ctx.fill();
      }
      // warm rim on front edge
      ctx.strokeStyle = shade === 2 ? 'rgba(255,180,100,0.6)' : 'rgba(160,230,255,0.4)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(lx + w * 0.46, 44);
      ctx.lineTo(lx + w * 0.4, 34 + h - 8);
      ctx.stroke();
      // toenails
      ctx.fillStyle = '#f4ecd8';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.ellipse(lx - w * 0.32 + i * w * 0.32, 34 + h + 3, w * 0.13, 6, 0, 0, TAU);
        ctx.fill();
      }
      // snow at feet
      B.softBlob(ctx, lx + 6, 34 + h + 8, w * 0.8, 12, '#e8f4ff', 0.8);
    };
    leg(-98, 58, 108, 1);
    leg(56, 56, 106, 2);
    // ---- domed head
    ctx.save();
    ctx.translate(120, -34);
    // fur hanging under head
    ctx.fillStyle = pal.mid;
    ctx.beginPath();
    ctx.moveTo(-26, 14);
    ctx.bezierCurveTo(-22, -44, 22, -68, 56, -48);
    ctx.bezierCurveTo(82, -30, 84, 10, 68, 38);
    ctx.lineTo(46, 22);
    ctx.bezierCurveTo(20, 34, -8, 30, -26, 14);
    ctx.closePath();
    ctx.fill();
    // domed forehead tuft
    B.softBlob(ctx, 26, -52, 38, 24, pal.top, 0.8);
    for (let i = 0; i < 7; i++) {
      ctx.strokeStyle = i % 2 ? 'rgba(255,190,110,0.6)' : 'rgba(160,230,255,0.5)';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(8 + i * 7, -58);
      ctx.quadraticCurveTo(2 + i * 7, -74, 12 + i * 6, -88 - (i % 2) * 5);
      ctx.stroke();
    }
    // ear
    ctx.fillStyle = pal.mid2;
    ctx.beginPath();
    ctx.ellipse(-16, -14, 20, 28, -0.4, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,14,20,0.45)';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = pal.mid;
      ctx.beginPath();
      ctx.moveTo(-28 + i * 12, 14);
      ctx.lineTo(-24 + i * 12, 40 + (i % 2) * 10);
      ctx.lineTo(-14 + i * 12, 16);
      ctx.closePath();
      ctx.fill();
    }
    // eye
    B.glow(ctx, 34, -24, 18, '#ffe6a0', 0.45);
    ctx.fillStyle = B.rgrad(ctx, 31, -27, 1, 34, -24, 8, [[0, '#fffbe4'], [0.45, '#ffd062'], [1, '#6a3a20']]);
    ctx.beginPath();
    ctx.arc(34, -24, 7.4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#1c1010';
    ctx.beginPath();
    ctx.arc(35, -24, 3.8, 0, TAU);
    ctx.fill();
    B.dot(ctx, 32, -27, 2.2, '#ffffff', 0.95);
    // trunk: thick at base, hanging and curling forward-up at tip
    const trunk = [[52, -22], [86, -14], [104, 20], [108, 62], [120, 96], [146, 108], [166, 92], [162, 112], [136, 126], [104, 114], [88, 76], [82, 28], [64, 4]];
    B.path(ctx, trunk, true, 0.9);
    ctx.fillStyle = B.vgrad(ctx, -24, 126, [[0, pal.mid], [0.5, pal.mid2], [1, pal.dark]]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,14,20,0.5)';
    ctx.lineWidth = 2.8;
    ctx.stroke();
    // trunk wrinkle lines
    for (let i = 0; i < 6; i++) {
      const t = i / 6;
      const tx = 90 + t * 12 + Math.sin(t * 3) * 8, tyy = 4 + t * 78;
      ctx.strokeStyle = 'rgba(20,14,20,0.4)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(tx - 10, tyy);
      ctx.quadraticCurveTo(tx + 6, tyy + 4, tx + 18, tyy - 2);
      ctx.stroke();
    }
    // warm rim on trunk
    ctx.strokeStyle = 'rgba(255,180,100,0.75)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(86, -8);
    ctx.quadraticCurveTo(108, 24, 110, 70);
    ctx.quadraticCurveTo(122, 104, 146, 108);
    ctx.stroke();
    // ---- huge curved tusks
    const tusk = (ox, oy, len, w, a, colTip) => {
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(0, -w * 0.62);
      ctx.bezierCurveTo(len * 0.4, -w * 0.5, len * 0.78, -w * 1.2, len, -w * 2.0);
      ctx.bezierCurveTo(len * 0.86, -w * 0.5, len * 0.5, w * 0.12, 0, w * 0.62);
      ctx.closePath();
      const g = ctx.createLinearGradient(0, -w, len, -w * 2);
      g.addColorStop(0, '#d8b888');
      g.addColorStop(0.5, '#fff2d4');
      g.addColorStop(1, '#fffbe8');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = 'rgba(90,60,40,0.55)';
      ctx.lineWidth = 2.6;
      ctx.stroke();
      // warm highlight
      ctx.strokeStyle = 'rgba(255,200,130,0.8)';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(len * 0.08, -w * 0.5);
      ctx.bezierCurveTo(len * 0.42, -w * 0.42, len * 0.76, -w * 1.1, len * 0.96, -w * 1.9);
      ctx.stroke();
      ctx.restore();
    };
    tusk(80, 40, 190, 22, -0.06);
    tusk(66, 44, 170, 19, 0.08);
    ctx.restore();
    ctx.restore();
  };

  function drawHumanSil(ctx, x, y, s, pose, flip) {
    // Silhouette of an ice-age human wrapped in fur, facing the fire.
    ctx.save();
    ctx.translate(x, y);
    ctx.scale((flip ? -1 : 1) * s, s);
    const body = '#241626';
    B.glow(ctx, 10, -40, 90, '#ffb05a', 0.18);
    // legs
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(-18, -62);
    ctx.lineTo(18, -62);
    ctx.lineTo(22, -26);
    ctx.lineTo(14, 0);
    ctx.lineTo(2, 0);
    ctx.lineTo(0, -32);
    ctx.lineTo(-6, 0);
    ctx.lineTo(-18, 0);
    ctx.lineTo(-14, -28);
    ctx.closePath();
    ctx.fill();
    // fur cloak body
    ctx.beginPath();
    ctx.moveTo(-28, -110);
    ctx.quadraticCurveTo(-44, -84, -44, -46);
    ctx.lineTo(-30, -28);
    ctx.lineTo(-34, -14);
    ctx.lineTo(-12, -22);
    ctx.lineTo(0, -8);
    ctx.lineTo(12, -24);
    ctx.lineTo(34, -18);
    ctx.lineTo(28, -40);
    ctx.quadraticCurveTo(40, -76, 26, -110);
    ctx.quadraticCurveTo(0, -124, -28, -110);
    ctx.closePath();
    ctx.fill();
    // hood + head
    ctx.beginPath();
    ctx.arc(2, -124, 24, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-20, -120);
    ctx.quadraticCurveTo(-30, -140, -8, -152);
    ctx.quadraticCurveTo(16, -158, 28, -136);
    ctx.lineTo(20, -112);
    ctx.closePath();
    ctx.fill();
    // fur fringe
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.moveTo(-36 + i * 11, -50 + (i % 2) * 4);
      ctx.lineTo(-32 + i * 11, -24 + (i % 3) * 6);
      ctx.lineTo(-24 + i * 11, -48 + (i % 2) * 4);
      ctx.closePath();
      ctx.fill();
    }
    // warm rim light on fire-facing side (right)
    ctx.strokeStyle = 'rgba(255,170,90,0.85)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(22, -140);
    ctx.quadraticCurveTo(40, -110, 30, -76);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(30, -96);
    ctx.lineTo(34, -18);
    ctx.stroke();
    if (pose === 'spear') {
      ctx.strokeStyle = '#2a1a22';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(34, -150);
      ctx.lineTo(48, 0);
      ctx.stroke();
      ctx.fillStyle = '#e8d8c8';
      ctx.beginPath();
      ctx.moveTo(32, -164);
      ctx.lineTo(40, -140);
      ctx.lineTo(28, -144);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,170,90,0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(34, -150);
      ctx.lineTo(46, -14);
      ctx.stroke();
    } else if (pose === 'sit') {
      // sitting figure: draw over legs
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.moveTo(-36, -34);
      ctx.quadraticCurveTo(-20, -84, 22, -88);
      ctx.quadraticCurveTo(48, -84, 46, -50);
      ctx.lineTo(54, -6);
      ctx.lineTo(22, -4);
      ctx.quadraticCurveTo(6, -34, -36, -34);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(26, -102, 21, 0, TAU);
      ctx.fill();
      // fur rim
      ctx.strokeStyle = 'rgba(255,170,90,0.85)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(40, -116);
      ctx.quadraticCurveTo(52, -92, 46, -58);
      ctx.stroke();
      // arm reaching toward fire
      ctx.strokeStyle = body;
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(36, -74);
      ctx.quadraticCurveTo(62, -70, 78, -84);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,170,90,0.7)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(40, -80);
      ctx.quadraticCurveTo(62, -76, 78, -88);
      ctx.stroke();
    } else if (pose === 'point') {
      // child's small arm pointing up at the sky
      ctx.strokeStyle = body;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(18, -92);
      ctx.quadraticCurveTo(44, -108, 54, -136);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,190,110,0.8)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(22, -96);
      ctx.quadraticCurveTo(44, -112, 54, -138);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawSmilodon(ctx, x, y, s, pal) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    B.glow(ctx, -10, 0, 140, '#ffb86a', 0.22);
    // tail curling behind
    B.strokePath(ctx, [[84, 12], [118, 16], [140, 4], [148, -16]], pal.mid, 15);
    // body (lying / crouched profile, facing left)
    const body = [[-34, -14], [-14, -46], [34, -54], [86, -44], [118, -16], [118, 20], [88, 40], [28, 42], [-18, 34], [-42, 12]];
    B.path(ctx, body, true, 0.95);
    ctx.fillStyle = B.vgrad(ctx, -54, 44, [[0, pal.top], [0.45, pal.mid], [1, pal.belly]]);
    ctx.fill();
    ctx.save();
    B.path(ctx, body, true, 0.95);
    ctx.clip();
    // spots & stripes
    const rnd = B.rng(55);
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = 'rgba(255,236,200,0.28)';
      ctx.beginPath();
      ctx.ellipse(-10 + rnd() * 110, -36 + rnd() * 50, 6 + rnd() * 5, 3.4 + rnd() * 3, rnd(), 0, TAU);
      ctx.fill();
    }
    // warm rim light on left (from fire)
    ctx.strokeStyle = 'rgba(255,170,90,0.85)';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(-34, -10);
    ctx.quadraticCurveTo(-16, -52, 36, -56);
    ctx.stroke();
    ctx.restore();
    B.path(ctx, body, true, 0.95);
    ctx.strokeStyle = 'rgba(20,14,24,0.55)';
    ctx.lineWidth = 2.8;
    ctx.stroke();
    // front legs (planted)
    const legF = [[-26, 22], [2, 26], [10, 68], [4, 104], [26, 108], [22, 72], [20, 30]];
    B.path(ctx, legF, true, 0.85);
    ctx.fillStyle = B.vgrad(ctx, 20, 108, [[0, pal.mid], [1, pal.dark]]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,14,24,0.55)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    // paw + claws
    ctx.fillStyle = pal.mid;
    ctx.beginPath();
    ctx.ellipse(8, 106, 26, 13, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,14,24,0.55)';
    ctx.stroke();
    ctx.fillStyle = '#fff0d8';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-12 + i * 11, 110);
      ctx.lineTo(-18 + i * 11, 122);
      ctx.lineTo(-6 + i * 11, 116);
      ctx.closePath();
      ctx.fill();
    }
    // haunch
    ctx.fillStyle = B.vgrad(ctx, 0, 64, [[0, pal.mid], [1, pal.dark]]);
    ctx.beginPath();
    ctx.ellipse(74, 26, 46, 36, -0.15, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,14,24,0.55)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.fillStyle = pal.mid;
    ctx.beginPath();
    ctx.ellipse(104, 44, 24, 12, 0.1, 0, TAU);
    ctx.fill();
    // ---- head
    ctx.save();
    ctx.translate(-52, -26);
    // ears
    for (const [ex, ey, r] of [[12, -42, -0.2], [38, -40, 0.2]]) {
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(r);
      ctx.fillStyle = pal.mid;
      ctx.beginPath();
      ctx.ellipse(0, -8, 14, 16, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,190,150,0.5)';
      ctx.beginPath();
      ctx.ellipse(0, -6, 7, 9, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    // head shape
    const head = [[-28, -8], [-14, -40], [14, -50], [42, -36], [52, -8], [40, 18], [12, 28], [-12, 22], [-28, 8]];
    B.path(ctx, head, true, 0.9);
    ctx.fillStyle = B.rgrad(ctx, -14, -24, 4, 8, -8, 62, [[0, '#ffe0b0'], [0.4, pal.top], [0.8, pal.mid], [1, pal.dark]]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,14,24,0.55)';
    ctx.lineWidth = 2.8;
    ctx.stroke();
    // muzzle
    ctx.fillStyle = pal.belly;
    ctx.beginPath();
    ctx.ellipse(-18, 6, 22, 18, 0.1, 0, TAU);
    ctx.fill();
    // nose
    ctx.fillStyle = '#3a2430';
    ctx.beginPath();
    ctx.ellipse(-34, -2, 8, 6, -0.2, 0, TAU);
    ctx.fill();
    // mouth line
    ctx.strokeStyle = 'rgba(30,16,24,0.7)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-34, 10);
    ctx.quadraticCurveTo(-16, 18, 2, 12);
    ctx.stroke();
    // ---- sabre fangs
    for (const [ox, oy, len, a, col] of [[-22, 12, 62, 0.12, '#fffbe8'], [-12, 14, 56, 0.2, '#f4e4c0']]) {
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(-6, -4);
      ctx.quadraticCurveTo(4, len * 0.5, -2, len);
      ctx.quadraticCurveTo(10, len * 0.5, 7, -4);
      ctx.closePath();
      ctx.fillStyle = B.vgrad(ctx, 0, len, [[0, '#fff8e0'], [0.6, col], [1, '#e0c898']]);
      ctx.fill();
      ctx.strokeStyle = 'rgba(70,44,36,0.65)';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.restore();
    }
    // eye glowing with firelight
    B.glow(ctx, -4, -14, 20, '#ffcf6a', 0.6);
    ctx.fillStyle = B.rgrad(ctx, -6, -16, 1, -4, -14, 7, [[0, '#fffbe0'], [0.5, '#ffd062'], [1, '#8a4a20']]);
    ctx.beginPath();
    ctx.ellipse(-4, -14, 7.6, 6, -0.15, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#1c1010';
    ctx.beginPath();
    ctx.ellipse(-5, -14, 2.2, 4.4, 0, 0, TAU);
    ctx.fill();
    B.dot(ctx, -7, -17, 2, '#ffffff', 0.95);
    // cheek ruff
    ctx.fillStyle = pal.top;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(24 + i * 4, 10 + i * 2);
      ctx.lineTo(52 + i * 6, 24 + i * 5);
      ctx.lineTo(30 + i * 4, 26 + i * 2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    ctx.restore();
  }

  function drawSteppeBison(ctx, x, y, s, pal) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.globalAlpha = 0.88;
    // hind legs
    ctx.fillStyle = pal.dark;
    for (const lx of [-56, -34]) {
      ctx.beginPath();
      ctx.roundRect(lx, 18, 24, 62, 9);
      ctx.fill();
    }
    // body with a tall shoulder hump
    const body = [[-82, 6], [-74, -38], [-38, -54], [4, -70], [38, -82], [64, -62], [74, -22], [64, 20], [34, 38], [-14, 38], [-56, 28]];
    B.path(ctx, body, true, 0.95);
    ctx.fillStyle = B.vgrad(ctx, -82, 40, [[0, pal.top], [0.5, pal.mid], [1, pal.dark]]);
    ctx.fill();
    // warm buffalo-wool shag along the flanks
    for (let i = 0; i < 9; i++) {
      const sx0 = -70 + i * 16;
      ctx.fillStyle = i % 2 ? 'rgba(40,44,86,0.5)' : 'rgba(160,184,224,0.25)';
      ctx.beginPath();
      ctx.moveTo(sx0, -16 + (i % 3) * 6);
      ctx.lineTo(sx0 + 4, 16 + (i % 3) * 8);
      ctx.lineTo(sx0 + 12, -10 + (i % 3) * 5);
      ctx.closePath();
      ctx.fill();
    }
    // near legs
    const leg = (lx, w) => {
      ctx.fillStyle = B.vgrad(ctx, 16, 86, [[0, pal.mid], [1, pal.dark]]);
      ctx.beginPath();
      ctx.roundRect(lx, 16, w, 66, 9);
      ctx.fill();
      // shaggy skirt
      ctx.fillStyle = pal.dark;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(lx + i * w * 0.3, 40);
        ctx.lineTo(lx + i * w * 0.3 + 5, 62 + (i % 2) * 6);
        ctx.lineTo(lx + i * w * 0.3 + 12, 40);
        ctx.closePath();
        ctx.fill();
      }
    };
    leg(-46, 26);
    leg(28, 28);
    // lowered shaggy head
    ctx.fillStyle = B.vgrad(ctx, -8, 44, [[0, pal.top], [0.6, pal.mid], [1, pal.dark]]);
    ctx.beginPath();
    ctx.ellipse(82, 22, 34, 30, 0.28, 0, TAU);
    ctx.fill();
    // beard
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = pal.dark;
      ctx.beginPath();
      ctx.moveTo(62 + i * 9, 40);
      ctx.lineTo(66 + i * 9, 62 + (i % 2) * 8);
      ctx.lineTo(74 + i * 9, 40);
      ctx.closePath();
      ctx.fill();
    }
    // upward-curving horns
    ctx.fillStyle = '#e8e2d6';
    ctx.strokeStyle = 'rgba(40,48,80,0.5)';
    ctx.lineWidth = 2;
    for (const [ox, oy, l] of [[92, 0, 1], [104, 6, 0.85]]) {
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.quadraticCurveTo(ox + 16 * l, oy - 8 * l, ox + 14 * l, oy - 28 * l);
      ctx.quadraticCurveTo(ox + 26 * l, oy - 12 * l, ox + 10 * l, oy + 8 * l);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    // snowy rim light on the hump
    ctx.strokeStyle = 'rgba(200,240,255,0.7)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-52, -48);
    ctx.quadraticCurveTo(0, -76, 44, -82);
    ctx.stroke();
    B.softBlob(ctx, 6, 72, 96, 20, '#dff0ff', 0.55);
    ctx.restore();
  }
  B.defScene({
    id: 'quaternary',
    era: '第四紀',
    time: '258万年前〜いま',
    title: 'そして、きみへ',
    text: 'おおきな マンモスが ゆきの なかを あるいた。ながい けで からだを おおい、ほそながい きばで ゆきを かきわける。たきびを かこんで、ひとが ほしを みあげる。かべに どうぶつの えを かき、はるの おとずれを まっていた。ながい ふゆを こえて、いのちは つながってきた。138億年の ひかりは、いま、この ページの むこうに いる きみの なかにも ともっているよ。',
    side: 'right',
    accent: '#9fe6ff',
    note: 'マンモスと サーベルタイガー',
    draw(ctx) {
      const W = 1680, H = 1040, rnd = B.rng(258);
      // night sky
      ctx.fillStyle = B.vgrad(ctx, 0, 640, [[0, '#030820'], [0.3, '#081a40'], [0.6, '#12305c'], [0.82, '#2c5478'], [1, '#6a8aa0']]);
      ctx.fillRect(0, 0, W, 660);
      // Milky Way band
      ctx.save();
      for (let i = 0; i < 18; i++) {
        const t = i / 17;
        const mx = 100 + t * 820 + Math.sin(t * 4) * 50, my = -20 + t * 560;
        B.softBlob(ctx, mx, my, 130 + (i % 3) * 40, 80 + (i % 2) * 30, ['#5a6ae0', '#8a6ae0', '#4ac0e0', '#c86ab0'][i % 4], 0.14, 'screen');
      }
      ctx.restore();
      B.softBlob(ctx, 1500, 80, 420, 260, '#3a8a9a', 0.22, 'screen');
      B.softBlob(ctx, 700, 300, 420, 220, '#3a4a9a', 0.2, 'screen');
      // dense stars along band + sky
      for (let i = 0; i < 480; i++) {
        const x = rnd() * W, y = rnd() * 600;
        const z = Math.pow(rnd(), 2.6);
        const r = 0.5 + z * 2.2;
        const c = ['#ffffff', '#cfe3ff', '#ffe9c4', '#dff6ff'][i % 4];
        if (r > 2.05 || rnd() < 0.018) B.sparkle(ctx, x, y, Math.max(3, 2.4 + (r - 1.8) * 4.5), c, 0.65 + rnd() * 0.3, rnd());
        else B.dot(ctx, x, y, r, c, 0.35 + rnd() * 0.65);
      }
      // a bright guiding star upper-center-left
      B.glow(ctx, 760, 150, 90, '#fff0c8', 0.45);
      B.sparkle(ctx, 760, 150, 16, '#fffbe8', 1);
      // far glacier mountains
      mountains(ctx, [[-20, 640], [110, 540], [200, 590], [320, 470], [430, 560], [540, 500], [650, 590], [770, 520], [880, 600], [1000, 540], [1120, 600], [1240, 500], [1360, 590], [1480, 510], [1600, 590], [1700, 560]], 660, [[0, '#9fc0e8'], [0.5, '#4a6a9e'], [1, '#243a6e']], 'rgba(200,236,255,0.7)', 'rgba(0,6,26,0.5)');
      // snow caps on far peaks
      for (const [px, py] of [[320, 470], [540, 500], [770, 520], [1240, 500], [1480, 510]]) {
        ctx.fillStyle = 'rgba(232,246,255,0.75)';
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px - 34, py + 38);
        ctx.lineTo(px - 8, py + 26);
        ctx.lineTo(px + 12, py + 38);
        ctx.lineTo(px + 34, py + 30);
        ctx.closePath();
        ctx.fill();
      }
      // nearer snowy ridge
      B.ridge(ctx, {
        base: 678, amp: 64, freq: 0.0036, seed: 17, depth: 150,
        stops: [[0, '#e4f2ff'], [0.35, '#a8c6e6'], [1, '#5a7aa8']],
        rim: 'rgba(255,255,255,0.85)', rimW: 3.4, shadow: 'rgba(0,8,30,0.4)', shadowBlur: 24, shadowY: -10,
      });
      // frozen lake reflecting sky
      ctx.save();
      ctx.fillStyle = B.vgrad(ctx, 740, 830, [[0, '#6a9ac8'], [0.4, '#3a5e9a'], [1, '#1e3268']]);
      ctx.beginPath();
      ctx.ellipse(800, 790, 330, 40, -0.02, 0, TAU);
      ctx.fill();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 12; i++) {
        const yy = 760 + i * 5;
        ctx.strokeStyle = `rgba(150,235,220,${0.22 - i * 0.012})`;
        ctx.lineWidth = 3.4;
        ctx.beginPath();
        ctx.moveTo(640 + i * 14, yy);
        ctx.quadraticCurveTo(800, yy - 4, 960 - i * 12, yy);
        ctx.stroke();
      }
      ctx.restore();
      // snowfield layers
      B.ridge(ctx, {
        base: 760, amp: 52, freq: 0.0042, seed: 29, depth: 150,
        stops: [[0, '#f4faff'], [0.35, '#bfd8f2'], [1, '#7292c0']],
        rim: 'rgba(255,255,255,0.95)', rimW: 3.6, shadow: 'rgba(0,10,36,0.35)', shadowBlur: 24, shadowY: -10,
      });
      B.softBlob(ctx, 760, 800, 380, 40, '#7fe6d8', 0.12, 'screen');
      B.softBlob(ctx, 1000, 790, 260, 36, '#c89aff', 0.1, 'screen');

      // ---- steppe bison in the distance
      drawSteppeBison(ctx, 1010, 624, 0.78, { top: '#9ab0d8', mid: '#6a7eaa', dark: '#3a4672' });
      B.softBlob(ctx, 1010, 670, 120, 30, '#cfe4fa', 0.5, 'screen');

      // ---- woolly mammoth (left)
      B.softBlob(ctx, 378, 742, 210, 30, '#10224a', 0.5);
      C.mammoth(ctx, 372, 606, 1.06, { glow: '#ffb86a', top: '#9a6e5a', mid: '#6e4a3c', mid2: '#523630', dark: '#2e1e24' });
      // snow mound at mammoth feet
      B.softBlob(ctx, 370, 750, 190, 26, '#e8f4ff', 0.75);

      // ---- snowy rock right with Smilodon
      const rock = [[1250, 900], [1290, 760], [1330, 672], [1390, 642], [1450, 636], [1520, 648], [1580, 690], [1640, 780], [1680, 900], [1680, 1040], [1230, 1040]];
      B.fillPath(ctx, rock, B.vgrad(ctx, 636, 1040, [[0, '#8a9cc8'], [0.35, '#4a5a8e'], [1, '#1a254c']]), { stroke: 'rgba(200,232,255,0.55)', lw: 3, tension: 0.6 });
      // snow cap on rock
      B.fillPath(ctx, [[1300, 700], [1336, 664], [1390, 640], [1450, 634], [1520, 646], [1576, 686], [1540, 674], [1470, 664], [1400, 668], [1348, 690]], B.vgrad(ctx, 634, 704, [[0, '#ffffff'], [1, '#bcd6f0']]), { tension: 0.8 });
      // warm firelight on rock face (left side)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      B.softBlob(ctx, 1330, 760, 110, 90, '#ff9a4a', 0.28, 'screen');
      ctx.restore();
      drawSmilodon(ctx, 1425, 528, 0.98, { top: '#e8b27a', mid: '#b47a4a', belly: '#f4dcb4', dark: '#5a3a30' });

      // ---- campfire glow & humans (center)
      const fx0 = 800, fy0 = 764;
      B.glow(ctx, fx0, fy0 - 20, 300, '#ff9a4a', 0.5);
      B.glow(ctx, fx0, fy0 - 10, 150, '#ffd98a', 0.55);
      B.softBlob(ctx, fx0, fy0 + 40, 190, 46, '#ffb05a', 0.35, 'screen');
      // logs
      ctx.save();
      ctx.translate(fx0, fy0);
      for (const [rot, col] of [[-0.35, '#3a2622'], [0.4, '#2e1e1e'], [0.05, '#4a2e26']]) {
        ctx.save();
        ctx.rotate(rot);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.roundRect(-62, -10, 124, 20, 9);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,170,90,0.5)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-56, -8);
        ctx.lineTo(56, -8);
        ctx.stroke();
        ctx.restore();
      }
      // ring stones
      for (let i = 0; i < 9; i++) {
        const a = Math.PI + (i / 8) * Math.PI;
        const sx0 = Math.cos(a) * 62, sy0 = 12 + Math.sin(a) * 18;
        ctx.fillStyle = B.rgrad(ctx, sx0 - 4, sy0 - 4, 2, sx0, sy0, 16, [[0, '#8a7a9a'], [0.6, '#3a3456'], [1, '#1a1832']]);
        ctx.beginPath();
        ctx.ellipse(sx0, sy0, 15, 10, 0, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,170,90,0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sx0, sy0, 12, Math.PI * 1.1, Math.PI * 1.7);
        ctx.stroke();
      }
      ctx.restore();
      // humans
      drawHumanSil(ctx, 668, 772, 1.12, 'spear', false);
      drawHumanSil(ctx, 898, 780, 1.0, 'sit', true);
      drawHumanSil(ctx, 962, 782, 0.72, 'point', false);

      // foreground snow drifts
      B.ridge(ctx, {
        base: 928, amp: 62, freq: 0.004, seed: 53, depth: 190,
        stops: [[0, '#f4faff'], [0.4, '#bcd6f2'], [1, '#5e7eae']],
        rim: 'rgba(255,255,255,0.95)', rimW: 3.6, shadow: 'rgba(0,10,36,0.35)', shadowBlur: 24, shadowY: -12,
      });
      // warm light pool on snow
      B.softBlob(ctx, fx0, 930, 240, 40, '#ffb05a', 0.3, 'screen');

      // painted rock slab — the first pictures left for us
      const slab = [[178, 896], [196, 842], [246, 812], [326, 800], [410, 806], [472, 832], [502, 872], [510, 900]];
      B.fillPath(ctx, slab, B.vgrad(ctx, 800, 900, [[0, '#7a6a94'], [0.4, '#4a4270'], [1, '#221f44']]), { stroke: 'rgba(214,228,255,0.5)', lw: 2.8, tension: 0.5 });
      // thin snow cap on the top edge
      B.fillPath(ctx, [[246, 812], [326, 800], [410, 806], [472, 832], [430, 822], [366, 814], [300, 816], [262, 828]], B.vgrad(ctx, 800, 832, [[0, '#ffffff'], [1, '#bcd6f0']]), { tension: 0.7 });
      // warm firelight grazing the right side
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      B.softBlob(ctx, 478, 858, 70, 60, '#ff9a4a', 0.22, 'screen');
      ctx.restore();
      // ochre cave paintings (mammoth, running deer, sun and dots)
      ctx.save();
      const ochre = 'rgba(232,138,88,0.92)', ochreHi = 'rgba(255,196,150,0.9)';
      // mammoth silhouette
      ctx.fillStyle = ochre;
      ctx.beginPath();
      ctx.ellipse(300, 856, 38, 22, -0.06, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(338, 848, 17, 0, TAU);
      ctx.fill();
      for (const lx of [274, 292, 314, 330]) ctx.fillRect(lx - 4, 870, 8, 18);
      ctx.strokeStyle = ochre;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(350, 850);
      ctx.quadraticCurveTo(364, 860, 356, 876);
      ctx.stroke();
      ctx.strokeStyle = ochreHi;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(348, 862);
      ctx.quadraticCurveTo(362, 876, 376, 868);
      ctx.stroke();
      ctx.strokeStyle = ochre;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(264, 850);
      ctx.quadraticCurveTo(252, 862, 250, 874);
      ctx.stroke();
      // running deer
      ctx.fillStyle = ochre;
      ctx.beginPath();
      ctx.ellipse(426, 856, 22, 11, -0.12, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(440, 848);
      ctx.lineTo(456, 830);
      ctx.lineTo(466, 834);
      ctx.lineTo(448, 854);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(462, 832, 7, 4.5, -0.35, 0, TAU);
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(462, 827); ctx.lineTo(458, 814);
      ctx.moveTo(460, 820); ctx.lineTo(452, 817);
      ctx.moveTo(466, 826); ctx.lineTo(472, 814);
      ctx.moveTo(470, 820); ctx.lineTo(477, 817);
      ctx.stroke();
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(412, 864); ctx.lineTo(400, 884);
      ctx.moveTo(422, 866); ctx.lineTo(416, 886);
      ctx.moveTo(438, 865); ctx.lineTo(448, 884);
      ctx.moveTo(446, 862); ctx.lineTo(460, 880);
      ctx.moveTo(406, 856); ctx.lineTo(392, 846);
      ctx.stroke();
      // little sun and dots
      ctx.strokeStyle = ochreHi;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(226, 842, 7, 0, TAU);
      ctx.stroke();
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * TAU;
        ctx.beginPath();
        ctx.moveTo(226 + Math.cos(a) * 10, 842 + Math.sin(a) * 10);
        ctx.lineTo(226 + Math.cos(a) * 15, 842 + Math.sin(a) * 15);
        ctx.stroke();
      }
      ctx.fillStyle = ochreHi;
      for (const [dx, dy] of [[214, 866], [226, 872], [240, 868], [252, 876]]) {
        ctx.beginPath();
        ctx.arc(dx, dy, 2.2, 0, TAU);
        ctx.fill();
      }
      ctx.restore();

      // footprints leading from the painted rock toward the fire
      for (let i = 0; i < 8; i++) {
        const fxp = 520 + i * 34, fyp = 898 - i * 5;
        B.softBlob(ctx, fxp, fyp, 13, 7, '#5a78a8', 0.45);
        B.softBlob(ctx, fxp + 14, fyp + 12, 12, 6, '#5a78a8', 0.4);
      }
      // snowy pine sprigs bottom-left
      for (let i = 0; i < 7; i++) {
        C.fern(ctx, 30 + i * 16, 1040, 150 + (i % 3) * 36, -1.25 - i * 0.07, 0.5, '#16324a', 'rgba(160,196,230,0.85)', 80 + i, 0.95, 5);
      }
      // snow on sprigs
      for (let i = 0; i < 9; i++) B.softBlob(ctx, 40 + i * 26, 950 + (i % 3) * 22, 30, 8, '#ffffff', 0.75);

      // snow sparkles
      for (let i = 0; i < 60; i++) {
        const x = rnd() * W, y = 720 + rnd() * 280;
        B.sparkle(ctx, x, y, 1.6 + rnd() * 2.4, '#ffffff', 0.4 + rnd() * 0.4, rnd());
      }
      B.finish(ctx, { grain: 0.24, vignette: 0.42, seed: 258 });
    },
    fx(ctx, t) {
      ctx.clearRect(0, 0, B.SW, B.SH);
      // campfire smoke curling up into the aurora
      for (let i = 0; i < 9; i++) {
        const ph = (t * 0.07 + i * 0.111) % 1;
        const sx = 800 + Math.sin(i * 1.7 + ph * 5) * (14 + ph * 44) + ph * 80;
        const sy = 700 - ph * 270;
        B.softBlob(ctx, sx, sy, 18 + ph * 52, 14 + ph * 34, i % 2 ? '#9aa6c8' : '#c8b8c0', 0.18 * Math.sin(Math.min(1, ph * 1.15) * Math.PI), 'lighter');
      }
      // shooting stars over the ice
      B.shootingStar(ctx, t, 5.6, 0.1, [360, 40], [140, 130], 130, '#fff2d8', 0.9);
      B.shootingStar(ctx, t, 7.4, 0.55, [1650, 60], [1380, 160], 150, '#dff2ff', 0.85);
      // gusting snow streaks
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (let i = 0; i < 14; i++) {
        const ph = (t * (0.25 + (i % 4) * 0.06) + i * 0.137) % 1;
        const gx = 1680 - ph * 1760, gy = 340 + ((i * 83) % 420) + ph * 110;
        const a = Math.sin(ph * Math.PI) * 0.28;
        ctx.strokeStyle = `rgba(220,240,255,${a})`;
        ctx.lineWidth = 1.8 + (i % 3) * 0.6;
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx + 44 + (i % 3) * 16, gy - 12);
        ctx.stroke();
      }
      ctx.restore();
      // ---- aurora curtains (smooth vertical-gradient columns + hem + striations)
      B.aurora(ctx, { x0: 420, x1: 1760, y: 120, amp: 38, f: 0.0044, ph: 0.3, time: t, width: 210, colA: '#7fffd4', colB: '#6a7bff', alpha: 0.5, rays: 42, step: 9 });
      B.aurora(ctx, { x0: 560, x1: 1760, y: 212, amp: 30, f: 0.0056, ph: 2.2, time: t, width: 165, colA: '#8affc8', colB: '#c86aff', alpha: 0.4, rays: 34, step: 9 });
      B.aurora(ctx, { x0: 760, x1: 1740, y: 88, amp: 26, f: 0.0038, ph: 4.4, time: t, width: 120, colA: '#9fe0ff', colB: '#ff8ad8', alpha: 0.3, rays: 26, step: 9 });

      // ---- campfire flames
      const fx0 = 800, fy0 = 764;
      const flick = 0.5 + 0.5 * Math.sin(t * 9.3) * 0.6 + 0.5 * Math.sin(t * 14.7 + 1) * 0.4;
      B.glow(ctx, fx0, fy0 - 30, 150 + flick * 30, '#ff9a4a', 0.16 + flick * 0.1);
      const flame = (cx, base, w, h, colA, colB, colC, ph) => {
        const sway = Math.sin(t * 7 + ph) * w * 0.35;
        const tipY = base - h * (0.85 + 0.25 * Math.sin(t * 9 + ph));
        const g = ctx.createLinearGradient(cx, base, cx, tipY);
        g.addColorStop(0, colA);
        g.addColorStop(0.55, colB);
        g.addColorStop(1, colC);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(cx - w, base);
        ctx.bezierCurveTo(cx - w * 1.1, base - h * 0.4, cx - w * 0.2 + sway * 0.4, base - h * 0.7, cx + sway, tipY);
        ctx.bezierCurveTo(cx + w * 0.4 + sway * 0.5, base - h * 0.6, cx + w * 1.15, base - h * 0.36, cx + w, base);
        ctx.quadraticCurveTo(cx, base + w * 0.5, cx - w, base);
        ctx.fill();
      };
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      flame(fx0 - 16, fy0, 22, 92, 'rgba(255,120,50,0.75)', 'rgba(255,170,60,0.85)', 'rgba(255,220,120,0)', 0.2);
      flame(fx0 + 20, fy0, 20, 84, 'rgba(255,110,50,0.75)', 'rgba(255,160,60,0.85)', 'rgba(255,220,120,0)', 1.7);
      flame(fx0, fy0, 28, 120, 'rgba(255,150,60,0.85)', 'rgba(255,210,100,0.9)', 'rgba(255,240,180,0)', 0.9);
      flame(fx0, fy0 + 2, 15, 70, 'rgba(255,230,160,0.9)', 'rgba(255,250,220,0.95)', 'rgba(255,255,255,0)', 0.4);
      ctx.restore();
      // sparks rising from fire
      for (let i = 0; i < 34; i++) {
        const sp = 0.1 + (i % 5) * 0.035;
        const ph = (t * sp + i * 0.137) % 1;
        const x = fx0 + Math.sin(i * 2.3 + ph * 7 + t) * (18 + ph * 60) + (i % 2 ? 1 : -1) * ph * 40;
        const y = fy0 - 30 - ph * 330;
        const a = Math.sin(ph * Math.PI) * 0.9;
        B.glow(ctx, x, y, 6 + (i % 3) * 4, '#ffb05a', a * 0.45);
        B.dot(ctx, x, y, 1.2 + (i % 3) * 0.7, '#fff0c0', a);
      }
      // ---- snowflakes
      for (let i = 0; i < 96; i++) {
        const depth = 0.4 + (i % 5) * 0.2;
        const sp = 0.035 + depth * 0.05;
        const ph = (t * sp + i * 0.137) % 1;
        const x = -40 + ((i * 197) % 1760) + Math.sin(t * 0.5 + i * 1.9) * 40 - ph * 120 * depth;
        const y = -10 + ph * 1060;
        const r = 1.2 + depth * 3.2;
        const a = Math.sin(ph * Math.PI) * (0.35 + depth * 0.5);
        B.glow(ctx, x, y, r * 3.4, '#dff2ff', a * 0.5);
        B.dot(ctx, x, y, r, '#ffffff', a);
      }
      // Smilodon eye glint
      const p = 0.5 + 0.5 * Math.sin(t * 1.6);
      B.sparkle(ctx, 1365, 512, 5 + p * 4, '#ffe6a0', 0.45 + p * 0.45);
      // mammoth breath
      const bp = (t * 0.25) % 1;
      B.softBlob(ctx, 600 + bp * 40, 590 - bp * 26, 26 + bp * 26, 16 + bp * 14, '#e8f6ff', 0.22 * Math.sin(bp * Math.PI), 'lighter');
      // stars twinkling (selected)
      for (let i = 0; i < 18; i++) {
        const x = (i * 223) % 1640 + 20, y = (i * 131) % 280 + 16;
        const tw = Math.pow(0.5 + 0.5 * Math.sin(t * (0.9 + (i % 4) * 0.3) + i * 2.1), 3);
        if (tw > 0.25) B.sparkle(ctx, x, y, 4 + tw * 7, '#e8f2ff', tw * 0.85);
      }
    },
  });

  /* ================================================================ S17 ENDING */
  const RIVER = [[470, 740], [560, 660], [660, 610], [760, 566], [860, 500], [950, 432], [1040, 392], [1120, 380], [1190, 378], [1240, 370]];
  const RIVER_LENS = [0];
  for (let i = 1; i < RIVER.length; i++) {
    RIVER_LENS.push(RIVER_LENS[i - 1] + Math.hypot(RIVER[i][0] - RIVER[i - 1][0], RIVER[i][1] - RIVER[i - 1][1]));
  }
  const RIVER_TOTAL = RIVER_LENS[RIVER_LENS.length - 1];

  /* Arc-length parameterised point along the river (t in 0..1). */
  function riverPoint(t) {
    t = B.clamp(t, 0, 1);
    const target = t * RIVER_TOTAL;
    let i = 0;
    while (i < RIVER_LENS.length - 2 && RIVER_LENS[i + 1] < target) i++;
    const seg = RIVER_LENS[i + 1] - RIVER_LENS[i] || 1;
    const u = (target - RIVER_LENS[i]) / seg;
    const a = RIVER[i], b = RIVER[i + 1];
    return [B.lerp(a[0], b[0], u), B.lerp(a[1], b[1], u)];
  }

  const RIVER_ICONS = [
    ['spark', 0.045, 24], ['cell', 0.105, 22], ['charnia', 0.165, 26], ['trilobite', 0.225, 24], ['anomalo', 0.285, 30],
    ['crinoid', 0.345, 28], ['fish', 0.405, 26], ['dragonfly', 0.465, 30], ['dimetro', 0.525, 27], ['raptor', 0.585, 27],
    ['brachio', 0.65, 28], ['trike', 0.715, 25], ['horse', 0.775, 26], ['mammoth', 0.832, 24], ['human', 0.888, 22],
  ];

  function drawRiver(ctx, t) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    // wide breathes
    for (const [w, col, al, off] of [[110, '#7a6aff', 0.1, 0], [70, '#ff8ac8', 0.14, 6], [36, '#ffcf7a', 0.3, 0], [12, '#fff6da', 0.75, 0], [4, '#ffffff', 0.85, 0]]) {
      ctx.strokeStyle = B.rgba(col, al);
      ctx.lineWidth = w;
      B.path(ctx, RIVER, false);
      ctx.stroke();
    }
    // flowing sparkles
    for (let i = 0; i < 46; i++) {
      const tt = ((i * 0.091 + t * 0.035) % 1 + 1) % 1;
      const p = riverPoint(tt);
      const n = Math.sin(tt * 24 + i * 2.1) * (18 + 34 * Math.sin(tt * Math.PI));
      const tw = 0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.7);
      const x = p[0] + Math.sin(tt * 9 + i) * 14, y = p[1] + n;
      B.sparkle(ctx, x, y, 2.6 + tw * 5, i % 3 ? '#fff0c0' : '#bfe6ff', 0.4 + tw * 0.55, t * 0.2 + i);
    }
    ctx.restore();
  }

  B.defScene({
    id: 'ending',
    special: 'ending',
    era: 'いま',
    time: '138億年後',
    title: 'おはなしは、まだ つづく',
    text: 'ページを めくると、じかんは うごく。でも、ほんとうは いつも、いまの この しゅんかん。きみが いきを して、わらって、だれかを おもう、その ひとつひとつが、138億年の つづきなんだ。むかしの ひかりは、いまの きみを てらしている。ちいさな いのちから はじまった おはなしは、これからも ずっと つづいていく。さあ、きみの ページを ひらいてみて。',
    extra: 'きみも、138億年の つづき。',
    side: 'right',
    accent: '#ffe2a0',
    note: 'おわりに',
    draw(ctx) {
      const W = 1680, H = 1040, rnd = B.rng(13800);
      ctx.fillStyle = B.vgrad(ctx, 0, H, [[0, '#03031a'], [0.35, '#090b34'], [0.7, '#12124a'], [1, '#070722']]);
      ctx.fillRect(0, 0, W, H);
      B.softBlob(ctx, 1220, 380, 520, 420, '#ffb05a', 0.22, 'screen');
      B.softBlob(ctx, 420, 640, 480, 360, '#5a5ae0', 0.35, 'screen');
      B.softBlob(ctx, 900, 260, 460, 280, '#b84aa0', 0.22, 'screen');
      B.stars(ctx, rnd, 0, 0, W, 840, 520, { maxR: 1.8, alpha: 0.85, sparkle: 0.05 });

      // reflection water line
      ctx.fillStyle = B.vgrad(ctx, 840, H, [[0, 'rgba(12,14,60,0.2)'], [0.25, 'rgba(10,12,50,0.85)'], [1, 'rgba(4,5,24,0.98)']]);
      ctx.fillRect(0, 836, W, H - 836);
      // reflected star ripples
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 46; i++) {
        const x = rnd() * W, y = 850 + rnd() * 170;
        const w = 6 + rnd() * 26;
        ctx.strokeStyle = `rgba(255,236,190,${0.08 + rnd() * 0.2})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x - w, y);
        ctx.lineTo(x + w, y);
        ctx.stroke();
      }
      // reflected light column under the star
      for (let i = 0; i < 12; i++) {
        const yy = 850 + i * 12;
        const w = 40 + i * 8;
        ctx.strokeStyle = `rgba(255,214,140,${0.24 - i * 0.016})`;
        ctx.lineWidth = 3.4;
        ctx.beginPath();
        ctx.moveTo(1240 - w, yy);
        ctx.lineTo(1240 + w, yy);
        ctx.stroke();
      }
      // reflected river glow
      B.softBlob(ctx, 520, 900, 300, 50, '#ffb86a', 0.16, 'screen');
      ctx.restore();
      // horizon shimmer
      ctx.save();
      ctx.strokeStyle = 'rgba(200,220,255,0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 838);
      ctx.lineTo(W, 838);
      ctx.stroke();
      ctx.restore();

      // ---- open glowing book (left)
      ctx.save();
      ctx.translate(420, 742);
      B.glow(ctx, 0, 0, 320, '#ffc870', 0.4);
      B.glow(ctx, 0, -10, 160, '#fff0c8', 0.35);
      // beam rising from book
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 6; i++) {
        const a = -1.9 + i * 0.16;
        const g = ctx.createLinearGradient(0, -10, Math.cos(a) * 260, Math.sin(a) * 260);
        g.addColorStop(0, 'rgba(255,236,180,0.35)');
        g.addColorStop(1, 'rgba(255,200,130,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, -10);
        ctx.lineTo(Math.cos(a - 0.05) * 280, Math.sin(a - 0.05) * 280);
        ctx.lineTo(Math.cos(a + 0.05) * 280, Math.sin(a + 0.05) * 280);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      // pages fanned
      const page = (flip, colA, colB, colC) => {
        ctx.save();
        ctx.scale(flip, 1);
        ctx.beginPath();
        ctx.moveTo(10, 6);
        ctx.quadraticCurveTo(90, -40, 196, -48);
        ctx.quadraticCurveTo(178, -8, 190, 44);
        ctx.quadraticCurveTo(100, 36, 12, 54);
        ctx.closePath();
        const g = ctx.createLinearGradient(10, 0, 190, 0);
        g.addColorStop(0, colA);
        g.addColorStop(0.55, colB);
        g.addColorStop(1, colC);
        ctx.fillStyle = g;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,236,180,0.85)';
        ctx.lineWidth = 3;
        ctx.stroke();
        // faint story lines
        for (let i = 0; i < 4; i++) {
          ctx.strokeStyle = 'rgba(130,80,50,0.28)';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(42, -12 + i * 13);
          ctx.quadraticCurveTo(100, -20 + i * 13, 156, -24 + i * 12 + (i === 3 ? 22 : 0));
          ctx.stroke();
        }
        ctx.restore();
      };
      // back pages
      ctx.save();
      ctx.translate(0, 6);
      page(-1, '#c89a5a', '#e8c080', '#8a5a3a');
      page(1, '#c89a5a', '#e8c080', '#8a5a3a');
      ctx.restore();
      page(-1, '#fff0c8', '#ffe0a0', '#d89a5a');
      page(1, '#fff0c8', '#ffe0a0', '#d89a5a');
      // spine shadow
      ctx.fillStyle = 'rgba(90,50,30,0.5)';
      ctx.beginPath();
      ctx.ellipse(0, 26, 10, 26, 0, 0, TAU);
      ctx.fill();
      // sparks rising from book
      for (let i = 0; i < 30; i++) {
        const a = -1.9 + rnd() * 1.2, l = 40 + rnd() * 190;
        B.sparkle(ctx, Math.cos(a) * l, Math.sin(a) * l + 10, 3 + rnd() * 5, i % 2 ? '#fff0c0' : '#ffd0e8', 0.5 + rnd() * 0.45, rnd());
      }
      ctx.restore();

      // ---- river of light + icons backdrop (icons drawn in FX)
      drawRiver(ctx, 0);

      // small moon boat with child reading? — a few floating fireflies instead
      for (let i = 0; i < 46; i++) {
        const x = 100 + rnd() * 1480, y = 120 + rnd() * 760;
        B.glow(ctx, x, y, 8 + rnd() * 8, i % 3 ? '#ffe2a8' : '#bfe6ff', 0.16 + rnd() * 0.2);
        B.dot(ctx, x, y, 1.2 + rnd() * 1.6, '#fffbe8', 0.5 + rnd() * 0.5);
      }
      B.finish(ctx, { grain: 0.22, vignette: 0.42, seed: 13800 });
    },
    fx(ctx, t) {
      ctx.clearRect(0, 0, B.SW, B.SH);
      // tiny pages of light rising from the open book
      for (let i = 0; i < 18; i++) {
        const ph = (t * (0.07 + (i % 4) * 0.015) + i * 0.137) % 1;
        const bx = 430 + Math.sin(i * 2.1 + ph * 5) * (30 + ph * 90) + ph * 40;
        const by = 720 - ph * 330;
        const a = Math.sin(ph * Math.PI) * 0.95;
        const sc = 0.7 + (i % 3) * 0.25;
        B.glow(ctx, bx, by, 16 * sc, '#ffe2a0', a * 0.4);
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(t * (0.6 + (i % 3) * 0.3) + i);
        ctx.scale(sc, sc);
        ctx.fillStyle = `rgba(255,244,210,${a * 0.9})`;
        ctx.fillRect(-5, -6.5, 10, 13);
        ctx.strokeStyle = `rgba(190,130,80,${a * 0.6})`;
        ctx.lineWidth = 1.2;
        ctx.strokeRect(-5, -6.5, 10, 13);
        ctx.restore();
      }
      B.shootingStar(ctx, t, 6.2, 0.2, [900, 60], [640, 170], 140, '#fff2d8', 0.85);
      B.shootingStar(ctx, t, 8.0, 0.68, [1650, 80], [1400, 190], 150, '#dff2ff', 0.8);
      // shimmering horizon reflections on the calm sea
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 12; i++) {
        const ph = 0.5 + 0.5 * Math.sin(t * 1.1 + i * 1.7);
        const lx = 160 + ((i * 131) % 1400) + Math.sin(t * 0.4 + i) * 20, ly = 856 + (i % 5) * 18;
        ctx.strokeStyle = `rgba(255,232,190,${0.1 + ph * 0.24})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(lx - 24 - ph * 20, ly);
        ctx.lineTo(lx + 24 + ph * 20, ly);
        ctx.stroke();
      }
      ctx.restore();
      const starX = 1240, starY = 372;
      const lit = this._burstAt ? B.clamp((B.now() - this._burstAt) / 1000, 0, 8) : -1;
      drawRiver(ctx, t);
      // icons floating along the river
      RIVER_ICONS.forEach((ic, i) => {
        const tt = ic[1];
        const p = riverPoint(tt);
        const q = riverPoint(Math.min(1, tt + 0.01)), q0 = riverPoint(Math.max(0, tt - 0.01));
        const tx = q[0] - q0[0], ty = q[1] - q0[1];
        const tl = Math.hypot(tx, ty) || 1;
        const nx = -ty / tl, ny = tx / tl;
        const side = i % 2 ? 1 : -1;
        const off = side * (30 + 26 * Math.sin(tt * Math.PI)) + Math.sin(t * 0.9 + i * 1.3) * 5;
        const x = p[0] + nx * off, y = p[1] + ny * off + Math.cos(t * 1.1 + i * 0.9) * 4;
        const sz = ic[2] * (0.72 + 0.38 * Math.sin(tt * Math.PI));
        const pulse = 0.8 + 0.2 * Math.sin(t * 1.6 + i * 1.1);
        B.glow(ctx, x, y, sz * 2.6, '#ffd27a', 0.32 * pulse);
        B.icon(ctx, ic[0], x, y, sz, i % 2 ? '#fff0c8' : '#ffe2a0', 0.96, Math.sin(t * 0.5 + i) * 0.12);
      });
      // ---- the great star
      const p = 0.5 + 0.5 * Math.sin(t * 1.3);
      const boost = lit >= 0 && lit < 3 ? Math.max(0, 1 - lit / 3) : 0;
      B.glow(ctx, starX, starY, 200 + p * 34 + boost * 140, '#ffcf80', 0.35 + p * 0.12 + boost * 0.3);
      B.glow(ctx, starX, starY, 96 + p * 16 + boost * 40, '#fff2c8', 0.65);
      // halo rings
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(255,226,160,${0.35 + p * 0.15})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(starX, starY, 78 + p * 6, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([3, 12]);
      ctx.strokeStyle = 'rgba(255,240,200,0.4)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(starX, starY, 104 + p * 8, t * 0.15, t * 0.15 + TAU);
      ctx.stroke();
      ctx.restore();
      // cross flares
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const [ang, len, w] of [[0, 150, 7], [Math.PI / 2, 120, 6], [Math.PI / 4, 70, 4], [-Math.PI / 4, 70, 4]]) {
        const g = ctx.createLinearGradient(starX - Math.cos(ang) * len, starY - Math.sin(ang) * len, starX + Math.cos(ang) * len, starY + Math.sin(ang) * len);
        g.addColorStop(0, 'rgba(255,236,190,0)');
        g.addColorStop(0.5, `rgba(255,250,232,${0.85 + boost * 0.15})`);
        g.addColorStop(1, 'rgba(255,236,190,0)');
        ctx.strokeStyle = g;
        ctx.lineWidth = w;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(starX - Math.cos(ang) * len, starY - Math.sin(ang) * len);
        ctx.lineTo(starX + Math.cos(ang) * len, starY + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
      B.sparkle(ctx, starX, starY, 44 + p * 7 + boost * 14, '#fffbe8', 1, Math.PI / 4 * 0);
      // orbiting motes around star
      for (let i = 0; i < 18; i++) {
        const sp = 0.3 + (i % 4) * 0.12;
        const a = t * sp * (i % 2 ? 1 : -1) + i * 1.7;
        const rr = 70 + (i * 29) % 90;
        const x = starX + Math.cos(a) * rr, y = starY + Math.sin(a) * rr * 0.72;
        const tw = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.4);
        B.dot(ctx, x, y, 1.4 + tw * 1.6, i % 2 ? '#fff6d8' : '#ffd690', 0.35 + tw * 0.55);
      }
      // burst after click
      if (lit >= 0 && lit < 4.5) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let k = 0; k < 3; k++) {
          const ph = (lit - k * 0.28) / 1.2;
          if (ph > 0 && ph < 1) {
            const rr = 40 + ph * 380;
            ctx.strokeStyle = `rgba(255,232,170,${(1 - ph) * 0.65})`;
            ctx.lineWidth = 4 * (1 - ph) + 1;
            ctx.beginPath();
            ctx.arc(starX, starY, rr, 0, TAU);
            ctx.stroke();
          }
        }
        for (let i = 0; i < 54; i++) {
          const ph = lit / (1.6 + (i % 4) * 0.3);
          if (ph < 1 && ph > 0) {
            const a = (i / 54) * TAU + i * 0.13;
            const rr = 30 + Math.pow(ph, 0.7) * (160 + (i % 5) * 44);
            const x = starX + Math.cos(a) * rr, y = starY + Math.sin(a) * rr * 0.86 + 26 * ph * ph;
            const al = (1 - ph) * 0.95;
            B.glow(ctx, x, y, 12 + (i % 3) * 5, i % 3 ? '#ffe2a0' : '#ffc0e0', al * 0.5);
            B.sparkle(ctx, x, y, 4 + (i % 4) * 2, '#fffbe8', al, t + i);
          }
        }
        ctx.restore();
      }
      // twinkling background stars
      for (let i = 0; i < 16; i++) {
        const x = (i * 227) % 1640 + 20, y = (i * 149) % 780 + 20;
        const tw = Math.pow(0.5 + 0.5 * Math.sin(t * (0.8 + (i % 4) * 0.3) + i * 2.1), 3);
        if (tw > 0.25) B.sparkle(ctx, x, y, 4 + tw * 7, '#e8f2ff', tw * 0.8);
      }
      // fireflies drifting
      for (let i = 0; i < 26; i++) {
        const x = 80 + ((i * 211) % 1500) + Math.sin(t * 0.4 + i * 1.7) * 40;
        const y = 200 + ((i * 131 + Math.cos(t * 0.3 + i) * 30) % 600);
        const tw = Math.pow(0.5 + 0.5 * Math.sin(t * 1.4 + i * 2.3), 2);
        B.glow(ctx, x, y, 9 + tw * 8, i % 3 ? '#ffe2a8' : '#bfe6ff', 0.1 + tw * 0.3);
        B.dot(ctx, x, y, 1.3 + tw, '#fffce8', 0.25 + tw * 0.6);
      }
    },
  });
})();
