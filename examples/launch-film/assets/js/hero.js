// hero.js: the one shape. Its form, place, size, turn and colour are tracks over the whole film, in beats.
const KEY = 56 - RACE.blood.total / B; // the beat of the key press, so that the measured time ends on Done
// The two commands are typed by then: beat, beats. With a longer render everything around them comes a little earlier.
const TYPE = clamp(KEY - 2.8, 16.75, 17.1), TYPES = Math.min(2.4, KEY - .35 - TYPE), EARLY = TYPE - 17.1, KEYIN = Math.min(18.7, KEY - 1.25), FOLD = clamp(KEY + 1.15, 22.3, 22.75); // FOLD: the windows become the bars of the strip
const HS = [ // form
  [0, 'play', 0], [1, 'circle', .45], [2, 'square', .45], [3, 'star', .45], [3.6, 'circle', .4, 'out'],
  [7.95, 'sparkle', .5], [8.6, 'play', .7], [9.5, 'square', .5], [10.25, 'circle', .5], [11.3, 'play', .8],
  [15, 'drop', .7, 'io'], [16.55 + EARLY, 'circle', .3, 'out'], [16.95 + EARLY, 'block', .4],
];
const GX = 1162, GY = 526; // the full stop of "Gone"
const HX = [[0, 1238], [3.5, 1262, .5, 'out'], [4, 392, .35, 'none'], [4.35, 600, .3, 'none'], [4.65, 872, .35, 'none'], [5, 1190, .35, 'none'], [5.35, 1545, .65, 'none'], [6.05, 1470, .45, 'none'], [6.5, GX, .52, 'none'], [7.9, 1560, .9, 'expo'], [11.4, 290, .9, 'io'], [15.6 + EARLY, 640, .6, 'io'], [16.2 + EARLY, 168.5, .7, 'io'], [TYPE, 782.3, TYPES, 'none']];
const HY = [[0, 556], [3.5, 600, .5, 'out'], [4, 122, .35, 'out'], [4.35, 262, .3, 'out'], [4.65, 184, .35, 'in'], [5, 214, .35, 'out'], [5.35, 520, .65, 'in'], [6.05, 250, .45, 'out'], [6.5, GY, .52, 'in'], [7.9, 540, .9, 'expo'], [11.4, 466, .9, 'io'], [15.3 + EARLY, 430, .3, 'out'], [15.6 + EARLY, 508, 1, 'in']];
const HZ = [[0, .94], [3.5, .9, .5], [4, .66, .4], [6.6, .3, .4, 'in'], [7.9, 2.5, .9, 'expo'], [11.4, 1.0, .9, 'io'], [15.6 + EARLY, .5, .8], [16.95 + EARLY, .302, .4, 'io']];
const HR = [[0, 0], [1, 0], [2, 45, .5, 'back'], [3, 90, .5, 'back'], [4, 450, 3, 'none'], [8, 720, 1.1, 'expo'], [9.5, 765, .5, 'back'], [10.25, 810, .5], [11.3, 1080, .8, 'expo'], [15, 1080, 0]];
const HC = [[0, C.nyala]];
const HO = [[0, 1]];
const HOP = [[0, 3.5, 26], [8.9, 11.2, 40]]; // from, to, height of the little jump on every beat
const STIFF = [[99.7, 101.6]]; // here the shape is a cursor that types, and speed does not stretch it

const heroSvg = $('#heroes');
const heroEl = svgel('path', { fill: C.nyala, 'fill-rule': 'evenodd' }), ghosts = [0, 1, 2].map(() => svgel('path', { fill: C.nyala, 'fill-rule': 'evenodd' }));
const bars = [[-134, -48, 52], [-138, 0, 60], [-134, 48, 52]].map(() => svgel('rect', { fill: C.paper, height: 29, rx: 14.5 }));
const sparks = Array.from({ length: 10 }, () => svgel('path', { stroke: C.paper, 'stroke-width': 7, 'stroke-linecap': 'round', fill: 'none' }));
heroSvg.append(...ghosts, ...bars, ...sparks, heroEl);

