/*
 * SeikuAudio — a small generative soundscape.
 * A quiet drone of open fifths, a two-voice "whale song" that glides through
 * slow contours while the pointer is held, and glass-like bell pings for the
 * rings that leave the whale. Everything is synthesised; no audio files.
 */
(function (global) {
  'use strict';

  var SCALE = [587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98];

  function SeikuAudio() {
    this.ctx = null;
    this.on = true;
    this.holding = false;
    this.voice = null;
    this.phraseTimer = 0;
    this.phraseIndex = 0;
    this.pingStep = 0;
  }

  SeikuAudio.prototype.supported = function () {
    return !!(global.AudioContext || global.webkitAudioContext);
  };

  SeikuAudio.prototype.unlock = function () {
    if (!this.supported()) return;
    if (!this.ctx) this._build();
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  };

  SeikuAudio.prototype._build = function () {
    var AC = global.AudioContext || global.webkitAudioContext;
    var ctx = (this.ctx = new AC());
    var t = ctx.currentTime;

    var master = (this.master = ctx.createGain());
    master.gain.value = 0;
    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -20;
    comp.knee.value = 28;
    comp.ratio.value = 3;
    comp.attack.value = 0.03;
    comp.release.value = 0.5;
    comp.connect(master);
    master.connect(ctx.destination);
    this.bus = comp;
    master.gain.setTargetAtTime(this.on ? 0.85 : 0, t, 1.4);

    // A long, dark hall built from decaying noise.
    var len = Math.floor(ctx.sampleRate * 3.8);
    var ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (var ch = 0; ch < 2; ch++) {
      var d = ir.getChannelData(ch);
      var lp = 0;
      for (var i = 0; i < len; i++) {
        var x = Math.random() * 2 - 1;
        lp += (x - lp) * 0.3;
        var e = Math.pow(1 - i / len, 2.6);
        d[i] = lp * e * (ch ? 0.94 : 1);
      }
    }
    var conv = (this.reverb = ctx.createConvolver());
    conv.buffer = ir;
    var wet = ctx.createGain();
    wet.gain.value = 0.62;
    conv.connect(wet);
    wet.connect(comp);

    var dry = (this.dry = ctx.createGain());
    dry.gain.value = 0.62;
    dry.connect(comp);

    this._buildPad(t);
    this._buildVoice(t);
  };

  SeikuAudio.prototype._buildPad = function (t) {
    var ctx = this.ctx;
    var padGain = (this.padGain = ctx.createGain());
    padGain.gain.value = 0;
    padGain.connect(this.dry);
    padGain.connect(this.reverb);

    var lp = (this.padFilter = ctx.createBiquadFilter());
    lp.type = 'lowpass';
    lp.frequency.value = 300;
    lp.Q.value = 0.6;
    lp.connect(padGain);

    var freqs = [55.0, 82.41, 110.0, 130.81, 164.81, 220.0, 329.63];
    var amps = [0.3, 0.22, 0.2, 0.14, 0.1, 0.07, 0.035];
    for (var i = 0; i < freqs.length; i++) {
      for (var k = 0; k < 2; k++) {
        var o = ctx.createOscillator();
        o.type = i < 2 ? 'sine' : 'triangle';
        o.frequency.value = freqs[i];
        o.detune.value = (k ? 5 : -4) + (Math.random() * 4 - 2);
        var g = ctx.createGain();
        g.gain.value = amps[i] * (k ? 0.42 : 0.52);
        var lfo = ctx.createOscillator();
        lfo.frequency.value = 0.03 + Math.random() * 0.05;
        var lg = ctx.createGain();
        lg.gain.value = amps[i] * 0.24;
        lfo.connect(lg);
        lg.connect(g.gain);
        lfo.start(t);
        o.connect(g);
        g.connect(lp);
        o.start(t);
      }
    }

    var flfo = ctx.createOscillator();
    flfo.frequency.value = 0.019;
    var fg = ctx.createGain();
    fg.gain.value = 130;
    flfo.connect(fg);
    fg.connect(lp.frequency);
    flfo.start(t);

    padGain.gain.setTargetAtTime(0.2, t + 0.4, 3.2);
  };

  SeikuAudio.prototype._buildVoice = function (t) {
    var ctx = this.ctx;

    var bus = (this.voiceGain = ctx.createGain());
    bus.gain.value = 0;

    var lp = (this.voiceFilter = ctx.createBiquadFilter());
    lp.type = 'lowpass';
    lp.frequency.value = 1300;
    lp.Q.value = 1.4;

    var post = ctx.createGain();
    post.gain.value = 1;
    lp.connect(post);
    post.connect(this.dry);
    var send = ctx.createGain();
    send.gain.value = 1.05;
    post.connect(send);
    send.connect(this.reverb);

    var oscs = [];
    var specs = [
      ['sine', 0.62, 1, 4.4],
      ['sine', 0.3, 0.5, 3.6],
      ['triangle', 0.11, 2, 5.2]
    ];
    for (var i = 0; i < specs.length; i++) {
      var o = ctx.createOscillator();
      o.type = specs[i][0];
      o.frequency.value = 110 * specs[i][2];
      var g = ctx.createGain();
      g.gain.value = specs[i][1];
      o.connect(g);
      g.connect(lp);
      var lfo = ctx.createOscillator();
      lfo.frequency.value = specs[i][3] + Math.random() * 0.6;
      var lg = ctx.createGain();
      lg.gain.value = 7;
      lfo.connect(lg);
      lg.connect(o.detune);
      lfo.start(t);
      o.start(t);
      oscs.push({ osc: o, mul: specs[i][2] });
    }

    // Breathy band of noise: the "water" around the voice.
    var nlen = Math.floor(ctx.sampleRate * 2);
    var nb = ctx.createBuffer(1, nlen, ctx.sampleRate);
    var nd = nb.getChannelData(0);
    for (var j = 0; j < nlen; j++) nd[j] = Math.random() * 2 - 1;
    var ns = ctx.createBufferSource();
    ns.buffer = nb;
    ns.loop = true;
    var nf = ctx.createBiquadFilter();
    nf.type = 'bandpass';
    nf.frequency.value = 440;
    nf.Q.value = 1.8;
    var ng = (this.breathGain = ctx.createGain());
    ng.gain.value = 0;
    ns.connect(nf);
    nf.connect(ng);
    ng.connect(lp);
    ns.start(t);

    this.voice = { bus: bus, filter: lp, oscs: oscs };
  };

  SeikuAudio.prototype.press = function () {
    this.unlock();
    if (!this.ctx) return;
    var self = this;
    this.holding = true;
    this.phraseIndex = 0;
    var t = this.ctx.currentTime;
    var v = this.voice;
    v.bus.gain.cancelScheduledValues(t);
    v.bus.gain.setTargetAtTime(0.52, t, 0.3);
    this.breathGain.gain.cancelScheduledValues(t);
    this.breathGain.gain.setTargetAtTime(0.05, t, 0.5);
    v.filter.frequency.cancelScheduledValues(t);
    v.filter.frequency.setTargetAtTime(1500, t, 0.6);
    this._phrase(true);
    clearInterval(this.phraseTimer);
    this.phraseTimer = setInterval(function () {
      if (self.holding) self._phrase(false);
      else clearInterval(self.phraseTimer);
    }, 3000);
  };

  var ROOTS = [146.83, 164.81, 130.81, 174.61, 123.47, 196.0, 146.83];
  var CONTOURS = [
    [[1.0, 0.0, 0.6], [2.0, 0.5, 1.0], [1.5, 1.35, 0.8], [2.25, 2.05, 0.9]],
    [[1.0, 0.0, 0.45], [1.5, 0.5, 0.9], [2.0, 1.25, 0.7], [1.25, 1.95, 1.0]],
    [[1.2, 0.0, 0.55], [1.8, 0.55, 1.1], [1.5, 1.5, 0.7], [2.4, 2.15, 0.8]],
    [[1.0, 0.0, 0.5], [1.35, 0.55, 0.8], [2.1, 1.35, 0.9], [1.0, 2.1, 0.9]]
  ];

  SeikuAudio.prototype._phrase = function (first) {
    if (!this.ctx || !this.voice) return;
    var ctx = this.ctx;
    var t = ctx.currentTime + 0.02;
    var base = ROOTS[this.phraseIndex % ROOTS.length];
    this.phraseIndex++;
    var contour = CONTOURS[Math.floor(Math.random() * CONTOURS.length)];
    var v = this.voice;

    for (var i = 0; i < v.oscs.length; i++) {
      var o = v.oscs[i].osc;
      var mul = v.oscs[i].mul;
      var f = o.frequency;
      var cur = f.value;
      f.cancelScheduledValues(t);
      f.setValueAtTime(cur, t);
      var lead = first ? base * 0.72 : base;
      f.exponentialRampToValueAtTime(Math.max(20, lead * mul), t + (first ? 0.55 : 0.4));
      for (var k = 0; k < contour.length; k++) {
        var step = contour[k];
        f.exponentialRampToValueAtTime(Math.max(20, base * step[0] * mul), t + step[1] + step[2]);
      }
      // Gentle breathing between phrases so the voice never sits perfectly still.
      f.setTargetAtTime(base * contour[0][0] * mul, t + 2.6, 0.45);
    }
    var lp = v.filter.frequency;
    lp.cancelScheduledValues(t);
    lp.setTargetAtTime(900 + Math.random() * 1100, t, 1.0);
  };

  SeikuAudio.prototype.release = function () {
    this.holding = false;
    clearInterval(this.phraseTimer);
    if (!this.ctx || !this.voice) return;
    var t = this.ctx.currentTime + 0.02;
    var v = this.voice;
    v.bus.gain.cancelScheduledValues(t);
    v.bus.gain.setTargetAtTime(0, t, 0.4);
    this.breathGain.gain.cancelScheduledValues(t);
    this.breathGain.gain.setTargetAtTime(0, t, 0.3);
    for (var i = 0; i < v.oscs.length; i++) {
      var f = v.oscs[i].osc.frequency;
      var cur = f.value;
      f.cancelScheduledValues(t);
      f.setValueAtTime(cur, t);
      f.exponentialRampToValueAtTime(Math.max(24, cur * 0.7), t + 1.7);
    }
  };

  // A small glass bell for each ripple. High, thin, mostly reverb.
  SeikuAudio.prototype.ping = function (strength) {
    if (!this.ctx || !this.on) return;
    var ctx = this.ctx;
    var t = ctx.currentTime + 0.01;
    var idx = (this.pingStep * 3 + 1) % SCALE.length;
    this.pingStep++;
    var f = SCALE[idx] * (Math.random() < 0.25 ? 0.5 : 1);
    var s = strength || 1;
    for (var h = 0; h < 2; h++) {
      var o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f * (h ? 2.76 : 1);
      var g = ctx.createGain();
      var peak = (h ? 0.018 : 0.075) * (0.7 + 0.3 * s);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(peak, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (h ? 1.1 : 2.8));
      o.connect(g);
      g.connect(this.dry);
      var sg = ctx.createGain();
      sg.gain.value = 1.1;
      g.connect(sg);
      sg.connect(this.reverb);
      o.start(t);
      o.stop(t + 3.0);
    }
  };

  SeikuAudio.prototype.lowPulse = function () {
    if (!this.ctx || !this.on) return;
    var ctx = this.ctx;
    var t = ctx.currentTime + 0.01;
    var o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(92, t);
    o.frequency.exponentialRampToValueAtTime(46, t + 1.4);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.16, t + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
    o.connect(g);
    g.connect(this.dry);
    var sg = ctx.createGain();
    sg.gain.value = 0.5;
    g.connect(sg);
    sg.connect(this.reverb);
    o.start(t);
    o.stop(t + 2.3);
  };

  SeikuAudio.prototype.toggle = function () {
    this.unlock();
    this.on = !this.on;
    if (this.ctx) this.master.gain.setTargetAtTime(this.on ? 0.85 : 0, this.ctx.currentTime, 0.22);
    return this.on;
  };

  global.SeikuAudio = SeikuAudio;
})(window);
