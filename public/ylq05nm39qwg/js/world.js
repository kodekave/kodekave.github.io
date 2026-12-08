/* world.js: her lawn and park in New York, the open sea, and the painted layers they sit on.
   World units: x runs west to east (hill at 0, harbour near 5000); y down; sea horizon at y = 70. */
(function () {
  'use strict';
  const SB = window.SB;
  const A = SB.art;
  const W = (SB.world = {});
  const TAU = SB.TAU, M = Math, rng = SB.rng, mk = SB.mk, css = SB.css, smooth = SB.smooth, clamp = SB.clamp;

  W.HORIZON = 70;
  W.SEA_BOTTOM = 820;
  W.S = {};
  const dot = (g, x, y, r, fill) => { g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  W.dot = dot;

  /* ---------- camera helpers ---------- */
  /* parallax layer, locked to the horizon: world y = HORIZON always sits on the horizon line */
  W.xf = null;   /* optional override {x,y,s}: draw the whole hill world as one small island */
  W.layer = (ctx, view, cam, p) => {
    if (W.xf) { const s = view.k * W.xf.s; ctx.setTransform(s, 0, 0, s, view.cw / 2 + view.k * W.xf.x, view.ch / 2 + view.k * W.xf.y); return W.xf.s; }
    const z = 1 + (cam.zoom - 1) * p, k = view.k * z;
    const yh = view.ch / 2 + view.k * cam.zoom * (W.HORIZON - cam.y);
    ctx.setTransform(k, 0, 0, k, view.cw / 2 - k * cam.x * p, yh - k * W.HORIZON);
    return z;
  };
  /* sea-plane layer: same scale as the sea rows, x slides by p, y locked to the horizon */
  W.seaLayer = (ctx, view, cam, p) => {
    const k = view.k * cam.zoom;
    const yh = view.ch / 2 + k * (W.HORIZON - cam.y);
    ctx.setTransform(k, 0, 0, k, view.cw / 2 - k * cam.x * p, yh - k * W.HORIZON);
    return cam.zoom;
  };
  W.visX = (view, cam, p) => {
    if (W.xf) return [(-view.W / 2 - W.xf.x) / W.xf.s - 40, (view.W / 2 - W.xf.x) / W.xf.s + 40];
    const z = 1 + (cam.zoom - 1) * p, h = view.W / 2 / z;
    return [cam.x * p - h - 40, cam.x * p + h + 40];
  };
  W.spr = (ctx, s) => { if (s) ctx.drawImage(s.c, s.x, s.y, s.w, s.h); };
  W.seaP = (y) => clamp((y - W.HORIZON) / (500 - W.HORIZON), 0.08, 1);

  /* ---------- terrain under the swing and cottage ---------- */
  W.ground = (x) => {
    let y = 262 + 46 * M.sin((x + 500) * 0.0042) + 22 * M.sin(x * 0.011 + 0.8);
    y -= 52 * M.exp(-M.pow((x + 90) / 380, 2));
    const pw = M.exp(-M.pow((x - 420) / 230, 2));
    y = y * (1 - pw) + 214 * pw;
    y += 440 * smooth((x - 760) / 520);
    return y;
  };
  W.TREE = { x: -180 };
  W.TREE.y = W.ground(W.TREE.x);
  W.SWING = { px: W.TREE.x - 100, py: W.TREE.y - 300, L: 238 };
  W.COT = { x: 190 };       /* the brownstone's x; its height (COT.y) and door, cat and lamp anchors (COTL) are set in nyc.js */

  W.swingAt = (time, amp) => {
    const a = (amp == null ? 0.2 : amp) * M.sin(time * TAU / 3.9);
    const S = W.SWING;
    return { ang: a, x: S.px + S.L * M.sin(a), y: S.py + S.L * M.cos(a) };
  };

  /* ---------- painted hills ---------- */
  function makeHill(o) {
    const res = o.res || 0.7;
    const cv = mk(o.w * res, o.h * res), g = cv.g;
    g.scale(res, res);
    const r = rng(o.seed);
    const f1 = SB.fbm1(o.seed, 4);
    const prof = (x) => {
      let y = o.base + o.amp * ((f1(x * o.freq + 3.1) - 0.5) * 2.2 + 0.45 * M.sin(x * o.freq * 0.8 + o.seed));
      if (o.edges) for (const e of o.edges) y += e.drop * smooth((x - e.x0) / (e.x1 - e.x0));
      return y;
    };
    const top = o.base - o.amp * 1.5;
    const path = new Path2D();
    path.moveTo(0, o.h + 4);
    for (let x = 0; x <= o.w; x += 5) path.lineTo(x, prof(x));
    path.lineTo(o.w, o.h + 4); path.closePath();
    const gr = g.createLinearGradient(0, top, 0, o.h);
    gr.addColorStop(0, o.top); gr.addColorStop(1, o.bot);
    g.fillStyle = gr; g.fill(path);
    g.save(); g.clip(path);
    const N = o.strokes || 420;
    g.lineCap = 'round';
    for (let i = 0; i < N; i++) {
      const x = r() * o.w, yr = prof(x), y = yr + M.pow(r(), 1.6) * (o.h - yr) * 0.9 + 2;
      const sl = (prof(x + 6) - prof(x - 6)) / 12;
      const ang = M.atan(sl) + (r() - 0.5) * 0.55;
      const len = 8 + r() * (o.stroke || 26);
      const lit = sl > 0.04 ? true : sl < -0.04 ? false : r() < 0.5;
      g.strokeStyle = css(lit ? o.hi : o.lo, 0.1 + r() * 0.2);
      g.lineWidth = 2 + r() * 4.5;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + M.cos(ang) * len, y + M.sin(ang) * len); g.stroke();
    }
    if (o.haze) {
      const hz = g.createLinearGradient(0, top + o.amp, 0, o.h);
      hz.addColorStop(0, css(o.haze, 0)); hz.addColorStop(1, css(o.haze, o.fade || 0.6));
      g.fillStyle = hz; g.fillRect(0, 0, o.w, o.h + 4);
    }
    g.restore();
    if (o.rim) {
      g.strokeStyle = css(o.rim, 0.5); g.lineWidth = o.rimW || 2.2; g.lineJoin = 'round';
      g.beginPath();
      for (let x = 0; x <= o.w; x += 5) { const y = prof(x) + 0.5; if (x === 0) g.moveTo(x, y); else g.lineTo(x, y); }
      g.stroke();
    }
    if (o.trees) {
      const t = o.trees;
      for (let i = 0; i < t.n; i++) {
        const x = r() * o.w, y = prof(x) + 3, s = t.size * (0.6 + 0.8 * r());
        if (y > o.h - 4) continue;
        if (t.cone && r() < t.cone) {
          for (let k = 0; k < 3; k++) {
            const wk = s * (0.5 - k * 0.1), yk = y - s * (0.45 + k * 0.5);
            g.fillStyle = css(t.cols[k < 2 ? 0 : 1]);
            g.beginPath(); g.moveTo(x, yk - s * 0.75); g.lineTo(x + wk, yk + s * 0.1); g.lineTo(x - wk, yk + s * 0.1); g.closePath(); g.fill();
          }
        } else {
          dot(g, x, y - s * 0.55, s * 0.62, css(t.cols[0]));
          dot(g, x - s * 0.4, y - s * 0.35, s * 0.5, css(t.cols[0]));
          dot(g, x + s * 0.42, y - s * 0.38, s * 0.5, css(t.cols[0]));
          dot(g, x + s * 0.12, y - s * 0.7, s * 0.46, css(t.cols[1]));
          dot(g, x + s * 0.5, y - s * 0.45, s * 0.3, css(t.cols[1]));
          dot(g, x + s * 0.24, y - s * 0.86, s * 0.24, css(t.cols[2], 0.85));
        }
      }
    }
    if (o.flowers) {
      const f = o.flowers;
      for (let i = 0; i < f.n; i++) {
        const x = r() * o.w, yr = prof(x), y = yr + 6 + r() * (f.depth || 90);
        if (y > o.h) continue;
        dot(g, x, y, 0.9 + r() * 1.7, css(f.cols[M.floor(r() * f.cols.length)], 0.9));
      }
    }
    return { c: o.soft ? A.soften(cv.c, o.soft) : cv.c, x: o.x, y: o.y, w: o.w, h: o.h, prof };
  }
  W.makeHill = makeHill;

  function cr(pts, t) {
    const n = pts.length - 1, f = clamp(t) * n, i = M.min(n - 1, M.floor(f)), u = f - i;
    const p0 = pts[M.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[M.min(n, i + 2)];
    const q = (a, b, c, d) => 0.5 * ((2 * b) + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
    return [q(p0[0], p1[0], p2[0], p3[0]), q(p0[1], p1[1], p2[1], p3[1])];
  }
  W.cr = cr;

  /* ---------- the big tree: trunk and canopy are separate so the canopy can sway ---------- */
  function makeTree() {
    const res = 0.95;
    /* trunk: local x -230..230, y -470..20 */
    const tw = 460, th = 530, tk = mk(tw * res, th * res), g = tk.g;
    g.scale(res, res); g.translate(230, 470);
    const branch = (pts, r0, r1) => {
      const steps = 46;
      for (let pass = 0; pass < 3; pass++) {
        for (let i = 0; i <= steps; i++) {
          const t = i / steps, p = cr(pts, t), rad = r0 + (r1 - r0) * t;
          if (pass === 0) dot(g, p[0], p[1], rad, '#6d4a37');
          else if (pass === 1) dot(g, p[0] - rad * 0.34, p[1], rad * 0.6, 'rgba(48,30,24,0.5)');
          else dot(g, p[0] + rad * 0.36, p[1], rad * 0.34, 'rgba(176,132,88,0.5)');
        }
      }
    };
    branch([[0, -2], [-8, -70], [-2, -150], [10, -230], [2, -300], [-10, -360]], 29, 17);
    branch([[-4, -210], [-60, -262], [-118, -300], [-160, -338]], 15, 7);
    branch([[6, -240], [66, -280], [120, -300], [176, -332]], 14, 6);
    branch([[0, -300], [8, -350], [20, -392]], 11, 5);
    /* roots */
    for (const d of [-1, 1]) {
      branch([[d * 10, -34], [d * 34, -8], [d * 74, 8], [d * 122, 15]], 21, 3.5);
      branch([[d * 4, -22], [d * 18, 2], [d * 44, 16], [d * 70, 19]], 15, 3);
    }
    /* bark grain */
    const r = rng(12);
    g.lineWidth = 1.4;
    for (let i = 0; i < 70; i++) {
      const t = r() * 0.8, p = cr([[0, -2], [-8, -70], [-2, -150], [10, -230], [2, -300]], t);
      g.strokeStyle = r() < 0.5 ? 'rgba(40,24,18,0.35)' : 'rgba(196,150,100,0.3)';
      const ox = (r() - 0.5) * 38 * (1 - t * 0.5);
      g.beginPath(); g.moveTo(p[0] + ox, p[1]); g.lineTo(p[0] + ox + (r() - 0.5) * 3, p[1] - 14 - r() * 20); g.stroke();
    }
    const trunk = { c: A.soften(tk.c, 0.5), x: -230, y: -470, w: tw, h: th };

    /* canopy: local x -360..360, y -230..220 around its own centre (0,0) */
    const cw = 720, ch = 450, ck = mk(cw * res, ch * res), c = ck.g;
    c.scale(res, res); c.translate(360, 230);
    const rr = rng(77);
    const clumps = [];
    for (let i = 0; i < 88; i++) {
      const a = rr() * TAU, d = M.sqrt(rr());
      clumps.push({ x: M.cos(a) * d * 300, y: M.sin(a) * d * 175, r: 34 + rr() * 38 });
    }
    clumps.sort((p, q) => q.y - p.y);
    for (const q of clumps) {
      const t = clamp((q.y + 175) / 350);
      const base = SB.mix('#8fd35e', '#2d6e45', M.pow(t, 0.8));
      dot(c, q.x, q.y, q.r, base);
      dot(c, q.x + q.r * 0.18, q.y - q.r * 0.2, q.r * 0.78, SB.mix('#b6e66d', '#3f9150', M.pow(t, 0.9)));
      dot(c, q.x + q.r * 0.32, q.y - q.r * 0.38, q.r * 0.42, SB.mix('#e3f78a', '#62b45e', t * 0.9));
    }
    for (let i = 0; i < 260; i++) {
      const a = rr() * TAU, d = 0.86 + rr() * 0.2;
      const x = M.cos(a) * 300 * d, y = M.sin(a) * 175 * d;
      const top = y < 0;
      c.fillStyle = css(top ? '#c9ef7c' : '#2f7447', top ? 0.85 : 0.8);
      c.beginPath(); c.ellipse(x, y, 5 + rr() * 11, 3 + rr() * 6, rr() * 3, 0, TAU); c.fill();
    }
    const canopy = { c: A.soften(ck.c, 0.5), x: -360, y: -230, w: cw, h: ch };
    return { trunk, canopy };
  }

  /* ---------- sea ---------- */
  function makeSeaTex() {
    const TW = 1024, TH = W.SEA_BOTTOM - W.HORIZON, res = 0.6;
    const cv = mk(TW * res, TH * res), g = cv.g;
    g.scale(res, res);
    const r = rng(41);
    g.lineCap = 'round';
    for (let i = 0; i < 3800; i++) {
      const f = M.pow(r(), 1.7), y = f * TH, d = M.min(y / (500 - W.HORIZON), 1.5);
      const len = 5 + 74 * d * (0.6 + 0.8 * r()), th = 1 + 2.7 * d, x = r() * TW;
      g.strokeStyle = r() < 0.55 ? css('#eafcff', 0.16 + 0.4 * r()) : css('#17607f', 0.12 + 0.28 * r());
      g.lineWidth = th;
      for (const ox of [0, -TW]) {
        if (ox && x + len < TW) continue;
        g.beginPath(); g.moveTo(x + ox, y); g.quadraticCurveTo(x + ox + len * 0.5, y - th * 1.3, x + ox + len, y); g.stroke();
      }
    }
    return cv.c;
  }

  function makeIsland(seed, w, h) {
    const o = makeHill({ x: 0, y: 0, w, h, res: 0.7, seed, base: h * 0.52, amp: h * 0.16, freq: 0.012, top: '#6b8a9a', bot: '#3b5568', hi: '#a8c4cc', lo: '#26394b', rim: '#d6e8ee', strokes: 150, stroke: 22, soft: 0.5,
      edges: [{ x0: w * 0.34, x1: 0, drop: h * 1.4 }, { x0: w * 0.66, x1: w, drop: h * 1.4 }],
      trees: { n: 14, size: 15, cols: ['#2f7a4a', '#4f9a5a', '#8cd070'] } });
    return o;
  }

  function makeShip() {
    const Wd = 380, Ht = 170, cv = mk(Wd * 0.8, Ht * 0.8), g = cv.g;
    g.scale(0.8, 0.8);
    g.fillStyle = '#2c3a54'; g.beginPath(); g.moveTo(10, 100); g.lineTo(370, 100); g.lineTo(340, 138); g.lineTo(40, 138); g.closePath(); g.fill();
    g.fillStyle = '#b8443a'; g.fillRect(24, 124, 330, 8);
    g.fillStyle = '#f2ece0'; g.fillRect(50, 62, 270, 38);
    g.fillStyle = '#e4dccb'; g.fillRect(96, 30, 150, 34);
    g.fillStyle = '#d8d0be'; g.fillRect(138, 6, 62, 26);
    g.fillStyle = '#c5483a'; g.fillRect(250, 14, 26, 50); g.fillStyle = '#2c3a54'; g.fillRect(250, 14, 26, 8);
    const win = [];
    for (let i = 0; i < 12; i++) win.push([60 + i * 21, 74, 12, 11]);
    for (let i = 0; i < 6; i++) win.push([106 + i * 22, 40, 12, 11]);
    for (let i = 0; i < 3; i++) win.push([146 + i * 20, 14, 12, 9]);
    g.fillStyle = '#2f4566';
    for (const w of win) g.fillRect(w[0], w[1], w[2], w[3]);
    return { c: cv.c, w: Wd, h: Ht, win };
  }

  /* ---------- build everything ---------- */
  W.build = async (step) => {
    const S = W.S, hz = '#d6e8f2';
    const st = async () => { if (step) step(); await A.tick(); };
    S.farHome = makeHill({ x: -1700, y: 40, w: 2300, h: 380, res: 0.55, seed: 9, base: 76, amp: 34, freq: 0.0034, top: '#a3d3bd', bot: '#78b898', hi: '#cdeed8', lo: '#4f9a80', rim: '#dcf6e4', strokes: 220, stroke: 40, haze: hz, fade: 0.45, soft: 0.7,
      edges: [{ x0: 1560, x1: 2300, drop: 380 }], trees: { n: 70, size: 13, cols: ['#4f9a78', '#78b898', '#a3d3bd'], cone: 0.3 } });
    await st();
    S.midHome = makeHill({ x: -1900, y: 60, w: 2700, h: 460, res: 0.6, seed: 17, base: 92, amp: 42, freq: 0.0032, top: '#7cc088', bot: '#4e9a68', hi: '#b8e68c', lo: '#3a8258', rim: '#d6f5a8', strokes: 360, stroke: 34, haze: '#a9d6b8', fade: 0.3, soft: 0.6,
      edges: [{ x0: 1700, x1: 2700, drop: 430 }], trees: { n: 90, size: 22, cols: ['#2f7a4a', '#4f9a5a', '#8ccf72'], cone: 0.35 }, flowers: { n: 160, cols: ['#fff3c0', '#ffd45a', '#ffffff'], depth: 70 } });
    await st();
    S.nearHome = makeHill({ x: -2000, y: 100, w: 3000, h: 440, res: 0.7, seed: 25, base: 96, amp: 36, freq: 0.0036, top: '#96da66', bot: '#3f9c52', hi: '#d8f78c', lo: '#2c7a48', rim: '#e6ffa8', strokes: 480, stroke: 40, soft: 0.5,
      edges: [{ x0: 1960, x1: 3000, drop: 400 }], trees: { n: 36, size: 32, cols: ['#2b7046', '#4a9a58', '#92d070'], cone: 0.2 }, flowers: { n: 420, cols: ['#ffffff', '#ffe27a', '#ff9eb4', '#d2b0ff'], depth: 120 } });
    await st();
    const t = makeTree();
    S.trunk = t.trunk; S.canopy = t.canopy;
    await st();
    S.seaTex = makeSeaTex();
    await st();
    S.isleA = makeIsland(44, 420, 150);
    S.isleB = makeIsland(55, 300, 120);
    S.ship = makeShip();
    /* brush texture for the ground */
    const gt = mk(512, 512), g = gt.g, r = rng(66);
    g.lineCap = 'round';
    for (let i = 0; i < 1500; i++) {
      const x = r() * 512, y = r() * 512, len = 6 + r() * 22, a = (r() - 0.5) * 0.9;
      g.strokeStyle = css(r() < 0.5 ? '#e0fb8f' : '#2b7a46', 0.07 + r() * 0.16);
      g.lineWidth = 1.6 + r() * 3.4;
      for (const ox of [0, -512]) for (const oy of [0, -512]) {
        if ((ox && x + len < 512) || (oy && y + len < 512)) continue;
        g.beginPath(); g.moveTo(x + ox, y + oy); g.lineTo(x + ox + M.cos(a) * len, y + oy + M.sin(a) * len); g.stroke();
      }
    }
    S.groundTex = gt.c;
    await st();
  };

  /* ---------- per-frame drawing: the land buffer ---------- */
  W.drawSea = (L, view, cam, time) => {
    const H0 = W.HORIZON, HB = W.SEA_BOTTOM, N = 24, S = W.S;
    const z = cam.zoom, k = view.k * z;
    const yh = view.ch / 2 + k * (H0 - cam.y);
    L.setTransform(1, 0, 0, 1, 0, 0);
    const gr = L.createLinearGradient(0, yh, 0, yh + 760 * k);
    gr.addColorStop(0, '#bfe3ea'); gr.addColorStop(0.07, '#8ed0dc'); gr.addColorStop(0.28, '#3fa1bd'); gr.addColorStop(1, '#17608f');
    L.fillStyle = gr;
    L.fillRect(0, M.max(0, yh), view.cw, view.ch);
    const TW = 1024, res = 0.6;
    for (let j = 0; j < N; j++) {
      const y0 = H0 + (HB - H0) * M.pow(j / N, 1.55), y1 = H0 + (HB - H0) * M.pow((j + 1) / N, 1.55);
      const p = W.seaP((y0 + y1) / 2);
      if (view.ch / 2 + k * (y1 - cam.y) < 0) continue;
      if (view.ch / 2 + k * (y0 - cam.y) > view.ch) break;
      L.setTransform(k, 0, 0, k, view.cw / 2 - k * cam.x * p, view.ch / 2 - k * cam.y);
      const half = view.W / 2 / z, xa = cam.x * p - half - 20, xb = cam.x * p + half + 20;
      const wob = M.sin(time * 0.6 + j * 0.9) * 3.5 * (j / N);
      for (let i = M.floor(xa / TW); i <= M.floor(xb / TW); i++) {
        L.drawImage(S.seaTex, 0, (y0 - H0) * res, TW * res, (y1 - y0) * res, i * TW + wob, y0, TW + 0.5, y1 - y0 + 0.6);
      }
    }
  };

  /* an object standing on the sea plane */
  W.seaObj = (L, view, cam, s, wx, baseY, scale, camAt) => {
    const p = W.seaP(baseY);
    W.seaLayer(L, view, cam, p);
    const x = wx * p;
    const w = s.w * scale, h = s.h * scale;
    L.drawImage(s.c, x - w / 2, baseY - h * 0.97, w, h);
    return { x, p, w, h };
  };

  W.drawHomeLayers = (L, view, cam, time, wind) => {
    const S = W.S;
    W.layer(L, view, cam, 0.3); W.spr(L, S.farHome);
    W.layer(L, view, cam, 0.55); W.spr(L, S.midHome);
    W.layer(L, view, cam, 0.8); W.spr(L, S.nearHome);
    W.drawGround(L, view, cam);
    W.drawProps(L, view, cam, time, wind);
  };

  W.drawGround = (L, view, cam) => {
    W.layer(L, view, cam, 1);
    const [x0, x1] = W.visX(view, cam, 1), step = 12;
    L.beginPath();
    L.moveTo(x0, 2600);
    for (let x = x0; x <= x1 + step; x += step) L.lineTo(x, W.ground(x));
    L.lineTo(x1 + step, 2600); L.closePath();
    const gr = L.createLinearGradient(0, 180, 0, 640);
    gr.addColorStop(0, '#9fe05f'); gr.addColorStop(0.3, '#6cc058'); gr.addColorStop(1, '#2c8248');
    L.fillStyle = gr; L.fill();
    L.save(); L.clip();
    L.fillStyle = L.createPattern(W.S.groundTex, 'repeat');
    L.fillRect(x0, 100, x1 - x0 + step, 2500);
    L.restore();
    L.strokeStyle = 'rgba(230,255,160,0.7)'; L.lineWidth = 2.4; L.lineJoin = 'round';
    L.beginPath();
    for (let x = x0; x <= x1 + step; x += step) { const y = W.ground(x) + 1; if (x === x0) L.moveTo(x, y); else L.lineTo(x, y); }
    L.stroke();
  };

  W.drawProps = (L, view, cam, time, wind) => {
    const S = W.S;
    W.layer(L, view, cam, 1);
    const T = W.TREE;
    /* the brownstone and the iron fence along the park */
    SB.nyc.drawHouse(L);
    SB.nyc.drawFence(L);
    /* tree: trunk, rope, canopy */
    L.drawImage(S.trunk.c, T.x + S.trunk.x, T.y + S.trunk.y, S.trunk.w, S.trunk.h);
    const sw = W.swingAt(time, W.swingAmp == null ? 0.2 : W.swingAmp);
    L.strokeStyle = '#d8c39a'; L.lineWidth = 2.2;
    L.beginPath(); L.moveTo(W.SWING.px - 14, W.SWING.py); L.lineTo(sw.x - 15 * M.cos(sw.ang), sw.y + 15 * M.sin(sw.ang));
    L.moveTo(W.SWING.px + 14, W.SWING.py); L.lineTo(sw.x + 15 * M.cos(sw.ang), sw.y - 15 * M.sin(sw.ang)); L.stroke();
    L.save(); L.translate(sw.x, sw.y); L.rotate(sw.ang);
    L.fillStyle = '#9a6b45'; L.fillRect(-21, -2, 42, 7);
    L.fillStyle = '#c4915e'; L.fillRect(-21, -2, 42, 2.5);
    L.restore();
    L.save();
    L.translate(T.x, T.y - 400);
    L.rotate(M.sin(time * 0.6) * 0.008 * (wind == null ? 1 : wind));
    L.drawImage(S.canopy.c, S.canopy.x, S.canopy.y, S.canopy.w, S.canopy.h);
    L.restore();
  };

  /* soft fog on the horizon, drawn on the main canvas after tinting */
  W.haze = (ctx, view, cam, T, a) => {
    const k = view.k * cam.zoom, yh = view.ch / 2 + k * (W.HORIZON - cam.y);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const g = ctx.createLinearGradient(0, yh - 70 * k, 0, yh + 170 * k);
    const hc = T.horizon;
    g.addColorStop(0, css(hc, 0)); g.addColorStop(0.3, css(hc, 0.5 * a)); g.addColorStop(1, css(hc, 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, yh - 70 * k, view.cw, 240 * k);
  };

  /* moon or sun glitter on the water, px space */
  W.glitter = (ctx, view, cam, sx, strength, col, time) => {
    if (strength < 0.01) return;
    const k = view.k * cam.zoom, yh = view.ch / 2 + k * (W.HORIZON - cam.y);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = col;
    const r = rng(5);
    for (let i = 0; i < 70; i++) {
      const f = i / 70, y = yh + M.pow(f, 1.5) * 430 * k, wd = (10 + f * 260) * k;
      for (let n = 0; n < 3; n++) {
        const x = sx + (r() - 0.5) * wd * 1.4 + M.sin(time * 1.3 + i * 1.7 + n * 3) * wd * 0.15;
        const a = strength * (0.2 + 0.8 * r()) * (0.5 + 0.5 * M.sin(time * 2.1 + i * 5.3 + n * 7.7)) * (1 - f * 0.5);
        if (a < 0.03) continue;
        ctx.globalAlpha = a;
        ctx.fillRect(x, y, (5 + f * 38) * k * (0.5 + r()), (1 + f * 2.4) * k);
      }
    }
    ctx.restore();
  };
})();