let HERO; // built once all scenes have added their beats
function buildHero() {
  const form = chain(HS), x = track(HX), y = track(HY), z = track(HZ), r = track(HR), c = track(HC, mixc), o = track(HO);
  const hop = t => { for (const [a, b, h] of HOP) if (t >= at(a) && t < at(b)) { const p = (t / B) % 1; return h * 4 * p * (1 - p); } return 0; };
  const squash = t => { for (const [a, b] of HOP) if (t >= at(a) && t < at(b)) { const p = (t / B) % 1; return p < .16 ? .16 * (1 - p / .16) : 0; } return 0; };
  HERO = t => { const h = 1 / 60, X = x(t), Y = y(t) - hop(t), q = squash(t), v = STIFF.some(([a, b]) => t >= at(a) && t < at(b)) ? 0 : 1; return { c: form(t), x: X, y: Y + q * 90 * z(t), s: z(t), r: r(t), vx: v * (X - x(t - h)), vy: v * (Y - (y(t - h) - hop(t - h))), sx: 1 + q, sy: 1 - q, col: c(t), o: o(t) }; };
  const draw = (e, h, o) => { e.setAttribute('d', outline(h.c, h.x, h.y, h.s, h.r, h.vx, h.vy, h.sx, h.sy)); e.setAttribute('fill', h.col); e.setAttribute('opacity', o); };
  every(0, 128.01, t => {
    const h = HERO(t), v = Math.hypot(h.vx, h.vy); draw(heroEl, h, h.o);
    ghosts.forEach((g, k) => { if (v > 14 && h.o > 0) { enter(g); draw(g, HERO(t - (k + 1) / 45), (.3 - k * .09) * h.o); } else leave(g); });
  });
  // The three lines of the mark: they shoot in, and go back where they came from.
  every(12, 16.4, (t, off) => bars.forEach((b, k) => { const [bx, by, w] = [[-134, -48, 52], [-138, 0, 60], [-134, 48, 52]][k], p = EZ.expo(prog(t, at(12.1 + k * .22), B * 1.1)), q = EZ.in(prog(t, at(15 + k * .08), B * .4)), wide = w + 500 * (1 - p) * p * 2 + 500 * q; if (off || p <= 0) { leave(b); return; } enter(b); b.setAttribute('width', wide); b.setAttribute('x', 290 + bx - w / 2 - 900 * (1 - p) - 900 * q); b.setAttribute('y', 466 + by - 14.5); }));
}
// Short lines that jump off a hit.
const HITS = [[4, 392, 122, C.ink], [5, 872, 184, C.ink], [6, 1545, 520, C.ink], [7.02, GX, GY, C.paper], [16.75 + EARLY, 180, 511, C.paper]];
every(3.9, 18, (t, off) => { const k = off ? null : HITS.find(([b]) => t >= at(b) && t < at(b) + .3); sparks.forEach((s, i) => { if (!k) { leave(s); return; } enter(s); const p = (t - at(k[0])) / .3, a = i / 10 * 2 * PI + .3, r0 = 60 + 170 * EZ.out(p), r1 = 60 + 170 * EZ.out(clamp(p * 1.6)) + 26 * (1 - p), q = n => `${(k[1] + Math.cos(a) * n).toFixed(1)} ${(k[2] + Math.sin(a) * n).toFixed(1)}`; s.setAttribute('stroke', k[3]); s.setAttribute('stroke-width', (9 * (1 - p)).toFixed(2)); s.setAttribute('d', `M${q(r0 * .72 + 20 * p)}L${q(r1)}`); }); });

/* The ground: a colour, and shapes of the next colour that grow until they cover it. [beat, colour, from x, y, form, beats, turn] */
const WIPES = [[-1, C.paper, 960, 540, 'circle', 0], [8.7, C.ink, 960, 540, 'circle', 0]];
const bgSvg = $('#bg'), base = svgel('rect', { width: W, height: H }, bgSvg), over = [0, 1, 2].map(() => svgel('path', { 'fill-rule': 'evenodd' }, bgSvg));
function buildGround() {
  const list = WIPES.sort((a, b) => a[0] - b[0]).map(([b, col, x, y, form, d = .7, turn = 0]) => ({ t: at(b), d: d * B, col, x, y, turn, c: [contoursOf(form)[0]], big: Math.max(Math.hypot(x, y), Math.hypot(W - x, y), Math.hypot(x, H - y), Math.hypot(W - x, H - y)) / (form === 'circle' ? 100 : 44) }));
  every(0, 128.01, t => { let k = 0; list.forEach((w, i) => { if (t >= w.t + w.d) k = i; }); base.setAttribute('fill', list[k].col); const live = list.filter((w, i) => i > k && t >= w.t); over.forEach((e, i) => { const w = live[i]; if (!w) { leave(e); return; } enter(e); const p = (t - w.t) / w.d; e.setAttribute('fill', w.col); e.setAttribute('d', outline(w.c, w.x, w.y, .02 + w.big * EZ.in(p) * (.55 + .45 * p), w.turn * (1 - p))); }); });
}
