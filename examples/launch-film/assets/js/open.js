// open.js: beats 0 to 24. The browser comes apart, the name turns over, two commands start the race.
(() => {
  const ic = (d, x, c = '#5b5e6b') => `<svg class="bi" style="left:${x}px;top:0" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  $('#brnav').innerHTML = ic('<path d="M15 5l-7 7 7 7"/>', 0) + ic('<path d="M9 5l7 7-7 7"/>', 46, '#b0b3bd') + ic('<path d="M19 12a7 7 0 1 1-2-5l2 2m0-5v5h-5"/>', 92);
  $('#brurl').insertAdjacentHTML('beforeend', `<svg class="bi" style="left:17px;top:8px" viewBox="0 0 24 24" fill="none" stroke="#5b5e6b" stroke-width="2.2"><rect x="6" y="11" width="12" height="9" rx="2.5" fill="#5b5e6b"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/></svg><svg class="bi" style="left:856px;top:8px" viewBox="0 0 24 24" fill="none" stroke="#5b5e6b" stroke-width="2" stroke-linejoin="round"><path d="M12 4l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z"/></svg>`);
  $('#brext').innerHTML = ic('<path d="M10 5a2 2 0 0 1 4 0v2h4v4h1.5a2 2 0 0 1 0 4H18v4H6V7h4z"/>', 0) + `<span style="position:absolute;left:52px;top:-3px;width:32px;height:32px;border-radius:50%;background:#7a5cff;color:#fff;font:700 16px/32px var(--body);text-align:center">B</span>` + ic('<path d="M12 6v.1M12 12v.1M12 18v.1" stroke-width="4"/>', 108);
  const L = (n, tag, a = '', s = '', end = '&gt;') => `${' '.repeat(n)}&lt;<span class="t">${tag}</span>${a ? ` <span class="a">${a}</span>=<span class="s">"${s}"</span>` : ''}${end}`;
  $('#brdev pre').innerHTML = [L(0, 'html'), L(1, 'body'), L(2, 'div', 'id', 'film'), `<span class="hl">${L(3, 'svg', 'class', 'shape')}</span>` + L(4, 'path', 'd', 'M9 4…'), L(3, 'h1', '', '', '&gt;HTML…'), L(3, 'script'), L(4, 'tl.to(shape', '', '', ''), L(2, '/div'), L(1, '/body'), L(0, '/html')].join('\n').replace('&lt;<span class="t">tl.to(shape</span>', 'tl.to(shape, {…})') + '\n\n<span class="a">.shape</span> {\n  fill: <span class="s">#ff4d2e</span>;\n  width: <span class="s">200px</span>;\n}\n<span class="a">h1</span> {\n  font-size: <span class="s">176px</span>;\n}';

  // The page stands in the window at 9/16 of its size and is the film itself.
  const S = 1080 / 1920; gsap.set('#page', { x: 0, y: 112, scale: S });
  gsap.set('#br', { rotationY: -13, rotationX: 7, scale: 1.19, y: 100, x: 14 });
  tl.to('#br', { rotationY: -5, rotationX: 3, scale: 1.24, y: 104, x: 6, duration: at(4), ease: 'sine.out' }, 0).to('#br', { rotationY: 0, rotationX: 0, x: 0, y: 0, scale: 1, duration: at(3.4), ease: 'sine.inOut' }, at(4));
  tl.to('#page', { x: -260, y: -62, scale: 1, duration: 1.15 * B, ease: 'expo.inOut' }, at(7.7));
  tl.to('#brurl .car', { opacity: 0, duration: .01, repeat: 7, yoyo: true, repeatDelay: .22 }, .2);

  // Thrown away: sideways at one speed, up and then down under its own weight, turning, towards the camera.
  const fling = (sel, b, { x, up = 160, y = 1500, z = 500, r = [200, 160, 90], d = 1.15 }) => { const T = at(b); tl.to(sel, { x, z, rotationX: r[0], rotationY: r[1], rotation: r[2], duration: d, ease: 'none' }, T).to(sel, { y: -up, duration: d * .26, ease: 'power2.out' }, T).to(sel, { y, duration: d * .74, ease: 'power2.in' }, T + d * .26).set(sel, { opacity: 0 }, T + d); };
  fling('#tab1', 4, { x: -620, up: 60, r: [160, -200, -140], z: 700 }); fling('#tab2', 4.04, { x: -120, up: 130, r: [-260, 120, 60], z: 900 }); fling('#tab3', 4.08, { x: 520, up: 40, r: [220, 240, 130], z: 600 }); fling('#brdots', 4.02, { x: -420, up: 90, r: [90, 200, 400], z: 800 });
  fling('#brurl', 5, { x: 260, up: 120, r: [-170, 60, -46], z: 620, d: 1.25 }); fling('#brnav', 5.05, { x: -700, up: 200, r: [120, 260, -300], z: 700 }); fling('#brext', 5.08, { x: 640, up: 220, r: [200, -160, 260], z: 800 });
  fling('#brdev', 6, { x: 900, up: 180, r: [60, -150, 48], z: 420, d: 1.2 });
  tl.to('#brtools', { y: -520, rotation: 14, duration: .55, ease: 'power2.in' }, at(7)); tl.set('#brframe', { z: -140 }, at(6.98)); tl.to('#brframe', { y: 1060, rotation: -9, duration: .8, ease: 'power2.in' }, at(7.05)); tl.set(['#brframe', '#brtools'], { opacity: 0 }, at(9.4));
  [[4, -9, 5], [5, 7, -6], [6, 11, 4]].forEach(([b, x, y]) => tl.fromTo('#v-s01', { x: 0, y: 0 }, { x, y, duration: .035, ease: 'none', yoyo: true, repeat: 1, immediateRender: false }, at(b)));

  // What the page says.
  [...$$('#page .big')].forEach(chars); sink(['#a1', '#a2', '#a3'], 3.25, { d: .6, st: .02, up: true });
  rise('#b1', 3.95, { st: .03, d: .9 }); rise('#b2', 4.95, { st: .02, d: .9 }); rise('#b3', 5.9, { st: .012, d: .55 }); sink(['#b1', '#b2', '#b3'], 6.6, { d: .34, st: .006, up: true });
  land('#b4', 7.02, { from: 1.9, d: .3 }); tl.to('#b4', { opacity: 0, scale: .8, duration: .12, ease: 'power2.in' }, at(7.86));
  rise('#c1', 8.1, { st: .04, d: 1.1 }); rise('#c2', 9.4, { st: .05, d: .9 }); rise('#c3', 9.8, { st: .04, d: .9 }); sink(['#c1', '#c2', '#c3'], 11.15, { d: .5, st: .015 });
  const tc = $('#tc span'), two = n => String(n).padStart(2, '0'); every(0, 13, t => { const f = Math.floor(t * 60 + 1e-6); tc.textContent = `00:${two(Math.floor(f / 60))}:${two(f % 60)}`; }); tl.to('#tc', { opacity: 0, duration: .25 }, at(11.4));

  // The name.
  flapword('logo', 'bikinmotion', 'bloodmotion', { x: 430, y: 356, size: 176, color: i => i > 4 ? C.nyala : C.paper, first: 13, step: .25, d: .7 });
  tl.fromTo('#logo .fbox', { y: 260, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2 * B, ease: 'expo.out', stagger: .04 * B }, at(11.85));
  rise('#sub', 13.4, { st: .03 }); tl.to('#s2in', { y: -1080, duration: 1.15 * B, ease: 'power3.inOut' }, at(15.35));

  // Two commands, one key each.
  $('#k1').insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" fill="none" stroke="#f4f1ea" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 5v7H5m0 0l5-5m-5 5l5 5"/></svg>'); $('#k2').innerHTML = $('#k1').innerHTML;
  tl.fromTo('#s3in', { y: 1080 }, { y: 0, duration: 1.3 * B, ease: 'power3.inOut' }, at(15.35));
  rise('#d1', 16.35, { st: .02, d: 1.2 }); rise('#d2', 17, { st: .03, d: 1.2 }); land('#d3', 18.5, { from: 2 }); sink(['#d1', '#d2', '#d3'], 20.4, { d: .45, st: .008, up: true });
  rise('#e1', 20.65, { st: .03, d: 1.1 }); rise('#e2', 21.15, { st: .03, d: 1.1 }); sink(['#e1', '#e2'], 23.2, { d: .5, st: .012, up: true });
  type($('#t1 .cmd').appendChild(document.createTextNode('bloodmotion render film/ -q draft')).parentNode, TYPE, TYPES); type($('#t2 .cmd').appendChild(document.createTextNode('hyperframes render film/ -q draft -w ' + RACE.hyper.setting.match(/\d+/)[0])).parentNode, TYPE, TYPES);
  tl.fromTo('#cur2', { x: -300, y: 40, scaleX: .1, opacity: 0 }, { x: 0, y: 0, scaleX: 1, opacity: 1, duration: .5 * B, ease: 'expo.out' }, at(16.7 + EARLY)); tl.to('#cur2', { left: 71 + 38 * 18.6, duration: TYPES * B, ease: 'none' }, at(TYPE));
  const say = (sel, text, b) => { const n = $(sel); n.textContent = text; n.style.opacity = 0; tl.set(n, { opacity: 1 }, at(b)); }; say('#t1 .o1', '3,600 frames, 1920x1080, 60 fps', KEY + .2); say('#t1 .o2', 'Drawing frame 0/3600', KEY + .5); say('#t2 .o1', 'Checking browser...', KEY + .35); say('#t2 .o2', 'Capturing frame 0/3600', Math.min(KEY + 1.05, FOLD - .3));
  tl.to(['#t1 pre', '#t1 .bar', '#t2 pre', '#t2 .bar', '#cur2'], { opacity: 0, duration: .35 * B, ease: 'none' }, at(FOLD + .05));
  tl.to('#t1', { left: BARX, top: 960, width: 1120, height: 24, borderRadius: 6, backgroundColor: '#24243a', duration: 1.15 * B, ease: 'expo.inOut' }, at(FOLD)); tl.to('#t2', { left: BARX, top: 1004, width: 1120, height: 24, borderRadius: 6, backgroundColor: '#24243a', duration: 1.15 * B, ease: 'expo.inOut' }, at(FOLD + .12)); tl.set(['#t1', '#t2'], { opacity: 0 }, at(FOLD + 1.4));
  // A window becomes the bar of its row, and the name of the program flies from the command to the front of it.
  $('#t2 .rem').textContent = `# same machine, its fastest: ${RACE.hyper.setting.match(/\d+/)[0]} workers`;
  [['#nm1', 159.2, FOLD, 952], ['#nm2', 1049.2, FOLD + .12, 996]].forEach(([e, x, b, y]) => { const D = 1.15 * B; tl.fromTo(e, { opacity: 0 }, { opacity: 1, duration: .001 }, at(b)); tl.fromTo(e, { x }, { x: 88, duration: D, ease: 'expo.inOut' }, at(b)); tl.fromTo(e, { y: 483.5 }, { y, duration: D * (e === '#nm2' ? .8 : 1), ease: 'expo.inOut' }, at(b)); /* the second one goes down first, so it slides in under the other */ tl.fromTo(`${e} i`, { scale: 1 }, { scale: 1.12, duration: D * .5, ease: 'power2.in' }, at(b)); tl.to(`${e} i`, { opacity: 0, duration: .001 }, at(b) + D * .5); tl.to(`${e} b`, { opacity: 1, duration: .001 }, at(b) + D * .5); tl.fromTo(`${e} b`, { scale: .86 }, { scale: 1, duration: D * .5, ease: 'power2.out' }, at(b) + D * .5); tl.to(e, { opacity: 0, duration: .001 }, at(b) + D); });
  $$('#hud .n').forEach((e, i) => tl.fromTo(e, { opacity: 0 }, { opacity: 1, duration: .001 }, at(FOLD + .12 * i + 1.15)));
  tl.fromTo('#hud', { y: 190 }, { y: 0, duration: 1.2 * B, ease: 'expo.out' }, at(FOLD + .4));
  tl.fromTo(['#k1', '#k2'], { y: 480, rotation: 12 }, { y: 0, rotation: 0, duration: 1.1 * B, ease: 'back.out(1.5)', stagger: .12 * B }, at(KEYIN)); tl.to(['#k1', '#k2'], { y: 9, boxShadow: '0 0px 0 #08080d, 0 0px 0 1.5px #33334a, inset 0 0 0 1.5px #3b3b52', duration: .05, ease: 'none' }, at(KEY) - .04); tl.to(['#k1', '#k2'], { y: 0, boxShadow: '0 9px 0 #08080d, 0 9px 0 1.5px #33334a, inset 0 0 0 1.5px #3b3b52', duration: .12 }, at(KEY + .35)); tl.to(['#k1', '#k2'], { y: 420, duration: .6 * B, ease: 'power3.in' }, at(KEY + .95));
})();
