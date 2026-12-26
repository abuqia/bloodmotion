
(() => {
// What a timeline holds, all levels: each child with its place, length, speed and repeats.
const read = (tl, a) => { for (let c = tl._first; c; c = c._next) { a.push(c, c._start, c._tDur, c._ts, c._repeat); if (c._first !== undefined) read(c, a); } return a; };
let at = 0;
const holds = (tl, a) => {
  for (let c = tl._first; c; c = c._next) {
    if (a[at] !== c || a[at + 1] !== c._start || a[at + 2] !== c._tDur || a[at + 3] !== c._ts || a[at + 4] !== c._repeat) return false;
    at += 5; if (c._first !== undefined && !holds(c, a)) return false;
  }
  return true;
};
// The timeline itself and what is above it, up to the outermost one, whose own place is not read (GSAP moves it at every seek).
const above = (tl, top) => { const a = []; for (let p = tl; p && p !== top; p = p.parent) a.push(p, p._start, p._ts, p._repeat); return a; };
const under = (tl, a, top) => { let i = 0; for (let p = tl; p && p !== top; p = p.parent, i += 4) if (a[i] !== p || a[i + 1] !== p._start || a[i + 2] !== p._ts || a[i + 3] !== p._repeat) return false; return i === a.length; };
const kept = new WeakMap();
// The answer of `make` under a name, as long as the timeline is the same. `by` is another thing it depends on.
globalThis.__still = (tl, name, make, by) => {
  // A timeline a page gets is a wrapper that puts off what is added to it (queue.js). Its own functions carry that out first.
  if (tl.__hfReal) { if (globalThis.__hfTimelinesBuilding) tl.totalTime(); tl = tl.__hfReal; }
  if (tl._first === undefined) return make();
  const top = by ? by.__hfReal ?? by : tl; let m = kept.get(tl); if (!m) kept.set(tl, m = new Map());
  const c = m.get(name); if (c && c.by === by && under(tl, c.above, top)) { at = 0; if (holds(tl, c.read) && at === c.read.length) return c.value; }
  const value = make(); m.set(name, { by, above: above(tl, top), read: read(tl, []), value }); return value;
};
globalThis.__kids = e => __still(e.__of ?? e, 'kids', () => e.getChildren?.(false, true, true) ?? []);
})();
