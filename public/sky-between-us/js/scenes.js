/* scenes.js: the director. Her park in New York, the long sea, his rooftop in Bangalore and the meadow, all driven by v. */
(function () {
  'use strict';
  const SB = window.SB, A = SB.art, W = SB.world, Ny = SB.nyc, Bl = SB.blr, C = SB.chars;
  const M = Math, TAU = SB.TAU, clamp = SB.clamp, lerp = SB.lerp, range = SB.range, smooth = SB.smooth, css = SB.css, rng = SB.rng, win = SB.win;
  const K = SB.story.T;
  const SC = (SB.scenes = {});
  const OFF = 52.6;                                  /* pelvis height above the ground when standing */

  /* monotone cubic through keys [[x,y],...]: eases, never overshoots */
  function mono(x, k) {
    const n = k.length;
    if (x <= k[0][0]) return k[0][1];
    if (x >= k[n - 1][0]) return k[n - 1][1];
    let i = 0; while (x > k[i + 1][0]) i++;
    const d = (j) => (k[j + 1][1] - k[j][1]) / (k[j + 1][0] - k[j][0]);
    const m = (j) => { if (j === 0 || j === n - 1) return 0; const a = d(j - 1), b = d(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
    const x0 = k[i][0], x1 = k[i + 1][0], y0 = k[i][1], y1 = k[i + 1][1], h = x1 - x0, t = (x - x0) / h;
    const m0 = m(i), m1 = m(i + 1), t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * h * m0 + (-2 * t3 + 3 * t2) * y1 + (t3 - t2) * h * m1;
  }
  SC.mono = mono;

  /* ---------- time of day (continuous index; see SB.tod) ---------- */
  const TOD = [
    [0, 2.0], [1.85, 2.0], [2.7, 2.35], [3.6, 3.0], [4.5, 3.9], [5.3, 4.35], [7.15, 4.85],
    [7.9, 5.9], [8.5, 6.95], [9.1, 7.7], [9.6, 8.1], [10.05, 8.3],
    [10.9, 8.42], [11.8, 8.7], [12.9, 9.05], [14.0, 9.4], [14.9, 9.9], [15.3, 10.5], [15.8, 11.0],
    [16.2, 11.6], [16.7, 12.05], [17.2, 12.7], [17.6, 13.0], [18.4, 13.5], [18.9, 13.8]
  ];
  SC.idx = (v) => mono(v, TOD);
  SC.TOD_LEN = TOD.length;

  /* ---------- camera: world point (tx,ty) is placed at the screen anchor ---------- */
  const CAM = [
    [0.00, -150, 150, 0.92], [0.45, -190, 150, 1.05], [1.00, -232, 164, 1.6], [1.50, -250, 168, 2.2], [1.80, -262, 170, 2.45], [1.90, -262, 164, 2.3],
    [2.30, -100, 92, 1.30], [2.60, 300, 44, 1.00], [3.00, 900, 30, 0.95], [3.80, 2400, 36, 0.95], [4.60, 4500, 62, 1.00],
    [5.10, 5250, 150, 1.30], [5.30, 5290, 226, 1.60], [6.40, 5290, 232, 1.72], [7.15, 5250, 224, 1.85], [7.3, 5250, 224, 1.85],
    [10.0, -262, 160, 1.75], [11.40, -262, 160, 1.75], [11.80, -150, 146, 1.30], [12.30, -40, 130, 1.05], [12.85, 40, 164, 1.65],
    [13.60, 30, 166, 2.15], [14.10, 14, 172, 3.0], [14.55, 10, 172, 2.9], [14.95, -118, 176, 2.5], [15.35, -114, 176, 2.7], [15.55, -110, 168, 2.1],
    [16.05, -110, 120, 1.00], [16.45, -110, -250, 0.90], [16.80, -110, -290, 0.90], [17.10, 300, 36, 1.00], [17.45, 296, 90, 2.35],
    [17.90, -255, 160, 1.60], [18.60, -20, 140, 1.15], [18.90, -20, 140, 1.15]
  ];
  const CX = CAM.map((k) => [k[0], k[1]]), CY = CAM.map((k) => [k[0], k[2]]), CZ = CAM.map((k) => [k[0], k[3]]);
  SC.cam = (v, view) => {
    const port = view.W < view.H * 0.95;
    let z = mono(v, CZ); const tx = mono(v, CX), ty = mono(v, CY);
    if (port && z > 2) z = 2 + (z - 2) * 0.5;
    const ax = port ? 0.5 : 0.64, ay = port ? 0.37 : 0.52;
    return { x: tx - (ax - 0.5) * view.W / z, y: ty - (ay - 0.5) * view.H / z, zoom: z };
  };

  /* the message that crosses the sea */
  const PX = [[1.88, -250], [2.30, -40], [2.60, 330], [3.00, 930], [3.80, 2430], [4.60, 4530], [5.10, 5280], [5.30, 5300], [5.46, Bl.SEAT.x - 22]];
  const PY = [[1.88, 126], [2.30, 70], [2.60, 38], [3.00, 24], [3.80, 36], [4.60, 60], [5.10, 150], [5.30, 214], [5.46, Bl.SEAT.y - 28]];
  const planeAt = (v, time) => ({ x: mono(v, PX), y: mono(v, PY) + M.sin(time * 1.7 + v * 3) * 5 * smooth(range(v, 2.2, 2.6)) * (1 - smooth(range(v, 5.0, 5.3))) });

  /* ---------- sky furniture ---------- */
  const CL = [], FC = [];
  (function () {
    const r = rng(404);
    const LY = [
      { p: 0.10, x0: -1400, x1: 1600, step: 430, alt: [-6, 16], w: [250, 360], sh: [2, 3, 5], a: 0.9 },
      { p: 0.22, x0: -1500, x1: 2800, step: 520, alt: [10, 60], w: [330, 520], sh: [0, 1, 4, 6], a: 0.95 },
      { p: 0.42, x0: -1700, x1: 4600, step: 700, alt: [30, 130], w: [480, 780], sh: [0, 1, 2, 3, 4, 6], a: 1 }
    ];
    for (const l of LY) {
      for (let x = l.x0; x < l.x1; x += l.step * (0.65 + 0.7 * r())) {
        CL.push({ p: l.p, x, base: W.HORIZON - (l.alt[0] + r() * (l.alt[1] - l.alt[0])), w: l.w[0] + r() * (l.w[1] - l.w[0]), s: l.sh[(r() * l.sh.length) | 0], a: l.a * (0.75 + 0.25 * r()), flip: r() < 0.5, spd: 3 + r() * 5 });
      }
    }
    for (let x = -400; x < 6200; x += 520 * (0.7 + 0.6 * r())) FC.push({ x, base: 330 + r() * 200, w: 760 + r() * 520, s: [2, 3, 0, 6][(r() * 4) | 0], flip: r() < 0.5 });
  })();

  const MOON_A = [0.28, 0.8, 1, 0.7, 0.3];
  const SUN_D = [[2.6, -0.14], [3, 0], [4, 0.39], [5, 0.78], [6, 1.0], [6.35, 1.1]];
  function sunD(idx) {
    const q = ((idx % 5) + 5) % 5, Q = q < 2.2 ? q + 5 : q;
    return mono(Q, SUN_D);
  }
  SC.sunD = sunD;

  /* ---------- characters: poses ---------- */
  const STAND = (x, gy, f) => ({ x, y: gy - OFF, f, s: 1, lean: 0, tilt: 0, rot: 0, hB: [-4, 14], hF: [7, 15], fB: [-5, 49.5], fF: [5, 49.5], eyes: 'open', smile: 0.5, talk: 0, brow: 0, blush: 0, look: 0.5, wind: 0, seed: 0, cap: true });
  const lerpA = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  function mixP(a, b, t) {
    const o = {};
    for (const k in a) {
      const p = a[k], q = b[k];
      if (Array.isArray(p) && Array.isArray(q)) o[k] = lerpA(p, q, t);
      else if (typeof p === 'number' && typeof q === 'number') o[k] = lerp(p, q, t);
      else o[k] = t < 0.5 ? p : (q === undefined ? p : q);
    }
    for (const k in b) if (!(k in o)) o[k] = b[k];
    return o;
  }
  function walk(P, ph, a, run) {
    const s = M.sin(ph), c = M.cos(ph);
    P.fF = [5 + s * 15 * a, 49.5 - M.max(0, c) * 6.5 * a];
    P.fB = [-5 - s * 15 * a, 49.5 - M.max(0, -c) * 6.5 * a];
    if (run) { P.hF = [6 - s * 12 * a, 4 - M.abs(c) * 2]; P.hB = [-3 + s * 12 * a, 6]; P.lean = 0.2 * a; }
    else { P.hF = [5 - s * 10 * a, 15]; P.hB = [-3 + s * 10 * a, 15]; P.lean = 0.04 * a; }
    P.y -= M.abs(c) * 1.8 * a;
    return P;
  }
  const sitP = (x, f) => { const P = STAND(x, W.ground(x), f); P.y = W.ground(x) - 5; P.fF = [36, 1.5]; P.fB = [32, 3.5]; P.hF = [22, -4]; P.hB = [18, -2]; return P; };
  const lieP = (x, f, lift) => { const P = sitP(x, f); P.y = W.ground(x) - 5 - lift; P.lean = -1.42; P.tilt = -0.15; P.fF = [46, 3]; P.fB = [44, 5]; P.hF = [6, -13]; P.hB = [-56, -9]; P.eyes = 'happy'; P.smile = 1; return P; };

  function hanaSwing(sw, time, phone, tilt) {
    const P = STAND(0, 0, 1);
    P.x = sw.x + 8 * M.sin(sw.ang); P.y = sw.y - 8 * M.cos(sw.ang); P.rot = sw.ang; P.seed = 0.1;
    const lg = M.sin(time * TAU / 3.9 + 0.7);
    P.fF = [27 + lg * 3, 24 + lg * 1.5]; P.fB = [24 + lg * 2.5, 28 + lg];
    P.lean = 0.1; P.tilt = tilt;
    if (phone) { P.hF = [17, -19]; P.hB = [14, -15]; P.phone = phone; } else { P.hF = [20, -3]; P.hB = [17, 0]; }
    P.smile = 0.2;
    return P;
  }
  function soraJetty(time) {
    const P = STAND(Bl.SEAT.x, 0, -1);
    P.y = Bl.TOP - 13; P.seed = 0.55;
    P.fF = [28, 25]; P.fB = [25, 29]; P.lean = 0.1; P.tilt = 0.3; P.hF = [16, -17]; P.hB = [13, -13]; P.phone = 'on'; P.smile = 0.2;
    P.wind = 0.25 + 0.15 * M.sin(time * 0.8);
    return P;
  }
  function soraFly(x, y, k, time) {
    const fl = 1 - k, P = STAND(x, 0, -1);
    P.y = y + M.sin(time * 2.6) * 3 * fl; P.seed = 0.55;
    P.lean = 1.3 * fl * fl; P.tilt = -0.9 * fl + 0.08;
    P.hF = lerpA([7, 15], [66, -10], fl); P.hB = lerpA([-4, 14], [60, -2], fl);
    P.fF = lerpA([5, 49.5], [-44, 9], fl); P.fB = lerpA([-5, 49.5], [-42, 4], fl);
    P.rot = M.sin(time * 1.7) * 0.05 * fl; P.wind = 0.15 + 0.85 * fl; P.smile = 0.7; P.eyes = 'open';
    return P;
  }
  function hugPoses(cx, th, lift) {
    const c = M.cos(th), sn = M.sin(th), r = 9, g = W.ground(cx);
    const fh = clamp(c * 3, -1, 1);
    const H = STAND(cx - r * c, g, fh), S = STAND(cx + r * c, g, -fh);
    H.y -= lift; H.seed = 0.1; S.seed = 0.55;
    H.lean = 0.2; S.lean = 0.14; H.tilt = 0.22; S.tilt = 0.3;
    H.hF = [20, -27]; H.hB = [17, -22]; S.hF = [17, -17]; S.hB = [14, -23];
    H.fF = [4 + lift * 0.5, 49.5 - lift * 0.4]; H.fB = [-8 - lift * 0.4, 47 - lift * 0.7];
    H.eyes = S.eyes = 'happy'; H.smile = S.smile = 1; H.blush = 0.9; S.blush = 0.5;
    return { H, S, hBehind: sn > 0, cx, g };
  }

  const swingAmp = (v) => {
    if (v < 2.6) return 0.04;
    if (v < K.cutB) return 0.2;
    if (v < 11.5) return 0.05;
    if (v < 11.9) return lerp(0.05, 0.16, smooth(range(v, 11.5, 11.9)));
    if (v < 17.3) return 0.03 + 0.13 * M.exp(-(v - 11.9) * 1.8);
    return lerp(0.04, 0.2, smooth(range(v, 17.3, 17.7)));
  };

  const SFX = [[11.7, 1000], [12.0, 740], [12.3, 470], [12.6, 170], [12.8, 62]];
  const SFY = [[11.7, -70], [12.0, -40], [12.3, 30], [12.6, 150], [12.8, W.ground(62) - OFF]];

  /* everything that moves, for this v */
  function actors(v, time) {
    const o = { hana: null, sora: null, pair: null, cat: null, cap: false, swingAmp: swingAmp(v), petals: 0 };
    const sw = W.swingAt(time, o.swingAmp);

    /* ---- Hana's night: the swing and the phone ---- */
    if (v < 2.7) {
      const send = smooth(range(v, 1.84, 1.9)) * (1 - smooth(range(v, 1.94, 2.0)));
      const up = smooth(range(v, 1.97, 2.2));
      const P = hanaSwing(sw, time, up > 0.5 ? 'off' : 'on', lerp(0.32, -0.3, up));
      if (send > 0) P.hF = [17 + 1.5 * send, -19 + 2 * send];
      P.look = lerp(0.5, 1, up); P.smile = lerp(0.12, 0.85, up); P.blush = up;
      o.hana = P;
    }

    /* ---- Sora at the harbour ---- */
    if (v > 5.0 && v < K.cutA + 0.3) {
      const P = soraJetty(time), look = smooth(range(v, 5.55, 5.8)) * (1 - smooth(range(v, 6.08, 6.25)));
      P.tilt = lerp(0.3, -0.38, look); P.smile = lerp(0.2, 0.7, smooth(range(v, 5.46, 5.7)));
      if (v > 5.4 && v < 5.9) P.blush = 0.8;
      const u = smooth(range(v, 6.5, 6.95));
      if (u > 0) {
        const T2 = STAND(Bl.END + 14, Bl.FLOOR, -1);
        T2.seed = 0.55; T2.wind = 0.45 + 0.2 * M.sin(time * 1.1); T2.tilt = -0.12; T2.smile = 0.25; T2.look = 1;
        o.sora = mixP(P, T2, u);
        o.sora.phone = u > 0.5 ? null : 'on';
      } else o.sora = P;
    }

    /* ---- the meadow ---- */
    if (v >= K.cutB && v < 17.45) {
      const hear = smooth(range(v, 10.95, 11.25)), rise = smooth(range(v, 11.5, 11.9));
      let H = null, Sr = null;

      /* Hana */
      if (v < 11.9) {
        H = hanaSwing(sw, time, 'off', lerp(-0.02, -0.32, hear));
        H.look = lerp(0.8, 1, hear); H.smile = 0.05;
        if (rise > 0) {
          const Q = STAND(-236, W.ground(-236), 1); Q.seed = 0.1; Q.tilt = -0.32; Q.look = 1; Q.smile = 0.1;
          H = mixP(H, Q, rise);
        }
      } else if (v < 13.7) {
        const x = mono(v, [[11.9, -236], [12.72, -72]]);
        H = STAND(x, W.ground(x), 1); H.seed = 0.1;
        const mv = smooth(range(v, 11.9, 12.0)) * (1 - smooth(range(v, 12.6, 12.74)));
        walk(H, (x + 236) * 0.105, 0.9 * mv, false);
        const see = smooth(range(v, 12.55, 12.85));
        H.tilt = lerp(-0.32, 0.04, see); H.look = lerp(1, 0.4, see); H.smile = lerp(0.1, 0.9, see);
        const hm = smooth(range(v, 13.32, 13.5)) * (1 - smooth(range(v, 13.6, 13.7)));
        if (hm > 0) { H.hF = lerpA(H.hF, [14, -34], hm); H.hB = lerpA(H.hB, [11, -30], hm); H.blush = hm; }
        const sp = smooth(range(v, 13.42, 13.5)) * (1 - smooth(range(v, 13.62, 13.7)));
        H.talk = sp * (0.4 + 0.3 * M.sin(time * 13));
      } else if (v < 14.05) {
        const x = mono(v, [[13.7, -72], [14.05, -9]]);
        H = STAND(x, W.ground(x), 1); H.seed = 0.1; walk(H, (x + 72) * 0.075, 1.35, true); H.smile = 1; H.blush = 0.8;
      }

      /* Sora */
      if (v >= 11.7 && v < 12.8) {
        const x = mono(v, SFX), y = mono(v, SFY), k = smooth(range(v, 12.45, 12.8));
        Sr = soraFly(x, y, k, time);
      } else if (v >= 12.8 && v < 13.7) {
        Sr = STAND(62, W.ground(62), -1); Sr.seed = 0.55; Sr.wind = 0.2 + 0.1 * M.sin(time);
        const w = smooth(range(v, 12.9, 13.0)) * (1 - smooth(range(v, 13.3, 13.4)));
        if (w > 0) { Sr.hF = [16 + M.sin(time * 9) * 4, -36 + M.sin(time * 9 + 1) * 2]; Sr.hF = lerpA([7, 15], Sr.hF, w); }
        const sp = smooth(range(v, 12.95, 13.02)) * (1 - smooth(range(v, 13.22, 13.3)));
        Sr.talk = sp * (0.4 + 0.3 * M.sin(time * 12)); Sr.blush = 0.7; Sr.smile = 0.9; Sr.tilt = 0.05;
      } else if (v >= 13.7 && v < 14.05) {
        const x = mono(v, [[13.7, 62], [14.05, 9]]);
        Sr = STAND(x, W.ground(x), -1); Sr.seed = 0.55; walk(Sr, (62 - x) * 0.075, 1.35, true); Sr.smile = 1; Sr.blush = 0.7; Sr.wind = 0.5;
      }

      /* the hug and the spin */
      if (v >= 14.05 && v < 14.6) {
        const sp = smooth(range(v, 14.08, 14.55));
        o.pair = hugPoses(mono(v, [[14.05, 0], [14.6, -6]]), TAU * sp, 15 * M.sin(M.PI * smooth(range(v, 14.14, 14.52))));
      } else if (v >= 14.6 && v < 15.7) {
        const hp = hugPoses(-6, TAU, 0);
        const u = smooth(range(v, 14.6, 14.68));
        const wk = smooth(range(v, 14.62, 14.82));
        const hx = mono(v, [[14.6, -15], [14.82, -100]]), sx = mono(v, [[14.6, 3], [14.82, -66]]);
        const HW = STAND(hx, W.ground(hx), -1); HW.seed = 0.1; walk(HW, (hx + 15) * -0.1, 0.9 * (1 - smooth(range(v, 14.78, 14.84))), false);
        const SW = STAND(sx, W.ground(sx), -1); SW.seed = 0.55; walk(SW, (sx - 3) * -0.1, 0.9 * (1 - smooth(range(v, 14.78, 14.84))), false); SW.wind = 0.35;
        HW.smile = SW.smile = 1; HW.blush = 0.8;
        H = mixP(hp.H, HW, u); H.f = lerp(1, -1, smooth(range(v, 14.6, 14.7)));
        Sr = mixP(hp.S, SW, u);
        if (wk < 1 && v < 14.82) { /* still walking */ }
        if (v >= 14.82) {
          /* sit by the tree */
          const s1 = smooth(range(v, 14.82, 14.98));
          const HS = sitP(-100, -1), SS = sitP(-66, -1);
          HS.seed = 0.1; SS.seed = 0.55; HS.lean = -0.14; SS.lean = 0.04; HS.smile = SS.smile = 1; HS.tilt = 0.06; HS.eyes = 'happy';
          SS.tilt = 0.1; SS.wind = 0.2;
          HS.y = lerp(HW.y, HS.y, s1); SS.y = lerp(SW.y, SS.y, s1);
          H = mixP(HW, HS, s1); Sr = mixP(SW, SS, s1);
          H.x = lerp(hx, -100, s1); Sr.x = lerp(sx, -66, s1);
          /* the hand goes wandering, she catches it */
          const wd = smooth(range(v, 15.0, 15.22)), gr = smooth(range(v, 15.2, 15.3)), up = smooth(range(v, 15.34, 15.42));
          SS.hF = lerpA([34, -30], [29, -6], wd); SS.hF = lerpA(SS.hF, [9, -52], up);
          Sr.hF = lerpA(Sr.hF, SS.hF, smooth(range(v, 14.96, 15.0)));
          Sr.hB = [20, -26];
          H.hF = lerpA(H.hF, [-6, -5], gr * (1 - up)); H.brow = gr; H.blush = 1; H.eyes = gr > 0.5 ? 'open' : 'happy'; H.smile = lerp(1, 0.35, gr); H.look = lerp(0.5, -0.4, gr);
          Sr.eyes = 'happy'; Sr.smile = 1; Sr.blush = 0.8;
          /* then they lie back in the grass */
          const lb = smooth(range(v, 15.4, 15.66));
          if (lb > 0) {
            const HL = lieP(-92, -1, 0), SL = lieP(-84, -1, 14);
            HL.seed = 0.1; SL.seed = 0.55; SL.blush = 0.6;
            H = mixP(H, HL, lb); Sr = mixP(Sr, SL, lb);
            H.x = lerp(-100, -92, lb); Sr.x = lerp(-66, -84, lb);
          }
        }
      }

      if (v >= 15.95) { H = null; Sr = null; }
      o.hana = H; o.sora = Sr;
    }

    /* ---- the morning swing ---- */
    if (v >= 17.45) {
      const sw2 = W.swingAt(time, o.swingAmp);
      const H = hanaSwing(sw2, time, null, 0.1);
      H.hF = [14, -42]; H.hB = [-12, -40]; H.eyes = 'happy'; H.smile = 1; H.blush = 0.8; H.lean = 0.05; H.look = 0.8;
      o.hana = H;
      const Sx = W.SWING.px - 70, g = W.ground(Sx), Sr = STAND(Sx, g, 1);
      Sr.seed = 0.55; Sr.cap = false; Sr.wind = 0.2; Sr.smile = 1; Sr.eyes = 'happy'; Sr.blush = 0.6;
      const tx = sw2.x - 24 - Sx, ty = sw2.y - 28 - Sr.y, dist = M.hypot(tx, ty);
      const near = 1 - smooth(range(dist, 36, 46));
      Sr.hF = lerpA([7, 15], [tx, ty], near); Sr.hB = lerpA([-4, 14], [tx - 6, ty + 5], near);
      Sr.lean = 0.12 * near; Sr.tilt = 0.08;
      o.sora = Sr;
      o.petals = smooth(range(v, 17.4, 17.8));
    }

    /* ---- the cat and the cap ---- */
    const catHere = (v >= K.cutB && v < 15.95) || v >= 16.8;
    if (catHere) {
      const mood = v < 10.9 ? 'sleep' : v < 16.8 ? 'open' : 'meh';
      o.cat = { x: W.COT.x + W.COTL.cat[0], y: W.COT.y + W.COTL.cat[1], mood };
    }
    o.cap = v >= 16.95;
    return o;
  }
  SC.actors = actors;

  /* ---------- sea things ---------- */
  /* the sea things. 'lib' and 'ferry' belong to New York and fade away as the plane leaves it behind */
  const SEA = [
    { k: 'lib', at: 0, dx: 330, y: 138, sc: 0.55 },
    { k: 'ferry', at: 0, dx: 120, y: 118, sc: 0.36, ph: 0.6 },
    { k: 'boat', s: 'sail', at: 900, dx: -280, y: 176, sc: 0.30, ph: 1.0 },
    { k: 'isle', s: 'isleA', at: 1500, dx: 260, y: 206, sc: 1.0 },
    { k: 'whale', at: 2250, dx: 60, y: 330, sc: 1.2 },
    { k: 'ship', at: 2800, dx: -140, y: 152, sc: 0.55 },
    { k: 'isle', s: 'isleB', at: 3300, dx: 220, y: 236, sc: 1.15 },
    { k: 'boat', s: 'sail', at: 3800, dx: -200, y: 300, sc: 0.5, ph: 2.0 },
    { k: 'isle', s: 'isleA', at: 4300, dx: -340, y: 170, sc: 0.8 }
  ];

  function seaThing(L, view, cam, spr, at, dx, baseY, sc, bob, time, ph) {
    const p = W.seaP(baseY);
    W.seaLayer(L, view, cam, p);
    const x = at * p + dx, w = spr.w * sc, h = spr.h * sc;
    const half = view.W / 2 / cam.zoom + 40, cx = cam.x * p;
    if (x + w / 2 < cx - half || x - w / 2 > cx + half) return;
    L.save();
    L.translate(x, baseY);
    if (bob) { L.rotate(M.sin(time * 0.9 + ph) * 0.028); L.translate(0, M.sin(time * 1.3 + ph * 1.7) * 2.2 * sc); }
    L.drawImage(spr.c, -w / 2, -h * (bob ? 0.9 : 1), w, h);
    L.globalAlpha *= 0.2; L.scale(1, -0.28); L.drawImage(spr.c, -w / 2, -h * (bob ? 0.9 : 1), w, h);
    L.restore();
  }

  function whale(L, view, cam, at, dx, baseY, sc, time) {
    const p = W.seaP(baseY);
    W.seaLayer(L, view, cam, p);
    const x = at * p + dx;
    const half = view.W / 2 / cam.zoom + 40, cx = cam.x * p;
    if (x + 160 * sc < cx - half || x - 160 * sc > cx + half) return;
    const ph = (time * 0.11) % 1, rise = M.sin(clamp(ph * 1.6, 0, 1) * M.PI);
    L.save(); L.translate(x, baseY);
    if (rise > 0.02) {
      const h = 78 * sc * rise;
      L.fillStyle = '#2f4e66';
      L.beginPath(); L.moveTo(-120 * sc, 4); L.bezierCurveTo(-96 * sc, -h * 1.15, 20 * sc, -h * 1.45, 96 * sc, -h * 0.35); L.quadraticCurveTo(112 * sc, -h * 0.1, 124 * sc, 4); L.closePath(); L.fill();
      L.fillStyle = '#4a7088'; L.beginPath(); L.moveTo(-100 * sc, 2); L.bezierCurveTo(-60 * sc, -h * 0.6, 10 * sc, -h * 0.9, 80 * sc, -h * 0.15); L.lineTo(80 * sc, 4); L.closePath(); L.fill();
      L.fillStyle = '#2f4e66';
      L.beginPath(); L.moveTo(126 * sc, 2); L.quadraticCurveTo(142 * sc, -h * 0.9, 160 * sc, -h * 0.7); L.quadraticCurveTo(146 * sc, -h * 0.2, 150 * sc, 2); L.closePath(); L.fill();
      L.strokeStyle = 'rgba(255,255,255,' + (0.5 * rise) + ')'; L.lineWidth = 3 * sc; L.lineCap = 'round';
      for (let i = 0; i < 7; i++) { const t = (time * 0.7 + i / 7) % 1; L.globalAlpha = (1 - t) * rise; L.beginPath(); L.moveTo(-60 * sc + (i - 3) * 2.5 * t * sc, -h * 1.1 - t * 34 * sc); L.lineTo(-60 * sc + (i - 3) * 3 * t * sc, -h * 1.1 - t * 40 * sc - 4 * sc); L.stroke(); }
      L.globalAlpha = 1;
    }
    L.fillStyle = 'rgba(235,250,255,0.55)'; L.beginPath(); L.ellipse(0, 3, 130 * sc * (0.4 + rise * 0.6), 4 * sc, 0, 0, TAU); L.fill();
    L.restore();
  }

  const GULLS = [];
  (function () { const r = rng(1212); for (let i = 0; i < 26; i++) GULLS.push({ at: 600 + i * 190 + r() * 120, dx: (r() - 0.5) * 700, y: -20 + r() * 150, ph: r() * TAU, sp: 2 + r() * 2, s: 1.4 + r() * 0.8 }); })();

  /* ---------- fireflies ---------- */
  const FF = (() => { const r = rng(909), a = []; for (let i = 0; i < 30; i++) a.push({ x: -420 + r() * 1100, y: 70 + r() * 190, ph: r() * TAU, sp: 0.2 + r() * 0.35, dx: 20 + r() * 40, dy: 10 + r() * 26, tw: 1 + r() * 2 }); return a; })();
  const PET = (() => { const r = rng(515), a = []; for (let i = 0; i < 26; i++) a.push({ x: -560 + r() * 520, y: -120 + r() * 380, ph: r() * TAU, sp: 18 + r() * 22, sw: 20 + r() * 30, s: 2.2 + r() * 2.4, rt: r() * TAU }); return a; })();

  function shadow(L, x, gy, w, a) { L.fillStyle = 'rgba(14,30,26,' + (a || 0.22) + ')'; L.beginPath(); L.ellipse(x, gy + 2, w, 4.2, 0, 0, TAU); L.fill(); }

  function capOnKnob(L) {
    const x = W.COT.x + W.COTL.knob[0], y = W.COT.y + W.COTL.knob[1];
    L.save(); L.translate(x + 4, y - 3); L.rotate(0.3);
    L.fillStyle = '#2e898f'; L.beginPath(); L.moveTo(-9, 3); L.bezierCurveTo(-10, -9, 8, -10, 9, 3); L.closePath(); L.fill();
    L.fillStyle = '#1f6168'; L.beginPath(); L.moveTo(5, 0); L.quadraticCurveTo(13, -1.5, 18, 3); L.quadraticCurveTo(12, 4, 6, 3.6); L.closePath(); L.fill();
    L.restore();
  }

  function drawActors(L, act, time) {
    const out = {};
    if (act.pair) {
      const pr = act.pair;
      shadow(L, pr.cx, pr.g, 26, 0.24);
      const back = pr.hBehind ? 'hana' : 'sora', fr = pr.hBehind ? 'sora' : 'hana';
      const pb = pr.hBehind ? pr.H : pr.S, pf = pr.hBehind ? pr.S : pr.H;
      C.draw(L, back, pb, time);
      C.draw(L, fr, pf, time);
      C.draw(L, back, Object.assign({}, pb, { only: 'front' }), time);
      out.pair = { x: pr.cx, y: pr.g - 62 };
    }
    if (act.hana) { const h = act.hana; if (!(h.rot && Math.abs(h.y - 170) < 30)) shadow(L, h.x, W.ground(h.x), 22, h.y > W.ground(h.x) - 70 ? 0.22 : 0.1); out.hana = C.draw(L, 'hana', h, time); }
    if (act.sora) {
      const s = act.sora;
      if (s.y > 100 && s.y < 330) { const g = (s.x > 2000) ? Bl.FLOOR : W.ground(s.x); if (s.y > g - 80) shadow(L, s.x, g - (s.x > 2000 ? 2 : 0), 22, 0.2); }
      out.sora = C.draw(L, 'sora', s, time);
    }
    return out;
  }

  /* ---------- the frame ---------- */
  SC.draw = (ctx, Lg, view, v, time) => {
    const idx = SC.idx(v), T = SB.tod(idx), cam = SC.cam(v, view);
    const cw = view.cw, ch = view.ch, k = view.k, kz = k * cam.zoom;
    const yh = ch / 2 + kz * (W.HORIZON - cam.y);
    const act = actors(v, time);
    W.swingAmp = act.swingAmp;
    const G = SB.grade(T);
    const nyA = 1 - smooth(range(cam.x, 1500, 3300)), cityA = smooth(range(cam.x, 3300, 4300));   /* New York fades out, Bangalore fades in */

    /* sky */
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    A.sky(ctx, view, T, M.max(2, yh));
    A.stars(ctx, view, T.stars, yh, time);
    if (T.stars > 0.45) {
      ctx.save(); ctx.globalAlpha = 0.5 * T.stars; ctx.globalCompositeOperation = 'lighter';
      const mw = view.milky, w2 = cw * 1.3, h2 = w2 * 0.5;
      if (mw) ctx.drawImage(mw, cw * 0.55 - w2 / 2 - (cam.x * 0.01) * kz * 0.1, yh * 0.42 - h2 / 2, w2, h2);
      ctx.restore();
    }
    const mA = lerp(MOON_A[T.i0], MOON_A[T.i1], T.t);
    const mR = 56 * k * (0.85 + 0.15 * cam.zoom);
    const mx = cw * 0.3 - clamp(cam.x, -400, 6000) * 0.03 * kz * 0.5, my = M.max(mR * 1.7, yh * 0.34);
    const sd = sunD(idx), sunE = sd < 0 ? sd * 3 : sd > 1 ? -(sd - 1) * 3 : M.sin(M.PI * sd);
    const sx = lerp(0.84, 0.16, clamp(sd, -0.2, 1.2)) * cw, sy = yh - sunE * M.max(60, yh * 0.62);
    const sunS = (sd > -0.12 && sd < 1.12) ? 1 : 0;
    if (view.moon) A.moon(ctx, view.moon, mx, my, mR, mA * (1 - 0.7 * smooth(range(sunE, 0.3, 0.9))));
    if (sunS) A.sun(ctx, sx, sy, 34 * k * (1 + 0.5 * (1 - M.max(0, sunE))), 1);
    for (const c of CL) {
      const sxc = cw / 2 + kz * (c.x + time * c.spd * 0.4 - cam.x * c.p), hw = c.w * kz / 2;
      if (sxc + hw < -20 || sxc - hw > cw + 20) continue;
      W.seaLayer(ctx, view, cam, c.p);
      A.cloud(ctx, T, c.s, c.x + time * c.spd * 0.4, c.base, c.w, c.a, c.flip);
    }

    /* land buffer */
    const L = Lg.g;
    L.setTransform(1, 0, 0, 1, 0, 0);
    L.globalCompositeOperation = 'source-over';
    L.clearRect(0, 0, cw, ch);
    Ny.drawSkyline(L, view, cam, nyA);
    W.drawSea(L, view, cam, time);
    for (const o of SEA) {
      if (o.k === 'isle') seaThing(L, view, cam, W.S[o.s], o.at, o.dx, o.y, o.sc, false, time, 0);
      else if (o.k === 'ship') seaThing(L, view, cam, W.S.ship, o.at, o.dx, o.y, o.sc, true, time, 0.5);
      else if (o.k === 'boat') seaThing(L, view, cam, Ny.S[o.s], o.at, o.dx, o.y, o.sc, true, time, o.ph);
      else if (o.k === 'lib' || o.k === 'ferry') {
        if (nyA > 0.01) { L.globalAlpha = nyA; seaThing(L, view, cam, o.k === 'lib' ? Ny.S.liberty : Ny.S.ferry, o.at, o.dx, o.y, o.sc, o.k === 'ferry', time, o.ph || 0); L.globalAlpha = 1; }
      } else whale(L, view, cam, o.at, o.dx, o.y, o.sc, time);
    }
    if (T.stars > 0.1 && mA > 0.2) W.glitter(L, view, cam, mx, T.stars * 0.75 * mA * 1.5, '#cfe0ff', time);
    if (sunS && sunE < 0.5 && sunE > -0.2) W.glitter(L, view, cam, sx, (0.8 - M.abs(sunE - 0.1)) * 0.8 * 1.4, '#ffdcaa', time);
    if (cityA > 0.01) {
      Bl.drawGround(L, view, cam, cityA);
      Bl.drawFar(L, view, cam, cityA);
      Bl.drawMid(L, view, cam, cityA);
      Bl.drawNear(L, view, cam, cityA);
      Bl.drawTerrace(L, view, cam, time, cityA);
    }
    if (cam.x < 3600) W.drawHomeLayers(L, view, cam, time, 1);
    W.layer(L, view, cam, 1);
    if (act.cat) C.cat(L, act.cat.x, act.cat.y, 1, act.cat.mood, time);
    if (act.cap) capOnKnob(L);
    const an = drawActors(L, act, time);

    /* grade the land, then lay it over the sky */
    L.setTransform(1, 0, 0, 1, 0, 0);
    L.globalCompositeOperation = 'source-atop';
    L.fillStyle = css(T.tint, T.ta);
    L.fillRect(0, 0, cw, ch);
    L.globalCompositeOperation = 'source-over';
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.drawImage(Lg.c, 0, 0);
    W.haze(ctx, view, cam, T, 0.65);

    /* light that is its own: windows, lantern, fireflies, phones, sparkles */
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    W.layer(ctx, view, cam, 1);
    const lamp = T.lamp;
    if (lamp > 0.02) {
      Ny.skylineLights(ctx, view, cam, lamp, nyA);
      if (nyA > 0.01) {                                  /* the torch */
        const o = SEA[0], p = W.seaP(o.y), lp = Ny.libertyLamp(o.at * p + o.dx, o.y, o.sc);
        W.seaLayer(ctx, view, cam, p);
        A.glow(ctx, lp[0], lp[1], 52, '#ffc860', 0.8 * lamp * nyA);
        A.glow(ctx, lp[0], lp[1], 10, '#fff2c0', lamp * nyA);
        W.layer(ctx, view, cam, 1);
      }
    }
    if (lamp > 0.02 && cam.x < 3000) {
      Ny.lights(ctx, lamp);
      const ffA = lamp * 0.9;
      if (ffA > 0.05) for (const f of FF) {
        const fx = f.x + M.sin(time * f.sp + f.ph) * f.dx, fy = f.y + M.cos(time * f.sp * 0.8 + f.ph * 1.3) * f.dy;
        const a = ffA * M.max(0, M.sin(time * f.tw + f.ph)) ** 2;
        if (a > 0.03) { A.glow(ctx, fx, fy, 12, '#dcff8c', a * 0.85); A.glow(ctx, fx, fy, 3, '#ffffff', a); }
      }
    }
    if (an.hana && act.hana && act.hana.phone === 'on') {
      A.glow(ctx, an.hana.phone[0], an.hana.phone[1], 50, '#a9d2ff', 0.42);
      A.glow(ctx, an.hana.head[0] + 5, an.hana.head[1] + 2, 36, '#9cc8ff', 0.2);
    }
    if (an.sora && act.sora && act.sora.phone === 'on' && T.lamp > 0.05) A.glow(ctx, an.sora.phone[0], an.sora.phone[1], 40, '#a9d2ff', 0.3);
    if (act.pair) {
      const pr = act.pair;
      for (let i = 0; i < 11; i++) {
        const a = i * 2.4 + time * 0.8, d = 42 + (i % 4) * 14 + M.sin(time * 2 + i) * 6, x = pr.cx + M.cos(a) * d * 1.2, y = pr.g - 62 + M.sin(a * 1.3) * d * 0.9;
        const al = M.max(0, M.sin(time * 3 + i * 1.9)) * 0.8, s = 2.5 + (i % 3) * 1.6;
        ctx.fillStyle = 'rgba(255,236,190,' + al + ')';
        ctx.fillRect(x - s, y - 0.5, s * 2, 1); ctx.fillRect(x - 0.5, y - s, 1, s * 2);
      }
    }
    ctx.restore();

    /* the message */
    const pl = win(v, 1.86, 1.95, 5.38, 5.52);
    if (pl > 0.01) {
      const p0 = planeAt(v, time), p1 = planeAt(v + 0.02, time);
      const ang = M.atan2(p1.y - p0.y, p1.x - p0.x);
      ctx.save();
      W.layer(ctx, view, cam, 1);
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 1; i < 18; i++) {
        const q = planeAt(v - i * 0.018, time), a = (1 - i / 18) * 0.55 * pl;
        if (v - i * 0.018 < 1.88) break;
        A.glow(ctx, q.x - 6, q.y, 7 + (18 - i) * 0.4, '#ffd9a0', a);
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = pl;
      A.paperPlane(ctx, p0.x, p0.y, 0.85, ang * 0.8, 'warm', 1);
      ctx.restore();
    }

    /* sea birds */
    {
      ctx.save();
      const col = G.c('#33405e');
      for (const g of GULLS) {
        const p = 0.9;
        const gx = g.at * p + g.dx + M.sin(time * 0.25 + g.ph) * 40, gy = g.y + M.sin(time * 0.6 + g.ph * 2) * 10;
        const sxg = cw / 2 + kz * (gx - cam.x * p);
        if (sxg < -60 || sxg > cw + 60) continue;
        W.layer(ctx, view, cam, p);
        ctx.globalAlpha = 0.9 * (1 - smooth(range(v, 6.9, 7.1))) * (v > K.cutB ? 0 : 1);
        if (ctx.globalAlpha > 0.02 && v > 2.2) A.bird(ctx, gx, gy, g.s, time * g.sp + g.ph, col);
      }
      ctx.restore();
    }

    /* petals in the last morning */
    if (act.petals > 0.01) {
      ctx.save(); W.layer(ctx, view, cam, 1.04);
      for (const q of PET) {
        const t = (time * q.sp * 0.02 + q.ph / TAU) % 1, x = q.x + M.sin(time * 0.7 + q.ph) * q.sw + t * 90, y = q.y + t * 360 - 80;
        ctx.save(); ctx.translate(x, y); ctx.rotate(q.rt + time * 0.9); ctx.globalAlpha = act.petals * (1 - M.abs(t - 0.5) * 1.6);
        ctx.fillStyle = '#ffc3cf'; ctx.beginPath(); ctx.ellipse(0, 0, q.s, q.s * 0.55, 0, 0, TAU); ctx.fill(); ctx.restore();
      }
      ctx.restore();
    }

    /* cloud bank in front of the sea, and the curtain */
    const fe = win(v, 2.2, 2.7, 4.75, 5.15);
    if (fe > 0.01) {
      for (const c of FC) {
        const sxc = cw / 2 + kz * (c.x - cam.x * 1.18), hw = c.w * kz / 2;
        if (sxc + hw < -20 || sxc - hw > cw + 20) continue;
        W.layer(ctx, view, cam, 1.18);
        A.cloud(ctx, T, c.s, c.x, c.base, c.w, 0.92 * fe, c.flip);
      }
    }
    /* a mist over the crossing, so the sea can turn into a city without anyone watching it happen */
    const mist = win(v, 4.0, 4.4, 4.75, 5.12) * 0.82;
    if (mist > 0.01) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      const mg = ctx.createLinearGradient(0, 0, 0, ch);
      mg.addColorStop(0, css(T.sky[3], 0)); mg.addColorStop(0.35, css(T.horizon, mist)); mg.addColorStop(1, css(T.horizon, mist * 0.9));
      ctx.fillStyle = mg; ctx.fillRect(0, 0, cw, ch);
    }
    const cu = smooth(range(v, 15.45, 15.95)) * (1 - smooth(range(v, 16.88, 17.2)));
    if (cu > 0.01) {
      W.layer(ctx, view, cam, 1);
      const cx = -100;
      for (let i = 4; i >= 0; i--) {
        const s = [0, 1, 6, 1, 0][i], w = 420 - i * 22, y = 340 - i * 38, a = clamp(cu * 3 - i * 0.1);
        A.cloud(ctx, T, s, cx - 30 - i * 40 - (1 - cu) * (900 + i * 90), y, w, a, false);
        A.cloud(ctx, T, s, cx + 30 + i * 40 + (1 - cu) * (900 + i * 90), y, w, a, true);
      }
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    return { T, cam, idx };
  };

  /* ---------- cloud wipe between scenes ---------- */
  const WIPES = [K.cutA, K.cutB];
  const WCL = [];
  (function () { const r = rng(2121); for (let i = 0; i < 12; i++) WCL.push({ x: -0.62 + (i % 4) * 0.42 + (r() - 0.5) * 0.14, y: -0.5 + ((i / 4) | 0) * 0.5 + (r() - 0.5) * 0.14, w: 0.95 + r() * 0.5, s: [0, 2, 6, 3][(r() * 4) | 0], d: r() * 0.35, f: r() < 0.5 }); })();
  SC.wipeAmt = (v) => { let a = 0; for (const c of WIPES) { const d = M.abs(v - c); if (d < 0.2) a = M.max(a, 1 - d / 0.2); } return a; };
  SC.wipe = (ctx, view, v, time, T) => {
    const a = SC.wipeAmt(v);
    if (a < 0.01) return 0;
    const e = smooth(a);
    ctx.save();
    ctx.setTransform(view.k, 0, 0, view.k, view.cw / 2, view.ch / 2);
    for (const c of WCL) {
      const t = clamp(e * 1.7 - c.d);
      if (t < 0.01) continue;
      A.cloud(ctx, T, c.s, c.x * view.W, c.y * view.H + 380 * (1 - t) + 80, c.w * view.W * (0.8 + 0.2 * t), t, c.f);
    }
    ctx.globalAlpha = clamp((e - 0.55) / 0.35);
    ctx.fillStyle = css(T.sky[3]);
    ctx.fillRect(-view.W / 2 - 20, -view.H / 2 - 20, view.W + 40, view.H + 40);
    ctx.restore();
    return e;
  };
  SC.isFlight = (v) => v > K.cutA && v < K.cutB;

  /* ---------- little things the page shows over the picture ---------- */
  SC.stamp = (v) => {
    const S = SB.story, c = S.cities;
    if (v < 1.95) { const t = S.herClock(); return { op: win(v, 0.3, 0.6, 1.7, 1.95), hm: t.hm, ap: t.ap, where: c.she }; }
    if (v > 4.7 && v < 7.1) { const t = S.hisClock(); return { op: win(v, 4.7, 5.0, 6.8, 7.05), hm: t.hm, ap: t.ap, where: c.he }; }
    if (v > 16.85 && v < 18.1) { const t = S.morningClock(); return { op: win(v, 16.85, 17.15, 17.8, 18.05), hm: t.hm, ap: t.ap, where: c.she + ', with company' }; }
    return { op: 0, hm: '', ap: '', where: '' };
  };
  SC.hud = (v) => {
    const prog = range(v, 7.3, 9.95);
    return { op: win(v, 7.22, 7.5, 9.75, 10.0), prog, km: M.round(SB.story.km * (1 - prog)) };
  };
})();
