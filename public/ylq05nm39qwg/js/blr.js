/* blr.js: the boy's side of the world. A hazy Bangalore: a far skyline with the Vidhana Soudha and glass towers, mid-rise roofs and palms,
   close neighbours with their tanks and laundry, and the rooftop terrace where he waits with a tumbler of filter coffee. Painted once at load. */
(function () {
  'use strict';
  const SB = window.SB, A = SB.art, W = SB.world, M = Math, TAU = SB.TAU, rng = SB.rng, mk = SB.mk, mixc = SB.mixc, css = SB.css;
  const Bl = (SB.blr = { S: {} });
  Bl.X = 5200;                       /* camera focus x for his scene */
  Bl.TOP = 262;                      /* the height he sits at: the roof edge */
  Bl.SEAT = { x: Bl.X + 120, y: Bl.TOP };
  Bl.END = Bl.SEAT.x - 22;           /* the open corner of the roof */
  Bl.FLOOR = Bl.TOP - 7;             /* the walkable roof surface */
  Bl.CUP = { x: Bl.END + 50, y: Bl.FLOOR };
  const dot = W.dot, HZ = '#e4f0f6';
  const WALLS = ['#f3d9b8', '#e9b99a', '#d9e4c6', '#f2e3a6', '#cfdce8', '#e8c8cb', '#dccfb6', '#f0c7a0'];
  const hz = (c, k) => css(mixc(c, HZ, k));            /* a colour pushed toward the haze */

  /* ---------- shared bits ---------- */
  function sintex(g, cx, by, s) {          /* the black ribbed water tank on every Indian roof */
    const w = 62 * s, h = 58 * s;
    g.fillStyle = '#8a8478'; g.fillRect(cx - w * 0.55, by - 5 * s, w * 1.1, 5 * s);
    const gr = g.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
    gr.addColorStop(0, '#4d525c'); gr.addColorStop(0.28, '#2d3138'); gr.addColorStop(1, '#15171c');
    g.fillStyle = gr;
    g.beginPath(); g.moveTo(cx - w * 0.46, by - 5 * s); g.lineTo(cx - w * 0.5, by - h * 0.7); g.quadraticCurveTo(cx - w * 0.5, by - h, cx - w * 0.3, by - h - 6 * s);
    g.lineTo(cx + w * 0.3, by - h - 6 * s); g.quadraticCurveTo(cx + w * 0.5, by - h, cx + w * 0.5, by - h * 0.7); g.lineTo(cx + w * 0.46, by - 5 * s); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(150,160,175,0.28)'; g.lineWidth = M.max(0.8, 1.1 * s);
    for (let i = 1; i < 4; i++) { const y = by - 5 * s - (h - 5 * s) * i / 4; g.beginPath(); g.moveTo(cx - w * 0.5, y); g.lineTo(cx + w * 0.5, y); g.stroke(); }
    g.fillStyle = '#23262c'; g.beginPath(); g.ellipse(cx, by - h - 6 * s, w * 0.3, 3.4 * s, 0, 0, TAU); g.fill();
    g.fillStyle = '#3c4048'; g.fillRect(cx - 5 * s, by - h - 12 * s, 10 * s, 6 * s);
  }

  function palm(g, x, by, h, lean, trunkC, frondC, r) {
    const tx = x + lean, ty = by - h;
    g.lineCap = 'round';
    g.strokeStyle = trunkC; g.lineWidth = M.max(2.2, h * 0.05);
    g.beginPath(); g.moveTo(x, by); g.quadraticCurveTo(x + lean * 0.15, by - h * 0.55, tx, ty); g.stroke();
    g.strokeStyle = 'rgba(40,30,20,0.22)'; g.lineWidth = M.max(0.8, h * 0.012);
    for (let k = 1; k < 9; k++) {
      const t = k / 9, px = (1 - t) * (1 - t) * x + 2 * (1 - t) * t * (x + lean * 0.15) + t * t * tx, py = by - h * t;
      g.beginPath(); g.moveTo(px - h * 0.022, py); g.lineTo(px + h * 0.022, py); g.stroke();
    }
    for (let i = 0; i < 9; i++) {
      const phi = (15 + i * 18.75) * M.PI / 180, len = h * (0.34 + 0.12 * r()) * (0.7 + 0.3 * M.abs(M.cos(phi)));
      const mx = tx + M.cos(phi) * len * 0.7, my = ty - M.sin(phi) * len * 0.7, ex = tx + M.cos(phi) * len, ey = ty - M.sin(phi) * len * 0.35 + len * 0.34;
      g.strokeStyle = frondC; g.lineWidth = M.max(2, h * 0.04);
      g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(mx, my, ex, ey); g.stroke();
      g.strokeStyle = 'rgba(255,255,215,0.16)'; g.lineWidth = M.max(0.8, h * 0.012);
      g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(mx, my - 1, ex, ey); g.stroke();
    }
    dot(g, tx, ty + 2, M.max(2, h * 0.05), trunkC);
  }

  function rainTree(g, x, by, s, r, hk) {
    g.fillStyle = hz('#5a4638', hk); g.fillRect(x - 3 * s, by - 36 * s, 6 * s, 36 * s);
    const cols = ['#4f8a5e', '#62a06a', '#7bb878', '#3f7a52'];
    for (let i = 0; i < 7; i++) dot(g, x + (r() - 0.5) * 48 * s, by - (46 + r() * 22) * s, (14 + r() * 10) * s, hz(cols[(r() * cols.length) | 0], hk));
  }

  /* one apartment block. lod 0 = far and small, lod 1 = close and detailed */
  function block(g, x, B, w, h, wall, r, lod, hk) {
    const H = (c) => hz(c, hk), y0 = B - h;
    const gr = g.createLinearGradient(x, 0, x + w, 0);
    gr.addColorStop(0, H(mixc(wall, '#ffffff', 0.16))); gr.addColorStop(1, H(mixc(wall, '#7e6a78', 0.3)));
    g.fillStyle = gr; g.fillRect(x, y0, w, h);
    if (lod) for (let i = 0; i < w / 5; i++) { g.fillStyle = 'rgba(70,50,40,' + (0.03 + 0.05 * r()).toFixed(3) + ')'; g.fillRect(x + r() * w, y0 + r() * h * 0.25, 2 + r() * 4, h * (0.3 + r() * 0.6)); }
    const fh = lod ? 42 : 21, floors = M.max(2, M.floor((h - 14) / fh)), cols = M.max(2, M.round(w / (lod ? 40 : 17)));
    const ww = lod ? 20 : 8, wh = lod ? 28 : 11;
    for (let f = 0; f < floors; f++) {
      const fy = y0 + 14 + f * fh;
      g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(x, fy + fh - 5, w, lod ? 2.4 : 1.2);
      g.fillStyle = 'rgba(60,40,40,0.1)'; g.fillRect(x, fy + fh - 3, w, lod ? 3 : 1.4);
      for (let c = 0; c < cols; c++) {
        const cx = x + w * (c + 0.5) / cols;
        if (lod) {
          g.fillStyle = H('#b9a58e'); g.fillRect(cx - ww / 2 - 5, fy - 4, ww + 10, 3.4);
          g.fillStyle = 'rgba(20,10,10,0.2)'; g.fillRect(cx - ww / 2 - 4, fy - 0.6, ww + 8, 2.6);
          g.fillStyle = H('#f3ead6'); g.fillRect(cx - ww / 2 - 2, fy + 2, ww + 4, wh + 3);
        }
        const gg = g.createLinearGradient(0, fy + 3, 0, fy + 3 + wh); gg.addColorStop(0, H('#5f7aa0')); gg.addColorStop(1, H('#34496e'));
        g.fillStyle = gg; g.fillRect(cx - ww / 2, fy + (lod ? 4 : 3), ww, wh);
        if (lod) {
          g.strokeStyle = 'rgba(30,28,36,0.8)'; g.lineWidth = 1.1;
          for (let bx = cx - ww / 2 + 3; bx < cx + ww / 2; bx += 4.6) { g.beginPath(); g.moveTo(bx, fy + 4); g.lineTo(bx, fy + 4 + wh); g.stroke(); }
          g.beginPath(); g.moveTo(cx - ww / 2, fy + 4 + wh * 0.5); g.lineTo(cx + ww / 2, fy + 4 + wh * 0.5); g.stroke();
          if ((c + f) % 4 === 1) { g.fillStyle = H('#9aa0a8'); g.fillRect(cx - 8, fy + wh + 10, 16, 11); g.fillStyle = 'rgba(30,30,40,0.55)'; g.beginPath(); g.arc(cx, fy + wh + 15.5, 4, 0, TAU); g.fill(); }
          if (f > 0 && (c + f) % 3 === 0) {
            g.fillStyle = H('#cdbfa8'); g.fillRect(cx - ww / 2 - 8, fy + wh + 8, ww + 16, 4);
            g.strokeStyle = 'rgba(30,28,36,0.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx - ww / 2 - 8, fy + wh - 6); g.lineTo(cx + ww / 2 + 8, fy + wh - 6); g.stroke();
            dot(g, cx - 4, fy + wh + 5, 3.6, H('#4f9a58')); dot(g, cx + 6, fy + wh + 6, 3, H('#e0884a'));
          }
        }
      }
    }
    g.fillStyle = H(mixc(wall, '#5a4a52', 0.34)); g.fillRect(x - 1.5, y0 - (lod ? 6 : 3), w + 3, lod ? 6 : 3);
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x - 1.5, y0 - (lod ? 6 : 3), w + 3, 1);
    const sc = lod ? 0.9 : 0.5;
    if (r() < 0.6) sintex(g, x + w * (0.2 + 0.6 * r()), y0 - (lod ? 6 : 3), sc);
    if (r() < 0.35) { const mx = x + w * (0.1 + 0.4 * r()), mw = lod ? 36 : 18, mh = lod ? 28 : 13; g.fillStyle = H(mixc(wall, '#7e6a78', 0.18)); g.fillRect(mx, y0 - (lod ? 6 : 3) - mh, mw, mh); g.fillStyle = 'rgba(40,30,30,0.5)'; g.fillRect(mx + mw * 0.3, y0 - (lod ? 6 : 3) - mh * 0.7, mw * 0.28, mh * 0.7); }
    if (r() < 0.3) { const dx = x + w * (0.15 + 0.7 * r()), dy = y0 - (lod ? 6 : 3); g.strokeStyle = H('#6a6a74'); g.lineWidth = lod ? 1.6 : 1; g.beginPath(); g.moveTo(dx, dy); g.lineTo(dx, dy - (lod ? 14 : 7)); g.stroke(); g.fillStyle = H('#e8e6e0'); g.beginPath(); g.ellipse(dx + 2, dy - (lod ? 16 : 8), lod ? 7 : 3.4, lod ? 5 : 2.4, -0.5, 0, TAU); g.fill(); }
  }

  /* ============ the far skyline (p = 0.2) ============ */
  function makeFar() {
    const Wd = 2600, Ht = 330, res = 0.5, B = Ht, cv = mk(Wd * res, Ht * res), g = cv.g, r = rng(61);
    g.scale(res, res);
    for (let x = 0; x < Wd; x += 12 + r() * 24) {
      const w = 22 + r() * 36, h = 36 + r() * 90 * (0.45 + 0.55 * M.abs(M.sin(x * 0.0031 + 1)));
      g.fillStyle = hz(['#c9d4e6', '#d5d9e6', '#cbdde3', '#e0d6d2'][(r() * 4) | 0], 0.32);
      g.fillRect(x, B - h, w, h + 1);
      g.fillStyle = 'rgba(90,110,160,0.1)'; for (let yy = B - h + 6; yy < B; yy += 7) g.fillRect(x, yy, w, 0.9);
      if (r() < 0.22) { g.fillStyle = hz('#8e939b', 0.4); g.fillRect(x + w * 0.3, B - h - 10, 9, 10); }
    }
    const glass = (x, w, h, tone, slant) => {
      const gr = g.createLinearGradient(x, 0, x + w, 0);
      gr.addColorStop(0, hz('#a9ccd8', tone)); gr.addColorStop(0.55, hz('#7fa7bc', tone)); gr.addColorStop(1, hz('#5f879f', tone));
      g.fillStyle = gr;
      if (slant) { g.beginPath(); g.moveTo(x, B); g.lineTo(x, B - h + w * 0.55); g.lineTo(x + w, B - h); g.lineTo(x + w, B); g.closePath(); g.fill(); }
      else { g.fillRect(x, B - h, w, h + 1); g.fillStyle = hz('#d4e2ea', tone); g.fillRect(x - 1, B - h - 3, w + 2, 3); g.fillRect(x + w * 0.2, B - h - 12, w * 0.6, 9); g.fillRect(x + w * 0.48, B - h - 34, 2, 22); }
      g.fillStyle = 'rgba(40,70,100,0.2)'; for (let yy = B - h + 8; yy < B; yy += 5.5) g.fillRect(x, yy, w, 0.8);
      g.fillStyle = 'rgba(255,255,255,0.2)'; g.beginPath(); g.moveTo(x + w * 0.1, B - h + (slant ? w * 0.5 : 0)); g.lineTo(x + w * 0.45, B - h + (slant ? w * 0.28 : 0)); g.lineTo(x + w * 0.1, B - h + w * 0.95); g.closePath(); g.fill();
    };
    for (const t of [[330, 46, 190, 0], [384, 38, 150, 1], [430, 52, 230, 0], [1760, 44, 180, 1], [1810, 56, 140, 0], [1868, 40, 220, 0], [2010, 48, 170, 1], [2290, 52, 200, 0], [2352, 40, 150, 1], [2420, 46, 120, 0]]) glass(t[0], t[1], t[2], 0.36, t[3]);

    const gopuram = (cx) => {
      const base = hz('#d49a74', 0.3), band = hz('#f1dec6', 0.3), dark = hz('#a9694a', 0.3);
      g.fillStyle = band; g.fillRect(cx - 62, B - 26, 124, 26);
      g.fillStyle = dark; for (let x = cx - 58; x < cx + 58; x += 8) g.fillRect(x, B - 22, 4, 22);
      for (let i = 0; i < 7; i++) {
        const w = 74 - i * 9, y = B - 26 - (i + 1) * 15;
        g.fillStyle = i % 2 ? base : hz('#e2b08a', 0.3); g.fillRect(cx - w / 2, y, w, 15);
        g.fillStyle = band; g.fillRect(cx - w / 2 - 2, y, w + 4, 2.4);
        g.fillStyle = dark; for (let k = 0; k < 4; k++) g.fillRect(cx - w / 2 + 6 + k * (w - 12) / 3.4, y + 5, 4, 7);
      }
      const top = B - 26 - 7 * 15;
      g.fillStyle = base; g.beginPath(); g.moveTo(cx - 14, top); g.quadraticCurveTo(cx, top - 24, cx + 14, top); g.closePath(); g.fill();
      for (const dx of [-10, 0, 10]) { g.fillStyle = hz('#d9b65a', 0.3); g.fillRect(cx + dx - 0.8, top - 18, 1.6, 8); dot(g, cx + dx, top - 19, 1.8, hz('#d9b65a', 0.3)); }
    };
    gopuram(640);

    const vidhana = (cx) => {      /* the legislature: granite, a long colonnade, a portico and one great dome */
      const col = hz('#cba99c', 0.28), dk = hz('#a07d72', 0.28), lt = hz('#e2c8bc', 0.28), dome = hz('#d9bba8', 0.26), w = 380, h = 52;
      g.fillStyle = col; g.fillRect(cx - w / 2, B - h, w, h);
      g.fillStyle = lt; g.fillRect(cx - w / 2 - 3, B - h - 5, w + 6, 6);
      g.fillStyle = dk; for (let x = cx - w / 2 + 6; x < cx + w / 2 - 3; x += 9) g.fillRect(x, B - h + 10, 3, h - 10);
      for (const s of [-1, 1]) {
        const px = cx + s * (w / 2 - 26);
        g.fillStyle = col; g.fillRect(px - 24, B - h - 26, 48, 26);
        g.fillStyle = dk; for (let x = px - 20; x < px + 20; x += 8) g.fillRect(x, B - h - 18, 3, 18);
        g.fillStyle = dome; g.beginPath(); g.ellipse(px, B - h - 26, 17, 15, 0, M.PI, 0); g.fill();
        g.fillRect(px - 1, B - h - 46, 2, 8);
      }
      const pw = 150, ph = 96;
      g.fillStyle = col; g.fillRect(cx - pw / 2, B - ph, pw, ph);
      g.fillStyle = lt; g.beginPath(); g.moveTo(cx - pw / 2 - 8, B - ph + 3); g.lineTo(cx, B - ph - 26); g.lineTo(cx + pw / 2 + 8, B - ph + 3); g.closePath(); g.fill();
      g.fillStyle = dk; for (let x = cx - pw / 2 + 8; x < cx + pw / 2 - 4; x += 12) g.fillRect(x, B - ph + 18, 4.4, ph - 18);
      g.fillStyle = col; g.fillRect(cx - 46, B - ph - 40, 92, 22);
      g.fillStyle = dk; for (let x = cx - 40; x < cx + 40; x += 10) g.fillRect(x, B - ph - 34, 3, 14);
      g.fillStyle = dome; g.beginPath(); g.ellipse(cx, B - ph - 40, 38, 36, 0, M.PI, 0); g.fill();
      g.fillStyle = lt; g.fillRect(cx - 2, B - ph - 90, 4, 16); dot(g, cx, B - ph - 92, 3, hz('#d9b65a', 0.26));
      g.fillStyle = '#d3563c'; g.fillRect(cx + 2, B - ph - 100, 14, 8);
    };
    vidhana(1180);

    const lattice = (x, h) => {
      g.strokeStyle = hz('#7a8394', 0.35); g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(x - 9, B); g.lineTo(x, B - h); g.lineTo(x + 9, B); g.stroke();
      for (let y = B - 8; y > B - h + 14; y -= 14) { const hw = 9 * (1 - (B - y) / h); g.beginPath(); g.moveTo(x - hw, y); g.lineTo(x + hw, y - 14); g.moveTo(x + hw, y); g.lineTo(x - hw, y - 14); g.stroke(); }
    };
    lattice(1560, 200); lattice(2160, 150);

    /* trees along the base: the garden city */
    for (let x = 0; x < Wd; x += 14 + r() * 26) {
      for (let k = 0; k < 3; k++) dot(g, x + (r() - 0.5) * 26, B - 6 - r() * 15, 11 + r() * 14, hz(['#5f8f6a', '#76a47a', '#4e7f5c'][k], 0.38));
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    const hg = g.createLinearGradient(0, 0, 0, cv.c.height);
    hg.addColorStop(0, 'rgba(228,240,246,0.04)'); hg.addColorStop(1, 'rgba(228,240,246,0.55)');
    g.fillStyle = hg; g.fillRect(0, 0, cv.c.width, cv.c.height);
    g.globalCompositeOperation = 'source-over';
    return { c: A.soften(cv.c, 0.5), x: -300, y: 102 - Ht, w: Wd, h: Ht };
  }

  /* ============ mid-rise roofs and palms (p = 0.5) ============ */
  function makeMid() {
    const Wd = 2800, Ht = 250, res = 0.55, B = Ht, cv = mk(Wd * res, Ht * res), g = cv.g, r = rng(62);
    g.scale(res, res);
    for (let x = -10, i = 0; x < Wd; i++) {
      const w = 44 + r() * 52, h = 66 + r() * 120 * (0.55 + 0.45 * M.abs(M.sin(i * 0.9)));
      block(g, x, B, w, h, WALLS[(r() * WALLS.length) | 0], r, 0, 0.26);
      x += w + 1 + r() * 7;
      if (r() < 0.34) {
        if (r() < 0.55) palm(g, x + 4, B, 70 + r() * 50, (r() - 0.5) * 22, hz('#8a6e52', 0.24), hz('#4f8a58', 0.24), r);
        else rainTree(g, x + 10, B, 1.0 + r() * 0.4, r, 0.26);
        x += 18;
      }
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    const hg = g.createLinearGradient(0, 0, 0, cv.c.height);
    hg.addColorStop(0, 'rgba(228,240,246,0.16)'); hg.addColorStop(1, 'rgba(228,240,246,0.0)');
    g.fillStyle = hg; g.fillRect(0, 0, cv.c.width, cv.c.height);
    g.globalCompositeOperation = 'source-over';
    return { c: A.soften(cv.c, 0.45), x: 700, y: 300 - Ht, w: Wd, h: Ht };
  }

  /* ============ the neighbours, close enough to see their laundry (p = 0.8) ============ */
  function makeNear() {
    const Wd = 3300, Ht = 520, res = 0.62, B = Ht, cv = mk(Wd * res, Ht * res), g = cv.g, r = rng(63);
    g.scale(res, res);
    const laundry = (x0, y0, x1, y1) => {
      g.strokeStyle = 'rgba(40,34,40,0.8)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + 9, x1, y1); g.stroke();
      const cs = ['#f2b632', '#d94f4f', '#f5f1e6', '#3c86c9', '#6fb36a', '#c970a8'];
      for (let t = 0.12; t < 0.9; t += 0.15 + r() * 0.08) {
        const px = x0 + (x1 - x0) * t, py = y0 + (y1 - y0) * t + 9 * 2 * t * (1 - t) * 1.0, w = 8 + r() * 8, h = 12 + r() * 20;
        g.fillStyle = cs[(r() * cs.length) | 0]; g.fillRect(px - w / 2, py, w, h);
        g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(px - w / 2, py, w * 0.3, h);
      }
    };
    let x = 0, i = 0;
    while (x < Wd - 60) {
      if (i % 6 === 3) {      /* an old tiled house between the concrete blocks */
        const w = 150, h = 88, base = B;
        g.fillStyle = '#ecd2ae'; g.fillRect(x, base - h, w, h);
        g.fillStyle = 'rgba(70,50,40,0.12)'; g.fillRect(x + w - 14, base - h, 14, h);
        g.fillStyle = '#b5532f'; g.beginPath(); g.moveTo(x - 12, base - h + 4); g.lineTo(x + w * 0.5, base - h - 52); g.lineTo(x + w + 12, base - h + 4); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(70,24,16,0.35)'; g.lineWidth = 1.2; for (let k = 1; k < 6; k++) { const yy = base - h + 4 - 56 * k / 6, hw = (w * 0.5 + 12) * (1 - k / 6); g.beginPath(); g.moveTo(x + w * 0.5 - hw, yy); g.lineTo(x + w * 0.5 + hw, yy); g.stroke(); }
        g.fillStyle = '#6a4a38'; g.fillRect(x + 8, base - 52, 8, 52); g.fillRect(x + w - 16, base - 52, 8, 52); g.fillRect(x + 4, base - 56, w - 8, 6);
        g.fillStyle = '#3a2418'; g.fillRect(x + 56, base - 54, 36, 54);
        g.fillStyle = '#c4683f'; for (let k = 0; k < 3; k++) { g.fillRect(x + 28 + k * 36, base - 78, 14, 14); dot(g, x + 35 + k * 36, base - 82, 7, '#4f9a58'); }
        x += w + 6; i++; continue;
      }
      const w = 86 + r() * 60, h = 150 + r() * 190 * (0.4 + 0.6 * r());
      block(g, x, B, w, h, WALLS[(i * 3 + 1) % WALLS.length], r, 1, 0.04);
      if (r() < 0.4) laundry(x + 6, B - h - 4, x + w - 6, B - h - 4);
      x += w + 2 + r() * 8; i++;
      if (r() < 0.45) { if (r() < 0.5) palm(g, x + 6, B, 120 + r() * 80, (r() - 0.5) * 36, '#8a6e52', '#4f8a58', r); else rainTree(g, x + 14, B, 1.5 + r() * 0.5, r, 0.04); x += 22; }
    }
    /* a mobile tower on one roof */
    {
      const tx = 780, ty = B - 330;
      g.strokeStyle = '#6a6e78'; g.lineWidth = 1.8;
      g.beginPath(); g.moveTo(tx - 16, ty); g.lineTo(tx, ty - 150); g.lineTo(tx + 16, ty); g.stroke();
      for (let y = ty - 10; y > ty - 140; y -= 16) { const hw = 16 * (1 - (ty - y) / 150); g.beginPath(); g.moveTo(tx - hw, y); g.lineTo(tx + hw, y - 16); g.moveTo(tx + hw, y); g.lineTo(tx - hw, y - 16); g.stroke(); }
      g.fillStyle = '#e8e6e0'; for (const dx of [-8, 0, 8]) g.fillRect(tx + dx - 2, ty - 146, 4, 18);
    }
    /* overhead wires and the crows that sit on them */
    const wires = [[300, 420, 1480, 400], [1480, 400, 2900, 410]];
    g.strokeStyle = 'rgba(30,28,34,0.85)';
    for (const w of wires) {
      g.fillStyle = '#3a3a44'; g.fillRect(w[0] - 3, w[1] - 6, 6, B - w[1] + 6); g.fillRect(w[0] - 24, w[1] - 4, 48, 4);
      for (let k = 0; k < 4; k++) { g.lineWidth = 1.3; g.beginPath(); g.moveTo(w[0] - 20 + k * 13, w[1] - 3); g.quadraticCurveTo((w[0] + w[2]) / 2 + k * 3, M.max(w[1], w[3]) + 34 - k * 4, w[2] - 20 + k * 13, w[3] - 3); g.stroke(); }
    }
    for (const c of [[820, 436], [1020, 444], [2180, 446]]) {
      g.fillStyle = '#23242b'; g.beginPath(); g.ellipse(c[0], c[1], 8, 4.6, -0.1, 0, TAU); g.fill();
      dot(g, c[0] + 7, c[1] - 3, 3, '#23242b'); g.beginPath(); g.moveTo(c[0] + 9, c[1] - 3.4); g.lineTo(c[0] + 14, c[1] - 2); g.lineTo(c[0] + 9, c[1] - 1.4); g.fill();
      g.beginPath(); g.moveTo(c[0] - 7, c[1]); g.lineTo(c[0] - 15, c[1] + 5); g.lineTo(c[0] - 6, c[1] + 3); g.fill();
    }
    return { c: A.soften(cv.c, 0.35), x: 1500, y: 570 - Ht, w: Wd, h: Ht };
  }

  /* ============ the rooftop terrace (p = 1) ============ */
  const TO = { x: Bl.END - 60, y: 80 };            /* world position of the terrace sprite */
  const TW = 1000, TH = 620, E = 60, F = Bl.FLOOR - TO.y;      /* sprite size, the roof corner and the roof line, in sprite units */
  Bl.LINE = { x0: TO.x + E + 372, x1: TO.x + E + 470, y: TO.y + F - 96 };

  function makeTerrace() {
    const res = 0.8, cv = mk(TW * res, TH * res), g = cv.g, r = rng(64);
    g.scale(res, res);
    let gr;
    /* the front of the building */
    gr = g.createLinearGradient(0, F, 0, TH);
    gr.addColorStop(0, '#eecaa2'); gr.addColorStop(1, '#dba983');
    g.fillStyle = gr; g.fillRect(E, F, TW - E, TH - F);
    for (let i = 0; i < 130; i++) { g.fillStyle = 'rgba(90,56,36,' + (0.03 + 0.06 * r()).toFixed(3) + ')'; g.fillRect(E + 4 + r() * (TW - E - 10), F + 8 + r() * 30, 2 + r() * 5, 60 + r() * 360); }
    g.fillStyle = 'rgba(70,40,30,0.22)'; g.fillRect(E, F, 9, TH - F);
    for (let f = 0; f < 3; f++) {
      const y = F + 118 * f + 118;
      g.fillStyle = 'rgba(255,240,215,0.5)'; g.fillRect(E, y, TW - E, 5);
      g.fillStyle = 'rgba(70,40,30,0.18)'; g.fillRect(E, y + 5, TW - E, 3);
    }
    /* windows with grilles and sunshades, a balcony, an air conditioner */
    for (let f = 0; f < 3; f++) {
      for (let k = 0; k < 7; k++) {
        const cx = E + 76 + k * 130, wy = F + 34 + f * 118;
        g.fillStyle = '#b9a58e'; g.fillRect(cx - 29, wy - 11, 58, 5.4);
        g.fillStyle = 'rgba(40,20,10,0.22)'; g.fillRect(cx - 28, wy - 6, 56, 3.4);
        g.fillStyle = '#f6ecd8'; g.fillRect(cx - 23, wy - 3, 46, 64);
        const gg = g.createLinearGradient(0, wy, 0, wy + 58); gg.addColorStop(0, '#3c5478'); gg.addColorStop(1, '#25375c');
        g.fillStyle = gg; g.fillRect(cx - 20, wy, 40, 58);
        g.fillStyle = 'rgba(190,220,255,0.18)'; g.beginPath(); g.moveTo(cx - 20, wy); g.lineTo(cx - 2, wy); g.lineTo(cx - 20, wy + 26); g.closePath(); g.fill();
        g.fillStyle = '#f6ecd8'; g.fillRect(cx - 1, wy, 2, 58); g.fillRect(cx - 20, wy + 27, 40, 2.4);
        g.strokeStyle = 'rgba(30,28,36,0.85)'; g.lineWidth = 1.3;
        for (let bx = cx - 17; bx < cx + 20; bx += 6) { g.beginPath(); g.moveTo(bx, wy); g.lineTo(bx, wy + 58); g.stroke(); }
        g.beginPath(); g.moveTo(cx - 20, wy + 20); g.lineTo(cx + 20, wy + 20); g.moveTo(cx - 20, wy + 42); g.lineTo(cx + 20, wy + 42); g.stroke();
        g.fillStyle = '#d6c3a6'; g.fillRect(cx - 27, wy + 61, 54, 4.4);
        if ((k + f) % 3 === 0) { g.fillStyle = '#aab0b8'; g.fillRect(cx - 16, wy + 68, 32, 20); g.fillStyle = 'rgba(30,30,40,0.55)'; g.beginPath(); g.arc(cx, wy + 78, 7.4, 0, TAU); g.fill(); g.strokeStyle = 'rgba(70,90,110,0.5)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(cx + 16, wy + 84); g.lineTo(cx + 22, wy + 108); g.stroke(); }
        else if ((k + f) % 3 === 1 && f > 0) {
          g.fillStyle = '#cdbfa8'; g.fillRect(cx - 38, wy + 62, 76, 5);
          g.strokeStyle = 'rgba(30,28,36,0.78)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(cx - 38, wy + 40); g.lineTo(cx + 38, wy + 40); g.stroke();
          g.lineWidth = 1; for (let bx = cx - 36; bx <= cx + 36; bx += 6) { g.beginPath(); g.moveTo(bx, wy + 40); g.lineTo(bx, wy + 62); g.stroke(); }
          dot(g, cx - 18, wy + 55, 6, '#4f9a58'); dot(g, cx - 10, wy + 52, 5, '#6fb36a'); dot(g, cx + 16, wy + 56, 5.6, '#e0884a'); dot(g, cx + 24, wy + 53, 4, '#f2b632');
        }
      }
    }
    /* a drainpipe and a bundle of wires down the front */
    g.fillStyle = '#e8e2d2'; g.fillRect(E + 142, F, 6, TH - F); g.fillStyle = 'rgba(40,30,30,0.3)'; g.fillRect(E + 146, F, 2, TH - F);
    g.strokeStyle = 'rgba(30,28,34,0.8)'; g.lineWidth = 1.4; for (const dx of [0, 3]) { g.beginPath(); g.moveTo(E + 912 + dx, F + 14); g.lineTo(E + 912 + dx, TH); g.stroke(); }

    /* the roof edge */
    g.fillStyle = '#bdb3a3'; g.fillRect(E - 4, F, TW - E + 4, 14);
    g.fillStyle = '#ddd4c4'; g.fillRect(E - 4, F, TW - E + 4, 3);
    g.fillStyle = 'rgba(60,40,30,0.3)'; g.fillRect(E - 4, F + 14, TW - E + 4, 6);
    /* the front parapet, starting a little way from the open corner */
    const PX = E + 78, PH = 26, top = F - PH - 5;
    g.fillStyle = '#e6c29b'; g.fillRect(PX, F - PH, TW - PX, PH);
    g.fillStyle = 'rgba(70,40,30,0.12)'; g.fillRect(PX, F - 6, TW - PX, 6);
    g.fillStyle = '#d3c9b8'; g.fillRect(PX - 3, top, TW - PX + 3, 6);
    g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(PX - 3, top, TW - PX + 3, 1.6);
    g.fillStyle = '#d8b48c'; g.fillRect(PX - 7, top - 4, 12, PH + 9); g.fillStyle = '#d3c9b8'; g.fillRect(PX - 9, top - 7, 16, 4);
    /* pots on the coping: tulsi, marigold, hibiscus */
    const pot = (cx, kind) => {
      g.fillStyle = '#c4683f'; g.beginPath(); g.moveTo(cx - 9, top - 15); g.lineTo(cx + 9, top - 15); g.lineTo(cx + 6.4, top); g.lineTo(cx - 6.4, top); g.closePath(); g.fill();
      g.fillStyle = '#d9825a'; g.fillRect(cx - 10, top - 18, 20, 4);
      if (kind === 0) for (let i = 0; i < 6; i++) dot(g, cx + (r() - 0.5) * 14, top - 26 - r() * 10, 5.4, ['#3f8a4e', '#4f9a58', '#62a96a'][i % 3]);
      else if (kind === 1) { for (let i = 0; i < 5; i++) dot(g, cx + (r() - 0.5) * 16, top - 24 - r() * 6, 5, '#4f9a58'); for (let i = 0; i < 6; i++) dot(g, cx + (r() - 0.5) * 18, top - 26 - r() * 12, 3.4, i % 2 ? '#f2a02c' : '#f6c43a'); }
      else { for (let i = 0; i < 5; i++) dot(g, cx + (r() - 0.5) * 16, top - 24 - r() * 8, 5.2, '#3f8a4e'); dot(g, cx - 4, top - 34, 4.4, '#e0313c'); dot(g, cx + 7, top - 30, 3.8, '#e0313c'); dot(g, cx, top - 39, 3.2, '#f06a74'); }
    };
    pot(PX + 34, 0); pot(PX + 68, 1); pot(PX + 104, 2);
    /* a satellite dish on a pipe */
    g.strokeStyle = '#6a6a74'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(PX + 150, top); g.lineTo(PX + 150, top - 34); g.stroke();
    g.fillStyle = '#ecebe6'; g.beginPath(); g.ellipse(PX + 154, top - 40, 15, 10, -0.6, 0, TAU); g.fill(); g.fillStyle = 'rgba(70,70,86,0.25)'; g.beginPath(); g.ellipse(PX + 156, top - 38, 11, 7, -0.6, 0, TAU); g.fill();
    g.strokeStyle = '#6a6a74'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(PX + 154, top - 40); g.lineTo(PX + 166, top - 54); g.stroke(); dot(g, PX + 167, top - 55, 2.4, '#6a6a74');

    /* the stair room (mumty) with a green door, a toran of marigolds, and the tank on its roof */
    const MX = E + 196, MW = 140, MH = 118;
    g.fillStyle = '#e8bf94'; g.fillRect(MX, F - MH, MW, MH);
    g.fillStyle = 'rgba(70,40,30,0.18)'; g.fillRect(MX + MW - 18, F - MH, 18, MH);
    g.fillStyle = '#8a3f30'; g.fillRect(MX, F - MH, MW, 10);
    g.fillStyle = '#bdb3a3'; g.fillRect(MX - 8, F - MH - 9, MW + 16, 10); g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(MX - 8, F - MH - 9, MW + 16, 2);
    g.fillStyle = '#2f7a5a'; g.beginPath(); g.moveTo(MX + 24, F); g.lineTo(MX + 24, F - 66); g.arc(MX + 43, F - 66, 19, M.PI, 0); g.lineTo(MX + 62, F); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(10,50,36,0.55)'; g.lineWidth = 1.6; g.strokeRect(MX + 29, F - 62, 28, 24); g.strokeRect(MX + 29, F - 32, 28, 28);
    dot(g, MX + 55, F - 36, 2.2, '#d9b65a');
    g.fillStyle = '#d9c9a8'; g.fillRect(MX + 18, F - 4, 50, 4);
    g.strokeStyle = 'rgba(60,90,40,0.9)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(MX + 20, F - 94); g.quadraticCurveTo(MX + 43, F - 80, MX + 66, F - 94); g.stroke();
    for (let i = 0; i < 9; i++) { const t = i / 8, px = MX + 22 + t * 44, py = (1 - t) * (1 - t) * (F - 94) + 2 * (1 - t) * t * (F - 80) + t * t * (F - 94); dot(g, px, py + 3, 3.6, i % 2 ? '#f2a02c' : '#f6c43a'); }
    g.fillStyle = '#f6ecd8'; g.fillRect(MX + 88, F - 94, 34, 34);
    g.fillStyle = '#25375c'; g.fillRect(MX + 91, F - 91, 28, 28);
    g.strokeStyle = 'rgba(30,28,36,0.85)'; g.lineWidth = 1.4; for (let bx = MX + 95; bx < MX + 119; bx += 5.4) { g.beginPath(); g.moveTo(bx, F - 91); g.lineTo(bx, F - 63); g.stroke(); }
    g.strokeStyle = '#3b3b44'; g.lineWidth = 2; g.beginPath(); g.moveTo(MX + MW + 6, F - MH - 4); g.lineTo(MX + MW + 6, F); g.moveTo(MX + MW + 16, F - MH - 4); g.lineTo(MX + MW + 16, F); g.stroke();
    g.lineWidth = 1.4; for (let y = F - 10; y > F - MH; y -= 12) { g.beginPath(); g.moveTo(MX + MW + 6, y); g.lineTo(MX + MW + 16, y); g.stroke(); }
    sintex(g, MX + 66, F - MH - 9, 1.25);
    /* two crows keeping an eye on things */
    const crow = (x, y, s) => {
      g.fillStyle = '#23242b'; g.beginPath(); g.ellipse(x, y, 9 * s, 5 * s, -0.1, 0, TAU); g.fill(); dot(g, x + 8 * s, y - 3.4 * s, 3.2 * s, '#23242b');
      g.beginPath(); g.moveTo(x + 10 * s, y - 3.8 * s); g.lineTo(x + 16 * s, y - 2 * s); g.lineTo(x + 10 * s, y - 1.4 * s); g.fill();
      g.beginPath(); g.moveTo(x - 8 * s, y); g.lineTo(x - 17 * s, y + 5 * s); g.lineTo(x - 7 * s, y + 3 * s); g.fill();
      g.fillStyle = '#6c7078'; g.beginPath(); g.ellipse(x + 3 * s, y - 2.6 * s, 4 * s, 2.4 * s, 0, 0, TAU); g.fill();
      g.strokeStyle = '#23242b'; g.lineWidth = 1.2 * s; g.beginPath(); g.moveTo(x - 1, y + 4 * s); g.lineTo(x - 1, y + 8 * s); g.moveTo(x + 3 * s, y + 4 * s); g.lineTo(x + 3 * s, y + 8 * s); g.stroke();
    };
    crow(MX + 118, F - MH - 11 - 8, 1.1); crow(MX + MW + 30, F - MH - 4 - 8 + 6, 1);
    /* the clothesline poles, a solar heater beyond them */
    for (const px of [E + 372, E + 470]) { g.strokeStyle = '#3b3b44'; g.lineWidth = 3; g.beginPath(); g.moveTo(px, F); g.lineTo(px, F - 96); g.stroke(); dot(g, px, F - 98, 3, '#3b3b44'); }
    g.strokeStyle = '#3b3b44'; g.lineWidth = 3; g.beginPath(); g.moveTo(E + 372, F - 96); g.lineTo(E + 366, F - 96); g.stroke();
    {
      const sx = E + 540;
      g.strokeStyle = '#4a4a54'; g.lineWidth = 3; g.beginPath(); g.moveTo(sx, F); g.lineTo(sx + 8, F - 36); g.moveTo(sx + 120, F); g.lineTo(sx + 112, F - 36); g.stroke();
      g.fillStyle = '#2c4a78'; g.beginPath(); g.moveTo(sx - 4, F - 8); g.lineTo(sx + 124, F - 8); g.lineTo(sx + 114, F - 56); g.lineTo(sx + 6, F - 56); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(170,200,240,0.4)'; g.lineWidth = 1.2; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(sx - 4 + i * 21.6, F - 8); g.lineTo(sx + 6 + i * 18.2, F - 56); g.stroke(); }
      g.fillStyle = '#d3d6dc'; g.beginPath(); g.moveTo(sx + 6, F - 62); g.lineTo(sx + 114, F - 62); g.lineTo(sx + 114, F - 84); g.lineTo(sx + 6, F - 84); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(sx + 6, F - 84, 108, 5); g.fillStyle = 'rgba(40,50,70,0.25)'; g.fillRect(sx + 6, F - 68, 108, 6);
    }
    /* his coffee: a steel dabarah and tumbler on the roof beside where he sits */
    {
      const cx = Bl.CUP.x - TO.x, cy = F;
      g.fillStyle = '#b9bec6'; g.beginPath(); g.ellipse(cx, cy - 3, 13, 3.8, 0, 0, TAU); g.fill();
      g.fillStyle = '#d6dae0'; g.beginPath(); g.moveTo(cx - 13, cy - 3); g.quadraticCurveTo(cx - 12, cy + 1, cx - 8, cy + 0.6); g.lineTo(cx + 8, cy + 0.6); g.quadraticCurveTo(cx + 12, cy + 1, cx + 13, cy - 3); g.closePath(); g.fill();
      const tg = g.createLinearGradient(cx - 7, 0, cx + 7, 0); tg.addColorStop(0, '#9aa0aa'); tg.addColorStop(0.35, '#f1f3f6'); tg.addColorStop(1, '#8a909b');
      g.fillStyle = tg; g.beginPath(); g.moveTo(cx - 6.4, cy - 5); g.lineTo(cx - 7.6, cy - 21); g.lineTo(cx + 7.6, cy - 21); g.lineTo(cx + 6.4, cy - 5); g.closePath(); g.fill();
      g.fillStyle = '#5a3a26'; g.beginPath(); g.ellipse(cx, cy - 21, 7.6, 2, 0, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(cx - 4.6, cy - 19, 1.6, 12);
    }
    return { c: A.soften(cv.c, 0.3), x: TO.x, y: TO.y, w: TW, h: TH };
  }

  /* ============ build ============ */
  Bl.build = async (step) => {
    const S = Bl.S, st = async () => { if (step) step(); await A.tick(); };
    S.far = makeFar(); await st();
    S.mid = makeMid(); await st();
    S.near = makeNear(); await st();
    S.terrace = makeTerrace(); await st();
  };

  /* ============ drawing ============ */
  Bl.drawGround = (L, view, cam, a) => {            /* the city floor: fills everything under the horizon so no sea shows through */
    if (a < 0.01) return;
    const yh = view.ch / 2 + view.k * cam.zoom * (W.HORIZON - cam.y);
    L.setTransform(1, 0, 0, 1, 0, 0);
    const y0 = M.max(0, yh), gr = L.createLinearGradient(0, yh, 0, yh + 560 * view.k * cam.zoom);
    gr.addColorStop(0, '#dbe8ec'); gr.addColorStop(0.18, '#c4d3cb'); gr.addColorStop(0.6, '#a9ae9a'); gr.addColorStop(1, '#8e8a7c');
    L.globalAlpha = a; L.fillStyle = gr; L.fillRect(0, y0, view.cw, view.ch - y0 + 2); L.globalAlpha = 1;
  };
  const layered = (L, view, cam, a, p, s) => {
    if (a < 0.01) return;
    W.seaLayer(L, view, cam, p);
    L.globalAlpha = a; L.drawImage(s.c, s.x, s.y, s.w, s.h); L.globalAlpha = 1;
  };
  Bl.drawFar = (L, view, cam, a) => layered(L, view, cam, a, 0.2, Bl.S.far);
  Bl.drawMid = (L, view, cam, a) => layered(L, view, cam, a, 0.5, Bl.S.mid);
  Bl.drawNear = (L, view, cam, a) => layered(L, view, cam, a, 0.8, Bl.S.near);

  /* the terrace itself, with the things on it that move: laundry, steam */
  Bl.drawTerrace = (L, view, cam, time, a) => {
    if (a < 0.01) return;
    const vx = W.visX(view, cam, 1);
    if (vx[1] < TO.x) return;
    W.layer(L, view, cam, 1);
    const s = Bl.S.terrace;
    L.globalAlpha = a;
    L.drawImage(s.c, s.x, s.y, s.w, s.h);
    /* laundry on the line */
    const ln = Bl.LINE, wind = 0.55 + 0.45 * M.sin(time * 0.45);
    L.strokeStyle = 'rgba(40,34,40,0.85)'; L.lineWidth = 1.3;
    const sag = (t) => ln.y + 11 * 4 * t * (1 - t);
    L.beginPath(); L.moveTo(ln.x0, ln.y); L.quadraticCurveTo((ln.x0 + ln.x1) / 2, ln.y + 11 * 2, ln.x1, ln.y); L.stroke();
    const cloth = [[0.14, '#f2b632', 14, 54, 0.0], [0.3, '#f5f1e6', 12, 40, 0.8], [0.46, '#d94f4f', 15, 30, 1.6], [0.62, '#3c86c9', 12, 36, 2.4], [0.8, '#6fb36a', 11, 24, 3.1]];
    for (const c of cloth) {
      const px = ln.x0 + (ln.x1 - ln.x0) * c[0], py = sag(c[0]), w = c[2], h = c[3], sw = M.sin(time * 1.3 + c[4]) * 2.6 * wind, sw2 = M.sin(time * 1.9 + c[4] * 1.7) * 1.6 * wind;
      L.fillStyle = c[1];
      L.beginPath(); L.moveTo(px - w / 2, py); L.lineTo(px + w / 2, py); L.lineTo(px + w / 2 + sw, py + h * 0.5); L.lineTo(px + w / 2 + sw2 * 1.4 + 1, py + h); L.lineTo(px - w / 2 + sw2 * 1.4 - 1, py + h); L.lineTo(px - w / 2 + sw, py + h * 0.5); L.closePath(); L.fill();
      L.fillStyle = 'rgba(255,255,255,0.24)'; L.fillRect(px - w / 2, py, w * 0.28, h * 0.86);
      if (c[1] === '#f2b632') { L.fillStyle = '#b3262e'; L.fillRect(px - w / 2 + sw2 * 1.4 - 1, py + h - 5, w + 2, 5); }
    }
    /* steam over the coffee */
    const cx = Bl.CUP.x, cy = Bl.CUP.y - 22;
    L.fillStyle = '#fffaf0';
    for (let i = 0; i < 5; i++) {
      const t = (time * 0.28 + i / 5) % 1, x = cx + M.sin(time * 1.5 + i * 2.1) * 3.2 * t * 2, y = cy - t * 34, rr = 1.8 + t * 4.4;
      L.globalAlpha = a * 0.5 * (1 - t) * M.min(1, t * 6);
      L.beginPath(); L.arc(x, y, rr, 0, TAU); L.fill();
    }
    L.globalAlpha = 1;
  };
})();
