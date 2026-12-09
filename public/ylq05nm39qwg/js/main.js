/* main.js: the engine. Builds the art, runs the loop, turns scroll into v, lays the type over the picture. */
(function () {
  'use strict';
  const SB = window.SB, S = SB.story, SC = SB.scenes, A = SB.art, W = SB.world, Ny = SB.nyc, Bl = SB.blr, FL = SB.flight, AU = SB.audio;
  const M = Math, clamp = SB.clamp, smooth = SB.smooth, range = SB.range, win = SB.win;
  const $ = (id) => document.getElementById(id);
  const qs = new URLSearchParams(location.search);
  const N0 = { she: S.names.she, he: S.names.he };   /* names as story.js set them: from the link, else the stand-ins */
  const reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  const cv = $('c'), scrim = $('scrim'), beatsEl = $('beats'), stamp = $('stamp'), stampHm = $('stampHm'), stampAp = $('stampAp'), stampWhere = $('stampWhere');
  const hud = $('hud'), hudLine = $('hudLine'), hudPlane = $('hudPlane'), hudA = $('hudA'), hudKm = $('hudKm'), hudB = $('hudB');
  const controls = $('controls'), btnSound = $('btnSound'), btnDrift = $('btnDrift');
  const intro = $('intro'), btnBegin = $('btnBegin'), btnDrift0 = $('btnDrift0'), btnQuiet = $('btnQuiet');
  const endEl = $('end'), btnReplay = $('btnReplay'), btnNames = $('btnNames'), namesForm = $('names'), inShe = $('inShe'), inHe = $('inHe');
  const loader = $('loader'), loadBar = $('loadBar'), scroller = $('scroller'), transcript = $('transcript'), dev = $('dev');
  const ctx = cv.getContext('2d', { alpha: false });

  const view = { cw: 2, ch: 2, dpr: 1, k: 1, W: 1000, H: 1000, bloom: null, vig: null, grainPat: null, moon: null, milky: null };
  let Lg = null;
  const st = {
    v: 0, u: 0, target: 0, time: 0, last: 0, drift: false, wasDrift: false, introOn: true, started: false, ready: false, frozen: false,
    max: 1, lastWrite: -99, fade: 0, fadeDir: 0, replaying: false, dprMax: M.min(window.devicePixelRatio || 1, 1.5), ft: 16.7, dts: [], readyAt: 0, lastAdapt: 0, frames: 0, fps: 60, fpsT: 0, grainT: 0
  };

  /* ---------- canvas ---------- */
  function sizeCanvas() {
    const dpr = M.max(0.6, M.min(window.devicePixelRatio || 1, st.dprMax));
    const cssW = document.documentElement.clientWidth || innerWidth, cssH = innerHeight;
    const cw = M.max(2, M.round(cssW * dpr)), ch = M.max(2, M.round(cssH * dpr));
    view.dpr = dpr; view.cw = cw; view.ch = ch;
    cv.width = cw; cv.height = ch;
    view.k = ch / 1000; view.W = cw / view.k; view.H = 1000;
    if (!Lg) Lg = SB.mk(cw, ch); else { Lg.c.width = cw; Lg.c.height = ch; }
    const bw = M.max(48, M.round(cw / 7)), bh = M.max(48, M.round(ch / 7));
    if (!view.bloom) view.bloom = SB.mk(bw, bh); else { view.bloom.c.width = bw; view.bloom.c.height = bh; }
  }

  function layout() {
    const frac = S.U > 0 ? st.target / S.U : 0;
    scroller.style.height = ((S.U + 1) * innerHeight) + 'px';
    st.max = M.max(1, document.documentElement.scrollHeight - innerHeight);
    if (!st.drift && st.started) { st.lastWrite = frac * st.max; window.scrollTo(0, st.lastWrite); }
  }

  let rzT = 0, lastCW = 0, lastCH = 0;
  function onResize() {
    clearTimeout(rzT);
    rzT = setTimeout(() => {
      const w = document.documentElement.clientWidth || innerWidth;
      if (w !== lastCW || M.abs(innerHeight - lastCH) > 150) { lastCW = w; lastCH = innerHeight; sizeCanvas(); }
      layout();
      if (st.frozen) SB.snap(st.v, st.time);
    }, 120);
  }

  /* ---------- the words on top ---------- */
  const items = [];
  function esc(s) { return s.replace(/[<>&"'`]/g, '').trim().slice(0, 16); }
  function mkText() {
    for (const b of S.beats) {
      const p = document.createElement('p');
      p.className = 'beat ' + b.pos + (b.html.length > 90 ? ' wide' : '');
      beatsEl.appendChild(p);
      items.push({ el: p, b, o: -1, on: false, bottom: b.pos[0] === 'b' });
    }
    for (const s of S.stats) {
      const p = document.createElement('p');
      p.className = 'stat ' + s.pos;
      const n = document.createElement('span'), l = document.createElement('span');
      n.className = 'n'; n.textContent = s.n; l.className = 'l'; l.textContent = s.l;
      p.appendChild(n); p.appendChild(l);
      beatsEl.appendChild(p);
      items.push({ el: p, b: s, o: -1, on: false, bottom: true });
    }
    fillText();
  }
  function fillText() {
    for (const it of items) if (it.b.html) it.el.innerHTML = S.fill(it.b.html);
    hudA.textContent = S.cities.she; hudB.textContent = S.cities.he;
    const rows = [];
    for (const b of S.beats) rows.push([b.ord != null ? b.ord : b.v[0], S.fill(b.html).replace(/<[^>]+>/g, '')]);
    for (const s of S.stats) rows.push([s.v[0], s.n + ' ' + s.l]);
    rows.sort((a, b) => a[0] - b[0]);
    transcript.textContent = '';
    const h = document.createElement('h2'); h.textContent = 'The Sky Between Us, as text'; transcript.appendChild(h);
    for (const r of rows) { const p = document.createElement('p'); p.textContent = r[1]; transcript.appendChild(p); }
    lastStamp = '';
  }

  function updateText(v, u) {
    let bottomO = 0, topO = 0;
    for (const it of items) {
      const b = it.b, a = b.v[0], z = b.v[1], f = M.min(0.12, (z - a) * 0.3), x = b.u ? u : v;
      const o = win(x, a, a + f, z - f, z);
      const on = o > 0.004;
      if (on !== it.on) { it.el.classList.toggle('on', on); it.on = on; }
      if (on) {
        const ty = (1 - smooth(range(x, a, a + f))) * 14 - smooth(range(x, z - f, z)) * 6;
        if (M.abs(o - it.o) > 0.002) { it.el.style.setProperty('--o', o.toFixed(3)); it.o = o; }
        it.el.style.setProperty('--ty', ty.toFixed(1) + 'px');
        if (it.bottom) { if (o > bottomO) bottomO = o; } else if (o > topO) topO = o;
      } else it.o = -1;
    }
    scrim.style.setProperty('--scrim', (0.14 + 0.34 * bottomO).toFixed(3));
    scrim.style.setProperty('--scrimT', (0.4 * topO).toFixed(3));
  }

  let lastStamp = '';
  function updateStamp(v) {
    const s = SC.stamp(v), key = s.hm + '|' + s.ap + '|' + s.where;
    if (s.op > 0.01 && key !== lastStamp) { stampHm.textContent = s.hm; stampAp.textContent = s.ap; stampWhere.textContent = s.where; lastStamp = key; }
    stamp.style.opacity = s.op.toFixed(3);
  }

  let hudLen = 0;
  function updateHud(v) {
    const h = SC.hud(v);
    hud.style.opacity = h.op.toFixed(3);
    if (h.op < 0.01) return;
    if (!hudLen) hudLen = hudLine.getTotalLength();
    const L = hudLen * (1 - h.prog), p = hudLine.getPointAtLength(L), p2 = hudLine.getPointAtLength(M.max(0, L - 2));
    const ang = M.atan2(p2.y - p.y, p2.x - p.x) * 180 / M.PI;
    hudPlane.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ') rotate(' + ang.toFixed(1) + ')');
    hudKm.textContent = h.km.toLocaleString('en-US') + ' km';
  }

  function updateEnd(v) {
    const eo = smooth(range(v, S.T.endCard, S.T.endCard + 0.5));
    endEl.style.opacity = eo.toFixed(3);
    const on = eo > 0.05;
    if (on !== endEl.classList.contains('on')) endEl.classList.toggle('on', on);
  }

  function updateAll(v, u) { updateText(v, u == null ? S.uOf(v) : u); updateStamp(v); updateHud(v); updateEnd(v); }

  /* ---------- one frame of picture ---------- */
  function render(v, time) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    const fl = SC.isFlight(v);
    const r = fl ? FL.draw(ctx, Lg, view, v, time) : SC.draw(ctx, Lg, view, v, time);
    const T = r.T;
    const sat = S.sat(v, st.u);
    cv.style.filter = sat < 0.995 ? 'saturate(' + sat.toFixed(3) + ')' : '';
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    SC.wipe(ctx, view, v, time, T);
    A.bloom(ctx, view, 0.09 + 0.09 * T.lamp);
    A.finish(ctx, view, 0.055, 0.9);
    if (st.fade > 0.003) {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = st.fade; ctx.fillStyle = '#0b1034'; ctx.fillRect(0, 0, view.cw, view.ch); ctx.globalAlpha = 1;
    }
    return r;
  }

  function startAudio() { try { AU.start(); } catch (e) { console.warn('sound unavailable', e); } }
  let audioBad = false;
  function audioTick(v, T, dt) {
    if (audioBad || !AU.on) return;
    try { audioFlags(v, T, dt); } catch (e) { audioBad = true; console.warn('sound stopped', e); }
  }
  function audioFlags(v, T, dt) {
    AU.update(v, T, dt, {
      flight: SC.isFlight(v), hill: v < 1.9 || v > S.T.cutB, harbor: v > 5.3 && v < 7.2,
      wipe: SC.wipeAmt(v), hug: v > 14.0 && v < 15.6, quiet: v > 15.5 && v < 16.9
    });
  }

  /* ---------- drift (autoplay) ---------- */
  const DRIFT = [[0, 0.12], [0.45, 0.085], [1.85, 0.13], [5.3, 0.09], [7.15, 0.11], [10.05, 0.09], [13, 0.075], [15.4, 0.12], [16.9, 0.09], [18.9, 0.09]];
  function setDrift(on) {
    st.drift = on;
    btnDrift.setAttribute('aria-pressed', String(on));
    if (on) { st.lastWrite = st.target / S.U * st.max; }
  }

  function onScroll() {
    if (!st.started && !st.frozen) return;
    const y = window.scrollY || document.documentElement.scrollTop || 0;
    if (st.drift && M.abs(y - st.lastWrite) < 3) return;
    if (st.drift) setDrift(false);
    st.target = clamp(y / st.max, 0, 1) * S.U;
  }

  /* ---------- the loop ---------- */
  function frame(now) {
    requestAnimationFrame(frame);
    if (!st.ready || st.frozen) { st.last = now; return; }
    const raw = M.min(200, now - st.last || 16.7);
    st.last = now;
    const dt = M.min(0.08, M.max(0.001, raw / 1000));
    st.time += dt * (reduce ? 0.3 : 1);

    /* drift writes the scroll position; smoothing eases v toward it */
    if (st.drift && !st.replaying) {
      const hd = S.holdAt(st.target);
      st.target = M.min(S.U, st.target + (hd ? hd.speed : SB.kf(S.vOf(st.target), DRIFT)) * dt);
      st.lastWrite = st.target / S.U * st.max;
      window.scrollTo(0, st.lastWrite);
      if (st.target >= S.U - 0.001) { st.wasDrift = true; setDrift(false); }
    }
    const idle = st.introOn ? 0.05 * (0.5 + 0.5 * M.sin(st.time * 0.22)) : 0;
    const goal = st.target + idle;
    let du = (goal - st.u) * (1 - M.exp(-dt * 5.5));
    const mx = 3 * dt; du = clamp(du, -mx, mx);
    if (M.abs(goal - st.u) < 1e-4) du = goal - st.u;
    st.u += du; st.v = S.vOf(st.u);

    /* fade for the replay jump */
    if (st.fadeDir !== 0) {
      st.fade = clamp(st.fade + st.fadeDir * dt / (st.fadeDir > 0 ? 0.7 : 1.0), 0, 1);
      if (st.fadeDir > 0 && st.fade >= 1) {
        st.fadeDir = -1; st.target = 0; st.v = 0; st.u = 0; st.lastWrite = 0; window.scrollTo(0, 0);
        if (st.wasDrift) { setDrift(true); st.wasDrift = false; }
        st.replaying = false;
      } else if (st.fadeDir < 0 && st.fade <= 0) st.fadeDir = 0;
    }

    const r = render(st.v, st.time);
    updateAll(st.v, st.u);
    audioTick(st.v, r.T, dt);

    /* slow grain shimmer: move the pattern about a dozen times a second */
    if (view.grainPat && view.grainPat.setTransform && now - st.grainT > 80) {
      st.grainT = now;
      try { view.grainPat.setTransform(new DOMMatrix().translate((M.random() * 256) | 0, (M.random() * 256) | 0)); } catch (e) { view.grainPat.setTransform = null; }
    }

    /* adaptive resolution: only ever steps down */
    st.ft += (raw - st.ft) * 0.06;
    if (raw < 150) { st.dts.push(raw); if (st.dts.length > 45) st.dts.shift(); }
    if (st.dts.length >= 40 && now - st.lastAdapt > 4000 && now - st.readyAt > 3500) {
      const med = st.dts.slice().sort((a, b) => a - b)[22];
      if (med > 27 && st.dprMax > 0.78) { st.dprMax = M.max(0.75, st.dprMax * 0.85); st.lastAdapt = now; st.dts.length = 0; sizeCanvas(); }
    }
    st.frames++;
    if (now - st.fpsT > 500) { st.fps = st.frames * 1000 / (now - st.fpsT); st.frames = 0; st.fpsT = now; if (dev.offsetParent !== null) dev.textContent = 'v ' + st.v.toFixed(2) + '  ' + st.fps.toFixed(0) + ' fps  dpr ' + view.dpr.toFixed(2) + '  ' + view.cw + 'x' + view.ch; }
  }

  /* ---------- controls ---------- */
  function setSoundUI(on) { btnSound.setAttribute('aria-pressed', String(on)); }
  function begin(opt) {
    if (st.started) return;
    st.started = true; st.introOn = false;
    document.body.classList.remove('locked');
    intro.classList.add('gone');
    controls.classList.add('on');
    layout();
    if (opt.sound) { AU.enabled = true; startAudio(); setSoundUI(true); } else { AU.enabled = false; setSoundUI(false); }
    if (opt.drift) setDrift(true);
  }
  function replay() {
    if (st.replaying) return;
    st.replaying = true; st.fadeDir = 1;
    if (st.drift) setDrift(false);
  }

  btnBegin.addEventListener('click', () => begin({ sound: true, drift: false }));
  btnDrift0.addEventListener('click', () => begin({ sound: true, drift: true }));
  btnQuiet.addEventListener('click', () => begin({ sound: false, drift: false }));
  btnSound.addEventListener('click', () => {
    const on = btnSound.getAttribute('aria-pressed') !== 'true';
    setSoundUI(on); AU.enabled = on;
    if (on) startAudio();
    try { AU.setEnabled(on); } catch (e) { /* no sound available */ }
  });
  btnDrift.addEventListener('click', () => {
    if (st.drift) { setDrift(false); return; }
    if (st.target >= S.U - 0.05) { st.wasDrift = true; replay(); return; }
    setDrift(true);
  });
  btnReplay.addEventListener('click', () => { st.wasDrift = st.wasDrift || false; replay(); });
  btnNames.addEventListener('click', () => {
    const open = !namesForm.classList.contains('open');
    namesForm.classList.toggle('open', open);
    btnNames.setAttribute('aria-expanded', String(open));
    if (open) inShe.focus();
  });
  namesForm.addEventListener('submit', (e) => {
    e.preventDefault();
    S.names.she = esc(inShe.value) || N0.she; S.names.he = esc(inHe.value) || N0.he;
    inShe.value = S.names.she; inHe.value = S.names.he;
    fillText();
    namesForm.classList.remove('open'); btnNames.setAttribute('aria-expanded', 'false');
  });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', () => AU.pause(document.hidden));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && st.drift) setDrift(false); });

  /* ---------- helpers for testing ---------- */
  SB.snap = (v, t) => {
    st.frozen = true; st.v = v; st.u = st.target = S.uOf(v); st.time = t == null ? 6 : t; st.fade = 0; st.fadeDir = 0;
    stamp.style.transition = 'none';
    if (Lg) {
      const r = render(v, st.time);
      updateAll(v);
      return { v, i: +r.T.i.toFixed(2) };
    }
  };
  SB.thaw = () => { st.frozen = false; };
  SB.state = st; SB.view = view;

  /* ---------- go ---------- */
  async function build() {
    let n = 0;
    const TOTAL = 54;
    const step = () => { n++; loadBar.style.width = M.min(96, n / TOTAL * 100).toFixed(1) + '%'; };
    view.moon = A.moonSprite(); step(); await A.tick();
    view.milky = A.milkySprite(); step(); await A.tick();
    view.vig = A.vignetteSprite(); view.grainPat = ctx.createPattern(A.grainTile(), 'repeat'); step(); await A.tick();
    await A.buildClouds(step);
    await W.build(step);
    await Ny.build(step);
    await Bl.build(step);
  }

  function boot() {
    inShe.value = N0.she; inHe.value = N0.he;
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    if (qs.has('dev')) document.body.classList.add('dev');
    lastCW = document.documentElement.clientWidth || innerWidth; lastCH = innerHeight;
    sizeCanvas();
    mkText();
    layout();
    window.scrollTo(0, 0);
    build().then(() => {
      loadBar.style.width = '100%';
      st.ready = true; st.last = performance.now(); st.readyAt = st.last;
      const pv = qs.get('v');
      if (pv != null && pv !== '') {
        intro.style.transition = 'none'; loader.style.transition = 'none';
        document.body.classList.remove('locked'); intro.classList.add('gone'); controls.classList.add('on');
        st.started = true; st.introOn = false;
        layout();
        SB.snap(parseFloat(pv), qs.has('t') ? parseFloat(qs.get('t')) : 6);
      } else {
        render(0, 0); updateAll(0);
      }
      requestAnimationFrame(() => { loader.classList.add('gone'); if (!st.started) try { btnBegin.focus({ preventScroll: true }); } catch (e) { btnBegin.focus(); } });
    }).catch((err) => {
      console.error(err);
      const t = loader.querySelector('.box > div'); if (t) t.textContent = 'Something tore in the sky. Please reload.';
    });
    requestAnimationFrame(frame);
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(boot, boot); else boot();
})();
