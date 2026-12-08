/* flight.js: the long way over. A rear view: Sora ahead of us, cloud walls rushing at the lens, the sea far below. */
(function () {
  'use strict';
  const SB = window.SB, A = SB.art, W = SB.world, SC = SB.scenes, C = SB.chars;
  const M = Math, TAU = SB.TAU, clamp = SB.clamp, lerp = SB.lerp, range = SB.range, smooth = SB.smooth, css = SB.css, rng = SB.rng;
  const K = SB.story.T;
  const FL = (SB.flight = {});
  const F0 = 130, DTOT = 100, ZNEAR = 0.3, ZFAR = 72, ZS = 2.2;

  const CLD = [];
  (function () {
    const r = rng(7001);
    for (let i = 0; i < 96; i++) {
      let X = (r() < 0.5 ? -1 : 1) * (5 + r() * 46), alt = -9 + r() * 15;
      if (r() < 0.25) { X = (r() - 0.5) * 24; alt = (r() < 0.5 ? -1 : 1) * (3.2 + r() * 6); }
      CLD.push({ Z0: r() * (DTOT + ZFAR), X, alt, w: 7 + r() * 11, s: (r() * 7) | 0, flip: r() < 0.5, a: 0.8 + 0.2 * r() });
    }
    for (const fc of [0.2, 0.52, 0.9]) {
      for (let j = 0; j < 6; j++) CLD.push({ Z0: DTOT * fc + 1.4 + j * 0.3, X: (j - 2.5) * 3.2 + (r() - 0.5) * 2, alt: (r() - 0.5) * 3, w: 12 + r() * 5, s: [0, 1, 6, 2][j % 4], flip: j % 2 === 0, a: 1, wall: true });
    }
  })();
  const CR = [];
  (function () { const r = rng(7002); for (let i = 0; i < 150; i++) CR.push({ u: (r() - 0.5) * 2, q: r(), len: 0.6 + r() * 1.3 }); })();

  function soraRear(g, G, x, y, s, time, roll) {
    const c = (h, a) => G.c(h, a);
    g.save(); g.translate(x, y); g.rotate(roll); g.scale(s, s);
    g.lineCap = 'round'; g.lineJoin = 'round';
    const fl = (t, k) => M.sin(time * 6.5 - t * 6 + k);
    /* scarf streams back past his shoulders */
    for (const sg of [-1, 1]) {
      for (let k2 = 0; k2 < 2; k2++) {
        const pts = [];
        for (let i = 0; i < 12; i++) { const t = i / 11; pts.push([sg * (8 + t * (k2 ? 92 : 126)) + fl(t, sg + k2) * 3, -38 + t * (k2 ? 70 : 90) + fl(t, sg + 2 + k2) * 10 * t + k2 * 8]); }
        C.ribbon(g, pts, k2 ? 12 : 17, k2 ? 5 : 7, c(k2 ? '#b32f2b' : '#e5483a'));
      }
    }
    /* legs */
    for (const sg of [-1, 1]) {
      g.strokeStyle = c(sg < 0 ? '#292d42' : '#3b4058'); g.lineWidth = 15;
      g.beginPath(); g.moveTo(sg * 10, 28); g.quadraticCurveTo(sg * 15, 62, sg * (13 + sg * M.sin(time * 2.2) * 2), 90); g.stroke();
      g.fillStyle = c('#efe6d2'); g.beginPath(); g.ellipse(sg * 13, 95, 9.5, 5.8, 0, 0, TAU); g.fill();
      g.fillStyle = c('#b8ae98'); g.beginPath(); g.ellipse(sg * 13, 98.5, 9, 2.4, 0, 0, TAU); g.fill();
    }
    /* arms out like a glider */
    for (const sg of [-1, 1]) {
      g.strokeStyle = c(sg < 0 ? '#222e57' : '#34457a'); g.lineWidth = 15;
      g.beginPath(); g.moveTo(sg * 25, -30); g.quadraticCurveTo(sg * 50, -40 + M.sin(time * 3 + sg) * 2, sg * 76, -58); g.stroke();
      g.fillStyle = c('#ebbb92'); g.beginPath(); g.arc(sg * 80, -61, 7.2, 0, TAU); g.fill();
    }
    /* jacket */
    g.fillStyle = c('#34457a');
    g.beginPath(); g.moveTo(-27, -34); g.quadraticCurveTo(0, -42, 27, -34); g.lineTo(22, 34); g.quadraticCurveTo(0, 40, -22, 34); g.closePath(); g.fill();
    g.fillStyle = c('#222e57', 0.55); g.beginPath(); g.moveTo(-27, -34); g.lineTo(-8, -38); g.lineTo(-6, 36); g.quadraticCurveTo(-14, 36, -22, 34); g.closePath(); g.fill();
    g.strokeStyle = c('#222e57'); g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, -38); g.lineTo(0, 37); g.stroke();
    /* backpack */
    g.fillStyle = c('#c8793c'); g.beginPath(); g.roundRect(-19, -26, 38, 48, 9); g.fill();
    g.fillStyle = c('#a85f2c'); g.beginPath(); g.roundRect(-19, -26, 38, 18, 9); g.fill();
    g.strokeStyle = c('#7a4a2a'); g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(-12, -2); g.lineTo(12, -2); g.moveTo(-17, -30); g.lineTo(-14, -24); g.moveTo(17, -30); g.lineTo(14, -24); g.stroke();
    g.fillStyle = c('#e0b04c'); g.beginPath(); g.arc(0, -12, 3, 0, TAU); g.fill();
    /* head, cap, scarf ring */
    g.fillStyle = c('#ebbb92'); g.fillRect(-7, -42, 14, 9);
    g.fillStyle = c('#e5483a'); g.beginPath(); g.ellipse(0, -37, 15, 6.4, 0, 0, TAU); g.fill();
    g.fillStyle = c('#b32f2b'); g.beginPath(); g.ellipse(0, -34.5, 13, 3, 0, 0, TAU); g.fill();
    g.fillStyle = c('#ebbb92'); g.beginPath(); g.arc(-17.5, -52, 4, 0, TAU); g.arc(17.5, -52, 4, 0, TAU); g.fill();
    g.fillStyle = c('#1f1a2e'); g.beginPath(); g.ellipse(0, -52, 17.5, 17, 0, 0, TAU); g.fill();
    g.fillStyle = c('#2e898f'); g.beginPath(); g.ellipse(0, -58, 18.6, 15.5, 0, M.PI * 1.02, M.PI * 1.98); g.lineTo(18.6, -54); g.quadraticCurveTo(0, -48, -18.6, -54); g.closePath(); g.fill();
    g.fillStyle = c('#1f6168'); g.fillRect(-7, -52, 14, 4);
    g.strokeStyle = c('#1f6168'); g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, -73); g.lineTo(0, -54); g.stroke();
    g.fillStyle = c('#1f6168'); g.beginPath(); g.arc(0, -73.5, 2, 0, TAU); g.fill();
    g.restore();
  }

  FL.draw = (ctx, Lg, view, v, time) => {
    const f = range(v, K.cutA, K.cutB), idx = SC.idx(v), T = SB.tod(idx), G = SB.grade(T);
    const cw = view.cw, ch = view.ch, k = view.k, Wd = view.W, Hd = view.H;
    const dive = smooth(range(f, 0.8, 0.97));
    const hy = lerp(-90, -470, dive), hpx = ch / 2 + k * hy;

    /* sky */
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    A.sky(ctx, view, T, M.max(2, hpx));
    A.stars(ctx, view, T.stars, hpx, time);
    if (T.stars > 0.45 && view.milky) {
      ctx.save(); ctx.globalAlpha = 0.5 * T.stars; ctx.globalCompositeOperation = 'lighter';
      const w2 = cw * 1.3, h2 = w2 * 0.5; ctx.drawImage(view.milky, cw * 0.55 - w2 / 2, hpx * 0.45 - h2 / 2, w2, h2);
      ctx.restore();
    }
    ctx.setTransform(k, 0, 0, k, cw / 2, ch / 2);
    const MOON_A = [0.28, 0.8, 1, 0.7, 0.3], mA = lerp(MOON_A[T.i0], MOON_A[T.i1], T.t);
    const sd = SC.sunD(idx), sunE = sd < 0 ? sd * 3 : sd > 1 ? -(sd - 1) * 3 : M.sin(M.PI * sd);
    const sx = lerp(300, -40, clamp(sd, 0, 1)) * (sd > 0.5 ? 1 : lerp(0.35, 1, 0)) , sy = hy - sunE * 300;
    const mx = -300, my = hy - 340;
    if (view.moon) A.moon(ctx, view.moon, mx, my, 62, mA);
    if (sd > -0.12 && sd < 1.12) {
      const sxx = sd < 0.5 ? lerp(120, 60, clamp(sd * 2, 0, 1)) : sx;
      A.sun(ctx, sxx, sy, 44 * (1 + 0.4 * (1 - M.max(0, sunE))), 1);
      if (sunE < 0.4 && sunE > -0.1) A.rays(ctx, sxx, sy, 520, 9, 0.16, time, '#ffd8a0');
    }

    /* the sea, and the island at the end, painted into the land buffer so they take the same grade */
    const L = Lg.g;
    L.setTransform(1, 0, 0, 1, 0, 0); L.globalCompositeOperation = 'source-over'; L.clearRect(0, 0, cw, ch);
    L.setTransform(k, 0, 0, k, cw / 2, ch / 2);
    const gr = L.createLinearGradient(0, hy, 0, hy + 760);
    gr.addColorStop(0, '#cfe9ee'); gr.addColorStop(0.1, '#8ed0dc'); gr.addColorStop(0.36, '#3fa1bd'); gr.addColorStop(1, '#14578a');
    L.fillStyle = gr; L.fillRect(-Wd / 2 - 6, hy, Wd + 12, Hd + 800);
    const tex = W.S.seaTex, TW = 1024, res = 0.6, N = 16, D = Hd / 2 - hy + 60;
    L.globalAlpha = 0.85;
    for (let j = 0; j < N; j++) {
      const d0 = D * M.pow(j / N, 1.7), d1 = D * M.pow((j + 1) / N, 1.7), dm = (d0 + d1) / 2;
      if (dm < 44) continue;
      const ty0 = clamp(d0 * 0.9, 0, 740), ty1 = clamp(d1 * 0.9, ty0 + 1, 750), sc = M.max(0.05, dm * 0.9 / 430), tw = TW * sc;
      const off = (time * 14 * sc + j * 37) % tw;
      for (let x = -Wd / 2 - off; x < Wd / 2; x += tw) L.drawImage(tex, 0, ty0 * res, TW * res, (ty1 - ty0) * res, x, hy + d0, tw + 0.6, d1 - d0 + 0.8);
    }
    L.globalAlpha = 1;
    /* crests rushing toward us */
    L.fillStyle = 'rgba(240,251,255,0.8)';
    const HS = 18;
    for (const c of CR) {
      const e = ((c.q - f * 16) % 1 + 1) % 1, z = 4.2 + e * e * 62, dy = HS * F0 / z;
      if (dy > Hd / 2 - hy + 20) continue;
      const wd = c.len * F0 / z * 1.4, th = 0.14 * F0 / z + 0.5, x = c.u * 42 * F0 / z;
      L.globalAlpha = (1 - e) * 0.7 * smooth(range(z, 62, 40));
      L.beginPath(); L.ellipse(x, hy + dy, wd, th, 0, 0, TAU); L.fill();
    }
    L.globalAlpha = 1;
    /* the hill, rising out of the dawn */
    const ie = smooth(range(f, 0.86, 1.0));
    if (ie > 0.001) {
      const sc = lerp(0.07, 0.92, M.pow(ie, 1.5)), ox = lerp(10, 0, ie), oy = lerp(hy + 26, 150, M.pow(ie, 1.2));
      L.setTransform(1, 0, 0, 1, 0, 0);
      W.xf = { s: sc, x: ox - 60 * sc, y: oy - 170 * sc };
      W.swingAmp = 0.08;
      W.drawHomeLayers(L, view, { x: 0, y: 0, zoom: 1 }, time, 1);
      W.xf = null;
    }
    L.setTransform(1, 0, 0, 1, 0, 0);
    L.globalCompositeOperation = 'source-atop'; L.fillStyle = css(T.tint, T.ta); L.fillRect(0, 0, cw, ch);
    L.globalCompositeOperation = 'source-over';
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(Lg.c, 0, 0);
    const fake = { x: 0, y: W.HORIZON - hy, zoom: 1 };
    W.haze(ctx, view, fake, T, 0.7);
    if (T.stars > 0.1 && mA > 0.2) W.glitter(ctx, view, fake, cw / 2 + k * mx, T.stars * 0.8 * mA, '#cfe0ff', time);
    if (sd > -0.05 && sd < 1.05 && sunE < 0.45) W.glitter(ctx, view, fake, cw / 2 + k * (sd < 0.5 ? lerp(120, 60, clamp(sd * 2, 0, 1)) : sx), 0.8 * clamp(1 - M.abs(sunE) * 1.5), '#ffdcaa', time);

    /* clouds, far to near; Sora sits in the middle of the list */
    ctx.setTransform(k, 0, 0, k, cw / 2, ch / 2);
    const vis = [];
    for (const c of CLD) {
      const z = c.Z0 - DTOT * f;
      if (z > ZFAR || z < ZNEAR) continue;
      vis.push({ c, z });
    }
    vis.sort((a, b) => b.z - a.z);
    const px = M.sin(time * 0.45) * 34, py = lerp(176, 70, dive) + M.sin(time * 0.9) * 6, ps = lerp(1.3, 0.8, dive);
    let drewSora = false;
    const cloud = (o) => {
      const c = o.c, z = o.z, s = F0 / z;
      const a = c.a * smooth(range(z, ZFAR, ZFAR - 18)) * smooth(range(z, ZNEAR, 0.95));
      if (a < 0.01) return;
      const x = c.X * s, w = c.w * s;
      if (x + w * 0.6 < -Wd / 2 - 40 || x - w * 0.6 > Wd / 2 + 40) return;
      A.cloud(ctx, T, c.s, x, hy + c.alt * s, w, a, c.flip);
    };
    for (const o of vis) {
      if (!drewSora && o.z < ZS) { soraRear(ctx, G, px, py, ps, time, M.sin(time * 0.45 + 1.2) * 0.1); drewSora = true; }
      cloud(o);
    }
    if (!drewSora) soraRear(ctx, G, px, py, ps, time, M.sin(time * 0.45 + 1.2) * 0.1);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    return { T, f };
  };
})();
