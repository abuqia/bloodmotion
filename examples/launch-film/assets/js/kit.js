// kit.js: the beat clock, the one shape that morphs through the film, colour wipes and type. Everything drawn by hand is a function of time alone, so a frame looks the same however the page got there.
gsap.config({ force3D: false });
const W = 1920, H = 1080, B = 60 / 128, at = n => n * B, PI = Math.PI, BARX = 392; // BARX: where the bars of the strip begin (style.css: 60 + 332)
const C = { ink: '#0b0b12', ink2: '#14141f', line: '#262636', paper: '#f4f1ea', muted: '#9a98a6', nyala: '#ff4d2e', limau: '#c8ff3d' };
const tl = gsap.timeline({ paused: true });
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, p) => a + (b - a) * p, prog = (t, a, d) => clamp((t - a) / d);
const EZ = {
  none: p => p, in: p => p * p * p, out: p => 1 - (1 - p) ** 3, io: p => p < .5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2,
  expo: p => p >= 1 ? 1 : 1 - 2 ** (-10 * p), expoin: p => p <= 0 ? 0 : 2 ** (10 * p - 10),
  back: p => 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2, snap: p => 1 + 3.2 * (p - 1) ** 3 + 2.2 * (p - 1) ** 2,
  spring: p => p >= 1 ? 1 : 1 - Math.exp(-6.5 * p) * Math.cos(11 * p), hop: p => Math.sin(PI * p),
};
const rnd = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mixc = (a, b, p) => { p = clamp(p); const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(lerp(v, y[i], p)).toString(16).padStart(2, '0')).join(''); };
const make = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const NS = 'http://www.w3.org/2000/svg', svgel = (n, a = {}, to) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (to) to.append(e); return e; };
// A shape that is not there keeps nothing of its last frame, so a frame is the same whichever ones came before it.
const leave = e => e.setAttribute('display', 'none'), enter = e => e.removeAttribute('display');

// A track: [beat, value, beats it takes, ease]. A move that starts while another runs blends out of it.
const track = (keys, mix = lerp) => { const ks = [...keys].sort((a, b) => a[0] - b[0]).map(([b, v, d = 0, e = 'io']) => ({ t: at(b), v, d: d * B, e: EZ[e] })); return t => { let v = ks[0].v; for (let i = 1; i < ks.length && t >= ks[i].t; i++) v = mix(v, ks[i].v, ks[i].d ? ks[i].e(clamp((t - ks[i].t) / ks[i].d)) : 1); return v; }; };

