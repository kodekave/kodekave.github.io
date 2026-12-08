/* chars.js: Hana, Sora and the cat. Small 2-bone rigs painted with strokes and fills.
   Rig space: pelvis at (0,0), y down, +x is the way the person faces (mirrored by P.f). */
(function () {
  'use strict';
  const SB = window.SB, M = Math, TAU = SB.TAU, lerp = SB.lerp;
  const C = (SB.chars = {});

  C.STYLE = {
    hana: { skin: '#f4cba8', skinSh: '#dba47f', hair: '#2a1f30', hairHi: '#65506f', top: '#f2bb4c', topSh: '#c98d30', pants: '#2f7176', pantsSh: '#1f5159', shoe: '#6b402c' },
    sora: { skin: '#ebbb92', skinSh: '#cb956a', hair: '#1f1a2e', hairHi: '#4a4264', top: '#34457a', topSh: '#222e57', tee: '#f6ecd4', pants: '#3b4058', pantsSh: '#292d42', shoe: '#f0e7d3', scarf: '#e5483a', scarfSh: '#b32f2b', cap: '#2e898f', capSh: '#1f6168' }
  };
  const D = { thigh: 24, shin: 24, torso: 34, neck: 5, head: 9.6, uarm: 21, farm: 20 };
  C.D = D;

  /* two-bone IK. dir picks the side the joint bends toward */
  const ik = (ax, ay, tx, ty, l1, l2, dir) => {
    let dx = tx - ax, dy = ty - ay, d = M.hypot(dx, dy);
    const mx = l1 + l2 - 0.02;
    if (d > mx) { dx *= mx / d; dy *= mx / d; d = mx; }
    if (d < 0.6) { dx = 0.6; dy = 0; d = 0.6; }
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = M.sqrt(M.max(0, l1 * l1 - a * a));
    const ux = dx / d, uy = dy / d;
    return [ax + ux * a - uy * h * dir, ay + uy * a + ux * h * dir, ax + dx, ay + dy];
  };
  C.ik = ik;

  /* tapered ribbon along points */
  C.ribbon = (g, pts, w0, w1, fill) => {
    const n = pts.length, Lf = [], Rt = [];
    for (let i = 0; i < n; i++) {
      const a = pts[M.max(0, i - 1)], b = pts[M.min(n - 1, i + 1)];
      let dx = b[0] - a[0], dy = b[1] - a[1];
      const d = M.hypot(dx, dy) || 1; dx /= d; dy /= d;
      const hw = lerp(w0, w1, i / (n - 1)) / 2;
      Lf.push([pts[i][0] - dy * hw, pts[i][1] + dx * hw]);
      Rt.push([pts[i][0] + dy * hw, pts[i][1] - dx * hw]);
    }
    g.fillStyle = fill; g.beginPath(); g.moveTo(Lf[0][0], Lf[0][1]);
    for (let i = 1; i < n; i++) g.lineTo(Lf[i][0], Lf[i][1]);
    for (let i = n - 1; i >= 0; i--) g.lineTo(Rt[i][0], Rt[i][1]);
    g.closePath(); g.fill();
  };

  const limb = (g, a, j, e, w1, w2, c1, c2) => {
    g.strokeStyle = c1; g.lineWidth = w1; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(j[0], j[1]); g.stroke();
    g.strokeStyle = c2; g.lineWidth = w2; g.beginPath(); g.moveTo(j[0], j[1]); g.lineTo(e[0], e[1]); g.stroke();
  };
  const dotc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };

  function scarfTail(g, st, start, wind, time, ph) {
    const n = 9, len = 30 + 14 * wind;
    for (let k = 0; k < 2; k++) {
      const pts = [], ln = k ? len * 0.7 : len;
      const dx = lerp(-0.22 - k * 0.18, -1, wind), dy = lerp(1, 0.1 + k * 0.12, wind);
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1);
        const fl = M.sin(time * (4.5 + 5 * wind) - t * 6 + ph + k * 1.7) * (1.6 + 5.4 * wind) * t;
        pts.push([start[0] + dx * ln * t - dy * fl, start[1] + dy * ln * t + dx * fl]);
      }
      C.ribbon(g, pts, k ? 5.4 : 6.4, 3.4, k ? st.scarfSh : st.scarf);
    }
  }

  function drawHead(g, who, st, o) {
    const hana = who === 'hana';
    g.fillStyle = st.hair;
    if (hana) {
      g.beginPath(); g.ellipse(-2.4, -0.6, 10.7, 11.3, 0, 0, TAU); g.fill();
      dotc(g, -8.6, -9.4, 5.3, st.hair);
      dotc(g, -9.7, -10.6, 1.9, st.hairHi);
    } else {
      g.beginPath(); g.ellipse(-2.3, -0.8, 10.3, 10.7, 0, 0, TAU); g.fill();
    }
    dotc(g, -2.7, 1.7, 2.3, st.skinSh);
    g.fillStyle = st.skin; g.beginPath(); g.ellipse(1.1, 0.9, 8.7, 9.3, 0, 0, TAU); g.fill();
    dotc(g, 9.5, 2.6, 1.25, st.skin);
    g.fillStyle = 'rgba(140,80,70,0.10)'; g.beginPath(); g.ellipse(-3.2, 3.2, 3.6, 6.2, 0, 0, TAU); g.fill();
    /* eyes */
    const ex = 4.3 + o.look * 1.4, ey = 0.9;
    g.strokeStyle = '#2b1d29'; g.fillStyle = '#2b1d29'; g.lineWidth = 1.25; g.lineCap = 'round';
    if (o.eyes === 'open') {
      g.beginPath(); g.ellipse(ex, ey, 1.35, 1.9, 0, 0, TAU); g.fill();
      dotc(g, ex + 0.45, ey - 0.75, 0.5, '#fff');
    } else if (o.eyes === 'happy') {
      g.beginPath(); g.arc(ex, ey + 0.9, 1.9, M.PI * 1.1, M.PI * 1.9); g.stroke();
    } else {
      g.beginPath(); g.arc(ex, ey - 0.6, 1.8, M.PI * 0.12, M.PI * 0.88); g.stroke();
    }
    /* brow */
    g.strokeStyle = st.hair; g.lineWidth = 1;
    g.beginPath(); g.moveTo(ex - 2.1, ey - 3.5 - o.brow * 0.8); g.quadraticCurveTo(ex, ey - 4.3 - o.brow * 1.4, ex + 2, ey - 3.5 - o.brow * 0.4); g.stroke();
    /* nose + mouth */
    g.strokeStyle = st.skinSh; g.lineWidth = 0.9;
    g.beginPath(); g.moveTo(9.4, 1.4); g.quadraticCurveTo(10.6, 2.8, 9.2, 3.7); g.stroke();
    if (o.talk > 0.05) {
      g.fillStyle = '#7d2f35'; g.beginPath(); g.ellipse(6.7, 5.9, 1.9, 0.7 + o.talk * 1.7, 0, 0, TAU); g.fill();
    } else {
      g.strokeStyle = '#8f3d40'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(5.0, 5.5 - o.smile * 0.3); g.quadraticCurveTo(6.8, 5.6 + o.smile * 2.1, 8.5, 5.1 - o.smile * 0.7); g.stroke();
    }
    g.fillStyle = 'rgba(255,108,108,' + (0.16 + 0.3 * o.blush) + ')';
    g.beginPath(); g.ellipse(4.0, 4.2, 2.7, 1.7, 0, 0, TAU); g.fill();
    /* front hair */
    g.fillStyle = st.hair;
    if (hana) {
      g.beginPath(); g.moveTo(-10.2, -0.5); g.quadraticCurveTo(-9.5, -12.4, 1.2, -11.8); g.quadraticCurveTo(9.6, -11.2, 9.8, -4); g.quadraticCurveTo(6.4, -8.4, 2.6, -6.8); g.quadraticCurveTo(-2, -9, -5.2, -5); g.quadraticCurveTo(-8, -3, -10.2, -0.5); g.fill();
      g.strokeStyle = st.hair; g.lineWidth = 3; g.beginPath(); g.moveTo(-3.2, 0); g.quadraticCurveTo(-5.6, 7, -4.2, 14); g.stroke();
      g.lineWidth = 1.6; g.beginPath(); g.moveTo(8.2, -4.4); g.quadraticCurveTo(9.5, 1, 8.4, 5); g.stroke();
    } else if (o.cap) {
      g.fillStyle = st.cap; g.beginPath(); g.moveTo(-10.4, -1.2); g.bezierCurveTo(-11.5, -12, 8.8, -15, 10.2, -3); g.closePath(); g.fill();
      g.fillStyle = st.capSh; g.beginPath(); g.moveTo(6.8, -3.8); g.quadraticCurveTo(14, -5.2, 18.8, -1.6); g.quadraticCurveTo(14, -0.6, 7.6, -1.1); g.closePath(); g.fill();
      g.strokeStyle = st.capSh; g.lineWidth = 0.9; g.beginPath(); g.moveTo(-1, -13); g.quadraticCurveTo(2.4, -8, 4.6, -3.3); g.stroke();
      dotc(g, -1.2, -13.2, 1.1, st.capSh);
      g.fillStyle = st.hair; g.beginPath(); g.moveTo(-9, -1); g.quadraticCurveTo(-4, -3, -1, -1.4); g.quadraticCurveTo(-3, 1.5, -9, 1); g.fill();
    } else {
      g.beginPath(); g.moveTo(-10.2, -1); g.quadraticCurveTo(-11, -11, -2, -12); g.quadraticCurveTo(-1, -15.8, 3, -12.2); g.quadraticCurveTo(6, -14.4, 8.2, -9.4); g.quadraticCurveTo(10.6, -7, 9.8, -3.6); g.quadraticCurveTo(7, -7.4, 3, -6.6); g.quadraticCurveTo(-2, -8.8, -5, -4.5); g.quadraticCurveTo(-8, -3, -10.2, -1); g.fill();
    }
  }

  /* P: x y s f rot lean tilt  hB hF fB fF  eyes smile talk brow blush look cap phone wind seed  hide|only */
  C.draw = (g, who, P, time) => {
    time = time || 0;
    const st = C.STYLE[who], hana = who === 'hana';
    const s = P.s == null ? 1 : P.s, f = P.f == null ? 1 : P.f;
    const lean = P.lean || 0, tilt = P.tilt || 0;
    const co = M.cos(lean), si = M.sin(lean);
    const rot = (x, y) => [x * co - y * si, x * si + y * co];
    const shB = rot(-2.4, -D.torso + 3.6), shF = rot(2.6, -D.torso + 3.6), nk = rot(0.6, -D.torso + 1.2);
    const hB = P.hB || [-4, 14], hF = P.hF || [7, 15], fB = P.fB || [-5, 49.5], fF = P.fF || [5, 49.5];
    const aB = ik(shB[0], shB[1], hB[0], hB[1], D.uarm, D.farm, 1), aF = ik(shF[0], shF[1], hF[0], hF[1], D.uarm, D.farm, 1);
    const lB = ik(-2.4, 0, fB[0], fB[1], D.thigh, D.shin, -1), lF = ik(2.6, 0, fF[0], fF[1], D.thigh, D.shin, -1);
    const ang = lean + tilt, ca = M.cos(ang), sa = M.sin(ang), hy = -(D.neck + D.head - 0.8);
    const hc = [nk[0] + 0.8 * ca - hy * sa, nk[1] + 0.8 * sa + hy * ca];
    const o = {
      eyes: P.eyes || 'open', smile: P.smile == null ? 0.5 : P.smile, talk: P.talk || 0, brow: P.brow || 0,
      blush: P.blush || 0, look: P.look == null ? 0.5 : P.look, cap: P.cap !== false
    };
    if (o.eyes === 'open' && ((time * 0.23 + (P.seed || 0)) % 1) < 0.028) o.eyes = 'closed';
    const wind = P.wind || 0;
    g.save();
    g.translate(P.x, P.y); if (P.rot) g.rotate(P.rot);
    g.scale(f * s, s);
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (P.only !== 'front') {
      /* back arm */
      limb(g, shB, [aB[0], aB[1]], [aB[2], aB[3]], 6.4, 5.6, st.topSh, st.topSh);
      dotc(g, aB[2], aB[3], 3, st.skinSh);
      /* legs */
      limb(g, [-2.4, 0], [lB[0], lB[1]], [lB[2], lB[3]], 9, 7.4, st.pantsSh, st.pantsSh);
      g.fillStyle = hana ? '#4d2c20' : '#c9bfa8'; g.beginPath(); g.ellipse(lB[2] + 3, lB[3] + 1.6, 6.6, 3.3, 0, 0, TAU); g.fill();
      limb(g, [2.6, 0], [lF[0], lF[1]], [lF[2], lF[3]], 9.4, 7.8, st.pants, st.pants);
      g.fillStyle = st.shoe; g.beginPath(); g.ellipse(lF[2] + 3.4, lF[3] + 1.6, 7, 3.5, 0, 0, TAU); g.fill();
      g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(lF[2] - 3, lF[3] + 3.2, 13, 1.5);
      /* torso */
      g.save(); g.rotate(lean);
      const T = D.torso;
      g.fillStyle = st.pants; g.beginPath(); g.ellipse(0, 0, 8, 6, 0, 0, TAU); g.fill();
      g.fillStyle = st.top;
      g.beginPath();
      g.moveTo(-7.8, -T + 3.4);
      g.quadraticCurveTo(-1, -T - 1.4, 6.8, -T + 3.4);
      g.quadraticCurveTo(9.6, -T + 15, 7.6, -9);
      g.quadraticCurveTo(hana ? 10.6 : 8.6, -2, hana ? 10.8 : 8.6, 4);
      g.lineTo(hana ? -10.6 : -8.6, 4);
      g.quadraticCurveTo(hana ? -10.6 : -9, -3, -8.6, -12);
      g.quadraticCurveTo(-10, -T + 14, -7.8, -T + 3.4);
      g.closePath(); g.fill();
      g.fillStyle = st.topSh; g.globalAlpha = 0.55;
      g.beginPath(); g.moveTo(-7.8, -T + 3.4); g.quadraticCurveTo(-10, -T + 14, -8.6, -12); g.quadraticCurveTo(hana ? -10.6 : -9, -3, hana ? -10.6 : -8.6, 4); g.lineTo(-3.6, 4); g.quadraticCurveTo(-5, -12, -4.4, -T + 5); g.closePath(); g.fill();
      g.globalAlpha = 1;
      if (hana) {
        g.strokeStyle = st.topSh; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-10.4, 1.6); g.lineTo(10.6, 1.6); g.stroke();
        g.globalAlpha = 0.5; g.beginPath(); g.moveTo(-4, -26); g.quadraticCurveTo(0, -22, 5, -26); g.stroke(); g.globalAlpha = 1;
      } else {
        g.fillStyle = st.tee; g.beginPath(); g.moveTo(3.6, -T + 4); g.quadraticCurveTo(7.6, -T + 14, 6.5, -8.5); g.lineTo(3.2, -8.5); g.quadraticCurveTo(4.2, -T + 14, 3.6, -T + 4); g.fill();
        g.strokeStyle = st.topSh; g.lineWidth = 1; g.beginPath(); g.moveTo(3.2, -T + 6); g.lineTo(3.2, 4); g.stroke();
        g.fillStyle = st.scarf; g.beginPath(); g.ellipse(0.6, -T + 1.8, 7.6, 3.7, -0.08, 0, TAU); g.fill();
        g.fillStyle = st.scarfSh; g.beginPath(); g.ellipse(-1.8, -T + 3.2, 4.6, 1.8, -0.08, 0, TAU); g.fill();
      }
      g.restore();
      if (!hana) scarfTail(g, st, rot(-3.2, -T + 3.2), wind, time, (P.seed || 0) * 6);
      /* head */
      g.save();
      g.translate(nk[0], nk[1]); g.rotate(ang);
      g.strokeStyle = st.skinSh; g.lineWidth = 5.2; g.beginPath(); g.moveTo(0.4, 2); g.lineTo(0.8, -D.neck - 3); g.stroke();
      g.translate(0.8, hy);
      drawHead(g, who, st, o);
      g.restore();
    }
    if (P.hide !== 'front') {
      limb(g, shF, [aF[0], aF[1]], [aF[2], aF[3]], 7, 6, st.top, st.top);
      g.strokeStyle = st.topSh; g.lineWidth = 1.3; g.globalAlpha = 0.6;
      g.beginPath(); g.moveTo(aF[0] - 3, aF[1] - 1); g.lineTo(aF[0] + 3, aF[1] + 1); g.stroke(); g.globalAlpha = 1;
      dotc(g, aF[2], aF[3], 3.2, st.skin);
      if (P.phone) {
        g.save(); g.translate(aF[2] + 1.2, aF[3] - 2.2); g.rotate(-0.42);
        g.fillStyle = '#1b2033'; g.beginPath(); g.roundRect(-3.3, -6, 6.6, 12, 1.4); g.fill();
        g.fillStyle = P.phone === 'off' ? '#2c3552' : '#dff0ff'; g.beginPath(); g.roundRect(-2.6, -5.2, 5.2, 10.4, 1); g.fill();
        g.restore();
      }
    }
    g.restore();
    const cw = M.cos(P.rot || 0), sw = M.sin(P.rot || 0);
    const W2 = (p) => { const x = p[0] * f * s, y = p[1] * s; return [P.x + x * cw - y * sw, P.y + x * sw + y * cw]; };
    return { head: W2(hc), hF: W2([aF[2], aF[3]]), hB: W2([aB[2], aB[3]]), hip: W2([0, 0]), top: W2([hc[0], hc[1] - 12]), phone: W2([aF[2] + 1.2, aF[3] - 2.2]) };
  };

  /* the cat: faces the viewer. mood = sleep | open | meh */
  C.cat = (g, x, y, s, mood, time, flip) => {
    g.save();
    g.translate(x, y); g.scale((flip ? -1 : 1) * s, s);
    g.lineCap = 'round';
    const body = '#e3994f', stripe = '#b9692b', cream = '#f8dfb8';
    /* tail */
    const sw = M.sin(time * 1.7) * (mood === 'meh' ? 7 : 2.5);
    g.strokeStyle = body; g.lineWidth = 5.5;
    g.beginPath(); g.moveTo(8, -3); g.bezierCurveTo(24, -2, 28 + sw * 0.4, -16, 20 + sw, -27 - sw * 0.3); g.stroke();
    g.strokeStyle = stripe; g.lineWidth = 2; g.setLineDash([2.2, 4.4]);
    g.beginPath(); g.moveTo(14, -3); g.bezierCurveTo(24, -2, 28 + sw * 0.4, -16, 20 + sw, -27 - sw * 0.3); g.stroke(); g.setLineDash([]);
    /* body */
    g.fillStyle = body; g.beginPath(); g.moveTo(-9.5, 0); g.bezierCurveTo(-13, -10, -9, -25, 0, -25); g.bezierCurveTo(9, -25, 13, -10, 9.5, 0); g.closePath(); g.fill();
    g.fillStyle = cream; g.beginPath(); g.ellipse(0, -9.5, 4.8, 9, 0, 0, TAU); g.fill();
    g.strokeStyle = stripe; g.lineWidth = 1.6;
    for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-11.2 + i * 0.4, -8 - i * 5); g.quadraticCurveTo(-8, -9.5 - i * 5, -6.6, -7 - i * 5); g.stroke(); g.beginPath(); g.moveTo(11.2 - i * 0.4, -8 - i * 5); g.quadraticCurveTo(8, -9.5 - i * 5, 6.6, -7 - i * 5); g.stroke(); }
    dotc(g, -4.6, -1.5, 3.1, cream); dotc(g, 4.6, -1.5, 3.1, cream);
    /* head */
    g.fillStyle = body;
    g.beginPath(); g.moveTo(-8, -37); g.lineTo(-6.8, -46.5); g.lineTo(-1.2, -41); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(8, -37); g.lineTo(6.8, -46.5); g.lineTo(1.2, -41); g.closePath(); g.fill();
    g.fillStyle = '#e99a9a'; g.beginPath(); g.moveTo(-6.6, -39.4); g.lineTo(-6.1, -44); g.lineTo(-3.4, -41.2); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(6.6, -39.4); g.lineTo(6.1, -44); g.lineTo(3.4, -41.2); g.closePath(); g.fill();
    g.fillStyle = body; g.beginPath(); g.ellipse(0, -31, 9.6, 8.6, 0, 0, TAU); g.fill();
    g.strokeStyle = stripe; g.lineWidth = 1.3;
    for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 1.6, -39.4); g.lineTo(d * 1.9, -36.6); g.moveTo(d * 4.2, -38.6); g.lineTo(d * 4.8, -35.6); g.stroke(); }
    g.fillStyle = cream; g.beginPath(); g.ellipse(0, -27.4, 4.2, 3.2, 0, 0, TAU); g.fill();
    /* eyes */
    for (const d of [-1, 1]) {
      const ex = d * 4, ey = -31.6;
      if (mood === 'sleep') {
        g.strokeStyle = '#4a2c1c'; g.lineWidth = 1.2; g.beginPath(); g.arc(ex, ey - 0.4, 2, M.PI * 0.12, M.PI * 0.88); g.stroke();
      } else {
        g.fillStyle = '#d7e36a'; g.beginPath(); g.ellipse(ex, ey, 2.6, 2.7, 0, 0, TAU); g.fill();
        g.fillStyle = '#231a1a'; g.beginPath(); g.ellipse(ex, ey + (mood === 'meh' ? 0.5 : 0), 0.9, 2.3, 0, 0, TAU); g.fill();
        if (mood === 'meh') {
          g.fillStyle = body; g.beginPath(); g.rect(ex - 3.2, ey - 3.2, 6.4, 3.5); g.fill();
          g.strokeStyle = '#4a2c1c'; g.lineWidth = 1; g.beginPath(); g.moveTo(ex - 3, ey + 0.3); g.lineTo(ex + 3, ey + 0.3); g.stroke();
        }
      }
    }
    g.fillStyle = '#e8838b'; g.beginPath(); g.moveTo(-1.3, -28.8); g.lineTo(1.3, -28.8); g.lineTo(0, -27.3); g.closePath(); g.fill();
    g.strokeStyle = '#6a3a2a'; g.lineWidth = 0.8;
    g.beginPath(); g.moveTo(0, -27.3); g.lineTo(0, -26.2); g.moveTo(-2.6, -25.6); g.quadraticCurveTo(-1.2, -24.6, 0, -26.2); g.quadraticCurveTo(1.2, -24.6, 2.6, -25.6); g.stroke();
    g.strokeStyle = 'rgba(255,248,230,0.7)'; g.lineWidth = 0.6;
    for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(d * 5, -28.6 + i); g.lineTo(d * 13, -30.4 + i * 2.2); g.stroke(); }
    g.restore();
  };
})();
