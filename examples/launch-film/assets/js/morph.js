// morph.js: beats 24 to 40. The shape is a logo, a card, a ring of cards, then sixteen icons.
(() => {
  /* HTML and CSS: small pieces of real layout. They get new boxes on the beat, and their insides follow. */
  const cards = [
    ['paper', `<div class="k">Views today</div><div class="v">128,400</div><svg viewBox="0 0 300 80" preserveAspectRatio="none"><path d="M0 70 C40 66 60 30 95 38 S150 64 180 40 S240 6 300 10" fill="none" stroke="#ff4d2e" stroke-width="9" stroke-linecap="round"/></svg>`],
    ['nyala', `<div class="disc"></div><div class="row"><div><div class="t">Night Drive</div><div class="k">3:42</div></div><div class="pl"></div></div>`],
    ['ink2', ['Captions', 'Loop', 'Motion blur'].map((x, i) => `<div class="tg"><span>${x}</span><i class="${i === 1 ? '' : 'on'}"></i></div>`).join('')],
    ['paper', `<div class="row"><div class="av"></div><div><div class="t">Nadia</div><div class="k">Motion designer</div></div></div><div class="bt">Follow</div>`],
    ['ink2', `<div class="k">Renders</div><div class="bars">${[38, 62, 48, 80, 58, 96, 72].map((h, i) => `<i style="height:${h}%"></i>`).join('')}</div>`],
    ['photo', `<div class="sun"></div><div class="hill a"></div><div class="hill b"></div><div class="tag">4K</div>`],
    ['nyala', `<div class="bub l">Is it done?</div><div class="bub r">Already.</div>`],
    ['paper', `<div class="k">film.mp4</div><div class="pg"><i></i></div><div class="bt hotb">Publish</div>`],
  ];
  const host = $('#deck'); host.innerHTML = cards.map(([k, h]) => `<div class="cd ${k}">${h}<b class="sh"></b></div>`).join('') + '<div class="big" id="t3d">CSS 3D</div>';
  const cs = $$('.cd', host), sh = $$('.sh', host), X0 = 90, Y0 = 226, G = 26, HH = 318;
  const grid = (cols, cells) => { const w = (1740 - G * (cols - 1)) / cols; return cells.map(([c, r, cw = 1, rh = 1]) => [X0 + c * (w + G), Y0 + r * (HH + G), w * cw + G * (cw - 1), HH * rh + G * (rh - 1)]); };
  const Z = cards.map(() => [660, 226, 600, 450]);
  const A = grid(4, [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1]]), D = grid(5, [[0, 0, 2], [2, 0], [3, 0], [4, 0], [0, 1], [1, 1, 2], [3, 1], [4, 1]]), F = grid(6, [[0, 0, 2], [2, 0], [3, 0], [0, 1], [1, 1], [4, 0, 2, 2], [2, 1], [3, 1]]);
  const steps = [[26, A], [26.95, D], [27.55, F]], CW = 372, CH = 282, R = 800;
  every(25.9, 32.3, (t, off) => {
    host.style.display = off ? 'none' : ''; if (off) return;
    const fold = EZ.io(prog(t, at(28), B * 1.15)), shut = EZ.in(prog(t, at(31.2), B * .8)), spin = 420 * EZ.io(prog(t, at(28), B * 4.1)) + 90 * shut;
    cs.forEach((c, i) => {
      let r = Z[i]; for (const [b, to] of steps) { const p = EZ.snap(prog(t, at(b) + i * .012, B * .62)); if (t >= at(b)) r = r.map((v, k) => lerp(v, to[i][k], p)); }
      const w = lerp(r[2], CW, fold), h = lerp(r[3], CH, fold), a = (i * 45 + spin) * PI / 180, rad = R * (1 - shut), cx = lerp(r[0] + r[2] / 2, 960 + Math.sin(a) * rad, fold), cy = lerp(r[1] + r[3] / 2, 470, fold), z = lerp(0, Math.cos(a) * rad - 330, fold), s = (1 - shut) || .001;
      c.style.width = w.toFixed(2) + 'px'; c.style.height = h.toFixed(2) + 'px'; c.style.left = (fold ? 960 - w / 2 : cx - w / 2).toFixed(2) + 'px'; c.style.top = (fold ? 470 - h / 2 : cy - h / 2).toFixed(2) + 'px';
      const turn = ((i * 45 + spin) % 360) * fold; c.style.transform = fold ? `translate3d(${(cx - 960).toFixed(2)}px,${(cy - 470).toFixed(2)}px,${z.toFixed(2)}px) rotateY(${turn.toFixed(2)}deg) scale(${s.toFixed(3)})` : 'none';
      sh[i].style.opacity = (fold * clamp(.35 - Math.cos(a) * .55)).toFixed(3);
    });
    const show = EZ.back(prog(t, at(28.7), B * .7)) * (1 - EZ.in(prog(t, at(31.2), B * .6))); $('#t3d').style.transform = `translate3d(0,0,-330px) scale(${Math.max(.001, show * 1.25).toFixed(4)})`;
    host.style.transform = fold ? `rotateX(${(-10 * fold).toFixed(2)}deg)` : 'none';
  });
  rise('#h1', 24, { st: .05 }); rise('#h2', 25, { st: .05 }); sink(['#h1', '#h2'], 27.75, { d: .4, st: .02, up: true });
  tl.fromTo('#deck .bars i', { scaleY: 0 }, { scaleY: 1, duration: 1.1 * B, ease: 'back.out(2)', stagger: .06 * B }, at(26.1)); tl.fromTo('#deck .pg i', { scaleX: 0 }, { scaleX: 1, duration: 2.2 * B, ease: 'power2.inOut' }, at(26)); tl.fromTo('#deck .disc', { rotation: 0 }, { rotation: 540, duration: 6 * B, ease: 'none' }, at(26));
  tl.fromTo('#deck .bub.r', { scale: 0 }, { scale: 1, duration: .8 * B, ease: 'back.out(2.4)' }, at(27));

  /* SVG: the storm. Two shapes a beat, the ground turns over in the form of the icon. */
  const S = [[23.4, 'square', 960, 440, 1.0, 0], [23.85, 'html5', 960, 452, 3.1, 0], [24.95, 'css', 960, 452, 3.1, 0], [25.75, 'card', 960, 451, 3.0, 0]];
  S.forEach(([b, n, x, y, s]) => { HS.push([b, n, .5, 'back', .4]); HX.push([b, x, .55, 'expo']); HY.push([b, y, .55, 'expo']); HZ.push([b, s, .55, 'back']); });
  HX.push([22.2, 960, 1.2, 'io']); HY.push([22.2, 424, .6, 'out'], [22.8, 440, .6, 'in']); HO.push([26.02, 0, .08, 'none'], [31.9, 1, .02, 'none']);
  const ST = [ // beat, icon, x, y, size, turn, hero colour, ground
    [31.85, 'square', 960, 460, .2, 0], [32, 'svg', 960, 460, 3.5, 0, C.nyala], [32.5, 'heart', 960, 460, 3.3, 0],
    [33, 'lightning', 700, 460, 3.7, -8, C.ink, C.nyala], [33.5, 'bell', 1220, 460, 3.4, 14],
    [34, 'camera', 960, 470, 3.9, 0, C.nyala, C.paper], [34.5, 'star', 640, 440, 3.3, 72],
    [35, 'rocket-launch', 1060, 520, 3.6, 0, C.paper, C.ink], [35.5, 'planet', 1300, 300, 3.0, 20],
    [38, 'butterfly', 960, 460, 3.9, 0, C.nyala, C.paper], [38.5, 'puzzle-piece', 700, 470, 3.3, -12],
    [39, 'flame', 1180, 450, 3.6, 0, C.nyala, C.ink], [39.5, 'drop', 960, 330, 2.6, 0],
  ];
  let turn = 1080; ST.forEach(([b, n, x, y, s, r, col, ground]) => { HS.push([b, n, .44, 'back', .55]); HX.push([b, x, .46, 'expo']); HY.push([b, y, .46, 'expo']); HZ.push([b, s, .46, 'back']); HR.push([b, turn + r, .5, 'back']); if (col) HC.push([b, col, .05, 'none']); if (ground) WIPES.push([b, ground, x, y, n === 'camera' ? 'circle' : n, .62, 0]); });
  HO.push([36.05, 0, .1, 'none'], [37.95, 1, .05, 'none']); WIPES.push([36, C.nyala, 1300, 300, 'planet', .6]);
  const G1 = track([[31, C.ink2], [33, '#e8401f', .3, 'none'], [34, '#e4dfd1', .3, 'none'], [35, C.ink2, .3, 'none'], [36, '#e8401f', .3, 'none'], [38, '#e4dfd1', .3, 'none'], [39, C.ink2, .3, 'none']], mixc);
  const giant = $('#giant'), gl = WORDS.SVG.letters.map(([, d]) => svgel('path', { d }, giant)), GS = 700 / 1000, gx = 960 - WORDS.SVG.wide * GS / 2;
  every(31.8, 40, (t, off) => { giant.style.visibility = off ? 'hidden' : 'inherit'; if (off) return; const col = G1(t); gl.forEach((p, i) => { const q = EZ.expo(prog(t, at(32 + i * .12), B)), z = EZ.in(prog(t, at(39.4 + i * .06), B * .5)); p.setAttribute('transform', `translate(${gx} ${(712 + (1 - q) * 900 - z * 1000).toFixed(1)}) scale(${GS})`); p.setAttribute('fill', col); }); });

  // What a drawing program shows around a shape: its box, its points and its path.
  const ed = $('#edit'), box = svgel('rect', { fill: 'none', 'stroke-width': 3 }, ed), dots = Array.from({ length: 34 }, () => svgel('rect', { width: 13, height: 13, 'stroke-width': 3 }, ed)), code = $('#code'), INK = track([[31, C.paper], [34, C.ink, .1, 'none'], [35, C.paper, .1, 'none'], [38, C.ink, .1, 'none'], [39, C.paper, .1, 'none']], mixc), BK = track([[31, C.ink], [33, C.nyala, .1, 'none'], [34, C.paper, .1, 'none'], [35, C.ink, .1, 'none'], [38, C.paper, .1, 'none'], [39, C.ink, .1, 'none']], mixc);
  every(32.1, 39.6, (t, off) => {
    const h = off ? null : HERO(t), hid = off || (t > at(35.95) && t < at(38.05)); ed.style.visibility = code.style.visibility = hid ? 'hidden' : 'inherit'; if (hid) return;
    const co = Math.cos(h.r * PI / 180) * h.s, si = Math.sin(h.r * PI / 180) * h.s, pts = []; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let n = 0; n < N; n += 2) { const X = h.x + h.c[0][2 * n] * co - h.c[0][2 * n + 1] * si, Y = h.y + h.c[0][2 * n] * si + h.c[0][2 * n + 1] * co; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); pts.push([X, Y]); }
    const line = INK(t), fill = BK(t); x0 -= 26; y0 -= 26; x1 += 26; y1 += 26; box.setAttribute('x', x0.toFixed(1)); box.setAttribute('y', y0.toFixed(1)); box.setAttribute('width', (x1 - x0).toFixed(1)); box.setAttribute('height', (y1 - y0).toFixed(1)); box.setAttribute('stroke', line); box.setAttribute('opacity', .55);
    dots.forEach((d, i) => { const p = i < 8 ? [[x0, y0], [(x0 + x1) / 2, y0], [x1, y0], [x1, (y0 + y1) / 2], [x1, y1], [(x0 + x1) / 2, y1], [x0, y1], [x0, (y0 + y1) / 2]][i] : pts[Math.floor((i - 8) / 26 * pts.length)]; d.setAttribute('x', (p[0] - 6.5).toFixed(1)); d.setAttribute('y', (p[1] - 6.5).toFixed(1)); d.setAttribute('fill', fill); d.setAttribute('stroke', line); });
    code.style.color = line; code.textContent = '<path d="' + outline([h.c[0]], 0, 0, h.s).slice(0, 78).replace(/L/g, ' L') + '…"/>';
  });
  // Fifteen at once: each runs through the same icons a little later than the one before.
  const field = $('#field'), names = ['moon', 'music-note', 'ghost', 'cat', 'crown', 'heart'], cells = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { const d = Math.hypot(c - 2.5, r - 1) * .13, k = [[35.4, 'dot', 0]]; for (let j = 0; j < 4; j++) k.push([36.02 + d + j * .5, names[(j + (r + c) % 2 * 3) % 6], .42, 'back', .5]); cells.push({ e: svgel('path', { 'fill-rule': 'evenodd' }, field), s: chain(k), x: 210 + c * 300, y: 176 + r * 288, d, dark: (r + c) % 2 }); }
  every(35.9, 38.3, (t, off) => cells.forEach(k => { if (off) { leave(k.e); return; } enter(k.e); const p = EZ.back(prog(t, at(36.02 + k.d), B * .5)), q = EZ.in(prog(t, at(37.72), B * .34)), wob = 12 * Math.sin((t / B - k.d * 3) * PI); k.e.setAttribute('fill', k.dark ? C.ink : C.paper); k.e.setAttribute('d', p <= 0 ? '' : outline(k.s(t), lerp(k.x, 960, q), lerp(k.y, 460, q), 1.12 * p * (1 - .75 * q), wob)); }));
})();
