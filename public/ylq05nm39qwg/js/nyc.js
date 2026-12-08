/* nyc.js: the girl's side of the world. A Manhattan skyline across the water, Liberty on her island, an orange ferry,
   a sail boat, a brownstone with a stoop, an iron fence and a park lamp. All of it is painted once, at load, from canvas strokes. */
(function () {
  'use strict';
  const SB = window.SB, A = SB.art, W = SB.world, M = Math, TAU = SB.TAU, rng = SB.rng, mk = SB.mk, mix = SB.mix;
  const N = (SB.nyc = { S: {} });
  const dot = W.dot;

  /* ============ Manhattan, seen across the water (far layer, p = 0.12) ============ */
  const SKY = { x: -1500, y: -250, w: 3700, h: 340, B: 332 };   /* B: the water line inside the sprite; world y = SKY.y + B */

  function makeSkyline() {
    const res = 0.55, B = SKY.B, cv = mk(SKY.w * res, SKY.h * res), g = cv.g, lt = mk(SKY.w * res, SKY.h * res), lg = lt.g;
    g.scale(res, res); lg.scale(res, res);
    const r = rng(2024), LITMAX = 292;            /* no window lights below this: hills and sea stand in front of them */
    const WL = ['#ffe3a6', '#ffd48a', '#fff0c8', '#ffcf7a', '#cfe6ff'];
    const lights = (x, y, w, h, dens) => {
      for (let yy = y + 5; yy < y + h - 3 && yy < LITMAX; yy += 5.4) {
        for (let xx = x + 3; xx < x + w - 4; xx += 4.6) {
          if (r() < dens) { lg.globalAlpha = 0.45 + 0.55 * r(); lg.fillStyle = WL[(r() * WL.length) | 0]; lg.fillRect(xx, yy, 2.2, 2.9); }
        }
      }
      lg.globalAlpha = 1;
    };
    const fillBody = (x, w, tone) => {
      const gr = g.createLinearGradient(x, 0, x + w, 0);
      gr.addColorStop(0, mix('#d4dff3', '#a9b9de', tone)); gr.addColorStop(1, mix('#bccaea', '#8a9bc6', tone));
      return gr;
    };
    const slab = (x, w, h, tone, dens) => {
      const y = B - h;
      g.fillStyle = fillBody(x, w, tone); g.fillRect(x, y, w, h + 1);
      g.fillStyle = 'rgba(64,80,140,' + (0.05 + 0.05 * tone).toFixed(3) + ')';
      for (let yy = y + 6; yy < B; yy += 6) g.fillRect(x, yy, w, 0.9);
      g.fillStyle = 'rgba(255,255,255,0.28)'; g.fillRect(x, y, w, 1.3); g.fillRect(x, y, 1.5, h);
      g.fillStyle = 'rgba(40,52,120,0.16)'; g.fillRect(x + w - 2.2, y, 2.2, h);
      if (dens > 0) lights(x, y, w, h, dens);
    };
    const tank = (cx, y, s) => {
      g.fillStyle = 'rgba(98,88,104,0.9)';
      g.fillRect(cx - 3.4 * s, y - 5 * s, s, 5 * s); g.fillRect(cx + 2.4 * s, y - 5 * s, s, 5 * s);
      g.fillRect(cx - 3.6 * s, y - 14 * s, 7.2 * s, 9 * s);
      g.beginPath(); g.moveTo(cx - 4.4 * s, y - 14 * s); g.lineTo(cx, y - 19 * s); g.lineTo(cx + 4.4 * s, y - 14 * s); g.closePath(); g.fill();
    };
    const setback = (x, w, h, tone, dens) => { slab(x, w, h * 0.5, tone, dens); slab(x + w * 0.12, w * 0.76, h * 0.8, tone, dens); slab(x + w * 0.28, w * 0.44, h, tone, dens); };
    const pyramid = (x, w, h, tone, dens, cap) => {
      slab(x, w, h, tone, dens);
      g.fillStyle = mix('#b9c8e6', '#8798c4', tone);
      g.beginPath(); g.moveTo(x + w * 0.12, B - h); g.lineTo(x + w / 2, B - h - cap); g.lineTo(x + w * 0.88, B - h); g.closePath(); g.fill();
    };
    const slant = (x, w, h, tone, dens) => {
      const y = B - h;
      g.fillStyle = fillBody(x, w, tone);
      g.beginPath(); g.moveTo(x, B); g.lineTo(x, y + w * 0.9); g.lineTo(x + w, y); g.lineTo(x + w, B); g.closePath(); g.fill();
      lights(x, y + w, w, h - w, dens);
    };

    /* the empire state building: stepped tiers, a lantern, a mast, lit at night */
    const esb = (cx, tone) => {
      const H = 240, T = [[86, 0.17], [66, 0.4], [50, 0.54], [36, 0.63], [24, 0.7]];
      for (const t of T) slab(cx - t[0] / 2, t[0], H * t[1], tone, 0.2);
      const yc = B - H * 0.7;
      g.fillStyle = mix('#dfe6f6', '#a7b6da', tone);
      g.beginPath(); g.moveTo(cx - 10, yc); g.lineTo(cx - 7, yc - 14); g.lineTo(cx + 7, yc - 14); g.lineTo(cx + 10, yc); g.closePath(); g.fill();
      g.fillRect(cx - 4.5, yc - 24, 9, 10);
      g.fillRect(cx - 1.6, B - H, 3.2, yc - 24 - (B - H) + 1);
      lg.fillStyle = 'rgba(255,238,190,0.85)'; lg.fillRect(cx - 9, yc - 12, 18, 12); lg.fillRect(cx - 4.5, yc - 24, 9, 10); lg.fillRect(cx - 1.4, yc - 36, 2.8, 12);
      lg.fillStyle = 'rgba(255,220,150,0.5)'; lg.fillRect(cx - 12, yc + 4, 24, 20);
    };
    /* the chrysler building: stacked silver arches and a needle */
    const chrysler = (cx, tone) => {
      const H = 178;
      slab(cx - 21, 42, H * 0.6, tone, 0.2); slab(cx - 17, 34, H * 0.72, tone, 0.18);
      const yb = B - H * 0.72, silver = mix('#e8eefa', '#b3c0e0', tone * 0.7);
      g.fillStyle = silver; g.fillRect(cx - 1.2, B - H, 2.4, H * 0.28);
      for (let i = 0; i < 5; i++) {
        const w = 17 - i * 2.9, yy = yb - 2 - i * 8.5;
        g.fillStyle = silver; g.beginPath(); g.ellipse(cx, yy, w, 9.5, 0, M.PI, 0); g.fill();
        g.fillStyle = 'rgba(90,110,170,0.35)'; g.fillRect(cx - w, yy - 0.4, w * 2, 1);
        lg.fillStyle = 'rgba(236,244,255,0.8)'; lg.beginPath(); lg.ellipse(cx, yy, w, 9.5, 0, M.PI, 0); lg.fill();
      }
      lg.fillStyle = 'rgba(255,240,200,0.9)'; lg.fillRect(cx - 1.2, B - H, 2.4, 22);
    };
    /* one world trade: a tall faceted taper and a long spire */
    const wtc = (cx, tone) => {
      const H = 252, w0 = 50, w1 = 40, yr = B - H * 0.76;
      const gr = g.createLinearGradient(cx - w0 / 2, 0, cx + w0 / 2, 0);
      gr.addColorStop(0, mix('#dfe8f8', '#b2c1e4', tone)); gr.addColorStop(0.5, mix('#c9d6f0', '#98a9d4', tone)); gr.addColorStop(1, mix('#aebdde', '#7f90bd', tone));
      g.fillStyle = gr;
      g.beginPath(); g.moveTo(cx - w0 / 2, B); g.lineTo(cx + w0 / 2, B); g.lineTo(cx + w1 / 2, yr + 6); g.lineTo(cx + w1 / 2 - 4, yr); g.lineTo(cx - w1 / 2 + 4, yr); g.lineTo(cx - w1 / 2, yr + 6); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx, B); g.lineTo(cx, yr); g.stroke();
      g.fillStyle = 'rgba(64,80,140,0.07)'; for (let yy = yr + 6; yy < B; yy += 6) g.fillRect(cx - w0 / 2, yy, w0, 0.9);
      g.fillStyle = mix('#d6e0f4', '#a6b6da', tone); g.fillRect(cx - 1.5, B - H, 3, yr - (B - H) + 1);
      lights(cx - w0 / 2, yr, w0, B - yr, 0.22);
      lg.fillStyle = 'rgba(235,244,255,0.9)'; lg.fillRect(cx - 1, B - H, 2, 12);
    };
    /* the brooklyn bridge: two stone towers with pointed arches, cables and stays */
    const bridge = (cx) => {
      const sp = 230, ty = B - 56, dk = B - 15, tw = 15, stone = mix('#c2bfcc', '#98969f', 0.6), sx = [cx - sp / 2, cx + sp / 2], yc = 2 * (dk - 6) - ty;
      g.fillStyle = stone; g.fillRect(sx[0] - 150, dk, sp + 300, 3.4);
      g.fillStyle = 'rgba(70,82,124,0.5)'; g.fillRect(sx[0] - 150, dk + 3.4, sp + 300, 1.2);
      g.strokeStyle = 'rgba(70,82,124,0.85)'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(sx[0], ty); g.quadraticCurveTo(cx, yc, sx[1], ty); g.stroke();
      for (const s of [-1, 1]) { const t = sx[s < 0 ? 0 : 1]; g.beginPath(); g.moveTo(t, ty); g.quadraticCurveTo(t + s * 75, (ty + dk) / 2 + 16, t + s * 150, dk); g.stroke(); }
      g.lineWidth = 0.7; g.strokeStyle = 'rgba(70,82,124,0.55)';
      for (let x = sx[0] + 8; x < sx[1] - 4; x += 6) {
        const t = (x - sx[0]) / sp, y = (1 - t) * (1 - t) * ty + 2 * (1 - t) * t * yc + t * t * ty;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x, dk); g.stroke();
      }
      g.strokeStyle = 'rgba(70,82,124,0.34)';
      for (const tx of sx) for (const s of [-1, 1]) for (let k = 1; k <= 13; k++) { g.beginPath(); g.moveTo(tx, ty + 3); g.lineTo(tx + s * k * 11, dk); g.stroke(); }
      for (const x of sx) {
        g.fillStyle = stone; g.fillRect(x - tw / 2, ty - 6, tw, B - ty + 6);
        g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(x - tw / 2, ty - 6, 1.6, B - ty + 6);
        g.fillStyle = 'rgba(48,56,98,0.38)'; g.fillRect(x + tw / 2 - 2.2, ty - 6, 2.2, B - ty + 6);
        g.fillStyle = 'rgba(52,60,106,0.55)';
        for (const ay of [ty + 10, dk - 6]) for (const ax of [x - 3.4, x + 3.4]) {
          g.beginPath(); g.moveTo(ax - 1.8, ay + 14); g.lineTo(ax - 1.8, ay + 5); g.quadraticCurveTo(ax - 1.8, ay + 1, ax, ay - 2); g.quadraticCurveTo(ax + 1.8, ay + 1, ax + 1.8, ay + 5); g.lineTo(ax + 1.8, ay + 14); g.closePath(); g.fill();
        }
        g.fillStyle = stone; g.fillRect(x - tw / 2 - 1, ty - 8, tw + 2, 3);
      }
    };

    /* back row: hazy and low contrast, fills the gaps */
    const dens = (x) => 34 + 96 * M.exp(-M.pow((x - 1250) / 240, 2)) + 104 * M.exp(-M.pow((x - 2040) / 280, 2));
    for (let x = 640; x < 2560; x += 16 + r() * 22) slab(x, 20 + r() * 22, dens(x) * (0.62 + 0.5 * r()), 0.08, 0.1);
    bridge(930);

    /* front row */
    const front = (x, w, h, kind) => {
      const tone = 0.5 + 0.35 * r();
      if (kind === 'set') setback(x, w, h, tone, 0.2);
      else if (kind === 'pyr') pyramid(x, w, h, tone, 0.2, 14 + r() * 8);
      else if (kind === 'slant') slant(x, w, h, tone, 0.2);
      else slab(x, w, h, tone, 0.2);
      if (h < 90 && r() < 0.5) tank(x + w * (0.25 + 0.5 * r()), B - h, 1);
    };
    for (let x = 680; x < 790; x += 22 + r() * 10) front(x, 18 + r() * 14, 26 + r() * 22);
    const row = [
      [1060, 38, 78], [1098, 30, 106, 'set'], [1134, 44, 128], [1252, 40, 118], [1292, 46, 150, 'pyr'], [1342, 34, 98], [1378, 42, 134, 'set'], [1424, 30, 86], [1456, 40, 108],
      [1500, 36, 62], [1538, 40, 48], [1580, 34, 72], [1616, 44, 56], [1664, 36, 78, 'pyr'], [1704, 40, 60],
      [1746, 40, 114], [1790, 36, 142, 'set'], [1914, 42, 122], [1960, 38, 134, 'slant'], [2092, 40, 130], [2136, 36, 152, 'set'], [2176, 46, 118], [2226, 38, 100], [2268, 34, 126]
    ];
    for (const a of row) front(a[0], a[1], a[2], a[3]);
    for (let x = 2312; x < 2560; x += 24 + r() * 14) front(x, 20 + r() * 14, 30 + r() * 40);
    wtc(1212, 0.7); chrysler(1880, 0.6); esb(2044, 0.65);

    /* distance haze, thickest at the water */
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    const hz = g.createLinearGradient(0, 0, 0, cv.c.height);
    hz.addColorStop(0, 'rgba(214,232,246,0)'); hz.addColorStop(0.55, 'rgba(214,232,246,0.18)'); hz.addColorStop(1, 'rgba(214,232,246,0.62)');
    g.fillStyle = hz; g.fillRect(0, 0, cv.c.width, cv.c.height);
    g.globalCompositeOperation = 'source-over';
    return { c: A.soften(cv.c, 0.5), lit: A.soften(lt.c, 0.7), x: SKY.x, y: SKY.y, w: SKY.w, h: SKY.h };
  }

  /* ============ Liberty, on her island ============ */
  function makeLiberty() {
    const w = 560, h = 360, Ls = 0.62, res = 0.7;
    const o = W.makeHill({ x: 0, y: 0, w, h, res, seed: 33, base: h * 0.9, amp: h * 0.035, freq: 0.014, top: '#86b394', bot: '#4b7a72', hi: '#bfdcb0', lo: '#34605a', rim: '#e0f0d8', strokes: 100, stroke: 18, soft: 0.5,
      edges: [{ x0: w * 0.3, x1: 0, drop: h * 0.6 }, { x0: w * 0.7, x1: w, drop: h * 0.6 }],
      trees: { n: 8, size: 12, cols: ['#3f7d5a', '#5b9a68', '#9acd7e'] } });
    const cv = mk(w * res, h * res), g = cv.g;
    g.scale(res, res);
    g.drawImage(o.c, 0, 0, w, h);
    const bx = w * 0.5, by = o.prof(bx);
    /* the star fort */
    g.save(); g.translate(bx, by + 2);
    g.fillStyle = '#b9b19f'; g.beginPath(); g.moveTo(-76, 8); g.lineTo(-60, -14);
    for (let i = 0; i < 7; i++) { const x0 = -60 + i * 17.1; g.lineTo(x0, -14); g.lineTo(x0 + 8.5, -21); g.lineTo(x0 + 17.1, -14); }
    g.lineTo(60, -14); g.lineTo(76, 8); g.closePath(); g.fill();
    g.fillStyle = 'rgba(70,56,60,0.25)'; g.beginPath(); g.moveTo(8, -14); g.lineTo(60, -14); g.lineTo(76, 8); g.lineTo(8, 8); g.closePath(); g.fill();
    g.fillStyle = '#9a927f'; g.fillRect(-76, 3, 152, 5);
    g.restore();
    /* pedestal and statue, in their own units, scaled down */
    const ty = by - 14;
    g.save(); g.translate(bx, ty); g.scale(Ls, Ls);
    const P = (pts, fill) => { g.fillStyle = fill; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); g.fill(); };
    P([[-27, 0], [27, 0], [23, -52], [-23, -52]], '#e4ddcb'); P([[8, 0], [27, 0], [23, -52], [8, -52]], 'rgba(120,108,100,0.24)');
    g.fillStyle = '#cfc7b3'; g.fillRect(-28, -57, 56, 5);
    P([[-21, -57], [21, -57], [18, -86], [-18, -86]], '#e9e2d1'); P([[6, -57], [21, -57], [18, -86], [6, -86]], 'rgba(120,108,100,0.24)');
    g.fillStyle = '#d3ccb8'; g.fillRect(-23, -91, 46, 5);
    const base = '#86c4b0', dark = '#5aa291', light = '#b9e6d6';
    g.lineCap = 'round';
    /* the torch arm */
    g.strokeStyle = base; g.lineWidth = 5.8; g.beginPath(); g.moveTo(-8, -154); g.lineTo(-15, -190); g.stroke();
    g.strokeStyle = light; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-9.5, -154); g.lineTo(-16.5, -190); g.stroke();
    dot(g, -16, -192, 3.6, base);
    g.strokeStyle = '#c9a74a'; g.lineWidth = 3; g.beginPath(); g.moveTo(-16, -195); g.lineTo(-17, -204); g.stroke();
    P([[-23, -207], [-11, -207], [-14, -201], [-20, -201]], '#d8b556');
    g.fillStyle = '#ffcf5a'; g.beginPath(); g.moveTo(-17, -208); g.bezierCurveTo(-23, -214, -20, -220, -17, -226); g.bezierCurveTo(-14, -220, -11, -214, -17, -208); g.fill();
    g.fillStyle = '#fff0b0'; g.beginPath(); g.moveTo(-17, -209); g.bezierCurveTo(-20, -213, -18, -217, -17, -220); g.bezierCurveTo(-16, -217, -14, -213, -17, -209); g.fill();
    /* the robe */
    P([[-15, -91], [15, -91], [13, -118], [10, -146], [6, -158], [-6, -158], [-10, -146], [-13, -118]], base);
    P([[2, -91], [15, -91], [13, -118], [10, -146], [6, -158], [2, -158]], 'rgba(40,110,96,0.42)');
    g.strokeStyle = dark; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-9, -152); g.lineTo(11, -112); g.stroke();
    g.strokeStyle = 'rgba(185,230,214,0.6)'; g.lineWidth = 1.2; for (const fx of [-8, -3]) { g.beginPath(); g.moveTo(fx, -96); g.lineTo(fx + 1, -128); g.stroke(); }
    /* the tablet arm and tablet */
    g.strokeStyle = base; g.lineWidth = 5; g.beginPath(); g.moveTo(7, -153); g.lineTo(14, -140); g.stroke();
    P([[7, -146], [19, -151], [21, -130], [9, -126]], dark); P([[8, -145], [18, -149], [19.6, -131], [10, -128]], base);
    /* head and crown */
    dot(g, 0, -166, 6.4, base); dot(g, 2, -165, 5, 'rgba(40,110,96,0.4)');
    g.strokeStyle = base; g.lineWidth = 2.4;
    for (let i = 0; i < 7; i++) { const a = (-170 + i * 26.7) * M.PI / 180; g.beginPath(); g.moveTo(M.cos(a) * 6.4, -166 + M.sin(a) * 6.4); g.lineTo(M.cos(a) * 15, -166 + M.sin(a) * 15); g.stroke(); }
    g.restore();
    return { c: A.soften(cv.c, 0.3), w, h, x: 0, y: 0, lamp: [bx - 17 * Ls, ty - 214 * Ls] };
  }

  /* ============ the orange ferry ============ */
  function makeFerry() {
    const Wd = 360, Ht = 150, res = 0.8, cv = mk(Wd * res, Ht * res), g = cv.g;
    g.scale(res, res);
    const OR = '#ee6a27', OD = '#c9501a', CR = '#f4ecdb', NV = '#2f4668';
    g.fillStyle = OR; g.beginPath(); g.moveTo(8, 96); g.lineTo(352, 96); g.lineTo(330, 132); g.lineTo(30, 132); g.closePath(); g.fill();
    g.fillStyle = '#2d3550'; g.beginPath(); g.moveTo(30, 126); g.lineTo(330, 126); g.lineTo(326, 132); g.lineTo(34, 132); g.closePath(); g.fill();
    g.fillStyle = OD; g.fillRect(12, 96, 336, 5);
    g.fillStyle = '#4a2a20'; for (let i = 0; i < 14; i++) g.fillRect(34 + i * 22, 104, 15, 14);
    g.fillStyle = CR; g.fillRect(38, 66, 284, 30);
    g.fillStyle = NV; g.fillRect(44, 74, 272, 12);
    g.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 0; i < 20; i++) g.fillRect(44 + i * 14, 74, 1.6, 12);
    g.fillStyle = CR; g.fillRect(90, 40, 180, 26);
    g.fillStyle = NV; g.fillRect(96, 47, 168, 11);
    g.fillStyle = CR; g.fillRect(150, 18, 60, 22);
    g.fillStyle = NV; g.fillRect(155, 24, 50, 9);
    g.fillStyle = OR; g.fillRect(146, 14, 68, 6);
    for (const fx of [112, 236]) { g.fillStyle = OR; g.fillRect(fx, 22, 16, 44); g.fillStyle = '#242a3c'; g.fillRect(fx, 22, 16, 7); }
    g.fillStyle = OR; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(52 + i * 11, 63, 4, 2.6, 0, 0, TAU); g.fill(); }
    g.strokeStyle = '#3a3f52'; g.lineWidth = 2; g.beginPath(); g.moveTo(180, 14); g.lineTo(180, 3); g.stroke();
    g.fillStyle = '#e5483a'; g.beginPath(); g.moveTo(180, 3); g.lineTo(194, 6); g.lineTo(180, 9); g.closePath(); g.fill();
    return { c: A.soften(cv.c, 0.35), w: Wd, h: Ht };
  }

  /* ============ a sail boat ============ */
  function makeSailboat() {
    const Wd = 280, Ht = 330, res = 0.8, cv = mk(Wd * res, Ht * res), g = cv.g;
    g.scale(res, res);
    g.fillStyle = '#5a463c'; g.fillRect(138, 24, 4, 250);
    g.fillStyle = '#fbf2de'; g.beginPath(); g.moveTo(134, 30); g.lineTo(134, 246); g.lineTo(46, 246); g.closePath(); g.fill();
    g.fillStyle = 'rgba(90,70,110,0.16)'; g.beginPath(); g.moveTo(134, 30); g.lineTo(134, 246); g.lineTo(100, 246); g.closePath(); g.fill();
    g.fillStyle = '#f6c9a8'; g.beginPath(); g.moveTo(146, 56); g.lineTo(146, 246); g.lineTo(236, 246); g.closePath(); g.fill();
    g.fillStyle = 'rgba(120,60,80,0.16)'; g.beginPath(); g.moveTo(146, 56); g.lineTo(236, 246); g.lineTo(206, 246); g.closePath(); g.fill();
    g.fillStyle = '#e5483a'; g.beginPath(); g.moveTo(142, 24); g.lineTo(166, 32); g.lineTo(142, 40); g.closePath(); g.fill();
    g.fillStyle = '#3a4a78'; g.beginPath(); g.moveTo(24, 256); g.lineTo(256, 256); g.quadraticCurveTo(236, 302, 190, 308); g.lineTo(80, 308); g.quadraticCurveTo(40, 302, 24, 256); g.closePath(); g.fill();
    g.fillStyle = '#f2ead8'; g.fillRect(34, 256, 212, 9);
    g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.moveTo(24, 256); g.lineTo(256, 256); g.lineTo(250, 266); g.lineTo(30, 266); g.closePath(); g.fill();
    return { c: A.soften(cv.c, 0.35), w: Wd, h: Ht };
  }

  /* ============ the brownstone, the brick house beside it, the stoop ============ */
  const BG = 540, OX = 80;                    /* ground line inside the sprite; the sprite starts OX units left of the house origin */
  W.COT.y = W.ground(415) - BG + 6;
  W.COTL = { knob: [134, BG - 162], cat: [60, BG - 104], lamp: [-50, BG - 92], door: [84, BG - 216, 56, 112], chim: [AXC(), BG - 448 - 78] };
  function AXC() { return 62 + 44 + 13; }      /* the left chimney of the brownstone */

  function waterTank(g, cx, y) {
    g.strokeStyle = '#4a3a30'; g.lineWidth = 3; g.lineCap = 'butt';
    for (const dx of [-24, -8, 8, 24]) { g.beginPath(); g.moveTo(cx + dx, y); g.lineTo(cx + dx * 0.92, y - 30); g.stroke(); }
    g.lineWidth = 1.6; g.beginPath(); g.moveTo(cx - 24, y - 4); g.lineTo(cx + 8, y - 28); g.moveTo(cx - 8, y - 4); g.lineTo(cx + 24, y - 28); g.moveTo(cx + 24, y - 4); g.lineTo(cx - 8, y - 28); g.moveTo(cx + 8, y - 4); g.lineTo(cx - 24, y - 28); g.stroke();
    g.fillStyle = '#4a3a30'; g.fillRect(cx - 30, y - 34, 60, 5);
    const gr = g.createLinearGradient(cx - 27, 0, cx + 27, 0); gr.addColorStop(0, '#a5805a'); gr.addColorStop(1, '#6b4f38');
    g.fillStyle = gr; g.beginPath(); g.moveTo(cx - 27, y - 34); g.lineTo(cx - 25, y - 86); g.lineTo(cx + 25, y - 86); g.lineTo(cx + 27, y - 34); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(40,24,16,0.35)'; g.lineWidth = 1; for (let x = -21; x <= 21; x += 6) { g.beginPath(); g.moveTo(cx + x, y - 35); g.lineTo(cx + x * 0.93, y - 85); g.stroke(); }
    g.fillStyle = '#3c2f28'; for (const hy of [-44, -60, -76]) g.fillRect(cx - 26 + (hy === -76 ? 1 : 0), y + hy, 52 - (hy === -76 ? 2 : 0), 3);
    g.fillStyle = '#5d4535'; g.beginPath(); g.moveTo(cx - 31, y - 86); g.lineTo(cx, y - 112); g.lineTo(cx + 31, y - 86); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,220,170,0.2)'; g.beginPath(); g.moveTo(cx - 31, y - 86); g.lineTo(cx, y - 112); g.lineTo(cx - 6, y - 86); g.closePath(); g.fill();
  }

  function makeBrownstone() {
    const Wd = 720, Ht = 600, res = 0.9, cv = mk(Wd * res, Ht * res), g = cv.g, r = rng(8), lit = [];
    g.scale(res, res); g.translate(OX, 0);
    const gy = BG, AX0 = 62, AX1 = 338, BX0 = 338, BX1 = 548;
    let gr;

    /* ---- house B: red brick, a corner café under a striped awning, a fire escape, a water tank on the roof ---- */
    const bTop = gy - 412;
    gr = g.createLinearGradient(BX0, 0, BX1, 0); gr.addColorStop(0, '#c4654c'); gr.addColorStop(1, '#a24f3c');
    g.fillStyle = gr; g.fillRect(BX0, bTop, BX1 - BX0, gy - bTop);
    g.fillStyle = 'rgba(60,24,18,0.16)'; for (let y = bTop + 6; y < gy; y += 7) g.fillRect(BX0, y, BX1 - BX0, 0.9);
    for (let i = 0; i < 260; i++) { const x = BX0 + r() * (BX1 - BX0 - 8), y = bTop + 4 + r() * (gy - bTop - 10); g.fillStyle = r() < 0.5 ? 'rgba(255,190,150,0.13)' : 'rgba(70,20,14,0.13)'; g.fillRect(x, y, 7, 4.4); }
    g.fillStyle = 'rgba(40,16,12,0.18)'; g.fillRect(BX1 - 10, bTop, 10, gy - bTop);
    const bwin = (cx, y, w, h, k) => {
      g.fillStyle = '#efe4cf'; g.fillRect(cx - w / 2 - 3, y - 4, w + 6, h + 9);
      const gg = g.createLinearGradient(0, y, 0, y + h); gg.addColorStop(0, '#2f4678'); gg.addColorStop(1, '#1a2850');
      g.fillStyle = gg; g.fillRect(cx - w / 2, y, w, h);
      g.fillStyle = 'rgba(190,220,255,0.2)'; g.beginPath(); g.moveTo(cx - w / 2, y); g.lineTo(cx, y); g.lineTo(cx - w / 2, y + h * 0.5); g.closePath(); g.fill();
      g.fillStyle = '#efe4cf'; g.fillRect(cx - 1, y, 2, h); g.fillRect(cx - w / 2, y + h * 0.48, w, 2.4);
      g.fillStyle = '#d6c7aa'; g.fillRect(cx - w / 2 - 5, y + h + 5, w + 10, 4);
      if (k) lit.push([cx - w / 2, y, w, h, k]);
    };
    const bk = [[0.9, 0, 0.7, 0], [0, 0.8, 0, 0.6], [0.7, 0, 0.9, 0]];
    [[gy - 182, 66], [gy - 288, 66], [gy - 384, 56]].forEach((f, i) => { bwin(392, f[0], 40, f[1], bk[i][0] || bk[i][1]); bwin(494, f[0], 40, f[1], bk[i][2] || bk[i][3]); });
    /* the fire escape */
    {
      const x0 = 366, x1 = 520, floors = [gy - 106, gy - 212, gy - 318];
      g.strokeStyle = '#23232c'; g.lineCap = 'butt';
      for (const y of floors) {
        g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke();
        g.lineWidth = 1.4; g.beginPath(); g.moveTo(x0, y - 22); g.lineTo(x1, y - 22); g.stroke();
        for (let x = x0 + 4; x < x1; x += 7) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 22); g.stroke(); }
      }
      g.lineWidth = 2.2;
      for (let i = 0; i < floors.length - 1; i++) {
        const ya = floors[i], yb = floors[i + 1], fl = i % 2 === 0, xa = fl ? x1 - 6 : x0 + 6, xb = fl ? x0 + 22 : x1 - 22;
        g.beginPath(); g.moveTo(xa, ya); g.lineTo(xb, yb); g.moveTo(xa, ya - 22); g.lineTo(xb, yb - 22); g.stroke();
      }
    }
    /* the café at street level */
    g.fillStyle = '#3b2a24'; g.fillRect(BX0 + 12, gy - 96, 128, 78);
    gr = g.createLinearGradient(0, gy - 90, 0, gy - 24); gr.addColorStop(0, '#7a5232'); gr.addColorStop(1, '#3a2418');
    g.fillStyle = gr; g.fillRect(BX0 + 18, gy - 90, 116, 66);
    g.fillStyle = 'rgba(255,196,120,0.4)'; g.fillRect(BX0 + 18, gy - 90, 116, 66);
    g.fillStyle = '#5a3a26'; g.fillRect(BX0 + 22, gy - 56, 108, 3.4);
    for (let i = 0; i < 7; i++) { dot(g, BX0 + 32 + i * 15, gy - 61, 3.2, i % 2 ? '#f2ece0' : '#d9684a'); }
    for (const px of [BX0 + 46, BX0 + 100]) { g.strokeStyle = '#2a1a12'; g.lineWidth = 1; g.beginPath(); g.moveTo(px, gy - 90); g.lineTo(px, gy - 78); g.stroke(); g.fillStyle = '#ffd88a'; g.beginPath(); g.arc(px, gy - 74, 6, M.PI, 0); g.fill(); }
    lit.push([BX0 + 18, gy - 90, 116, 66, 0.9]);
    g.fillStyle = '#2a5a48'; g.fillRect(BX0 + 156, gy - 92, 40, 92);
    g.fillStyle = 'rgba(255,210,140,0.5)'; g.fillRect(BX0 + 162, gy - 86, 28, 34);
    dot(g, BX0 + 190, gy - 44, 2.2, '#e0b04c');
    lit.push([BX0 + 162, gy - 86, 28, 34, 0.7]);
    for (let i = 0; i < 12; i++) {
      const x = BX0 + 2 + i * 17.6;
      g.fillStyle = i % 2 ? '#f2ece0' : '#2f7a58';
      g.beginPath(); g.moveTo(x, gy - 114); g.lineTo(x + 17.6, gy - 114); g.lineTo(x + 20, gy - 88); g.lineTo(x - 2.4, gy - 88); g.closePath(); g.fill();
      g.beginPath(); g.arc(x + 8.8, gy - 88, 10.4, 0, M.PI); g.fill();
    }
    g.fillStyle = 'rgba(20,30,24,0.22)'; g.fillRect(BX0, gy - 112, BX1 - BX0, 5);
    /* a coffee sign on a bracket */
    g.strokeStyle = '#2a2a33'; g.lineWidth = 2; g.beginPath(); g.moveTo(BX1 - 4, gy - 150); g.lineTo(BX1 + 26, gy - 150); g.stroke();
    dot(g, BX1 + 26, gy - 134, 15, '#f2ece0'); dot(g, BX1 + 26, gy - 134, 12.4, '#eadfca');
    g.fillStyle = '#7a4a30'; g.fillRect(BX1 + 19, gy - 136, 14, 11); g.fillRect(BX1 + 32, gy - 133, 4, 5);
    g.strokeStyle = '#7a4a30'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(BX1 + 22, gy - 140); g.quadraticCurveTo(BX1 + 25, gy - 146, BX1 + 22, gy - 150); g.moveTo(BX1 + 29, gy - 140); g.quadraticCurveTo(BX1 + 32, gy - 146, BX1 + 29, gy - 150); g.stroke();
    /* the brick cornice, the stair bulkhead and the water tank */
    g.fillStyle = '#8a3f30'; g.fillRect(BX0 - 4, bTop - 2, BX1 - BX0 + 8, 14);
    for (let x = BX0; x < BX1; x += 10) { g.fillStyle = '#b4614a'; g.fillRect(x + 1, bTop + 8, 7, 8); }
    g.fillStyle = '#dccfb2'; g.fillRect(BX0 - 6, bTop - 10, BX1 - BX0 + 12, 9);
    g.fillStyle = 'rgba(30,16,12,0.3)'; g.fillRect(BX0 - 6, bTop - 1, BX1 - BX0 + 12, 2.5);
    g.fillStyle = '#9a4c3a'; g.fillRect(BX0 + 16, bTop - 44, 50, 34); g.fillStyle = '#7a3a2c'; g.fillRect(BX0 + 12, bTop - 48, 58, 6);
    g.fillStyle = '#3a4a52'; g.fillRect(BX0 + 30, bTop - 34, 16, 24);
    waterTank(g, 468, bTop - 10);

    /* ---- house A: the brownstone ---- */
    const aTop = gy - 448;
    gr = g.createLinearGradient(0, aTop, 0, gy); gr.addColorStop(0, '#b0735a'); gr.addColorStop(1, '#8d5540');
    g.fillStyle = gr; g.fillRect(AX0, aTop, AX1 - AX0, gy - aTop);
    gr = g.createLinearGradient(AX0, 0, AX1, 0); gr.addColorStop(0, 'rgba(255,214,170,0.14)'); gr.addColorStop(1, 'rgba(40,14,10,0.26)');
    g.fillStyle = gr; g.fillRect(AX0, aTop, AX1 - AX0, gy - aTop);
    g.lineCap = 'round';
    for (let i = 0; i < 220; i++) {
      const x = AX0 + 4 + r() * (AX1 - AX0 - 30), y = aTop + 8 + r() * (gy - aTop - 20);
      g.strokeStyle = r() < 0.5 ? 'rgba(255,214,170,0.15)' : 'rgba(60,22,14,0.17)'; g.lineWidth = 1.4 + r() * 1.6;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6 + r() * 16, y + (r() - 0.5) * 2); g.stroke();
    }
    /* garden floor: rusticated stone */
    g.fillStyle = '#7a4634'; g.fillRect(AX0, gy - 104, AX1 - AX0, 104);
    g.strokeStyle = 'rgba(30,12,8,0.35)'; g.lineWidth = 1.4;
    for (let row = 0; row < 6; row++) {
      const y = gy - 104 + row * 17.3;
      g.beginPath(); g.moveTo(AX0, y); g.lineTo(AX1, y); g.stroke();
      for (let x = AX0 + (row % 2) * 22; x < AX1; x += 44) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 17.3); g.stroke(); }
    }
    g.fillStyle = '#c99a78'; g.fillRect(AX0 - 3, gy - 110, AX1 - AX0 + 6, 7);
    g.fillStyle = 'rgba(30,12,8,0.3)'; g.fillRect(AX0 - 3, gy - 103, AX1 - AX0 + 6, 2.2);
    /* the arched garden door and a barred window */
    g.fillStyle = '#d3a782'; g.beginPath(); g.moveTo(180, gy); g.lineTo(180, gy - 56); g.arc(200, gy - 56, 20, M.PI, 0); g.lineTo(220, gy); g.closePath(); g.fill();
    g.fillStyle = '#1f4f45'; g.beginPath(); g.moveTo(184, gy); g.lineTo(184, gy - 56); g.arc(200, gy - 56, 16, M.PI, 0); g.lineTo(216, gy); g.closePath(); g.fill();
    dot(g, 211, gy - 30, 1.8, '#e0b04c');
    g.fillStyle = '#d3a782'; g.fillRect(266, gy - 88, 44, 54);
    g.fillStyle = '#17223f'; g.fillRect(270, gy - 84, 36, 46);
    g.strokeStyle = '#23232c'; g.lineWidth = 1.8; for (let x = 275; x < 306; x += 7) { g.beginPath(); g.moveTo(x, gy - 84); g.lineTo(x, gy - 38); g.stroke(); }
    g.fillStyle = '#c99a78'; g.fillRect(264, gy - 36, 48, 4);
    lit.push([270, gy - 84, 36, 46, 0.5]);
    /* floors above: windows with stone lintels and sills */
    const awin = (cx, y, w, h, k, rail) => {
      g.fillStyle = '#d3a782'; g.fillRect(cx - w / 2 - 6, y - 12, w + 12, 11);
      g.fillStyle = '#b98a68'; g.fillRect(cx - w / 2 - 5, y - 3, w + 10, 3);
      g.fillStyle = '#d9b592'; g.fillRect(cx - w / 2 - 7, y + h, w + 14, 6);
      g.fillStyle = 'rgba(40,20,14,0.28)'; g.fillRect(cx - w / 2 - 7, y + h + 6, w + 14, 3);
      g.fillStyle = '#f1e8d6'; g.fillRect(cx - w / 2 - 2, y - 2, w + 4, h + 4);
      const gg = g.createLinearGradient(0, y, 0, y + h); gg.addColorStop(0, '#32497c'); gg.addColorStop(1, '#1b2a4e');
      g.fillStyle = gg; g.fillRect(cx - w / 2, y, w, h);
      g.fillStyle = 'rgba(190,220,255,0.22)'; g.beginPath(); g.moveTo(cx - w / 2, y); g.lineTo(cx - w * 0.05, y); g.lineTo(cx - w / 2, y + h * 0.45); g.closePath(); g.fill();
      g.fillStyle = '#f1e8d6'; g.fillRect(cx - w / 2, y + h * 0.5 - 1.5, w, 3); g.fillRect(cx - 1, y, 2, h);
      if (rail) { g.strokeStyle = '#23232c'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(cx - w / 2 - 4, y + h - 26); g.lineTo(cx + w / 2 + 4, y + h - 26); g.stroke(); g.lineWidth = 1.1; for (let x = cx - w / 2 - 2; x <= cx + w / 2 + 2; x += 6) { g.beginPath(); g.moveTo(x, y + h - 26); g.lineTo(x, y + h + 4); g.stroke(); } }
      if (k) lit.push([cx - w / 2, y, w, h, k]);
    };
    awin(200, gy - 222, 46, 100, 1, true); awin(288, gy - 222, 46, 100, 0.85, true);
    awin(112, gy - 334, 42, 84, 0.8, false); awin(200, gy - 334, 42, 84, 0, false); awin(288, gy - 334, 42, 84, 0.6, false);
    awin(112, gy - 428, 38, 70, 0, false); awin(200, gy - 428, 38, 70, 0.9, false); awin(288, gy - 428, 38, 70, 0, false);
    /* the front door under a fanlight */
    const dx = 84, dw = 56, dTop = gy - 216, dBot = gy - 104;
    g.fillStyle = '#d3a782'; g.fillRect(dx - 8, dTop - 36, dw + 16, dBot - dTop + 36 + 2);
    g.fillStyle = 'rgba(30,12,8,0.28)'; g.fillRect(dx - 8, dTop - 36, dw + 16, 2.5);
    g.fillStyle = '#2f4678'; g.beginPath(); g.moveTo(dx, dTop); g.arc(dx + dw / 2, dTop, dw / 2, M.PI, 0); g.closePath(); g.fill();
    g.strokeStyle = '#efe4cf'; g.lineWidth = 1.5;
    for (let i = 1; i < 6; i++) { const a = M.PI + i * M.PI / 6; g.beginPath(); g.moveTo(dx + dw / 2, dTop); g.lineTo(dx + dw / 2 + M.cos(a) * dw / 2, dTop + M.sin(a) * dw / 2); g.stroke(); }
    g.lineWidth = 2.4; g.beginPath(); g.arc(dx + dw / 2, dTop, dw / 2, M.PI, 0); g.stroke();
    g.fillStyle = '#efe4cf'; g.fillRect(dx - 1, dTop - 1, dw + 2, 3);
    lit.push([dx + 2, dTop - dw / 2, dw - 4, dw / 2, 0.85, 'fan']);
    gr = g.createLinearGradient(dx, 0, dx + dw, 0); gr.addColorStop(0, '#22705f'); gr.addColorStop(1, '#165044');
    g.fillStyle = gr; g.fillRect(dx, dTop + 2, dw, dBot - dTop - 2);
    g.strokeStyle = 'rgba(8,34,28,0.55)'; g.lineWidth = 1.6; g.strokeRect(dx + 5, dTop + 8, 18, 38); g.strokeRect(dx + dw - 23, dTop + 8, 18, 38); g.strokeRect(dx + 5, dTop + 54, 18, 44); g.strokeRect(dx + dw - 23, dTop + 54, 18, 44);
    g.fillStyle = 'rgba(8,34,28,0.7)'; g.fillRect(dx + dw / 2 - 0.8, dTop + 2, 1.6, dBot - dTop - 2);
    dot(g, 134, gy - 162, 3.4, '#e0b04c'); dot(g, 134, gy - 162, 1.6, '#fff0b0');
    /* cornice and chimneys */
    const cy = aTop;
    g.fillStyle = '#c99a78'; g.fillRect(AX0 - 4, cy - 6, AX1 - AX0 + 8, 8);
    g.fillStyle = '#e0b895'; for (let x = AX0; x < AX1; x += 7) g.fillRect(x, cy - 6, 4.2, 5);
    for (let x = AX0 + 4; x < AX1 - 8; x += 30) {
      g.fillStyle = '#d3a782'; g.beginPath(); g.moveTo(x, cy - 8); g.lineTo(x + 12, cy - 8); g.lineTo(x + 10, cy - 24); g.lineTo(x + 2, cy - 24); g.closePath(); g.fill();
      g.fillStyle = 'rgba(30,12,8,0.25)'; g.fillRect(x + 8, cy - 22, 3, 14);
    }
    g.fillStyle = '#dcb28e'; g.fillRect(AX0 - 10, cy - 34, AX1 - AX0 + 20, 11);
    g.fillStyle = 'rgba(30,12,8,0.34)'; g.fillRect(AX0 - 10, cy - 23, AX1 - AX0 + 20, 3);
    g.fillStyle = '#c99a78'; g.fillRect(AX0 - 6, cy - 42, AX1 - AX0 + 12, 8);
    for (const chx of [AX0 + 44, AX1 - 70]) {
      g.fillStyle = '#a8503a'; g.fillRect(chx, cy - 78, 26, 36); g.fillStyle = 'rgba(40,14,10,0.3)'; g.fillRect(chx + 18, cy - 78, 8, 36);
      g.fillStyle = '#6e3a2c'; g.fillRect(chx - 3, cy - 82, 32, 6);
      g.fillStyle = '#7a4a3a'; g.fillRect(chx + 4, cy - 92, 7, 10); g.fillRect(chx + 15, cy - 90, 7, 8);
    }

    /* ---- the stoop: a stepped stone flight, an iron rail and a lantern on the newel ---- */
    const sx0 = -50, sx1 = 44, steps = 11, dxs = (sx1 - sx0) / steps, dys = 104 / steps;
    g.fillStyle = '#a96e52'; g.beginPath(); g.moveTo(sx0, gy);
    for (let i = 0; i < steps; i++) { const x = sx0 + i * dxs, y = gy - (i + 1) * dys; g.lineTo(x, y); g.lineTo(x + dxs, y); }
    g.lineTo(sx1, gy); g.closePath(); g.fill();
    g.fillStyle = 'rgba(40,16,10,0.26)'; g.beginPath(); g.moveTo(sx0 + 30, gy); g.lineTo(sx1, gy - 104 + 40); g.lineTo(sx1, gy); g.closePath(); g.fill();
    g.fillStyle = '#dcb792';
    for (let i = 0; i < steps; i++) g.fillRect(sx0 + i * dxs - 1.5, gy - (i + 1) * dys - 1.2, dxs + 2, 2.6);
    g.fillStyle = '#c28b6a'; g.fillRect(sx1, gy - 106, 112, 10);
    g.fillStyle = 'rgba(40,16,10,0.3)'; g.fillRect(sx1, gy - 97, 112, 3);
    const slope = (x) => gy - dys / dxs * (x - sx0);
    g.strokeStyle = '#1f1f27'; g.lineWidth = 1.5; g.lineCap = 'butt';
    for (let x = sx0 + dxs; x < sx1; x += dxs) { g.beginPath(); g.moveTo(x, slope(x) - dys); g.lineTo(x, slope(x) - dys - 36); g.stroke(); }
    g.lineWidth = 3; g.beginPath(); g.moveTo(sx0, slope(sx0) - 38); g.lineTo(sx1, slope(sx1) - 38); g.stroke();
    g.fillStyle = '#1f1f27'; g.fillRect(sx0 - 3, gy - 82, 6, 82); g.fillRect(sx1 - 3, gy - 104 - 52, 6, 52);
    dot(g, sx1, gy - 160, 3.4, '#1f1f27'); dot(g, sx0, gy - 84, 4.4, '#1f1f27');
    g.fillStyle = '#f6e2a6'; g.fillRect(sx0 - 6, gy - 104, 12, 18);
    g.fillStyle = '#1f1f27'; g.fillRect(sx0 - 8, gy - 106, 16, 3); g.beginPath(); g.moveTo(sx0 - 8, gy - 106); g.lineTo(sx0, gy - 116); g.lineTo(sx0 + 8, gy - 106); g.closePath(); g.fill();
    g.fillRect(sx0 - 6.4, gy - 104, 1.4, 18); g.fillRect(sx0 + 5, gy - 104, 1.4, 18);

    /* ---- pavement and the retaining wall that meets the lawn ---- */
    g.fillStyle = '#c3bdb0'; g.fillRect(-72, gy, 650, 10);
    g.fillStyle = '#a49e91'; g.fillRect(-72, gy + 8, 650, 2.6);
    g.strokeStyle = 'rgba(60,50,40,0.35)'; g.lineWidth = 1;
    for (let x = -60; x < 570; x += 58) { g.beginPath(); g.moveTo(x, gy); g.lineTo(x, gy + 9); g.stroke(); }
    const C = W.COT;
    g.beginPath(); g.moveTo(-72, gy + 10);
    for (let x = -72; x <= 578; x += 6) g.lineTo(x, M.max(gy + 10, W.ground(C.x + x) - C.y + 3));
    g.lineTo(578, gy + 10); g.closePath();
    g.fillStyle = '#9d9383'; g.fill();
    g.save(); g.clip();
    g.strokeStyle = 'rgba(50,40,34,0.34)'; g.lineWidth = 1.2;
    for (let row = 0; row < 4; row++) {
      const y = gy + 16 + row * 12; g.beginPath(); g.moveTo(-72, y); g.lineTo(578, y); g.stroke();
      for (let x = -72 + (row % 2) * 30; x < 578; x += 60) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 12); g.stroke(); }
    }
    g.fillStyle = 'rgba(20,24,20,0.18)'; g.fillRect(-72, gy + 10, 650, 5);
    g.restore();
    /* a few clipped shrubs at the foot of the wall */
    for (const sxb of [160, 236, 318, 356]) { dot(g, sxb, gy - 2, 9, '#3f7d4a'); dot(g, sxb + 5, gy - 6, 7, '#5aa05a'); dot(g, sxb - 5, gy - 5, 6, '#2f6a3e'); }

    return { c: A.soften(cv.c, 0.35), x: -OX, y: 0, w: Wd, h: Ht, lit };
  }

  /* ============ build ============ */
  N.build = async (step) => {
    const S = N.S, st = async () => { if (step) step(); await A.tick(); };
    S.skyline = makeSkyline(); await st();
    S.liberty = makeLiberty(); S.ferry = makeFerry(); await st();
    S.sail = makeSailboat(); await st();
    S.house = makeBrownstone(); await st();
  };

  /* ============ drawing ============ */
  N.drawSkyline = (L, view, cam, a) => {
    if (a < 0.01) return;
    const s = N.S.skyline;
    W.layer(L, view, cam, 0.12);
    L.globalAlpha = a; L.drawImage(s.c, s.x, s.y, s.w, s.h); L.globalAlpha = 1;
  };
  N.skylineLights = (ctx, view, cam, lamp, a) => {
    if (lamp * a < 0.03) return;
    const s = N.S.skyline;
    ctx.save();
    W.layer(ctx, view, cam, 0.12);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.9 * lamp * a; ctx.drawImage(s.lit, s.x, s.y, s.w, s.h);
    ctx.restore();
  };
  N.drawHouse = (L) => { const s = N.S.house, C = W.COT; L.drawImage(s.c, C.x + s.x, C.y + s.y, s.w, s.h); };

  N.LAMP = { x: 112 };
  N.drawFence = (L) => {
    L.save(); L.lineCap = 'butt'; L.fillStyle = '#1f2630'; L.strokeStyle = '#1f2630';
    const x0 = -20, x1 = 150;
    L.lineWidth = 2.6;
    for (let x = x0; x <= x1; x += 9) {
      const y = W.ground(x);
      L.beginPath(); L.moveTo(x, y + 4); L.lineTo(x, y - 38); L.stroke();
      L.beginPath(); L.moveTo(x - 2.6, y - 37); L.lineTo(x, y - 46); L.lineTo(x + 2.6, y - 37); L.closePath(); L.fill();
    }
    L.lineWidth = 3.2;
    for (const dy of [-34, -9]) { L.beginPath(); for (let x = x0; x <= x1; x += 9) { const y = W.ground(x) + dy; if (x === x0) L.moveTo(x, y); else L.lineTo(x, y); } L.stroke(); }
    for (let x = x0; x <= x1; x += 36) { const y = W.ground(x); L.lineWidth = 5; L.beginPath(); L.moveTo(x, y + 4); L.lineTo(x, y - 44); L.stroke(); dot(L, x, y - 48, 3.6, '#1f2630'); }
    /* a park lamp */
    const lx = N.LAMP.x, ly = W.ground(lx);
    L.fillStyle = '#26332f'; L.fillRect(lx - 3, ly - 128, 6, 130); L.fillRect(lx - 7, ly - 8, 14, 10); L.fillRect(lx - 5, ly - 26, 10, 4); L.fillRect(lx - 9, ly - 134, 18, 4);
    L.fillStyle = '#f4e3b0'; L.fillRect(lx - 7, ly - 160, 14, 24);
    L.fillStyle = '#26332f'; L.fillRect(lx - 9, ly - 164, 18, 4); L.fillRect(lx - 8, ly - 160, 1.6, 24); L.fillRect(lx + 6.4, ly - 160, 1.6, 24);
    L.beginPath(); L.moveTo(lx - 10, ly - 164); L.lineTo(lx, ly - 176); L.lineTo(lx + 10, ly - 164); L.closePath(); L.fill();
    L.restore();
  };

  /* where Liberty's torch sits, in the sea layer she is drawn in: x is her centre, baseY her waterline, sc her scale (she is not bobbing) */
  N.libertyLamp = (x, baseY, sc) => {
    const s = N.S.liberty;
    return [x - s.w * sc / 2 + s.lamp[0] * sc, baseY - s.h * sc + s.lamp[1] * sc];
  };

  /* light that is its own: windows, fanlight, stoop lantern, park lamp. The caller has set the ground layer transform and additive blending */
  N.lights = (ctx, lamp) => {
    if (lamp < 0.02) return;
    const C = W.COT, s = N.S.house;
    for (const w of s.lit) {
      const a = 0.9 * lamp * w[4];
      if (a < 0.03) continue;
      ctx.fillStyle = 'rgba(255,205,120,' + a.toFixed(3) + ')';
      if (w[5] === 'fan') { ctx.beginPath(); ctx.ellipse(C.x + w[0] + w[2] / 2, C.y + w[1] + w[3], w[2] / 2, w[3], 0, M.PI, 0); ctx.fill(); }
      else ctx.fillRect(C.x + w[0], C.y + w[1], w[2], w[3]);
      if (w[4] > 0.5 && w[5] !== 'fan') A.glow(ctx, C.x + w[0] + w[2] / 2, C.y + w[1] + w[3] / 2, 78, '#ffb866', 0.2 * lamp * w[4]);
    }
    const l = W.COTL.lamp;
    A.glow(ctx, C.x + l[0], C.y + l[1], 100, '#ffc66e', 0.62 * lamp);
    A.glow(ctx, C.x + l[0], C.y + l[1] + 4, 14, '#fff0c0', 0.9 * lamp);
    const lx = N.LAMP.x, ly = W.ground(lx) - 148;
    A.glow(ctx, lx, ly, 120, '#ffc66e', 0.6 * lamp);
    A.glow(ctx, lx, ly, 16, '#fff0c0', 0.9 * lamp);
  };
})();
