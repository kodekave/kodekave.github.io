/* art.js: painted sprites and per-frame helpers shared by every scene
   Conventions: "unit space" = 1000 units tall viewport, origin screen centre, y down.
   "px space" = raw canvas pixels (ctx.setTransform(1,0,0,1,0,0)). */
(function () {
  'use strict';
  const SB = window.SB;
  const A = (SB.art = {});
  const TAU = SB.TAU, clamp = SB.clamp, lerp = SB.lerp, rng = SB.rng, mk = SB.mk, css = SB.css;
  const M = Math;

  const filterOK = (() => {
    try { return 'filter' in document.createElement('canvas').getContext('2d'); } catch (e) { return false; }
  })();
  A.filterOK = filterOK;
  /* yield to the event loop between heavy steps; hidden tabs throttle timers to ~1s, so use a message channel there */
  const mc = typeof MessageChannel !== 'undefined' ? new MessageChannel() : null, waiting = [];
  if (mc) mc.port1.onmessage = () => { const r = waiting.shift(); if (r) r(); };
  A.tick = () => new Promise((r) => {
    if (mc && document.hidden) { waiting.push(r); mc.port2.postMessage(0); } else setTimeout(r, 0);
  });

  A.soften = (src, px) => {
    if (!filterOK) return src;
    const o = mk(src.width, src.height);
    o.g.filter = 'blur(' + px + 'px)';
    o.g.drawImage(src, 0, 0);
    o.g.filter = 'none';
    return o.c;
  };

  A.glow = (ctx, x, y, R, col, a) => {
    const c = SB.rgb(col), s = c[0] | 0, t = c[1] | 0, u = c[2] | 0;
    const g = ctx.createRadialGradient(x, y, 0, x, y, R);
    g.addColorStop(0, 'rgba(' + s + ',' + t + ',' + u + ',' + a + ')');
    g.addColorStop(0.35, 'rgba(' + s + ',' + t + ',' + u + ',' + a * 0.42 + ')');
    g.addColorStop(1, 'rgba(' + s + ',' + t + ',' + u + ',0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - R, y - R, R * 2, R * 2);
  };

  /* ---------- film grain + vignette ---------- */
  A.grainTile = () => {
    const o = mk(256, 256), id = o.g.createImageData(256, 256), d = id.data, r = rng(7);
    for (let i = 0; i < d.length; i += 4) {
      const v = 128 + (r() - 0.5) * 100;
      d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255;
    }
    o.g.putImageData(id, 0, 0);
    return o.c;
  };
  A.vignetteSprite = () => {
    const o = mk(256, 256);
    const g = o.g.createRadialGradient(128, 128, 60, 128, 128, 190);
    g.addColorStop(0, 'rgba(6,8,34,0)');
    g.addColorStop(0.7, 'rgba(6,8,34,0.16)');
    g.addColorStop(1, 'rgba(6,8,34,0.5)');
    o.g.fillStyle = g; o.g.fillRect(0, 0, 256, 256);
    return o.c;
  };

  /* ---------- clouds ---------- */
  A.CLOUD_SHAPES = [
    { t: 'tower', w: 900, h: 660, seed: 11 },
    { t: 'tower', w: 760, h: 560, seed: 23 },
    { t: 'wide', w: 1250, h: 430, seed: 37 },
    { t: 'wide', w: 1050, h: 380, seed: 41 },
    { t: 'puff', w: 560, h: 400, seed: 53 },
    { t: 'puff', w: 430, h: 310, seed: 61 },
    { t: 'tower', w: 1000, h: 720, seed: 71 }
  ];
  A.cloudRes = 0.62;
  A.clouds = [];

  function makeCloud(sh, pal, res) {
    const Wu = sh.w, Hu = sh.h, tp = sh.t;
    const o = mk(Wu * res, Hu * res), g = o.g;
    g.scale(res, res);
    const r = rng(sh.seed * 7 + 3);
    const HI = pal[0], MID = pal[1], LO = pal[2], DEEP = pal[3];
    const base = Hu * 0.83;
    const mixC = SB.mixc;
    /* 1. lay the puffs out row by row: broad at the foot, narrowing to a crown */
    const T = {
      tower: { rows: 5, r0: 0.17, rt: 0.15, sp: 0.14, w0: 0.38, w1: 0.1 },
      wide: { rows: 3, r0: 0.2, rt: 0.17, sp: 0.2, w0: 0.45, w1: 0.2 },
      puff: { rows: 3, r0: 0.2, rt: 0.18, sp: 0.18, w0: 0.34, w1: 0.1 }
    }[tp];
    const crownX = 0.36 + r() * 0.28;
    let P = [];
    for (let i = 0; i < T.rows; i++) {
      const f = T.rows > 1 ? i / (T.rows - 1) : 0;
      const R = Hu * (T.r0 + (T.rt - T.r0) * f), cx = Wu * (0.5 + (crownX - 0.5) * f), hw = Wu * (T.w0 + (T.w1 - T.w0) * f);
      const yRow = base - Hu * T.r0 * 0.2 - i * Hu * T.sp;
      const n = M.max(2, M.round(2 * hw / (R * 0.9)));
      for (let k = 0; k < n; k++) {
        const x = cx - hw + (k + 0.5) / n * 2 * hw + (r() - 0.5) * (2 * hw / n) * 0.5;
        const edge = M.abs((k + 0.5) / n - 0.5) * 2;
        const rad = R * (0.72 + 0.62 * r()) * (1 - 0.2 * edge * edge);
        P.push({ x, y: yRow + (r() - 0.5) * Hu * T.sp * 0.36 - (1 - edge) * Hu * 0.02 * r(), r: rad });
      }
    }
    /* a few small crowning puffs */
    const nTop = tp === 'wide' ? 4 : 3;
    for (let k = 0; k < nTop; k++) {
      const q = P[P.length - 1 - M.floor(r() * M.min(P.length, tp === 'tower' ? 6 : 8))];
      P.push({ x: q.x + (r() - 0.5) * q.r * 0.9, y: q.y - q.r * (0.72 + 0.2 * r()), r: q.r * (0.42 + 0.2 * r()) });
    }
    /* 2. fit the whole mass inside the sprite so no puff is ever cropped */
    let x0 = 1e9, x1 = -1e9, y0 = 1e9;
    for (const q of P) { x0 = M.min(x0, q.x - q.r); x1 = M.max(x1, q.x + q.r); y0 = M.min(y0, q.y - q.r); }
    const s = M.min(Wu * 0.95 / (x1 - x0), (base - Hu * 0.04) / (base - y0)), ox = Wu / 2 - (x0 + x1) / 2 * s;
    P = P.map((q) => ({ x: ox + q.x * s, y: base + (q.y - base) * s, r: q.r * s }));
    /* little bumps along the upper outline, only where nothing else covers them */
    const B = [];
    for (let k = 0; k < 30; k++) {
      const q = P[M.floor(r() * P.length)], a = -M.PI * (0.06 + 0.88 * r()), rr = q.r * 0.9;
      const px = q.x + M.cos(a) * rr, py = q.y + M.sin(a) * rr;
      if (py > base - Hu * 0.12) continue;
      let hidden = false;
      for (const o2 of P) { if (o2 !== q && M.hypot(px - o2.x, py - o2.y) < o2.r * 0.97) { hidden = true; break; } }
      if (!hidden) B.push({ x: px, y: py, r: 5 + r() * 10 });
    }
    P = P.concat(B);
    /* 3. paint back to front: crown first, foot last, so each lit top overlaps the shaded belly behind it */
    P.sort((a, b) => (a.y - a.r * 0.2) - (b.y - b.r * 0.2));
    const cMid = css(mixC(HI, MID, 0.6)), cEdge = css(mixC(MID, LO, 0.16));
    for (const q of P) {
      const gr = g.createLinearGradient(q.x - q.r * 0.3, q.y - q.r, q.x + q.r * 0.3, q.y + q.r * 0.95);
      gr.addColorStop(0, HI); gr.addColorStop(0.5, cMid); gr.addColorStop(1, cEdge);
      g.fillStyle = gr; g.beginPath(); g.arc(q.x, q.y, q.r, 0, TAU); g.fill();
    }
    /* 4. the belly: shade deepens toward a flat base, then the base is cut clean */
    g.globalCompositeOperation = 'source-atop';
    const sh2 = g.createLinearGradient(0, base - Hu * 0.4, 0, base + Hu * 0.05);
    sh2.addColorStop(0, 'rgba(0,0,0,0)'); sh2.addColorStop(1, css(DEEP, 0.34));
    g.fillStyle = sh2; g.fillRect(0, 0, Wu, Hu);
    g.globalCompositeOperation = 'destination-out';
    const cut = g.createLinearGradient(0, base + Hu * 0.012, 0, base + Hu * 0.07);
    cut.addColorStop(0, 'rgba(0,0,0,0)'); cut.addColorStop(1, 'rgba(0,0,0,1)');
    g.fillStyle = cut; g.fillRect(0, base + Hu * 0.012, Wu, Hu);
    g.globalCompositeOperation = 'source-over';
    return A.soften(o.c, 1.3);
  }

  A.buildClouds = async (onStep) => {
    A.clouds = [];
    for (let p = 0; p < 5; p++) {
      A.clouds[p] = [];
      for (let s = 0; s < A.CLOUD_SHAPES.length; s++) {
        const sh = A.CLOUD_SHAPES[s];
        A.clouds[p][s] = { c: makeCloud(sh, SB.TOD_CLOUD[p], A.cloudRes), w: sh.w, h: sh.h };
        if (onStep) onStep();
        await A.tick();
      }
    }
  };

  /* draw cloud of shape si, base-centre at (x,y), width w units */
  A.cloud = (ctx, T, si, x, y, w, alpha, flip) => {
    const s0 = A.clouds[T.i0][si], h = w * s0.h / s0.w;
    const al = alpha == null ? 1 : alpha;
    if (al < 0.01) return;
    ctx.save();
    ctx.translate(x, y);
    if (flip) ctx.scale(-1, 1);
    ctx.globalAlpha = al;
    ctx.drawImage(s0.c, -w / 2, -h * 0.83, w, h);
    if (T.t > 0.02) {
      ctx.globalAlpha = al * T.t;
      ctx.drawImage(A.clouds[T.i1][si].c, -w / 2, -h * 0.83, w, h);
    }
    ctx.restore();
  };

  /* soft stretched wisp (high cirrus) */
  A.wisp = (ctx, x, y, w, h, col, a) => {
    const c = SB.rgb(col);
    ctx.save();
    ctx.translate(x, y); ctx.scale(w, h);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a + ')');
    g.addColorStop(1, 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill();
    ctx.restore();
  };

  /* ---------- moon, stars, sun ---------- */
  A.moonSprite = () => {
    const S = 512, o = mk(S, S), g = o.g, cx = S / 2, cy = S / 2;
    let gr = g.createRadialGradient(cx, cy, 60, cx, cy, 256);
    gr.addColorStop(0, 'rgba(214,228,255,0.55)'); gr.addColorStop(0.35, 'rgba(170,196,255,0.2)'); gr.addColorStop(1, 'rgba(150,180,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, S, S);
    const R = 112;
    gr = g.createRadialGradient(cx - 30, cy - 34, 10, cx, cy, R);
    gr.addColorStop(0, '#fffdf0'); gr.addColorStop(0.7, '#f4efd8'); gr.addColorStop(1, '#e2dcc2');
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();
    g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip();
    const r = rng(5);
    for (let i = 0; i < 16; i++) {
      const a = r() * TAU, d = r() * R * 0.85, rr = 9 + r() * 28;
      g.fillStyle = 'rgba(184,178,152,' + (0.1 + r() * 0.2) + ')';
      g.beginPath(); g.ellipse(cx + M.cos(a) * d, cy + M.sin(a) * d, rr, rr * (0.7 + r() * 0.3), r() * 3, 0, TAU); g.fill();
    }
    g.restore();
    return o.c;
  };
  A.moonR = 112 / 512; /* disc radius as a fraction of sprite width */

  /* moon centre (x,y) and disc radius R in the current space */
  A.moon = (ctx, spr, x, y, R, alpha) => {
    const w = R / A.moonR;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(spr, x - w / 2, y - w / 2, w, w);
    ctx.restore();
  };

  A.starList = (() => {
    const r = rng(99), arr = [];
    for (let i = 0; i < 460; i++) arr.push({ x: r(), y: M.pow(r(), 1.25), s: 0.6 + r() * 1.5, p: r() * TAU, f: 0.5 + r() * 2.2, b: r() < 0.045 });
    return arr;
  })();

  /* px space. horizon = y px of the horizon */
  A.stars = (ctx, view, vis, horizon, time) => {
    if (vis < 0.01) return;
    const W = view.cw, k = view.dpr;
    ctx.save();
    ctx.fillStyle = '#fff6e0';
    for (const s of A.starList) {
      const y = s.y * horizon * 0.97;
      const tw = 0.55 + 0.45 * M.sin(time * s.f + s.p);
      const fade = 1 - (y / horizon) * 0.55;
      const a = vis * tw * fade;
      if (a < 0.03) continue;
      ctx.globalAlpha = a;
      const sz = s.s * k * (s.b ? 1.9 : 1);
      ctx.fillRect(s.x * W - sz / 2, y - sz / 2, sz, sz);
      if (s.b) {
        ctx.globalAlpha = a * 0.5;
        ctx.fillRect(s.x * W - sz * 3, y - 0.5 * k, sz * 6, k);
        ctx.fillRect(s.x * W - 0.5 * k, y - sz * 3, k, sz * 6);
      }
    }
    ctx.restore();
  };

  A.milkySprite = () => {
    const W = 1024, H = 512, o = mk(W, H), g = o.g, r = rng(21);
    g.translate(W / 2, H / 2); g.rotate(-0.38);
    for (let i = 0; i < 26; i++) {
      const x = (r() - 0.5) * W * 0.95, y = (r() - 0.5) * 70, rx = 90 + r() * 160, ry = 30 + r() * 46;
      g.save(); g.translate(x, y); g.scale(rx, ry);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      gr.addColorStop(0, 'rgba(190,205,255,' + (0.05 + r() * 0.06) + ')'); gr.addColorStop(1, 'rgba(190,205,255,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore();
    }
    g.fillStyle = '#fff';
    for (let i = 0; i < 1500; i++) {
      const x = (r() - 0.5) * W, y = (r() + r() + r() - 1.5) * 90;
      g.globalAlpha = 0.15 + r() * 0.6; g.fillRect(x, y, 1.2, 1.2);
    }
    return o.c;
  };

  A.sky = (ctx, view, T, horizon) => {
    const g = ctx.createLinearGradient(0, 0, 0, M.max(2, horizon));
    for (let i = 0; i < 5; i++) g.addColorStop(SB.SKY_STOPS[i], css(T.sky[i]));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, view.cw, horizon + 1);
    ctx.fillStyle = css(T.sky[4]);
    ctx.fillRect(0, horizon, view.cw, view.ch - horizon);
  };

  /* sun glow + disc in current space */
  A.sun = (ctx, x, y, R, strength) => {
    if (strength < 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    let g = ctx.createRadialGradient(x, y, R * 0.3, x, y, R * 10);
    g.addColorStop(0, 'rgba(255,226,170,' + 0.5 * strength + ')');
    g.addColorStop(0.18, 'rgba(255,190,120,' + 0.26 * strength + ')');
    g.addColorStop(1, 'rgba(255,170,100,0)');
    ctx.fillStyle = g; ctx.fillRect(x - R * 10, y - R * 10, R * 20, R * 20);
    ctx.globalCompositeOperation = 'source-over';
    g = ctx.createRadialGradient(x, y, 0, x, y, R);
    g.addColorStop(0, '#fffef2'); g.addColorStop(0.7, '#fff3c8'); g.addColorStop(1, '#ffe39a');
    ctx.globalAlpha = M.min(1, strength * 1.25);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fill();
    ctx.restore();
  };

  A.rays = (ctx, x, y, len, count, alpha, time, col) => {
    if (alpha < 0.01) return;
    const c = SB.rgb(col || '#ffe2a8');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.translate(x, y);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * TAU + time * 0.02;
      const wid = 0.05 + 0.04 * M.sin(time * 0.3 + i * 2.1);
      const gr = ctx.createLinearGradient(0, 0, len, 0);
      gr.addColorStop(0, 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + alpha * (0.5 + 0.5 * M.sin(i * 7.3 + time * 0.4)) + ')');
      gr.addColorStop(1, 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',0)');
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len, -len * wid); ctx.lineTo(len, len * wid); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  };

  /* ---------- small living things ---------- */
  A.bird = (ctx, x, y, s, flap, col) => {
    ctx.save();
    ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = col; ctx.lineWidth = 1.7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const f = M.sin(flap) * 5, w = 9;
    ctx.beginPath();
    ctx.moveTo(-w, -f * 0.25);
    ctx.quadraticCurveTo(-w * 0.5, -4 - f, 0, 0);
    ctx.quadraticCurveTo(w * 0.5, -4 - f, w, -f * 0.25);
    ctx.stroke();
    ctx.restore();
  };

  /* paper plane facing right; s = scale (length about 52 units) */
  A.paperPlane = (ctx, x, y, s, ang, tone, glow) => {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
    if (glow > 0.01) {
      ctx.globalCompositeOperation = 'lighter';
      A.glow(ctx, -2, -2, 40, '#ffd9a0', 0.55 * glow);
      ctx.globalCompositeOperation = 'source-over';
    }
    const warm = tone === 'warm';
    ctx.fillStyle = warm ? '#fff1d6' : '#ffffff';
    ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(-24, -16); ctx.lineTo(-13, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = warm ? '#f0cfa8' : '#ccd8f0';
    ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(-24, 10); ctx.lineTo(-13, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = warm ? '#fbe2bc' : '#e6edfa';
    ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(-13, 0); ctx.lineTo(-8, 7); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = warm ? '#c9a37c' : '#8fa3cf'; ctx.lineWidth = 0.9; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(-13, 0); ctx.moveTo(-13, 0); ctx.lineTo(-8, 7); ctx.stroke();
    ctx.restore();
  };

  /* ---------- full-frame finishing ---------- */
  A.bloom = (ctx, view, amount) => {
    if (amount < 0.01) return;
    const b = view.bloom;
    b.g.globalCompositeOperation = 'copy';
    b.g.drawImage(ctx.canvas, 0, 0, b.c.width, b.c.height);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = amount;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(b.c, 0, 0, view.cw, view.ch);
    ctx.restore();
  };

  A.finish = (ctx, view, grainAmt, vigAmt) => {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (vigAmt > 0) {
      ctx.globalAlpha = vigAmt;
      ctx.drawImage(view.vig, 0, 0, view.cw, view.ch);
    }
    if (grainAmt > 0) {
      ctx.globalCompositeOperation = 'overlay';
      ctx.globalAlpha = grainAmt;
      ctx.fillStyle = view.grainPat;
      ctx.fillRect(0, 0, view.cw, view.ch);
    }
    ctx.restore();
  };
})();
