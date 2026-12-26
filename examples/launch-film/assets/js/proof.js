// proof.js: beats 56 to 108. The number, the pictures side by side, one changed word, one command.
(() => {
  const R = RACE, FX = FACTS, cells = $('#hud .cells');
  /* Done: the last cell of the strip floods the frame. */
  WIPES.push([56, C.limau, BARX + 1120, 965, 'circle', .5]); HC.push([56, C.ink, .04, 'none']);
  HS.push([56, 'check', .55, 'back', .3], [61.15, 'arrow', .5, 'back'], [63.55, 'pin', .5, 'back']);
    const barEnd = BARX + 1120 * R.hyperAt(at(62) - R.T0) / R.frames;
  HX.push([56, 1682, .7, 'expo'], [61.15, barEnd, .6, 'io'], [63.5, 1322, .6, 'expo']); HY.push([56, 268, .7, 'expo'], [61.15, 866, .6, 'io'], [63.5, 566, .6, 'expo']);
  HZ.push([56, 1.55, .55, 'back'], [61.15, .5, .5, 'io'], [63.55, .44, .5, 'back']); HR.push([56, 1440, .4, 'out']); HOP.push([57, 61, 16], [62, 63.5, 22]); sink(['#g1', '#g2'], 55.7, { st: .006, d: .4, up: true }); tl.to('#cut', { y: 900, rotation: 5, duration: .5 * B, ease: 'power2.in' }, at(55.98));
  rise('#dn1', 56.12, { st: .06, d: 1.15, turn: 12 }); rise('#dn2', 57.5, { st: .02, d: 1 }); rise(['#dn3a', '#dn3b', '#dn3c'], 58.7, { st: .02, d: .9, gap: .55 }); sink(['#dn3a', '#dn3b', '#dn3c'], 60.75, { st: .006, d: .4, up: true }); 
  const secs = R.blood.total.toFixed(1), dig = $('#dn2'); every(57, 64.5, t => { const p = EZ.out(prog(t / B, 57.45, 1.05)), s = (R.blood.total * p).toFixed(1).padStart(secs.length, '0'); chars(dig).slice(0, secs.length).forEach((c, i) => { if (c.textContent !== s[i]) c.textContent = s[i]; }); });
  $('#dn4').textContent = `HyperFrames is at ${Math.floor(100 * R.hyperAt(at(62) - R.T0) / R.frames)}%.`; letters($('#dn4')); $('#dn4')._c = $$('.c', $('#dn4')); rise('#dn4', 61.1, { st: .018, d: .9 }); { const pc = $$('#dn4 .w')[3].children, len = pc.length - 2; every(61, 64.5, t => { const v = String(Math.floor(100 * R.hyperAt(t - R.T0) / R.frames)); if (v.length === len) [...v].forEach((c, i) => { if (pc[i].textContent !== c) pc[i].textContent = c; }); }); } // it runs along with the strip below
  tl.to('#hud .run', { boxShadow: '0 0 0 5px #c8ff3d', duration: .12, repeat: 3, yoyo: true }, at(62.6)); tl.set('#v-s05', { opacity: 0 }, at(63.98));

  /* Spot the difference: a viewer with one frame of this film twice. The shape is its handle, then its lens. */
  const PW = 1232, PH = 693, PX0 = 90, PY0 = 220, pics = $('#pics'), n = FX.pairs.length;
  pics.innerHTML = FX.pairs.map((_, i) => `<div class="pr"><img src="assets/img/pairs/${i}-a.webp"><img class="ours" src="assets/img/pairs/${i}-b.webp"></div>`).join('') + '<div class="pr" id="dif"><img src="assets/img/pairs/diff.webp"></div><div class="ln"></div>';
  $('#list').innerHTML = FX.pairs.map(([f, s], i) => `<div class="rw" style="top:${(i * 95.57).toFixed(1)}px"><img src="assets/img/pairs/${i}-b.webp"><div><span>frame ${f.toLocaleString('en-US')}</span><b>${s.toFixed(4)}</b></div></div>`).join('');
  const prs = $$('#pics .pr:not(#dif)'), ours = $$('#pics .ours'), ln = $('#pics .ln'), dif = $('#dif'), lens = $('#lens'), lg = lens.getContext('2d'), LP = 1, ORDER = [0, 2, 3, 4, 5, 6, 7, 1]; // LP: the pair under the lens
  const X = track([[63, 1], [65, .5, .7, 'back'], [66, .2, .45, 'io'], [66.5, .8, .5, 'io'], [67, .5, .5, 'io'], [68, .42, .25, 'io'], [68.5, .58, .25, 'io'], [69, .42, .25, 'io'], [69.5, .58, .25, 'io'], [70, .42, .25, 'io'], [70.5, .58, .25, 'io'], [71, .42, .25, 'io'], [71.5, .5, .25, 'io'], [72, .4715, .5, 'io'], [73.1, .4765, .7, 'io'], [74.1, .556, .8, 'io']]);
  const LY = track([[63, .5], [72, .405, .5, 'io'], [73.1, .437, .7, 'io'], [74.1, .4325, .8, 'io'], [75.4, .5, .5, 'io']]), pick = b => b < 68 ? (b < 66 ? 6 : 1) : b < 72 ? ORDER[Math.floor((b - 68) * 2)] : LP;
  const src = [new Image(), new Image()]; src[0].src = `assets/img/pairs/${LP}-a.webp`; src[1].src = `assets/img/pairs/${LP}-b.webp`;
  every(63.4, 84.5, (t, off) => {
    const b = t / B; lens.style.visibility = off || b < 72 || b > 75.8 ? 'hidden' : 'inherit'; if (off) { [dif, ...prs].forEach(e => e.style.visibility = 'hidden'); return; } const x = X(t), k = pick(b), gone = b > 75.45, op = EZ.io(prog(b, 75.4, .7));
    prs.forEach((e, i) => { e.style.visibility = i === k ? 'inherit' : 'hidden'; }); ours[k].style.clipPath = `inset(0px 0px 0px ${(100 * x).toFixed(3)}%)`; ln.style.transform = `translateX(${(PW * x - 2).toFixed(2)}px)`; ln.style.opacity = gone ? 1 - op : 1;
    dif.style.visibility = gone ? 'inherit' : 'hidden'; dif.style.clipPath = `inset(0px ${(100 * (1 - x) * (1 - op)).toFixed(3)}% 0px ${(100 * x * (1 - op)).toFixed(3)}%)`;
    if (b >= 72 && b <= 75.8) { // one pixel of the film is 14 pixels here
      const q = 14, y = LY(t), cx = 1920 * x, cy = 1080 * y, D = 430, m = D / 2 / q + 1, x0 = Math.floor(cx - m), y0 = Math.floor(cy - m), w = Math.ceil(2 * m) + 1, dx = D / 2 - (cx - x0) * q, dy = D / 2 - (cy - y0) * q, s = Math.max(.001, EZ.back(prog(b, 72, .6)) * (1 - EZ.in(prog(b, 75.3, .4))));
      lg.imageSmoothingEnabled = false; lg.clearRect(0, 0, D, D); for (const j of [0, 1]) { lg.save(); lg.beginPath(); lg.rect(j ? D / 2 : 0, 0, D / 2, D); lg.clip(); if (src[j].complete) lg.drawImage(src[j], x0, y0, w, w, dx, dy, w * q, w * q); lg.restore(); }
      lg.strokeStyle = 'rgba(11,11,18,.2)'; lg.lineWidth = 1; lg.beginPath(); for (let i = 0; i <= w; i++) { lg.moveTo(dx + i * q, 0); lg.lineTo(dx + i * q, D); lg.moveTo(0, dy + i * q); lg.lineTo(D, dy + i * q); } lg.stroke(); lg.fillStyle = C.nyala; lg.fillRect(D / 2 - 1.5, 0, 3, D);
      lens.style.transform = `translate(${(PX0 + PW * x - D / 2).toFixed(2)}px,${(PY0 + PH * y - D / 2).toFixed(2)}px) scale(${s.toFixed(4)})`;
    }
  });
  // The shape follows the handle by the same tracks.
  for (let b = 64.1; b < 75.4; b += .125) { HX.push([b, PX0 + PW * X(at(b + .125)), .125, 'none']); HY.push([b, PY0 + PH * LY(at(b + .125)), .125, 'none']); }
  HC.push([63.6, C.nyala, .4, 'none']); HS.push([72, 'ring', .6, 'back', .2], [75.35, 'dot', .4, 'io']); HZ.push([72, 2.72, .6, 'back'], [75.35, .1, .4, 'in'], [76.4, .0, .2, 'in']); WIPES.push([63.5, C.ink, barEnd, 1000, 'circle', .47]);
  tl.fromTo('#cmp', { scale: .2, opacity: 0, x: 260, y: 420, rotation: -7 }, { scale: 1, opacity: 1, x: 0, y: 0, rotation: 0, duration: .85 * B, ease: 'back.out(1.25)' }, at(63.75));
  rise('#q1', 64, { st: .022, d: 1.1 }); sink('#q1', 71.6, { st: .008, d: .5, up: true }); rise('#q2', 72.1, { st: .025, d: 1.1 }); sink('#q2', 74.6, { st: .008, d: .5, up: true }); rise('#q3', 75.1, { st: .012, d: 1 }); sink('#q3', 77.5, { st: .006, d: .45, up: true });
  $$('#list .rw').forEach((r, i) => tl.fromTo(r, { x: 560, opacity: 0 }, { x: 0, opacity: 1, duration: .5 * B, ease: 'back.out(1.5)' }, at(68 + .5 * ORDER.indexOf(i)))); tl.to('#list .rw', { x: 620, duration: .5 * B, ease: 'power3.in', stagger: .03 * B }, at(77.25)); tl.to('#cmp .chip', { scale: 0, duration: .4 * B, ease: 'back.in(1.7)' }, at(75.3));
  const cmpn = $('#cmpn'), cmps = $('#cmps'); every(63.4, 84.5, t => { const [f, v] = FX.pairs[pick(t / B)], gone = t / B > 75.45, s = `frame ${f.toLocaleString('en-US')} of 3,600`, r = gone ? 'black = identical' : `SSIM ${v.toFixed(4)}`; if (cmpn.textContent !== s) cmpn.textContent = s; if (cmps.textContent !== r) cmps.textContent = r; });
  tl.fromTo('#lh', { opacity: 0, x: 60 }, { opacity: 1, x: 0, duration: .5 * B, ease: 'expo.out' }, at(67.85)); tl.to('#lh', { opacity: 0, x: 60, duration: .4 * B, ease: 'power3.in' }, at(74.5));
  // The score, as large as it goes.
  tl.to('#cmp', { left: 1330, top: 330, scale: .405, transformOrigin: '0 0', duration: .9 * B, ease: 'expo.inOut' }, at(77.6)); rise('#sc0', 78, { st: .02, d: 1 }); rise('#sc1', 78.1, { st: .06, d: 1.2, turn: 10 }); rise('#sc2', 79.6, { st: .015, d: 1 }); rise('#sc3', 80.3, { st: .015, d: 1 }); tl.fromTo('#sc4', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .8 * B, ease: 'expo.out' }, at(79.1)); tl.to('#sc4', { opacity: 0, duration: .3 * B, ease: 'none' }, at(83.3)); sink(['#sc0', '#sc1', '#sc2', '#sc3'], 83.3, { st: .008, d: .5, up: true, gap: .06 }); tl.to('#cmp', { x: 760, rotation: 12, duration: .6 * B, ease: 'power3.in' }, at(83.35));
  const sc = chars($('#sc1')); every(77.9, 84.5, t => { const p = EZ.out(prog(t / B, 78.1, 1.4)), s = (.998 * p).toFixed(3); sc.forEach((c, i) => { if (c.textContent !== s[i]) c.textContent = s[i]; }); });

  /* Change one word: the same word in the code and in the headline. */
  WIPES.push([83.75, C.paper, 1700, 500, 'circle', .55]); const CW = 20.4, X1 = 512, colW = k => X1 + k * CW, LYc = 371;
  HS.push([83.8, 'caret', .5, 'io', .1]); HZ.push([83.7, .24, .5, 'back']); HX.push([83.7, colW(22), .5, 'expo'], [85.1, colW(16), .35, 'io'], [85.7, colW(13), .4, 'io'], [86.9, colW(14), .06, 'none'], [87.2, colW(15), .06, 'none'], [87.5, colW(16), .06, 'none']); HY.push([83.7, LYc, .5, 'expo']); HO.push([84.7, .15, .02, 'none'], [84.95, 1, .02, 'none'], [88.4, 0, .05, 'none'], [99.4, 1, .05, 'none']);
  tl.fromTo('#ed', { y: 760, scale: .9 }, { y: 0, scale: 1, duration: .9 * B, ease: 'expo.out' }, at(83.75)); tl.fromTo('#ed', { height: 664 }, { height: 212, duration: .75 * B, ease: 'expo.inOut', immediateRender: false }, at(87.55));
  $$('#ed .ico').forEach(e => { const s = svgel('svg', { viewBox: '-100 -100 200 200' }, e); svgel('path', { d: outline(contoursOf(e.dataset.i), 0, 0, 1), 'fill-rule': 'evenodd', fill: e.dataset.c }, s); });
  $$('#ed .code > div').forEach((e, i) => tl.fromTo(e, { x: 90, opacity: 0 }, { x: 0, opacity: 1, duration: .7 * B, ease: 'expo.out' }, at(83.95 + i * .055))); rise(['#w1', '#w3'], 84.2, { st: .025, d: 1.1, gap: .3 });
  tl.fromTo('#w3', { x: -18 }, { x: 2, duration: 1.1 * B, ease: 'power2.inOut' }, at(86.9)); flapword('w2', 'one', 'any', { x: 90 + 748, y: 27.5, size: 150, color: (i, k) => k ? C.nyala : C.ink, first: 86.9, step: .3, d: .5 }); tl.fromTo('#w2 .fbox', { y: 190, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1 * B, ease: 'expo.out', stagger: .03 * B }, at(84.35));
  tl.fromTo('#sel', { scaleX: 0 }, { scaleX: 1, duration: .4 * B, ease: 'power2.inOut' }, at(85.7)); tl.set('#sel', { opacity: 0 }, at(86.9));
  const wd = $$('#cw i'); [['a', 86.9], ['n', 87.2], ['y', 87.5]].forEach(([c, b], i) => { every(b, 101, (t, off) => { wd[i].textContent = off && t < at(b) ? 'one'[i] : c; wd[i].style.color = off && t < at(b) ? '' : C.nyala; }); });
  // Every second of the film leaves the strip as a picture. Those with the word in them are drawn again.
  const grid2 = $('#tiles'), changed = new Set(FX.change.cells); grid2.innerHTML = Array.from({ length: 60 }, (_, i) => `<div class="tl"><b style="background-image:url(assets/img/sheet.webp);background-position:${(i % 12 / 11 * 100).toFixed(3)}% ${(Math.floor(i / 12) / 4 * 100).toFixed(3)}%"></b><i></i></div>`).join('');
  const ts = $$('.tl', grid2), tb = ts.map(e => e.children[0]), ti = ts.map(e => e.children[1]), TW = 134, TH = 75.4;
  every(87.7, 100.6, (t, off) => {
    grid2.style.visibility = off ? 'hidden' : 'inherit'; if (off) return; const b = t / B;
    ts.forEach((e, i) => {
      const c = i % 12, r = Math.floor(i / 12), hot = changed.has(i), k = [...changed].indexOf(i), hop = hot ? Math.sin(PI * prog(b, 92 + k, .8)) : 0, p = EZ.snap(prog(b, 88 + i * .011, .8)), out = EZ.in(prog(b, 99.3 + (11 - c) * .035 + r * .02, .5)), up = EZ.io(prog(b, 91.6, .7)) * 0, gx = 90 + c * (TW + 12), gy = 478 + r * (TH + 12) - up, x = lerp(BARX + i * 1120 / 60, gx, p), y = lerp(952, gy, p) + out * 640, w = lerp(15, TW, p), h = lerp(24, TH, p);
      const seen = prog(b, 90 + i * .02, .22), ring = hot ? EZ.back(prog(b, 90 + i * .02, .5)) : 0, draw = hot ? prog(b, 92 + k, .62) : 0;
      const big = .065 * ring + 1.25 * hop; e.style.transform = `translate(${(x - w * big / 2).toFixed(2)}px,${(y - h * (big - .0325 * ring)).toFixed(2)}px) scale(${(w / TW * (1 + big)).toFixed(4)},${(h / TH * (1 + big)).toFixed(4)})`; /* the one that is drawn stands up from the row */ e.style.zIndex = hop > 0 ? 3 : hot ? 2 : 1; e.style.opacity = hot ? 1 : (1 - .74 * seen).toFixed(3);
      e.style.boxShadow = hot && ring > 0 ? `0 0 0 ${(5 * ring).toFixed(2)}px ${draw >= 1 ? '#7bbf00' : C.nyala}, 0 14px 40px rgba(20,16,40,.28)` : 'none'; ti[i].style.transform = `scaleX(${hot && seen > 0 ? (1 - EZ.io(draw)).toFixed(4) : 0})`;
    });
  });
  sink(['#w1', '#w3'], 91.2, { st: .01, d: .5, up: true }); tl.to('#w2 .fbox', { y: -300, duration: .5 * B, ease: 'power3.in', stagger: .02 * B }, at(91.25)); tl.to('#ed', { y: -90, scaleY: 0, opacity: 0, transformOrigin: '50% 0', duration: .6 * B, ease: 'expo.in' }, at(92.2));
  $('#x1').textContent = `It redraws ${FX.change.frames} frames.`; rise('#x1', 91.8, { st: .02, d: 1.1 }); rise('#x2', 96.8, { st: .03, d: 1.1 }); sink(['#x1', '#x2'], 99.2, { st: .006, d: .5, up: true });
  // The number counts along: on every beat one of the seconds is drawn again.
  const cnt = $$('#x1 .w')[2].children, each = FX.change.frames / FX.change.cells.length; [...cnt].forEach(c => { c.style.width = '.79em'; c.style.textAlign = 'center'; }); tl.fromTo(cnt[0], { width: 0 }, { width: 93.2, duration: .5 * B, ease: 'expo.out' }, at(92.85)); /* two digits need no room for a third */ every(91, 100.6, t => { const s = String(Math.round(each * clamp(Math.floor(t / B - 92) + 1, 1, FX.change.cells.length))).padStart(3, '\u2007'); [...cnt].forEach((c, i) => { if (c.textContent !== s[i]) c.textContent = s[i]; }); });

  /* One command. */
  const MS = 106, MW = MS * .6; WIPES.push([99.75, C.nyala, 1650, 496, 'block', .55]); HS.push([99.4, 'block', .4, 'back']); HX.push([99.4, 1650, .02, 'none'], [99.72, 90 + 2.55 * MW, .43, 'expo'], [100.15, 90 + 13.55 * MW, .605, 'none'], [100.89, 90 + 15.55 * MW, .01, 'none'], [100.9, 90 + 26.55 * MW, .55, 'none']); HY.push([99.4, 496, .02, 'none']); HZ.push([99.4, .9, .4, 'back']); HC.push([99.7, C.ink, .3, 'none']);
  rise('#s1', 100, { st: .03, d: 1.1 }); rise('#s2', 101, { st: .025, d: 1.1 });
  type($('#cmA'), 99.9, .1); flapword('cmd', 'hyperframes', 'bloodmotion', { x: 90 + 2 * MW, y: 430, size: MS, mono: true, color: (i, k) => k ? C.paper : C.ink, first: 102, step: .13, d: .55 }); type($('#cmB'), 100.9, .6); tl.fromTo('#cmd .fbox', { opacity: 0 }, { opacity: 1, duration: .01, stagger: .055 * B }, at(100.15));
  const fmt = ['MP4', 'WebM', 'MOV', 'GIF', 'PNG'], fl = $('#files'), fs = fmt.map(x => { const g = svgel('g', {}, fl); svgel('path', { d: outline(contoursOf('file'), 0, 0, 1.32), fill: C.ink }, g); svgel('path', { d: 'M30 -124 V-76 A14 14 0 0 0 44 -62 H88 Z', fill: C.paper }, g); const e = svgel('text', { x: -2, y: 62, 'text-anchor': 'middle', 'font-family': 'Unbounded', 'font-weight': 700, 'font-size': x.length > 3 ? 45 : 54, 'letter-spacing': -2, fill: C.paper }, g); e.textContent = x; return g; });
  every(103.9, 108.2, (t, off) => fs.forEach((g, i) => { const p = prog(t / B, 104 + i * .5, .75), e = EZ.out(p), x = lerp(1770, 186 + i * 372, e), y = lerp(496, 760, e) - 230 * Math.sin(PI * e) * (1 - .15 * i), s = EZ.back(p), hop = i < 4 ? 0 : 0; g.setAttribute('transform', `translate(${x.toFixed(1)} ${(y - hop).toFixed(1)}) rotate(${(200 * (1 - e)).toFixed(1)}) scale(${Math.max(.001, s).toFixed(4)})`); g.setAttribute('opacity', off || p <= 0 ? 0 : 1); }));
  HOP.push([104, 106.9, 34]);
})();
