/* Tiny gold silhouette icons used on the cover frieze and the final river of time. */
(function () {
  const B = window.B;
  const TAU = Math.PI * 2;

  const I = {};

  I.spark = (ctx) => {
    ctx.beginPath();
    ctx.moveTo(0, -46);
    ctx.quadraticCurveTo(6, -6, 46, 0);
    ctx.quadraticCurveTo(6, 6, 0, 46);
    ctx.quadraticCurveTo(-6, 6, -46, 0);
    ctx.quadraticCurveTo(-6, -6, 0, -46);
    ctx.fill();
  };

  I.sun = (ctx) => {
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, TAU);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      const r0 = 26, r1 = i % 2 ? 36 : 44;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.ellipse(0, 0, 52, 15, -0.35, 0, TAU);
    ctx.lineWidth = 3;
    ctx.stroke();
  };

  I.cell = (ctx) => {
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, TAU);
    ctx.stroke();
    ctx.globalAlpha *= 0.55;
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, TAU);
    ctx.fill();
    ctx.globalAlpha /= 0.55;
    ctx.beginPath();
    ctx.arc(-5, -2, 11, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(15, 12, 3.4, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(6, -17, 2.6, 0, TAU);
    ctx.fill();
  };

  I.charnia = (ctx) => {
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 46);
    ctx.lineTo(0, -42);
    ctx.stroke();
    for (let i = 0; i < 7; i++) {
      const y = 30 - i * 10;
      const w = 30 * Math.sin(((i + 1) / 8) * Math.PI) + 6;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.quadraticCurveTo(-w * 0.7, y - 4, -w, y - 12);
      ctx.moveTo(0, y);
      ctx.quadraticCurveTo(w * 0.7, y - 4, w, y - 12);
      ctx.lineWidth = 5;
      ctx.stroke();
    }
  };

  I.trilobite = (ctx) => {
    ctx.beginPath();
    ctx.ellipse(0, 0, 34, 44, 0, 0, TAU);
    ctx.fill();
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(-30, i * 12 + 6);
      ctx.quadraticCurveTo(0, i * 12 + 14, 30, i * 12 + 6);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(0, 44);
    ctx.stroke();
    ctx.restore();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-16, -36);
    ctx.quadraticCurveTo(-34, -52, -42, -40);
    ctx.moveTo(16, -36);
    ctx.quadraticCurveTo(34, -52, 42, -40);
    ctx.stroke();
  };

  I.anomalo = (ctx) => {
    ctx.save();
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.strokeStyle = ctx.fillStyle;
    ctx.beginPath();
    ctx.moveTo(-44, 4);
    ctx.quadraticCurveTo(-10, 22, 22, 2);
    ctx.quadraticCurveTo(40, -12, 56, 0);
    ctx.stroke();
    // tail fan
    ctx.beginPath();
    ctx.moveTo(52, 0);
    ctx.lineTo(70, -18);
    ctx.lineTo(62, 0);
    ctx.lineTo(72, 16);
    ctx.closePath();
    ctx.fill();
    // head + eyes
    ctx.beginPath();
    ctx.arc(-46, 2, 11, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-52, -14, 6, 0, TAU);
    ctx.fill();
    // appendages
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-56, 6);
    ctx.quadraticCurveTo(-76, 4, -80, 26);
    ctx.quadraticCurveTo(-68, 20, -60, 14);
    ctx.moveTo(-52, 12);
    ctx.quadraticCurveTo(-68, 16, -66, 36);
    ctx.quadraticCurveTo(-56, 26, -48, 18);
    ctx.stroke();
    ctx.restore();
  };

  I.crinoid = (ctx) => {
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 46);
    ctx.quadraticCurveTo(8, 16, -2, -8);
    ctx.stroke();
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-2, -8);
      ctx.quadraticCurveTo(i * 9, -34, i * 15, -22 - Math.abs(i) * 2 + 8);
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(-2, -8, 24, Math.PI * 0.15, Math.PI * 0.85, true);
    ctx.stroke();
  };

  I.scorpion = (ctx) => {
    ctx.beginPath();
    ctx.ellipse(-4, 0, 30, 15, 0, 0, TAU);
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.strokeStyle = ctx.fillStyle;
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(54, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-24, 0);
    ctx.quadraticCurveTo(-48, -6, -54, -24);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-54, -24);
    ctx.lineTo(-68, -16);
    ctx.lineTo(-56, -34);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(50, 0);
    ctx.lineTo(70, -24);
    ctx.lineTo(58, 0);
    ctx.lineTo(70, 24);
    ctx.closePath();
    ctx.fill();
  };

  I.fish = (ctx) => {
    ctx.beginPath();
    ctx.moveTo(-42, 0);
    ctx.quadraticCurveTo(-14, -30, 22, -12);
    ctx.quadraticCurveTo(40, -4, 56, 0);
    ctx.quadraticCurveTo(40, 4, 22, 12);
    ctx.quadraticCurveTo(-14, 30, -42, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-4, -22);
    ctx.lineTo(10, -42);
    ctx.lineTo(20, -18);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(4, 20);
    ctx.lineTo(16, 36);
    ctx.lineTo(24, 14);
    ctx.closePath();
    ctx.fill();
  };

  I.dragonfly = (ctx) => {
    ctx.save();
    ctx.fillStyle = ctx.fillStyle;
    ctx.globalAlpha *= 0.75;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(s * 28, -16, 34, 11, s * -0.35, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(s * 24, 12, 30, 9, s * 0.3, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    ctx.beginPath();
    ctx.ellipse(0, -4, 7, 12, 0, 0, TAU);
    ctx.fill();
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.strokeStyle = ctx.fillStyle;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.lineTo(0, 50);
    ctx.stroke();
  };

  I.dimetro = (ctx) => {
    ctx.beginPath();
    ctx.moveTo(-52, 30);
    ctx.quadraticCurveTo(-60, 10, -36, 6);
    ctx.quadraticCurveTo(-30, -8, -18, -6);
    ctx.lineTo(-14, -44);
    ctx.quadraticCurveTo(6, -52, 22, -40);
    ctx.lineTo(26, -8);
    ctx.quadraticCurveTo(46, -4, 52, 12);
    ctx.quadraticCurveTo(72, 10, 72, 22);
    ctx.quadraticCurveTo(62, 26, 48, 26);
    ctx.lineTo(44, 44);
    ctx.lineTo(34, 44);
    ctx.lineTo(32, 28);
    ctx.lineTo(-2, 28);
    ctx.lineTo(-6, 44);
    ctx.lineTo(-16, 44);
    ctx.lineTo(-16, 26);
    ctx.lineTo(-34, 28);
    ctx.lineTo(-36, 44);
    ctx.lineTo(-46, 44);
    ctx.lineTo(-48, 26);
    ctx.closePath();
    ctx.fill();
  };

  I.raptor = (ctx) => {
    ctx.beginPath();
    ctx.moveTo(-62, 8);
    ctx.quadraticCurveTo(-36, 2, -16, 4);
    ctx.quadraticCurveTo(-4, -8, 6, -2);
    ctx.quadraticCurveTo(16, -26, 22, -38);
    ctx.quadraticCurveTo(34, -46, 42, -38);
    ctx.lineTo(52, -30);
    ctx.quadraticCurveTo(40, -28, 32, -22);
    ctx.quadraticCurveTo(26, -8, 22, 6);
    ctx.quadraticCurveTo(30, 22, 36, 44);
    ctx.lineTo(28, 44);
    ctx.quadraticCurveTo(20, 28, 12, 16);
    ctx.quadraticCurveTo(2, 26, 4, 44);
    ctx.lineTo(-4, 44);
    ctx.quadraticCurveTo(-8, 24, -10, 14);
    ctx.quadraticCurveTo(-32, 16, -62, 8);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(10, -2);
    ctx.lineTo(22, 8);
    ctx.lineTo(14, 8);
    ctx.closePath();
    ctx.fill();
  };

  I.brachio = (ctx) => {
    ctx.beginPath();
    ctx.moveTo(-66, 20);
    ctx.quadraticCurveTo(-80, 8, -62, 2);
    ctx.quadraticCurveTo(-42, -16, -18, -12);
    ctx.quadraticCurveTo(-8, -18, 0, -34);
    ctx.quadraticCurveTo(10, -66, 28, -78);
    ctx.quadraticCurveTo(42, -84, 46, -74);
    ctx.quadraticCurveTo(34, -70, 26, -62);
    ctx.quadraticCurveTo(14, -44, 16, -18);
    ctx.quadraticCurveTo(28, 0, 26, 22);
    ctx.lineTo(34, 48);
    ctx.lineTo(24, 48);
    ctx.lineTo(16, 26);
    ctx.lineTo(2, 26);
    ctx.lineTo(0, 48);
    ctx.lineTo(-10, 48);
    ctx.lineTo(-12, 24);
    ctx.lineTo(-40, 22);
    ctx.lineTo(-44, 46);
    ctx.lineTo(-54, 46);
    ctx.lineTo(-54, 22);
    ctx.closePath();
    ctx.fill();
  };

  I.rex = (ctx) => {
    ctx.beginPath();
    ctx.moveTo(-68, 4);
    ctx.quadraticCurveTo(-44, 2, -24, 6);
    ctx.quadraticCurveTo(-10, -12, 4, -18);
    ctx.quadraticCurveTo(10, -40, 26, -46);
    ctx.lineTo(58, -42);
    ctx.quadraticCurveTo(62, -34, 48, -32);
    ctx.lineTo(34, -26);
    ctx.quadraticCurveTo(26, -16, 26, -4);
    ctx.quadraticCurveTo(36, 12, 38, 46);
    ctx.lineTo(28, 46);
    ctx.quadraticCurveTo(24, 26, 14, 18);
    ctx.quadraticCurveTo(4, 30, 8, 46);
    ctx.lineTo(-2, 46);
    ctx.quadraticCurveTo(-6, 26, -10, 14);
    ctx.quadraticCurveTo(-34, 14, -68, 4);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(12, -8);
    ctx.lineTo(24, -2);
    ctx.lineTo(16, 2);
    ctx.closePath();
    ctx.fill();
  };

  I.trike = (ctx) => {
    ctx.beginPath();
    ctx.moveTo(-54, 12);
    ctx.quadraticCurveTo(-72, 4, -60, -10);
    ctx.quadraticCurveTo(-40, -30, -10, -24);
    ctx.quadraticCurveTo(2, -30, 8, -46);
    ctx.quadraticCurveTo(26, -54, 36, -36);
    ctx.lineTo(50, -30);
    ctx.quadraticCurveTo(60, -24, 44, -22);
    ctx.lineTo(36, -14);
    ctx.quadraticCurveTo(40, -2, 28, 6);
    ctx.quadraticCurveTo(24, 24, 26, 46);
    ctx.lineTo(16, 46);
    ctx.lineTo(12, 24);
    ctx.lineTo(-10, 24);
    ctx.lineTo(-14, 46);
    ctx.lineTo(-24, 46);
    ctx.lineTo(-24, 22);
    ctx.lineTo(-44, 20);
    ctx.lineTo(-46, 44);
    ctx.lineTo(-56, 44);
    ctx.lineTo(-56, 16);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = ctx.fillStyle;
    ctx.beginPath();
    ctx.moveTo(26, -36);
    ctx.lineTo(50, -50);
    ctx.moveTo(36, -30);
    ctx.lineTo(62, -34);
    ctx.stroke();
  };

  I.bird = (ctx) => {
    ctx.beginPath();
    ctx.ellipse(-4, 0, 30, 24, -0.25, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(16, -14);
    ctx.quadraticCurveTo(26, -48, 42, -44);
    ctx.quadraticCurveTo(54, -42, 64, -32);
    ctx.quadraticCurveTo(50, -32, 42, -22);
    ctx.quadraticCurveTo(36, -6, 22, 2);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-24, -6);
    ctx.lineTo(-56, -22);
    ctx.lineTo(-42, 4);
    ctx.lineTo(-58, 16);
    ctx.lineTo(-24, 12);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = ctx.fillStyle;
    ctx.beginPath();
    ctx.moveTo(-6, 18);
    ctx.lineTo(-8, 46);
    ctx.lineTo(4, 48);
    ctx.moveTo(8, 18);
    ctx.lineTo(12, 46);
    ctx.lineTo(24, 46);
    ctx.stroke();
  };

  I.horse = (ctx) => {
    ctx.beginPath();
    ctx.moveTo(-40, -4);
    ctx.quadraticCurveTo(-26, -18, -2, -14);
    ctx.quadraticCurveTo(14, -16, 22, -34);
    ctx.quadraticCurveTo(30, -50, 42, -46);
    ctx.lineTo(54, -34);
    ctx.lineTo(40, -32);
    ctx.quadraticCurveTo(34, -22, 22, -8);
    ctx.quadraticCurveTo(26, 10, 40, 32);
    ctx.lineTo(30, 34);
    ctx.quadraticCurveTo(14, 14, 8, 6);
    ctx.quadraticCurveTo(-4, 16, -14, 36);
    ctx.lineTo(-24, 34);
    ctx.quadraticCurveTo(-16, 12, -16, 2);
    ctx.quadraticCurveTo(-30, 8, -46, 22);
    ctx.lineTo(-52, 14);
    ctx.quadraticCurveTo(-44, 2, -40, -4);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-42, -4);
    ctx.quadraticCurveTo(-66, -12, -72, 6);
    ctx.quadraticCurveTo(-56, -2, -42, 4);
    ctx.closePath();
    ctx.fill();
  };

  I.mammoth = (ctx) => {
    ctx.beginPath();
    ctx.moveTo(-50, 6);
    ctx.quadraticCurveTo(-58, -26, -24, -32);
    ctx.quadraticCurveTo(4, -46, 28, -30);
    ctx.quadraticCurveTo(46, -24, 48, -2);
    ctx.quadraticCurveTo(48, 14, 42, 22);
    ctx.quadraticCurveTo(36, 34, 44, 50);
    ctx.lineTo(34, 52);
    ctx.quadraticCurveTo(26, 34, 26, 20);
    ctx.lineTo(12, 20);
    ctx.lineTo(10, 48);
    ctx.lineTo(0, 48);
    ctx.lineTo(-2, 20);
    ctx.lineTo(-28, 20);
    ctx.lineTo(-32, 48);
    ctx.lineTo(-42, 48);
    ctx.lineTo(-42, 16);
    ctx.lineTo(-50, 6);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.strokeStyle = ctx.fillStyle;
    ctx.beginPath();
    ctx.moveTo(46, 2);
    ctx.quadraticCurveTo(66, 10, 68, -14);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-48, -2);
    ctx.quadraticCurveTo(-72, -8, -76, -26);
    ctx.quadraticCurveTo(-64, -14, -48, -12);
    ctx.closePath();
    ctx.fill();
  };

  I.human = (ctx) => {
    ctx.beginPath();
    ctx.arc(0, -38, 10, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-12, -26);
    ctx.quadraticCurveTo(0, -32, 12, -26);
    ctx.lineTo(15, 8);
    ctx.lineTo(7, 8);
    ctx.lineTo(8, 48);
    ctx.lineTo(0, 48);
    ctx.lineTo(-2, 16);
    ctx.lineTo(-6, 48);
    ctx.lineTo(-14, 48);
    ctx.lineTo(-14, 8);
    ctx.lineTo(-18, 4);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.strokeStyle = ctx.fillStyle;
    ctx.beginPath();
    ctx.moveTo(12, -18);
    ctx.lineTo(34, -56);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(12, -16, 5, 0, TAU);
    ctx.fill();
  };

  B.ICON_KINDS = Object.keys(I);

  /* Draw an icon centered at x,y. */
  B.icon = function (ctx, kind, x, y, s, color, alpha, rot) {
    const fn = I[kind];
    if (!fn) return;
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    ctx.scale(s / 50, s / 50);
    ctx.globalAlpha *= alpha === undefined ? 1 : alpha;
    ctx.fillStyle = color || '#ffe6a8';
    ctx.strokeStyle = color || '#ffe6a8';
    fn(ctx);
    ctx.restore();
  };
})();
