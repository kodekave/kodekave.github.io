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
    { id: 'b4', v: [2.36, 2.98], pos: 'bl', html: 'It was the kindest thing a phone had ever said to her. She hated it a little.' },
    { id: 'b5', v: [3.02, 3.5], pos: 'tl', html: 'Every message had to cross all of this first.' },
    { id: 'b6', v: [4.78, 5.4], pos: 'bl', html: 'In Bangalore, half a world away, it was already the afternoon.' },
    { id: 'b7', v: [5.5, 6.08], pos: 'bl', html: 'Up on a rooftop, {he} was looking at the same moon. It was faint, and embarrassed by the daylight.' },
    { id: 'b8', v: [6.12, 6.72], pos: 'bl', html: 'Then, on an entirely ordinary Tuesday, he stopped looking at it and started looking at flights.' },
    { id: 'b9', v: [6.76, 7.12], pos: 'bl', html: 'He didn’t tell her.' },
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
    { id: 'm11', v: [17.5, 18.15], pos: 'bl', html: 'The sky between them was still there. They just didn’t have to cross it any more.' }
  ];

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
