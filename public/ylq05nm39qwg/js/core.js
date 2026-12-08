/* core.js: math, colour, noise, keyframes, time-of-day palettes */
(function () {
  'use strict';
  const SB = (window.SB = window.SB || {});
  const M = Math;

  SB.TAU = M.PI * 2;
  SB.clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  SB.lerp = (a, b, t) => a + (b - a) * t;
  SB.range = (v, a, b) => SB.clamp((v - a) / (b - a));
  SB.smooth = (t) => { t = SB.clamp(t); return t * t * (3 - 2 * t); };
  SB.smoother = (t) => { t = SB.clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
  SB.easeOut = (t) => { t = SB.clamp(t); return 1 - (1 - t) * (1 - t); };
  SB.easeIn = (t) => { t = SB.clamp(t); return t * t; };
  SB.win = (v, a, b, c, d) => SB.smooth(SB.range(v, a, b)) * (1 - SB.smooth(SB.range(v, c, d)));
  SB.map = (v, a, b, c, d) => c + (d - c) * SB.range(v, a, b);

  /* Hermite spline through keys [[x,y],...] (flat ends) */
  SB.spl = (x, k) => {
    const n = k.length;
    if (x <= k[0][0]) return k[0][1];
    if (x >= k[n - 1][0]) return k[n - 1][1];
    let i = 0;
    while (x > k[i + 1][0]) i++;
    const x0 = k[i][0], x1 = k[i + 1][0], y0 = k[i][1], y1 = k[i + 1][1];
    const h = x1 - x0, t = (x - x0) / h;
    const m0 = i === 0 ? 0 : (y1 - k[i - 1][1]) / (x1 - k[i - 1][0]);
    const m1 = i + 1 === n - 1 ? 0 : (k[i + 2][1] - y0) / (k[i + 2][0] - x0);
    const t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * h * m0 + (-2 * t3 + 3 * t2) * y1 + (t3 - t2) * h * m1;
  };
  /* Smoothstep keyframes: eases to rest at every key */
  SB.kf = (x, k) => {
    if (x <= k[0][0]) return k[0][1];
    for (let i = 1; i < k.length; i++) {
      if (x <= k[i][0]) {
        const a = k[i - 1], b = k[i];
        return a[1] + (b[1] - a[1]) * SB.smooth((x - a[0]) / (b[0] - a[0]));
      }
    }
    return k[k.length - 1][1];
  };

  /* seeded random + value noise */
  SB.rng = (seed) => {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = M.imul(a ^ (a >>> 15), 1 | a);
      t = (t + M.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  SB.noise1 = (seed) => {
    const r = SB.rng(seed), P = new Float32Array(512);
    for (let i = 0; i < 512; i++) P[i] = r();
    return (x) => {
      const i = M.floor(x), f = x - i, a = P[i & 511], b = P[(i + 1) & 511], t = f * f * (3 - 2 * f);
      return a + (b - a) * t;
    };
  };
  SB.fbm1 = (seed, oct = 4) => {
    const ns = [];
    for (let o = 0; o < oct; o++) ns.push(SB.noise1(seed * 31 + o * 977));
    return (x) => {
      let s = 0, a = 0.5, f = 1, n = 0;
      for (let o = 0; o < oct; o++) { s += ns[o](x * f) * a; n += a; a *= 0.5; f *= 2; }
      return s / n;
    };
  };

  /* colour */
  const hexCache = {};
  SB.rgb = (h) => {
    if (typeof h !== 'string') return h;
    let c = hexCache[h];
    if (!c) {
      let s = h.replace('#', '');
      if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
      c = hexCache[h] = [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
    }
    return c;
  };
  SB.mixc = (a, b, t) => {
    a = SB.rgb(a); b = SB.rgb(b);
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  };
  SB.css = (c, a) => {
    c = SB.rgb(c);
    const r = c[0] | 0, g = c[1] | 0, b = c[2] | 0;
    return a == null || a >= 1 ? 'rgb(' + r + ',' + g + ',' + b + ')' : 'rgba(' + r + ',' + g + ',' + b + ',' + (a < 0 ? 0 : a).toFixed(3) + ')';
  };
  SB.mix = (a, b, t, al) => SB.css(SB.mixc(a, b, t), al);
  SB.dark = (c, k) => { c = SB.rgb(c); return [c[0] * k, c[1] * k, c[2] * k]; };

  SB.mk = (w, h) => {
    const c = document.createElement('canvas');
    c.width = M.max(1, M.round(w));
    c.height = M.max(1, M.round(h));
    return { c, g: c.getContext('2d') };
  };

  /* ---- time of day -----------------------------------------------------
     0 golden afternoon, 1 dusk, 2 night, 3 dawn, 4 day (cyclic) */
  SB.SKY_STOPS = [0, 0.34, 0.62, 0.86, 1];
  SB.TOD_SKY = [
    ['#2e6fc2', '#6aa3dd', '#f3d3a2', '#ffb870', '#ff9a5e'],
    ['#1b1e5e', '#4b3b90', '#b4528f', '#f58a6a', '#ffc27a'],
    ['#060a26', '#0e1652', '#1c2a76', '#31448f', '#4d63ab'],
    ['#262b74', '#6050a0', '#e07fa0', '#ffb078', '#ffe3a8'],
    ['#2c84d8', '#5db0ea', '#a3daf3', '#d2f0f4', '#edf9ee']
  ];
  SB.TOD_CLOUD = [
    ['#fffaf0', '#ffe8c6', '#f2b88c', '#c5809a'],
    ['#ffe3d2', '#f4a8aa', '#a870a8', '#5a4a90'],
    ['#c0cff6', '#8a9dd8', '#4e62ae', '#2a387f'],
    ['#fff4e2', '#ffd0b8', '#e592aa', '#8a64aa'],
    ['#ffffff', '#f4f8ff', '#d4e3f8', '#a8bee8']
  ];
  SB.TOD_TINT = [['#ffa24a', 0.2], ['#7a3f8f', 0.34], ['#0e1a60', 0.56], ['#ff9aa0', 0.2], ['#ffffff', 0]];
  SB.TOD_STARS = [0, 0.5, 1, 0.35, 0];
  SB.TOD_LAMP = [0.1, 0.75, 1, 0.55, 0];

  SB.tod = (i) => {
    const n = 5;
    i = ((i % n) + n) % n;
    const fl = M.floor(i), i0 = fl % n, i1 = (fl + 1) % n, e = SB.smooth(i - fl);
    const sky = SB.TOD_SKY[i0].map((c, k) => SB.mixc(c, SB.TOD_SKY[i1][k], e));
    return {
      i, i0, i1, t: e, sky,
      tint: SB.mixc(SB.TOD_TINT[i0][0], SB.TOD_TINT[i1][0], e),
      ta: SB.lerp(SB.TOD_TINT[i0][1], SB.TOD_TINT[i1][1], e),
      stars: SB.lerp(SB.TOD_STARS[i0], SB.TOD_STARS[i1], e),
      lamp: SB.lerp(SB.TOD_LAMP[i0], SB.TOD_LAMP[i1], e),
      horizon: sky[4], zenith: sky[0]
    };
  };

  /* grade: tint a colour the way the land buffer is tinted */
  SB.grade = (T) => {
    const cache = new Map();
    return {
      tint: T.tint, a: T.ta, lamp: T.lamp, stars: T.stars,
      c(hex, alpha) {
        const key = alpha == null ? hex : hex + '|' + alpha;
        let v = cache.get(key);
        if (!v) { v = SB.css(SB.mixc(hex, T.tint, T.ta), alpha); cache.set(key, v); }
        return v;
      },
      m(hex) { return SB.mixc(hex, T.tint, T.ta); }
    };
  };

  SB.pad2 = (n) => (n < 10 ? '0' : '') + n;
})();
