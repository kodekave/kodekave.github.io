/* story.js: the words, the numbers, the timeline (v = viewport-heights scrolled) */
(function () {
  'use strict';
  const SB = (window.SB = window.SB || {});
  const S = (SB.story = {});

  /* Names are not kept in this file. They come from the link: ...#she=Name&he=Name (the part after # never reaches a server).
     Without them the story uses these stand-ins, and the end card can change them. */
  S.names = { she: 'Maya', he: 'Dev' };
  (function () {
    const q = new URLSearchParams((location.hash || '').replace(/^#/, ''));
    const clean = (s) => (s || '').replace(/[^\p{L}\p{M} .’-]/gu, '').trim().slice(0, 16);
    const a = clean(q.get('she')), b = clean(q.get('he'));
    if (a) S.names.she = a;
    if (b) S.names.he = b;
  })();
  S.cities = { she: 'New York', he: 'Bangalore' };
  S.km = 13368;                        /* New York to Bangalore, great circle, city centres */
  S.last = [2026, 10, 16];             /* the last time they saw each other: year, month, day. Change this and the days follow */

  /* whole days since the last hug, counted on the viewer's own calendar. Never below 1 */
  S.days = () => {
    const n = new Date(), a = Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()), b = Date.UTC(S.last[0], S.last[1] - 1, S.last[2]);
    return Math.max(1, Math.round((a - b) / 864e5));
  };
  const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  S.words = (n) => {
    if (n < 20) return ONES[n];
    if (n < 100) return TENS[(n / 10) | 0] + (n % 10 ? '-' + ONES[n % 10] : '');
    if (n < 1000) return ONES[(n / 100) | 0] + ' hundred' + (n % 100 ? ' and ' + S.words(n % 100) : '');
    return String(n);
  };

  /* clock difference, read from the viewer's date: New York swaps between 9.5 and 10.5 hours behind Bangalore */
  S.nyOffsetMin = () => {
    try {
      const p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', timeZoneName: 'shortOffset' }).formatToParts(new Date()).find((q) => q.type === 'timeZoneName');
      const m = /GMT([+-])(\d+)(?::(\d+))?/.exec(p ? p.value : '');
      if (m) return (m[1] === '-' ? -1 : 1) * (+m[2] * 60 + (+m[3] || 0));
    } catch (e) { /* fall through */ }
    return -300;
  };
  S.clock = (h, m, plusMin) => {
    const t = ((h * 60 + m + plusMin) % 1440 + 1440) % 1440;
    const H = (t / 60) | 0, mm = t % 60, ap = H < 12 ? 'a.m.' : 'p.m.';
    return { hm: ((H % 12) || 12) + ':' + (mm < 10 ? '0' : '') + mm, ap };
  };
  S.herClock = () => S.clock(3, 7, 0);
  S.hisClock = () => S.clock(3, 7, 330 - S.nyOffsetMin());   /* India is UTC+5:30 */
  S.morningClock = () => S.clock(7, 3, 0);

  S.fill = (s) => s.replace(/\{she\}/g, S.names.she).replace(/\{he\}/g, S.names.he).replace(/\{days\}/g, S.words(S.days()));

  /* scene ranges on the master timeline */
  S.T = {
    hana: [0.45, 1.85],
    between: [1.85, 5.3],
    sora: [5.3, 7.15],
    cutA: 7.15,
    flight: [7.15, 10.05],
    cutB: 10.05,
    meadow: [10.05, 18.6],
    endCard: 18.15,
    total: 18.9
  };

  /* pos: where the subtitle sits. tone is always light type over a soft scrim */
  S.beats = [
    { id: 'b1', v: [0.5, 0.98], pos: 'bl', html: 'In New York, it was 3:07 in the morning.' },
    { id: 'b2', v: [1.02, 1.7], pos: 'bl', html: '{she} was awake. She’d been awake a while, re-reading the same message.' },
    { id: 'b3', v: [1.9, 2.32], pos: 'bl', html: '<i>It said: Miss you. Can’t wait.</i>' },
    { id: 'b4', v: [2.36, 2.98], pos: 'bl', html: 'She meant it. It just never came with a plan.' },
    { id: 'b5', v: [3.02, 3.5], pos: 'tl', html: 'Every “we’ll figure it out” had to cross all of this first.' },
    { id: 'b6', v: [4.78, 5.4], pos: 'bl', html: 'In Bangalore, half a world away, it was already the afternoon.' },
    { id: 'b7', v: [5.5, 6.08], pos: 'bl', html: 'Before her, {he}’s world was grey. Then she walked in, and it turned to colour.' },
    { id: 'b8', v: [6.12, 6.72], pos: 'bl', html: 'He’d stayed in his room for weeks. Today he climbed to the roof, to look at the same moon.' },
    { id: 'b9', v: [6.76, 7.12], pos: 'bl', html: 'He couldn’t fly to her. So, in his head, he did.' },
    { id: 'f1', v: [7.45, 8.05], pos: 'tl', html: 'Somewhere over the ocean, he practised saying “hi” eleven different ways.' },
    { id: 'f2', v: [8.3, 8.9], pos: 'tl', html: 'The moon kept him company. It had been working both shifts for months.' },
    { id: 'f3', v: [9.1, 9.65], pos: 'tl', html: 'At dawn the sun came up the way it does in films: as if it had been told.' },
    { id: 'f4', v: [9.7, 10.0], pos: 'tl', html: 'And below the clouds, a tree he’d only ever seen through a screen.' },
    { id: 'm1', v: [10.3, 10.88], pos: 'tl', html: '{she} had been awake all night again. She was getting rather good at it.' },
    { id: 'm2', v: [10.93, 11.45], pos: 'tl', html: 'Then the wind turned warm and smelled, impossibly, of filter coffee.' },
    { id: 'm3', v: [11.5, 11.85], pos: 'tl', html: 'She looked up.' },
    { id: 'm4', v: [12.95, 13.35], pos: 'tl', html: '“Hi,” said {he}, which was none of the eleven.' },
    { id: 'm5', v: [13.4, 14.05], pos: 'tl', html: '“Hi,” said {she}. After {days} days, neither of them said anything else for quite a while.' },
    { id: 'm6', v: [14.25, 14.7], pos: 'tc', html: 'There was, of course, a lot of catching up to do.' },
    { id: 'm7', v: [14.75, 15.35], pos: 'tc', html: 'His hands, so long confined to keyboards, were granted a long-overdue holiday.' },
    { id: 'm8', v: [15.4, 15.85], pos: 'tc', html: 'The sun, being polite, looked away.' },
    { id: 'm9', v: [16.1, 16.65], pos: 'tc', html: '<i>(Some chapters don’t go on the internet.)</i>' },
    { id: 'm10', v: [16.95, 17.45], pos: 'bl', html: 'In the morning, the distance was exactly zero.' },
    { id: 'm11', v: [17.5, 18.15], pos: 'bl', html: 'Everything fell into place when she was beside him. They just didn’t have to cross the sky any more.' }
  ];

  /* holds: places where the picture stays almost still while the story looks back.
     at = the story position (v) where the hold sits, len = how many screens of scrolling it lasts,
     slope = how much the picture creeps on during it, speed = autoplay speed there.
     u is the scroll position (v plus the holds); S.vOf and S.uOf convert. */
  S.holds = [
    { at: 1.715, len: 3.8, slope: 0.008, speed: 0.1 },   /* on her lawn, before the message: how they got here */
    { at: 6.082, len: 5.6, slope: 0.005, speed: 0.1 }    /* on his roof: the colour, then the long quiet */
  ];
  (function () {
    let off = 0;
    for (const h of S.holds) { h.adv = h.len * h.slope; h.u0 = h.at + off; h.u1 = h.u0 + h.len; h.off = off; off += h.len - h.adv; }
    S.U = S.T.total + off;
    S.extra = off;
  })();
  S.vOf = (u) => {
    for (const h of S.holds) {
      if (u < h.u0) return u - h.off;
      if (u <= h.u1) return h.at + (u - h.u0) * h.slope;
    }
    return u - S.extra;
  };
  S.uOf = (v) => {
    for (const h of S.holds) {
      if (v < h.at) return v + h.off;
      if (v <= h.at + h.adv) return h.u0 + (v - h.at) / h.slope;
    }
    return v + S.extra;
  };
  S.holdAt = (u) => S.holds.find((h) => u >= h.u0 && u <= h.u1) || null;

  /* the world loses its colour when he is alone and gets it back with her: 1 is full colour */
  S.sat = (v, u) => {
    const sm = SB.smooth, rg = SB.range, h = S.holds[1];
    const grey = sm(rg(v, 5.3, 5.45)) * (1 - sm(rg(v, 5.52, 6.05)));
    const drain = sm(rg(u, h.u0 + 3.76, h.u0 + 5.2)) * (1 - sm(rg(v, 7.0, 7.4)));
    return 1 - 0.88 * grey - 0.7 * drain;
  };

  /* a beat inside a hold: a and z are screens from the start of that hold */
  const HB = (k, a, z, pos, html) => {
    const h = S.holds[k];
    S.beats.push({ id: 'h' + k + '_' + S.beats.length, v: [h.u0 + a, h.u0 + z], u: true, ord: h.at + a * 0.001, pos, html });
  };
  HB(0, 0.15, 0.6, 'bl', 'It hadn’t always been this far.');
  HB(0, 0.68, 1.3, 'bl', 'In Bangalore she used to skip the office just to sit on his bedroom floor, laptops open, working side by side.');
  HB(0, 1.38, 1.9, 'bl', 'He fed her, sometimes. When he was ill, she looked after him.');
  HB(0, 1.98, 2.5, 'bl', 'Then the chance she’d always wanted came. Eighteen months, in New York.');
  HB(0, 2.58, 3.28, 'bl', 'On the way to the airport she asked, “Am I doing the right thing?” He said, “Yes. This is you. This is what you have to do.”');
  HB(0, 3.34, 3.78, 'bl', 'He meant it. He was proud of her, and already lonely.');
  HB(1, 0.1, 0.6, 'bl', 'His friends came back. His birthdays got loud again.');
  HB(1, 0.66, 1.2, 'bl', 'He found a job. Every day he tried to be better, for her.');
  HB(1, 1.26, 1.9, 'bl', 'Doors kept opening and the dots kept connecting. It only ever happened when she was beside him.');
  HB(1, 1.96, 2.4, 'bl', 'Then she flew, and the sky got very long.');
  HB(1, 2.46, 2.95, 'bl', 'In December they got ten days. Then the fights, and a long, loud quiet.');
  HB(1, 3.01, 3.7, 'bl', 'He wanted to sit down and plan it, like adults. She said, “We’ll figure it out.” That was the whole plan.');
  HB(1, 3.76, 4.3, 'bl', 'The house stopped feeling like his. He lived in cafés and at other people’s desks.');
  HB(1, 4.36, 4.9, 'bl', 'Then even that ended. The applications came back as no, one by one, and the colour began to drain.');
  HB(1, 4.96, 5.55, 'bl', 'He asked her only this: “If this is the right thing, who is it helping?”');

  /* the little numbers. The first is the real count; the other two grow with it and are jokes */
  (function () {
    const d = S.days();
    S.stats = [
      { id: 's1', v: [3.56, 3.98], pos: 'sl', n: String(d), l: d === 1 ? 'day since the last hug' : 'days since the last hug' },
      { id: 's2', v: [4.02, 4.44], pos: 'sr', n: String(Math.max(1, Math.round(d * 1.2))), l: 'video calls frozen on somebody’s nostril' },
      { id: 's3', v: [4.48, 4.9], pos: 'sl', n: String(Math.max(1, Math.round(d * 1.7))), l: 'times someone said “you’re on mute”' }
    ];
  })();
})();
