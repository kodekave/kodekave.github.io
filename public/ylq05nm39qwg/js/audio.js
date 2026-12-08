/* audio.js: a small generative score. Starts only after a click. Pad, music-box notes, sea, wind, crickets. */
(function () {
  'use strict';
  const SB = window.SB, M = Math;
  const AU = (SB.audio = { on: false, enabled: true });
  let ac = null, master, padBus, noteBus, delay, seaG, windG, cricketG, swellG, noteT = 0, chordIdx = -1, osc = [], birdT = 0, cawT = 2;

  /* chords by time-of-day index: night, dawn, day, golden, dusk */
  const CHORDS = {
    2: [110.0, 164.81, 220.0, 329.63, 493.88],      /* Am9 */
    3: [87.31, 130.81, 220.0, 261.63, 392.0],       /* Fmaj7 */
    4: [98.0, 146.83, 196.0, 329.63, 493.88],       /* G / Em */
    0: [130.81, 196.0, 261.63, 329.63, 493.88],     /* Cmaj7 */
    1: [110.0, 164.81, 220.0, 261.63, 392.0]        /* Am */
  };
  const SCALE = [0, 2, 4, 7, 9];
  const midi = (n) => 440 * M.pow(2, (n - 69) / 12);

  function noise(len) {
    const b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = b.getChannelData(0);
    let l = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; l = (l + 0.02 * w) / 1.02; d[i] = w * 0.5 + l * 3.2; }
    return b;
  }

  AU.start = () => {
    if (AU.on) { if (ac && ac.state === 'suspended') ac.resume(); return; }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    ac = new Ctx();
    AU.on = true;
    master = ac.createGain(); master.gain.value = AU.enabled ? 0.0 : 0;
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
    master.connect(comp); comp.connect(ac.destination);
    master.gain.setTargetAtTime(AU.enabled ? 0.8 : 0, ac.currentTime, 1.5);
    delay = ac.createDelay(2); delay.delayTime.value = 0.46;
    const fb = ac.createGain(); fb.gain.value = 0.38; delay.connect(fb); fb.connect(delay);
    const dlp = ac.createBiquadFilter(); dlp.type = 'lowpass'; dlp.frequency.value = 2400; delay.connect(dlp); dlp.connect(master);
    padBus = ac.createGain(); padBus.gain.value = 0.2;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = 0.4;
    padBus.connect(lp); lp.connect(master);
    noteBus = ac.createGain(); noteBus.gain.value = 0.34; noteBus.connect(master); noteBus.connect(delay);
    for (let i = 0; i < 5; i++) {
      for (const dt of [-6, 5]) {
        const o = ac.createOscillator(); o.type = 'triangle'; o.frequency.value = 110; o.detune.value = dt;
        const g = ac.createGain(); g.gain.value = 0.14 / 2;
        o.connect(g); g.connect(padBus); o.start(); osc.push({ o, i });
      }
    }
    const lfo = ac.createOscillator(); lfo.frequency.value = 0.07; const lg = ac.createGain(); lg.gain.value = 260; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
    const nb = noise(4);
    const mkNoise = (type, f, q, g0) => {
      const s = ac.createBufferSource(); s.buffer = nb; s.loop = true;
      const f1 = ac.createBiquadFilter(); f1.type = type; f1.frequency.value = f; f1.Q.value = q;
      const g = ac.createGain(); g.gain.value = g0; s.connect(f1); f1.connect(g); g.connect(master); s.start(0, M.random() * 3); return g;
    };
    seaG = mkNoise('lowpass', 520, 0.6, 0);
    windG = mkNoise('bandpass', 900, 0.5, 0);
    const sl = ac.createOscillator(); sl.frequency.value = 0.11; const sg = ac.createGain(); sg.gain.value = 0.05; sl.connect(sg); sg.connect(seaG.gain); sl.start();
    cricketG = ac.createGain(); cricketG.gain.value = 0; cricketG.connect(master);
    for (const f of [4300, 4620]) {
      const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = f;
      const am = ac.createGain(); am.gain.value = 0;
      const lf = ac.createOscillator(); lf.type = 'square'; lf.frequency.value = f === 4300 ? 7.2 : 6.1;
      const lgn = ac.createGain(); lgn.gain.value = 0.012; lf.connect(lgn); lgn.connect(am.gain);
      o.connect(am); am.connect(cricketG); o.start(); lf.start();
    }
    swellG = ac.createGain(); swellG.gain.value = 0; swellG.connect(master);
  };

  AU.setEnabled = (on) => {
    AU.enabled = on;
    if (ac && master) master.gain.setTargetAtTime(on ? 0.8 : 0, ac.currentTime, 0.3);
  };
  AU.pause = (p) => { if (!ac) return; if (p) ac.suspend(); else ac.resume(); };

  function pluck(freq, vel, dur) {
    const t = ac.currentTime;
    for (const [m, a] of [[1, 1], [2, 0.28], [3.01, 0.08]]) {
      const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = freq * m;
      const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel * a, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      o.connect(g); g.connect(noteBus); o.start(t); o.stop(t + dur + 0.1);
    }
  }
  function chirp() {
    const t = ac.currentTime, o = ac.createOscillator(); o.type = 'sine';
    const f = 2400 + M.random() * 1400; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.5, t + 0.07); o.frequency.exponentialRampToValueAtTime(f * 1.1, t + 0.14);
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.18);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.22);
  }

  function caw() {
    const t = ac.currentTime, o = ac.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(540, t); o.frequency.exponentialRampToValueAtTime(300, t + 0.22);
    const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 1.2;
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.03, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.26);
    o.connect(f); f.connect(g); g.connect(master); o.start(t); o.stop(t + 0.3);
  }

  /* called every frame. info: v, T (time of day), dt */
  AU.update = (v, T, dt, flags) => {
    if (!AU.on || !ac || ac.state !== 'running') return;
    const now = ac.currentTime;
    const q = ((T.i % 5) + 5) % 5, ci = M.round(q) % 5;
    if (ci !== chordIdx) {
      chordIdx = ci;
      const ch = CHORDS[ci];
      for (const o of osc) o.o.frequency.setTargetAtTime(ch[o.i], now, 1.6);
    }
    const flight = flags.flight, hill = flags.hill, harbor = flags.harbor, wipe = flags.wipe;
    seaG.gain.setTargetAtTime(flight ? 0.012 : hill ? 0.075 : harbor ? 0.026 : 0.04, now, 0.8);
    windG.gain.setTargetAtTime(flight ? 0.12 + 0.05 * M.sin(now * 0.7) : harbor ? 0.034 : hill ? 0.015 : 0.04 + 0.03 * wipe, now, 0.6);
    const nightHill = (hill && T.stars > 0.5) ? 1 : 0;
    cricketG.gain.setTargetAtTime(nightHill * 0.5, now, 1.2);
    padBus.gain.setTargetAtTime(flags.hug ? 0.32 : flags.quiet ? 0.12 : 0.2, now, 1.2);
    noteT -= dt;
    const dens = flags.hug ? 0.38 : flags.quiet ? 3.2 : flight ? 1.7 : 1.5;
    if (noteT <= 0) {
      noteT = dens * (0.7 + M.random() * 0.9);
      const base = flags.hug ? 72 : 60;
      const n = base + SCALE[(M.random() * 5) | 0] + (M.random() < 0.3 ? 12 : 0);
      pluck(midi(n), flags.hug ? 0.18 : 0.12, flags.hug ? 2.4 : 3.4);
    }
    if (harbor) { cawT -= dt; if (cawT <= 0) { cawT = 3 + M.random() * 5; caw(); setTimeout(() => { try { caw(); } catch (e) { /* context gone */ } }, 330); } }
    if (T.stars < 0.5 && T.i > 2.4 && T.i < 4.6 && hill) { birdT -= dt; if (birdT <= 0) { birdT = 0.9 + M.random() * 2.2; chirp(); } }
  };
})();