/* Shapes. Each is up to nine closed contours of N points around (0, 0). */
const N = 200, K = 9;
const contoursOf = name => SHAPES[name].map(c => Float64Array.from(c));
const middle = c => { let x = 0, y = 0; for (let i = 0; i < c.length; i += 2) { x += c[i]; y += c[i + 1]; } return [x / N, y / N]; };
// Turns the list of points so that each point travels as little as it can.
const aligned = (from, to) => { let best = 1e18, off = 0; for (let o = 0; o < N; o += 2) { let s = 0; for (let i = 0; i < N; i += 4) { const j = (i + o) % N; s += (from[2 * i] - to[2 * j]) ** 2 + (from[2 * i + 1] - to[2 * j + 1]) ** 2; } if (s < best) { best = s; off = o; } } const r = new Float64Array(2 * N); for (let i = 0; i < N; i++) { const j = (i + off) % N; r[2 * i] = to[2 * j]; r[2 * i + 1] = to[2 * j + 1]; } return r; };
const point = ([x, y]) => { const r = new Float64Array(2 * N); for (let i = 0; i < N; i++) { r[2 * i] = x; r[2 * i + 1] = y; } return r; };
// A chain of shapes: [beat, name, beats it takes, ease, how much the points trail each other].
function chain(keys) {
  keys = [...keys].sort((a, b) => a[0] - b[0]);
  const list = []; let last = null;
  keys.forEach(([b, name, d = .5, e = 'back', trail = .35], k) => {
    const cs = contoursOf(name), next = k + 1 < keys.length ? contoursOf(keys[k + 1][1]) : null, out = [];
    for (let j = 0; j < K; j++) {
      if (cs[j]) out.push(last ? aligned(last[j], cs[j]) : cs[j]);
      else { const q = next && next[j] ? middle(next[j]) : last && !last[j].hollow ? middle(last[j]) : middle(cs[0]); const p = point(q); p.hollow = true; out.push(p); }
    }
    list.push({ t: at(b), d: d * B, e: EZ[e], trail, c: out, name }); last = out;
  });
  const shape = t => {
    let cur = list[0].c;
    for (let i = 1; i < list.length && t >= list[i].t; i++) {
      const k = list[i], p = k.d ? (t - k.t) / k.d : 9; if (p >= 1) { cur = k.c; continue; }
      const f = k.trail, a = (i * 2.4) % (2 * PI), dx = Math.cos(a) / 200, dy = Math.sin(a) / 200;
      cur = cur.map((c, j) => { const to = k.c[j]; if (to.hollow && (c.hollow || p > .55)) return to; const r = new Float64Array(2 * N); for (let n = 0; n < 2 * N; n += 2) { const w = clamp(.5 + c[n] * dx + c[n + 1] * dy), q = to.hollow ? EZ.io(clamp(p / .55)) : k.e(clamp(p * (1 + f) - f * w)); r[n] = c[n] + (to[n] - c[n]) * q; r[n + 1] = c[n + 1] + (to[n + 1] - c[n + 1]) * q; } return r; });
    }
    return cur;
  };
  shape.list = list; return shape;
}
// The outline of a shape at a place, as path data. v is its speed in pixels a frame: what lies behind is drawn out along the way.
function outline(cs, x, y, s, r = 0, vx = 0, vy = 0, sx = 1, sy = 1) {
  const co = Math.cos(r * PI / 180) * s, si = Math.sin(r * PI / 180) * s, v = Math.hypot(vx, vy), ux = v ? vx / v : 0, uy = v ? vy / v : 0, R = 100 * s + 1; let d = '';
  for (const c of cs) {
    if (c.hollow) continue; let p = '';
    for (let n = 0; n < 2 * N; n += 2) {
      const px = c[n] * sx, py = c[n + 1] * sy; let X = px * co - py * si, Y = px * si + py * co;
      if (v > 2) { const b = Math.max(0, -(X * ux + Y * uy) / R), k = b * b * Math.min(v * 2.6, 420); X -= ux * k; Y -= uy * k; const w = 1 - Math.min(.35, v / 420) * b, q = -X * uy + Y * ux, l = X * ux + Y * uy; X = l * ux - q * w * uy; Y = l * uy + q * w * ux; }
      p += (n ? 'L' : 'M') + (x + X).toFixed(1) + ' ' + (y + Y).toFixed(1);
    }
    d += p + 'Z';
  }
  return d;
}

/* What runs every frame: functions of the time in seconds, each only inside its own span. */
const runs = [], every = (from, to, fn) => runs.push({ a: at(from), b: at(to), fn, on: null });
function frame(t) { for (const r of runs) { const on = t >= r.a && t < r.b; if (on) r.fn(t); else if (r.on !== false) r.fn(t, true); r.on = on; } }

/* Type. */
function letters(node) {
  const words = node.textContent.trim().split(/\s+/); node.textContent = '';
  words.forEach((w, i) => { const o = document.createElement('span'); o.className = 'w'; for (const ch of w) { const c = document.createElement('span'); c.className = 'c'; c.textContent = ch; o.append(c); } node.append(o); if (i < words.length - 1) node.append(' '); });
  return $$('.c', node);
}
const chars = node => node._c || (node._c = letters(node));
const els = x => [].concat(x).flatMap(e => typeof e === 'string' ? $$(e) : [e]);
// Letters rise out of their line, fall out of it, or land hard. Before and after that the line is not there at all.
const rise = (x, b, o = {}) => els(x).forEach((n, i) => { n.style.visibility = 'hidden'; tl.set(n, { visibility: 'inherit' }, at(b + i * (o.gap ?? .5)) - .002); tl.fromTo(chars(n), { yPercent: 115, rotation: o.turn ?? 7 }, { yPercent: 0, rotation: 0, duration: (o.d ?? 1.5) * B, ease: 'expo.out', stagger: (o.st ?? .07) * B }, at(b + i * (o.gap ?? .5))); });
const sink = (x, b, o = {}) => els(x).forEach((n, i) => { tl.set(n, { visibility: 'hidden' }, at(b + i * (o.gap ?? 0) + (o.d ?? .7) + (chars(n).length - 1) * (o.st ?? .025)) + .002); tl.to(chars(n), { yPercent: o.up ? -118 : 118, duration: (o.d ?? .7) * B, ease: 'power3.in', stagger: (o.st ?? .025) * B, immediateRender: false }, at(b + i * (o.gap ?? 0))); });
const land = (x, b, o = {}) => els(x).forEach((n, i) => { tl.fromTo(n, { scale: o.from ?? 2.6, opacity: 0 }, { scale: 1, duration: (o.d ?? .55) * B, ease: 'power4.in' }, at(b + i * (o.gap ?? 0) - (o.d ?? .55))); tl.to(n, { opacity: 1, duration: .12, ease: 'none' }, at(b + i * (o.gap ?? 0) - (o.d ?? .55))); tl.fromTo(n, { scale: 1 }, { scale: o.dip ?? .955, duration: .07, ease: 'power2.out', yoyo: true, repeat: 1, immediateRender: false }, at(b + i * (o.gap ?? 0))); });
const pop = (x, b, o = {}) => tl.fromTo(els(x), { scale: 0, rotation: o.turn ?? -14 }, { scale: 1, rotation: 0, duration: (o.d ?? 1) * B, ease: `back.out(${o.k ?? 1.9})`, stagger: (o.st ?? .12) * B }, at(b));
const type = (node, b, d) => { const cs = chars(node); cs.forEach(c => { c.style.opacity = 0; }); cs.forEach((c, i) => tl.set(c, { opacity: 1 }, at(b) + i / cs.length * d * B)); };

