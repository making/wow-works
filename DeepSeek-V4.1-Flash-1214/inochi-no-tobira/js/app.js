/* Book engine: page cache, 3D leaf flip, drag, sound, timeline, backdrop. */
(function () {
  const B = window.B;
  B.now = () => performance.now();
  const SCENES = B.scenes;
  const N = SCENES.length;
  const PW = 840, PH = 1040, SW = 1680, SH = 1040, TAU = Math.PI * 2;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const isMobile = () => window.matchMedia('(max-width: 720px)').matches;

  const bookEl = $('#book');
  const stageEl = $('#stage');
  const wrapEl = $('#stage-wrap');
  const slotL = $('#slotLeft');
  const slotR = $('#slotRight');
  const flipLeaf = $('#flipLeaf');
  const leafFront = $('.face.front', flipLeaf);
  const leafBack = $('.face.back', flipLeaf);
  const turnShadow = $('#turnShadow');

  const pages = new Map(); // key -> page object
  const pageByEl = new WeakMap();

  const state = {
    closed: true,
    cur: 0,
    anim: null,
    pointer: null,
    suppressClick: false,
    lit: false,
  };

  /* ================================================================ SOUND */
  const Sound = {
    ac: null, master: null, padGain: null, voices: [], on: true, timer: null, noiseBuf: null, mood: 0,
    init() {
      if (this.ac) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        const ac = (this.ac = new AC());
        const master = (this.master = ac.createGain());
        master.gain.value = 0;
        master.connect(ac.destination);
        const dry = (this.dry = ac.createGain());
        dry.gain.value = 0.85;
        dry.connect(master);
        const delay = (this.delay = ac.createDelay(1.4));
        delay.delayTime.value = 0.44;
        const fb = ac.createGain();
        fb.gain.value = 0.36;
        const wet = ac.createGain();
        wet.gain.value = 0.55;
        dry.connect(delay);
        delay.connect(fb);
        fb.connect(delay);
        delay.connect(wet);
        wet.connect(master);
        const lp = ac.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 680;
        lp.Q.value = 0.4;
        const padGain = (this.padGain = ac.createGain());
        padGain.gain.value = 0.14;
        lp.connect(padGain);
        padGain.connect(master);
        padGain.connect(delay);
        const base = [110, 164.81, 220, 329.63, 440];
        const gains = [0.24, 0.2, 0.16, 0.09, 0.05];
        base.forEach((f, i) => {
          const o = ac.createOscillator();
          o.type = i % 2 ? 'sine' : 'triangle';
          o.frequency.value = f;
          const g = ac.createGain();
          g.gain.value = gains[i];
          const lfo = ac.createOscillator();
          lfo.frequency.value = 0.05 + i * 0.017;
          const lg = ac.createGain();
          lg.gain.value = gains[i] * 0.4;
          lfo.connect(lg);
          lg.connect(g.gain);
          lfo.start();
          o.connect(g);
          g.connect(lp);
          o.start();
          this.voices.push({ o, g, f });
        });
        master.gain.setTargetAtTime(this.on ? 0.34 : 0, ac.currentTime, 1.1);
        this.setMood(state.cur);
        if (!this.timer) {
          this.timer = setInterval(() => {
            if (this.on && this.ac && !document.hidden && !state.closed) this.ambient();
          }, 4300);
        }
      } catch (err) {
        this.ac = null;
      }
    },
    noise() {
      if (this.noiseBuf) return this.noiseBuf;
      const ac = this.ac;
      const len = Math.floor(ac.sampleRate * 1.0);
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const d = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.04 * white) / 1.04;
        d[i] = last * 3.2 + white * 0.25;
      }
      return (this.noiseBuf = buf);
    },
    setMood(i) {
      this.mood = i;
      if (!this.ac) return;
      const semis = [-2, 0, 2, 3, 1, -1, 4, 2, 0, 5, 1, -2, 3, 2, 4, 0, -3, 2];
      const k = Math.pow(2, (semis[i % semis.length] || 0) / 12);
      const t = this.ac.currentTime;
      this.voices.forEach((v) => v.o.frequency.setTargetAtTime(v.f * k, t, 1.6));
    },
    bell(freq, when, vol, dur) {
      if (!this.ac) return;
      const ac = this.ac;
      const t0 = when || ac.currentTime;
      const dur2 = dur || 2.2;
      const o = ac.createOscillator();
      o.type = 'sine';
      o.frequency.value = freq;
      const o2 = ac.createOscillator();
      o2.type = 'sine';
      o2.frequency.value = freq * 2.005;
      const g2 = ac.createGain();
      g2.gain.value = 0.15;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol || 0.08), t0 + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur2);
      o.connect(g);
      o2.connect(g2);
      g2.connect(g);
      g.connect(this.dry);
      o.start(t0);
      o2.start(t0);
      o.stop(t0 + dur2 + 0.1);
      o2.stop(t0 + dur2 + 0.1);
    },
    chime(i) {
      if (!this.on || !this.ac) return;
      const scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
      const roots = [196, 220, 246.94, 261.63, 293.66, 329.63];
      const root = roots[i % roots.length];
      const t = this.ac.currentTime;
      for (let k = 0; k < 3; k++) {
        const st = scale[(i * 3 + k * 3 + 2) % scale.length];
        this.bell(root * Math.pow(2, st / 12), t + k * 0.16, 0.065, 3.0);
      }
    },
    ambient() {
      if (!this.on || !this.ac) return;
      const scale = [0, 2, 4, 7, 9, 12, 14, 16];
      const t = this.ac.currentTime;
      const n = 1 + ((Math.random() * 2) | 0);
      for (let k = 0; k < n; k++) {
        const st = scale[(Math.random() * scale.length) | 0];
        this.bell(392 * Math.pow(2, st / 12), t + k * 0.35, 0.026 + Math.random() * 0.018, 3.4);
      }
    },
    pageTurn() {
      if (!this.on || !this.ac) return;
      const ac = this.ac;
      const src = ac.createBufferSource();
      src.buffer = this.noise();
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 0.7;
      const g = ac.createGain();
      const t = ac.currentTime;
      bp.frequency.setValueAtTime(420, t);
      bp.frequency.exponentialRampToValueAtTime(2300, t + 0.3);
      bp.frequency.exponentialRampToValueAtTime(480, t + 0.68);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.17, t + 0.13);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.72);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.dry);
      src.start(t);
      src.stop(t + 0.8);
    },
    open() {
      if (!this.on || !this.ac) return;
      const ac = this.ac;
      const t = ac.currentTime;
      const o = ac.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(73.4, t);
      o.frequency.exponentialRampToValueAtTime(146.8, t + 1.3);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.2, t + 0.35);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.9);
      o.connect(g);
      g.connect(this.dry);
      o.start(t);
      o.stop(t + 2.0);
      const notes = [0, 4, 7, 12, 16, 19, 24];
      notes.forEach((st, i) => this.bell(261.63 * Math.pow(2, st / 12), t + 0.35 + i * 0.125, 0.075, 3.4));
      this.pageTurn();
    },
    burst() {
      if (!this.on || !this.ac) return;
      const t = this.ac.currentTime;
      const notes = [0, 4, 7, 12, 16, 19, 24, 28, 31, 36];
      notes.forEach((st, i) => this.bell(392 * Math.pow(2, st / 12), t + i * 0.075, 0.07, 3.2));
    },
    toggle() {
      this.on = !this.on;
      if (this.ac) this.master.gain.setTargetAtTime(this.on ? 0.34 : 0, this.ac.currentTime, 0.15);
      return this.on;
    },
  };

  /* ============================================================= PAGE MARKUP */
  const coverUI =
    `<div class="cover-ui">` +
    `<p class="cover-kicker">せかいいち ながい おはなし</p>` +
    `<h1 class="cover-title"><span class="ct1">138億年の</span><span class="ct2">とびら</span></h1>` +
    `<p class="cover-en">13.8 BILLION YEARS · A PICTURE BOOK</p>` +
    `<div class="cover-hint"><i class="pulse-dot"></i><span>ページを めくって はじめる</span></div>` +
    `</div>`;

  const bookplateUI =
    `<div class="bookplate">` +
    `<div class="bp-star">✦</div>` +
    `<p class="bp-small">この ほんは</p>` +
    `<p class="bp-line"></p>` +
    `<p class="bp-small">の ものです</p>` +
    `<div class="bp-orn"><i></i><span>✦</span><i></i></div>` +
    `<p class="bp-title">138億年の とびら</p>` +
    `<p class="bp-sub">ビッグバンから いままで</p>` +
    `</div>` +
    `<div class="endpaper-hint">ページを めくると、じかんが はじまるよ</div>`;

  const endQuoteUI =
    `<div class="endpaper-quote">` +
    `<div class="eq-star">✦</div>` +
    `<p class="eq-main">138億年は、<br>いまも つづいている。</p>` +
    `<div class="bp-orn"><i></i><span>✦</span><i></i></div>` +
    `<p class="eq-end">— おわり —</p>` +
    `<p class="eq-small">また ページを めくれば、いつでも はじめに もどれるよ。</p>` +
    `</div>` +
    `<button class="back-to-start" type="button">✧ はじめから もういちど</button>`;

  const titleUI =
    `<div class="title-ui">` +
    `<p class="title-kicker">せかいいち ながい おはなし</p>` +
    `<h1 class="title-main"><span class="tm1">138億年の</span><span class="tm2">とびら</span></h1>` +
    `<p class="title-sub">13.8 BILLION YEARS · A PICTURE BOOK</p>` +
    `<div class="title-hint"><span class="th-star">✦</span><span>ページを めくって、じかんの たびへ</span><span class="th-arrow">›</span></div>` +
    `</div>`;

  function plateHTML(sc) {
    return (
      `<div class="plate ${sc.side}">` +
      `<div class="plate-head"><span class="plate-era">${sc.era}</span><span class="plate-time">${sc.time}</span></div>` +
      `<h2 class="plate-title">${sc.title}</h2>` +
      `<div class="plate-rule"><i></i></div>` +
      `<p class="plate-text">${sc.text}</p>` +
      `</div>`
    );
  }

  function endingPlateHTML(sc) {
    return (
      `<div class="plate right ending">` +
      `<div class="plate-head"><span class="plate-era">${sc.era}</span><span class="plate-time">${sc.time}</span></div>` +
      `<h2 class="plate-title">${sc.title}</h2>` +
      `<div class="plate-rule"><i></i></div>` +
      `<p class="plate-text">${sc.text}</p>` +
      `<p class="plate-extra">${sc.extra}</p>` +
      `<p class="wish-tip"><span>✦</span> ほしに ふれてみて</p>` +
      `</div>` +
      `<button class="wish-star" type="button" aria-label="ほしに ふれて、138億年の つづきを みる"><span class="ws-ring"></span></button>`
    );
  }

  /* ============================================================ PAGE CACHE */
  const END = N; // "cur === END" is the closing endpaper after the last leaf
  function leftKeyFor(spread) {
    if (spread === 0) return 'endpaper';
    if (spread >= N) return 'quote';
    return 'L' + spread;
  }
  function rightKeyFor(spread) {
    if (spread >= N) return 'backcover';
    return 'R' + spread;
  }

  const backcoverUI =
    `<div class="backcover-ui">` +
    `<div class="bc-star">✦</div>` +
    `<p class="bc-thanks">おはなしを よんでくれて、ありがとう</p>` +
    `<p class="bc-title">138億年の とびら</p>` +
    `<div class="bp-orn"><i></i><span>✦</span><i></i></div>` +
    `<p class="bc-small">この おはなしは、いまも つづいている。</p>` +
    `</div>`;

  function ensurePage(key) {
    if (pages.has(key)) return pages.get(key);
    const el = document.createElement('div');
    el.className = 'page';
    const bg = document.createElement('canvas');
    bg.width = PW; bg.height = PH; bg.className = 'bg';
    const fx = document.createElement('canvas');
    fx.width = PW; fx.height = PH; fx.className = 'fx';
    el.appendChild(bg);
    el.appendChild(fx);
    const bctx = bg.getContext('2d');
    let scene = null, spec, half = 'left';
    try {
      if (key === 'cover') {
        spec = { type: 'cover' };
        el.classList.add('cover');
        B.art.cover(bctx);
      } else if (key === 'endpaper') {
        spec = { type: 'endpaper', alt: false };
        el.classList.add('left');
        B.art.endpaper(bctx, 404);
      } else if (key === 'quote') {
        spec = { type: 'endpaper', alt: true };
        el.classList.add('left');
        B.art.endpaper(bctx, 909);
      } else if (key === 'backcover') {
        spec = { type: 'backcover' };
        el.classList.add('right');
        B.art.backcover(bctx);
      } else {
        half = key[0] === 'L' ? 'left' : 'right';
        const idx = parseInt(key.slice(1), 10);
        scene = SCENES[idx];
        spec = { type: 'spread', idx, half };
        el.classList.add(half);
        bctx.save();
        if (half === 'right') bctx.translate(-PW, 0);
        scene.draw(bctx);
        bctx.restore();
      }
    } catch (err) {
      console.error('draw failed for', key, err);
      bctx.fillStyle = '#101030';
      bctx.fillRect(0, 0, PW, PH);
    }
    const shade = document.createElement('div');
    shade.className = 'shade ' + (spec.type === 'spread' ? half : spec.type === 'cover' ? 'cover' : key === 'backcover' ? 'right' : 'left');
    const sheen = document.createElement('div');
    sheen.className = 'sheen';
    el.appendChild(shade);
    el.appendChild(sheen);

    // DOM lettering overlays
    if (spec.type === 'cover') {
      const ui = document.createElement('div');
      ui.innerHTML = coverUI;
      el.appendChild(ui.firstElementChild);
    } else if (spec.type === 'backcover') {
      const ui = document.createElement('div');
      ui.innerHTML = backcoverUI;
      el.appendChild(ui.firstElementChild);
    } else if (spec.type === 'endpaper') {
      const ui = document.createElement('div');
      ui.innerHTML = spec.alt ? endQuoteUI : bookplateUI;
      while (ui.firstChild) el.appendChild(ui.firstChild);
      if (spec.alt) {
        const btn = el.querySelector('.back-to-start');
        if (btn) btn.addEventListener('click', (e) => { e.stopPropagation(); goTo(0); });
      }
    } else if (spec.idx === 0) {
      if (half === 'right') {
        const ui = document.createElement('div');
        ui.innerHTML = titleUI;
        el.appendChild(ui.firstElementChild);
      }
    } else if (spec.idx === N - 1) {
      if (half === 'right') {
        const ui = document.createElement('div');
        ui.innerHTML = endingPlateHTML(scene);
        while (ui.firstChild) el.appendChild(ui.firstChild);
        const hs = el.querySelector('.wish-star');
        if (hs) hs.addEventListener('click', (e) => { e.stopPropagation(); lightStar(el); });
      }
    } else if (scene.side === half) {
      const ui = document.createElement('div');
      ui.innerHTML = plateHTML(scene);
      el.appendChild(ui.firstElementChild);
    }

    const page = { key, el, bg, fx, bctx, fctx: fx.getContext('2d'), scene, spec, half, sheen };
    pages.set(key, page);
    pageByEl.set(el, page);
    return page;
  }

  /* ========================================================== STAGE HELPERS */
  function setLeafSheen(s) {
    [leafFront, leafBack].forEach((face) => {
      const sh = face.querySelector('.sheen');
      if (sh) sh.style.opacity = (s * 0.62).toFixed(3);
    });
  }

  /* Rotation with a gentle push-back + shrink so the lifted page stays within the book. */
  function leafTransform(deg, s) {
    const dz = (75 * s).toFixed(1);
    const sc = (1 - 0.055 * s).toFixed(3);
    return `rotateY(${deg}deg) translateZ(-${dz}px) scale(${sc})`;
  }

  function hideLeaf() {
    flipLeaf.style.display = 'none';
    flipLeaf.classList.remove('turning');
    flipLeaf.style.transform = leafTransform(0, 0);
    leafFront.replaceChildren();
    leafBack.replaceChildren();
    setLeafSheen(0);
    turnShadow.style.opacity = 0;
    turnShadow.className = '';
  }

  /* Place the resting spread into the two static slots. */
  function placeStatic(spread) {
    const lp = ensurePage(leftKeyFor(spread));
    const rp = ensurePage(rightKeyFor(spread));
    slotL.replaceChildren(lp.el);
    slotR.replaceChildren(rp.el);
    slotL.style.display = '';
    hideLeaf();
  }

  function placeClosed() {
    const cp = ensurePage('cover');
    slotR.replaceChildren(cp.el);
    slotL.style.display = 'none';
    slotL.replaceChildren();
    hideLeaf();
    bookEl.style.transform = 'translateX(-420px)';
  }

  /*
   * Move the pages that will travel on the flipping leaf into its two faces and
   * make sure the pages underneath are sitting in the static slots.
   * dir 'fwd': leaf k turns from right (spread k) to left (spread k+1).
   * dir 'bwd': leaf k (= cur-1) turns back from left (spread k+1) to right (spread k).
   */
  function prepareFlip(k, dir) {
    if (dir === 'fwd') {
      const front = ensurePage(rightKeyFor(k));
      const back = ensurePage(k + 1 >= N ? 'quote' : 'L' + (k + 1));
      const underRight = ensurePage(rightKeyFor(k + 1));
      const left = ensurePage(leftKeyFor(k));
      leafFront.replaceChildren(front.el);
      leafBack.replaceChildren(back.el);
      slotL.replaceChildren(left.el);
      slotR.replaceChildren(underRight.el);
      slotL.style.display = '';
      flipLeaf.style.display = 'block';
      flipLeaf.style.transform = leafTransform(0, 0);
    } else {
      const s = k + 1; // spread currently shown
      const front = ensurePage(rightKeyFor(k));
      const back = ensurePage(s >= N ? 'quote' : 'L' + s);
      const underLeft = ensurePage(leftKeyFor(k));
      const right = ensurePage(rightKeyFor(s));
      leafFront.replaceChildren(front.el);
      leafBack.replaceChildren(back.el);
      slotL.replaceChildren(underLeft.el);
      slotR.replaceChildren(right.el);
      slotL.style.display = '';
      flipLeaf.style.display = 'block';
      flipLeaf.style.transform = leafTransform(-180, 0);
    }
    flipLeaf.style.zIndex = 999;
    flipLeaf.classList.add('turning');
    turnShadow.className = 'on ' + dir;
  }

  function restoreLeafTransform(k, dir, deg) {
    const s = Math.sin((Math.abs(deg) / 180) * Math.PI);
    flipLeaf.style.transform = leafTransform(deg, s);
    setLeafSheen(s);
    turnShadow.style.opacity = (s * 0.5).toFixed(3);
  }

  /* =========================================================== PAGE TURNING */
  function openBook() {
    if (state.anim) return;
    if (!state.closed) return;
    Sound.init();
    if (Sound.ac && Sound.ac.state === 'suspended') Sound.ac.resume();
    Sound.open();
    state.closed = false;
    state.anim = { type: 'open' };
    const cover = ensurePage('cover');
    const endpaper = ensurePage('endpaper');
    const title = ensurePage('R0');
    leafFront.replaceChildren(cover.el);
    leafBack.replaceChildren(endpaper.el);
    slotR.replaceChildren(title.el);
    slotL.style.display = 'none';
    flipLeaf.style.display = 'block';
    flipLeaf.style.zIndex = 120;
    flipLeaf.classList.add('turning');
    const t0 = performance.now();
    const dur = 1500;
    updateUI();
    function step(now) {
      const p = B.clamp((now - t0) / dur, 0, 1);
      const e = B.easeInOut(p);
      bookEl.style.transform = `translateX(${B.lerp(-420, 0, e)}px)`;
      const os = Math.sin(p * Math.PI);
      flipLeaf.style.transform = leafTransform(-180 * e, os);
      setLeafSheen(os);
      if (p < 1) {
        requestAnimationFrame(step);
      } else {
        state.cur = 0;
        state.anim = null;
        placeStatic(0);
        updateUI();
        Sound.chime(0);
      }
    }
    requestAnimationFrame(step);
  }

  function flipAnimate(k, from, to, dir, dur) {
    return new Promise((resolve) => {
      state.anim = { type: 'flip', k, dir };
      flipLeaf.style.display = 'block';
      flipLeaf.classList.add('turning');
      flipLeaf.style.zIndex = 999;
      turnShadow.className = 'on ' + dir;
      Sound.pageTurn(dir);
      const t0 = performance.now();
      function step(now) {
        const p = B.clamp((now - t0) / dur, 0, 1);
        const e = B.easeInOut(p);
        const deg = B.lerp(from, to, e);
        const s = Math.sin(p * Math.PI);
        flipLeaf.style.transform = leafTransform(deg, s);
        setLeafSheen(s);
        turnShadow.style.opacity = (s * 0.55).toFixed(3);
        if (p < 1) {
          requestAnimationFrame(step);
        } else {
          state.cur = dir === 'fwd' ? k + 1 : k;
          state.anim = null;
          placeStatic(state.cur);
          updateUI();
          Sound.chime(state.cur);
          resolve();
        }
      }
      requestAnimationFrame(step);
    });
  }

  async function next(fast) {
    if (state.closed) { openBook(); return; }
    if (state.anim || state.cur >= END) return;
    const k = state.cur;
    prepareFlip(k, 'fwd');
    await flipAnimate(k, 0, -180, 'fwd', fast ? 520 : 1150);
  }

  async function prev(fast) {
    if (state.closed || state.anim || state.cur <= 0) return;
    const k = state.cur - 1;
    prepareFlip(k, 'bwd');
    await flipAnimate(k, -180, 0, 'bwd', fast ? 480 : 1050);
  }

  async function goTo(target) {
    target = B.clamp(target, 0, END);
    if (state.closed) { openBook(); return; }
    if (state.anim) return;
    if (target === state.cur) return;
    const diff = Math.abs(target - state.cur);
    if (diff <= 4) {
      const dir = target > state.cur ? 1 : -1;
      while (state.cur !== target) {
        if (dir > 0) await next(true);
        else await prev(true);
      }
    } else {
      flash();
      Sound.pageTurn(target > state.cur ? 'fwd' : 'bwd');
      state.cur = target;
      placeStatic(target);
      updateUI();
      Sound.chime(target);
    }
  }

  function flash() {
    const el = $('#flash');
    el.classList.remove('show');
    void el.offsetWidth;
    el.classList.add('show');
  }

  /* ================================================================ STAR CTA */
  function lightStar(pageEl) {
    const sc = SCENES[N - 1];
    sc._burstAt = performance.now();
    pageEl.classList.add('lit');
    state.lit = true;
    Sound.burst();
    const star = pageEl.querySelector('.wish-star');
    if (star) {
      for (let i = 0; i < 10; i++) {
        const sp = document.createElement('i');
        sp.className = 'ws-burst';
        sp.textContent = '✦';
        const a = (i / 10) * TAU;
        sp.style.setProperty('--dx', Math.cos(a) * (60 + (i % 3) * 26) + 'px');
        sp.style.setProperty('--dy', Math.sin(a) * (60 + (i % 3) * 26) + 'px');
        sp.style.animationDelay = (i * 20) + 'ms';
        star.appendChild(sp);
        setTimeout(() => sp.remove(), 1400);
      }
    }
    const extra = pageEl.querySelector('.plate-extra');
    if (extra) {
      extra.classList.remove('pop');
      void extra.offsetWidth;
      extra.classList.add('pop');
    }
  }

  /* =============================================================== INTERACTION */
  bookEl.addEventListener('click', (e) => {
    if (state.suppressClick) return;
    if (e.target.closest('button')) return;
    if (state.closed) { openBook(); return; }
    if (state.anim) return;
    const rect = bookEl.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / rect.width;
    if (rx > 0.5) next();
    else prev();
  });

  bookEl.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    if (e.target.closest('button')) return;
    if (state.closed || state.anim) return;
    const rect = bookEl.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / rect.width;
    state.pointer = { id: e.pointerId, x: e.clientX, y: e.clientY, side: rx < 0.5 ? 'left' : 'right', pageW: rect.width / 2, moved: false, k: null, dir: null, prog: 0 };
  });

  window.addEventListener('pointermove', (e) => {
    const p = state.pointer;
    if (!p || p.id !== e.pointerId) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    if (!p.moved) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
        let k = null, dir = null;
        if (p.side === 'right' && dx < 0 && state.cur < END) { k = state.cur; dir = 'fwd'; }
        else if (p.side === 'left' && dx > 0 && state.cur > 0) { k = state.cur - 1; dir = 'bwd'; }
        if (k === null || state.anim) { p.cancelled = true; p.moved = true; return; }
        p.moved = true;
        p.k = k;
        p.dir = dir;
        prepareFlip(k, dir);
        state.anim = { type: 'drag', k, dir };
        try { bookEl.setPointerCapture(e.pointerId); } catch (_) {}
      } else if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) {
        p.moved = true;
        p.cancelled = true;
      } else {
        return;
      }
    }
    if (p.cancelled || p.k === null || p.dir === null) return;
    const delta = p.dir === 'fwd' ? -dx : dx;
    const prog = B.clamp(delta / (p.pageW * 0.62), 0, 1);
    p.prog = prog;
    const deg = p.dir === 'fwd' ? -180 * prog : -180 + 180 * prog;
    restoreLeafTransform(p.k, p.dir, deg);
  });

  function endPointer(e) {
    const p = state.pointer;
    if (!p || (e && p.id !== e.pointerId)) return;
    state.pointer = null;
    if (!p.moved) return; // let click handle it
    state.suppressClick = true;
    setTimeout(() => { state.suppressClick = false; }, 80);
    if (p.k === null || p.dir === null) return;
    const k = p.k, dir = p.dir, prog = p.prog || 0;
    const commit = prog > 0.26;
    const from = dir === 'fwd' ? -180 * prog : -180 + 180 * prog;
    let to;
    if (dir === 'fwd') to = commit ? -180 : 0;
    else to = commit ? 0 : -180;
    const dur = Math.max(240, 560 * Math.abs(commit ? 1 - prog : prog));
    state.anim = { type: 'flip', k, dir };
    if (commit) Sound.pageTurn(dir);
    const t0 = performance.now();
    function step(now) {
      const pp = B.clamp((now - t0) / dur, 0, 1);
      const ee = B.easeInOut(pp);
      const deg = B.lerp(from, to, ee);
      restoreLeafTransform(k, dir, deg);
      if (pp < 1) {
        requestAnimationFrame(step);
      } else {
        if (commit) state.cur = dir === 'fwd' ? k + 1 : k;
        state.anim = null;
        placeStatic(state.cur);
        updateUI();
        if (commit) Sound.chime(state.cur);
      }
    }
    requestAnimationFrame(step);
  }
  window.addEventListener('pointerup', endPointer);
  window.addEventListener('pointercancel', endPointer);

  window.addEventListener('keydown', (e) => {
    if (e.target && e.target.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); next(); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); prev(); }
    else if (e.key === 'Home') { e.preventDefault(); if (state.closed) openBook(); else goTo(0); }
    else if (e.key === 'End') { e.preventDefault(); goTo(N - 1); }
  });

  const prevBtn = $('#prevBtn');
  const nextBtn = $('#nextBtn');
  const hintEl = $('#hint');
  const tlEl = $('#timeline');
  const capEl = $('#mobileCaption');
  prevBtn.addEventListener('click', () => prev());
  nextBtn.addEventListener('click', () => next());

  /* ============================================================ CHROME / UI */
  SCENES.forEach((sc, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tl-dot';
    b.dataset.i = i;
    const label = i === 0 ? 'はじめに' : sc.era || sc.title;
    b.dataset.label = label;
    b.setAttribute('aria-label', label);
    b.innerHTML = '<i></i>';
    b.addEventListener('click', () => goTo(i));
    tlEl.appendChild(b);
  });

  function updateMobile() {
    if (!capEl) return;
    if (state.closed) {
      capEl.innerHTML = `<p class="mc-era">はじめに</p><h2>138億年の とびら</h2><p class="mc-text">タップして ほんを ひらこう。ビッグバンから いままで、138億年の たびが はじまるよ。</p>`;
      return;
    }
    if (state.cur >= END) {
      capEl.innerHTML = `<p class="mc-era">おわりに</p><h2>138億年は、いまも つづいている。</h2><p class="mc-text">おはなしを よんでくれて、ありがとう。また ページを めくれば、いつでも はじめに もどれるよ。</p>`;
      return;
    }
    const sc = SCENES[state.cur];
    if (sc.special === 'title') {
      capEl.innerHTML = `<p class="mc-era">はじめに</p><h2>138億年の とびら</h2><p class="mc-text">ページを めくって、じかんの たびへ。ちいさな ひかりと いっしょに、138億年を さかのぼろう。</p>`;
    } else if (sc.special === 'ending') {
      capEl.innerHTML = `<div class="mc-head"><span>${sc.era}</span><span>${sc.time}</span></div><h2>${sc.title}</h2><p class="mc-text">${sc.text}</p><p class="mc-extra">${sc.extra}</p>`;
    } else {
      capEl.innerHTML = `<div class="mc-head"><span>${sc.era}</span><span>${sc.time}</span></div><h2>${sc.title}</h2><p class="mc-text">${sc.text}</p>`;
    }
  }

  function updateUI() {
    document.body.classList.toggle('is-closed', state.closed);
    document.body.classList.toggle('is-open', !state.closed);
    $$('.tl-dot').forEach((b, i) => {
      b.classList.toggle('active', !state.closed && i === state.cur);
      b.classList.toggle('done', !state.closed && i < state.cur);
    });
    prevBtn.disabled = state.closed || state.cur <= 0;
    nextBtn.disabled = state.closed || state.cur >= END;
    if (state.closed) hintEl.textContent = isMobile() ? 'タップして ほんを ひらく' : 'ほんを クリックして ひらく';
    else if (state.cur >= END) hintEl.textContent = 'おわり — もういちど はじめから よむこともできます';
    else hintEl.textContent = isMobile() ? 'タップ / スワイプで ページを めくる' : 'クリック / ドラッグ / ← → キーで ページを めくる';
    if (!state.closed) {
      if (state.cur < END) {
        Sound.setMood(state.cur);
        const sc = SCENES[state.cur];
        document.title = `${sc.title} — 138億年の とびら`;
      } else {
        document.title = 'おわりに — 138億年の とびら';
      }
    }
    document.body.classList.toggle('is-end', !state.closed && state.cur >= END);
    document.body.dataset.spread = state.closed ? 'closed' : String(state.cur);
    updateMobile();
  }

  const soundBtn = $('#soundBtn');
  soundBtn.addEventListener('click', () => {
    const on = Sound.toggle();
    soundBtn.classList.toggle('muted', !on);
    soundBtn.setAttribute('aria-pressed', String(on));
    soundBtn.querySelector('.chip-label').textContent = on ? 'おと オン' : 'おと オフ';
    soundBtn.querySelector('.chip-icon').textContent = on ? '♪' : '×';
  });

  /* ================================================================ BACKDROP */
  const bd = $('#backdrop');
  const bctx = bd.getContext('2d');
  let bdStars = [], bdDust = [];
  function resizeBackdrop() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    bd.width = Math.floor(innerWidth * dpr);
    bd.height = Math.floor(innerHeight * dpr);
    bd.style.width = innerWidth + 'px';
    bd.style.height = innerHeight + 'px';
    const rnd = B.rng(9911);
    bdStars = [];
    for (let i = 0; i < 190; i++) {
      bdStars.push({ x: rnd(), y: rnd(), r: (0.4 + Math.pow(rnd(), 2.2) * 1.7) * dpr, ph: rnd() * TAU, sp: 0.25 + rnd() * 1.1, c: ['#ffffff', '#ffe6c0', '#cfe0ff', '#ffd6e8'][i % 4] });
    }
    bdDust = [];
    for (let i = 0; i < 16; i++) {
      bdDust.push({ x: rnd(), y: rnd(), ph: rnd() * TAU, sp: 0.015 + rnd() * 0.03, r: (1.5 + rnd() * 2.4) * dpr, sway: 0.02 + rnd() * 0.04 });
    }
    bd._dpr = dpr;
  }
  function drawBackdrop(t) {
    const W = bd.width, H = bd.height;
    bctx.clearRect(0, 0, W, H);
    for (const s of bdStars) {
      const tw = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * s.sp + s.ph));
      bctx.globalAlpha = tw * 0.8;
      bctx.fillStyle = s.c;
      bctx.beginPath();
      bctx.arc(s.x * W, s.y * H, s.r, 0, TAU);
      bctx.fill();
    }
    bctx.globalAlpha = 1;
    for (const d of bdDust) {
      const x = ((d.x + Math.sin(t * 0.17 + d.ph) * d.sway) % 1 + 1) % 1 * W;
      const y = (((d.y - t * d.sp * 0.1) % 1) + 1) % 1 * H;
      B.glow(bctx, x, y, d.r * 7, '#ffd89a', 0.32);
      B.dot(bctx, x, y, d.r * 0.7, '#fff3d6', 0.8);
    }
  }

  /* ================================================================= FX LOOP */
  function activePages() {
    const list = [];
    const add = (el) => {
      if (!el) return;
      const p = pageByEl.get(el);
      if (p && p.scene && typeof p.scene.fx === 'function' && !list.includes(p)) list.push(p);
    };
    if (slotL.style.display !== 'none') add(slotL.firstElementChild);
    add(slotR.firstElementChild);
    add(leafFront.firstElementChild);
    add(leafBack.firstElementChild);
    return list;
  }

  function drawActiveFx(t) {
    const list = activePages();
    for (const p of list) {
      const c = p.fctx;
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, PW, PH);
      if (p.half === 'right') c.translate(-PW, 0);
      try {
        p.scene.fx.call(p.scene, c, t, t);
      } catch (err) {
        if (!p._err) { console.error('fx failed for', p.key, err); p._err = true; }
      }
      c.restore();
    }
  }

  /* ============================================================== CURSOR AURA */
  const aura = $('#cursorAura');
  const auraPos = { x: innerWidth / 2, y: innerHeight / 2, tx: innerWidth / 2, ty: innerHeight / 2, on: false };
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    auraPos.tx = e.clientX;
    auraPos.ty = e.clientY;
    if (!auraPos.on) { auraPos.on = true; aura.classList.add('on'); auraPos.x = e.clientX; auraPos.y = e.clientY; }
  });
  function updateAura() {
    if (!auraPos.on) return;
    auraPos.x += (auraPos.tx - auraPos.x) * 0.16;
    auraPos.y += (auraPos.ty - auraPos.y) * 0.16;
    aura.style.transform = `translate(${auraPos.x}px, ${auraPos.y}px)`;
  }

  /* ================================================================ STAGE FIT */
  function fitStage() {
    const mobile = isMobile();
    const cw = wrapEl.clientWidth, ch = wrapEl.clientHeight;
    const padX = mobile ? 8 : 24, padY = mobile ? 8 : 16;
    const availW = Math.max(100, cw - padX), availH = Math.max(100, ch - padY);
    const sc = Math.min(availW / SW, availH / SH);
    stageEl.style.transform = `translate(-50%, -50%) scale(${Math.max(0.1, sc)})`;
  }

  /* ================================================================ MAIN LOOP */
  let lastTick = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    if (now - lastTick < 30) return;
    lastTick = now;
    const t = now / 1000;
    drawBackdrop(t);
    drawActiveFx(t);
    updateAura();
  }

  /* ==================================================================== INIT */
  function init() {
    resizeBackdrop();
    fitStage();
    placeClosed();
    // warm the pages needed for the first turn
    ensurePage('R0');
    ensurePage('backcover');
    ensurePage('L1');
    ensurePage('R1');
    updateUI();
    requestAnimationFrame(loop);

    // idle preload of everything else
    const keys = ['endpaper', 'R17', 'L17', 'quote', 'L2', 'R2', 'L3', 'R3', 'L4', 'R4', 'L5', 'R5', 'L6', 'R6', 'L7', 'R7', 'L8', 'R8', 'L9', 'R9', 'L10', 'R10', 'L11', 'R11', 'L12', 'R12', 'L13', 'R13', 'L14', 'R14', 'L15', 'R15', 'L16', 'R16'];
    function idle() {
      if (!keys.length) return;
      ensurePage(keys.shift());
      if (window.requestIdleCallback) requestIdleCallback(idle, { timeout: 300 });
      else setTimeout(idle, 80);
    }
    setTimeout(() => {
      if (window.requestIdleCallback) requestIdleCallback(idle, { timeout: 400 });
      else idle();
    }, 900);

    let rzTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(rzTimer);
      rzTimer = setTimeout(() => { resizeBackdrop(); fitStage(); updateUI(); }, 80);
    });
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(() => fitStage());
      ro.observe(wrapEl);
    }
  }

  window.BookApp = {
    state, next, prev, goTo, openBook,
    get pages() { return pages; },
    Sound,
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