/* A word whose letters flip over one by one, like the boards in old stations: the upper half of a letter falls and uncovers the next one. */
const WIDE = { a: .852, e: .75, y: .818, b: .834, i: .35, k: .782, n: .82, m: 1.244, o: .81, t: .635, l: .35, d: .855 };
function flapword(id, from, to, { x, y, size, color = () => C.paper, mono = false, first, step = .25, d = .6, css = '' }) {
  const w = c => mono ? .6 : (WIDE[c] ?? .6) - .045, word = $('#' + id); word.style.cssText = `left:${x}px;top:${y}px;font:${mono ? '700' : '900'} ${size}px/1.24 var(${mono ? '--mono' : '--display'});` + css; let n = 0;
  [...from].forEach((a, i) => {
    const z = to[i], half = (ch, cls, col) => `<span class="fl ${cls}"><b style="color:${col}">${ch}</b></span>`, whole = (ch, col, show) => `<span class="fw" style="color:${col};visibility:${show}">${ch}</span>`, box = make(`<span class="fbox" style="width:${w(a)}em"></span>`); word.append(box);
    if (a === z) { box.innerHTML = whole(a, color(i, 0), 'inherit'); if (color(i, 0) !== color(i, 1)) tl.to(box.firstChild, { color: color(i, 1), duration: .3 }, at(first)); return; }
    // The four halves show only while they turn. At rest a letter is one piece, without a seam.
    box.innerHTML = half(z, 'top', color(i, 1)) + half(a, 'bot', color(i, 0)) + half(a, 'top', color(i, 0)) + half(z, 'bot', color(i, 1)) + whole(a, color(i, 0), 'inherit') + whole(z, color(i, 1), 'hidden');
    const h = [...box.children], T = at(first + step * n++), D = d * B; tl.fromTo(h[2], { scaleY: 1 }, { scaleY: 0, duration: D * .45, ease: 'power2.in' }, T); tl.fromTo(h[3], { scaleY: 0 }, { scaleY: 1, duration: D * .55, ease: 'back.out(2.2)' }, T + D * .45);
    // What a falling half has not reached yet still shows the old letter, what it has left shows the new one.
    tl.fromTo(h[0], { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: D * .45, ease: 'power2.in' }, T); tl.fromTo(h[1], { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(100% 0% 0% 0%)', duration: D * .3, ease: 'power2.out' }, T + D * .45);
    tl.fromTo(h.slice(0, 4), { visibility: 'hidden' }, { visibility: 'inherit', duration: .001 }, T).fromTo(h[4], { visibility: 'inherit' }, { visibility: 'hidden', duration: .001 }, T); tl.set(h.slice(0, 4), { visibility: 'hidden' }, T + D).set(h[5], { visibility: 'inherit' }, T + D);
    if (!mono) tl.to(box, { width: w(z) + 'em', duration: D, ease: 'power2.inOut' }, T);
  });
  return word;
}
