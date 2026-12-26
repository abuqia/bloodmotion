// matter.js: beats 40 to 56. The drop melts into a word, the word bursts into dust, the dust closes into glass, the glass becomes the playhead of a timeline.
(() => {
  /* Filters: letters and balls under one filter, which runs them together and puts light on them. */
  const S = .43, F = WORDS.Filters, gx = 960 - F.wide * S / 2, by = 612, wetg = $('#wetg'), mid = F.letters.map(([x], i) => gx + (x + ((F.letters[i + 1] ? F.letters[i + 1][0] : F.wide) - x) / 2) * S);
  const ls = F.letters.map(([, d]) => svgel('path', { d }, wetg)), balls = Array.from({ length: 18 }, () => svgel('circle', {}, wetg)), blur = $('#gooB'), heat = $('#gooM'), disp = $('#gooD'), gof = $$('.goF'), goi = $$('.goI'), wetBox = $('#wet');
  const BL = track([[39, 30], [40.35, 6, .8, 'out'], [41.5, 20, .1, 'out'], [41.62, 5, .7, 'io'], [42.5, 22, .1, 'out'], [42.62, 5, .7, 'io']]), r = rnd(5), drips = Array.from({ length: 8 }, (_, i) => ({ x: gx + (.05 + .9 * (i + r() * .6) / 8) * F.wide * S, b: 41 + r() * 1.7, s: 9 + r() * 11 }));
  every(40, 44.1, (t, off) => {
    wetBox.style.visibility = off ? 'hidden' : 'inherit'; if (off) { wetBox.style.opacity = 0; return; } const b = t / B, bl = BL(t);
    blur.setAttribute('stdDeviation', bl.toFixed(2)); const lx = Math.cos((b - 40) * 1.15); gof.forEach(e => e.setAttribute('dx', (9 * lx).toFixed(2))); goi.forEach(e => e.setAttribute('dx', (6.5 * lx).toFixed(2)));
    ls.forEach((p, i) => { const q = EZ.back(prog(b, 40.18 + Math.abs(i - 3) * .07, .75)), s = S * Math.max(.0001, q), cx = mid[i], cy = by - 150; p.setAttribute('transform', `translate(${(cx - (cx - gx) / S * s).toFixed(2)} ${(cy + 150 / S * s).toFixed(2)}) scale(${s.toFixed(5)})`); });
    balls.forEach((c, i) => {
      let x = 0, y = 0, q = 0;
      if (i < 7) { const p = EZ.expo(prog(b, 39.98 + Math.abs(i - 3) * .05, .8)); x = lerp(960, mid[i], p); y = lerp(330, by - 150, p) - 160 * Math.sin(PI * p) * (i % 2 ? 1 : -.4); q = 105 * (1 - .4 * p) * (1 - EZ.io(prog(b, 40.5, .6))); }
      else if (i < 9) { const p = prog(b, 40.9, 2.6), k = i - 7; x = k ? 1980 - 2040 * p : -60 + 2040 * p; y = by - 150 + (k ? -1 : 1) * 205 * Math.cos(p * PI * 3); q = 50; }
      else if (i < 17) { const d = drips[i - 9], p = clamp((b - d.b) / 1.5); x = d.x; y = by - 18 + 205 * p * p; q = p <= 0 || p >= 1 ? 0 : d.s * (1.15 - .4 * p) * Math.min(1, p * 9) * Math.min(1, (1 - p) * 5); }
      c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1)); c.setAttribute('r', Math.max(0, q).toFixed(1));
    });
    const d = EZ.in(prog(b, 43, 1.05)); disp.setAttribute('scale', (420 * d).toFixed(1)); wetg.setAttribute('filter', d > 0 ? 'url(#gooX)' : 'url(#goo)'); wetBox.style.opacity = 1 - prog(b, 43.62, .4);
  });

  /* Canvas: the same 5200 points stand in the first word, fly, stand in the second, and close into a ball. */
  const cv = $('#dust'), g = cv.getContext('2d'), n = F.pts.length / 2, Cw = WORDS.Canvas, CS = .372, cx0 = 960 - Cw.wide * CS / 2, cy0 = 606, q = rnd(11), P = [], SH = ['#ff4d2e', '#ff4d2e', '#ff6a3d', '#ff8f5e', '#ffc2a3', '#f4f1ea', '#f4f1ea', '#ff3a1c'];
  const from = Array.from({ length: n }, (_, i) => i).sort((a, b) => F.pts[2 * a] - F.pts[2 * b]), to = Array.from({ length: n }, (_, i) => i).sort((a, b) => Cw.pts[2 * a] - Cw.pts[2 * b]);
  for (let i = 0; i < n; i++) { const a = from[i], c = to[i], y = 1 - 2 * (i + .5) / n, rr = Math.sqrt(1 - y * y), an = i * 2.399963; P.push({ ax: gx + F.pts[2 * a] * S, ay: by + F.pts[2 * a + 1] * S, bx: cx0 + Cw.pts[2 * c] * CS, by: cy0 + Cw.pts[2 * c + 1] * CS, sx: Math.cos(an) * rr, sy: y, sz: Math.sin(an) * rr, h: .82 * clamp((F.pts[2 * a] / F.wide)) + .18 * q(), k: q(), a: q() * 2 * PI, c: Math.floor(q() * 8) }); }
  const waves = [[45.5, 330, 420], [46, 1560, 560]];
  const place = (p, b) => {
    const u = EZ.io(prog(b, 43.6 + p.h * .62, .78)), v = EZ.io(prog(b, 46.25 + p.h * .3, .8)); let x = lerp(p.ax, p.bx, u), y = lerp(p.ay, p.by, u);
    const lift = Math.sin(PI * u), an = u * 6.6 + p.k * 1.3 + p.h * 2.2; x += lift * (120 + 210 * p.k) * Math.cos(an); y += lift * (110 + 230 * p.k) * Math.sin(an) - lift * 40;
    for (const [w, wx, wy] of waves) if (b > w && b < w + .9) { const e = b - w, dx = x - wx, dy = y - wy, d = Math.hypot(dx, dy) + 1, f = Math.exp(-(((d - e * 1500) / 120) ** 2)) * (1 - e / .9) * 74; x += dx / d * f; y += dy / d * f; }
    let z = 0; if (v > 0) { const turn = (b - 46) * 1.5 + 2.2 * EZ.in(prog(b, 47, 1)), R = 335 * (1 + .05 * Math.sin(p.sy * 9 + b * 5)) * (1 - .3 * EZ.in(prog(b, 47.4, .6))), X = p.sx * Math.cos(turn) - p.sz * Math.sin(turn), Z = p.sx * Math.sin(turn) + p.sz * Math.cos(turn), Y = p.sy * Math.cos(.42) - Z * Math.sin(.42), Z2 = p.sy * Math.sin(.42) + Z * Math.cos(.42), k = 1 / (1 - Z2 * .22), hop = Math.sin(PI * v) * 260 * (p.k - .3); x = lerp(x, 960 + X * R * k, v) + hop * Math.cos(p.a); y = lerp(y, 470 + Y * R * k, v) + hop * Math.sin(p.a); z = Z2 * v; }
    return [x, y, z];
  };
  every(43.6, 48.5, (t, off) => {
    cv.style.visibility = off ? 'hidden' : 'inherit'; if (off) return; const b = t / B; g.clearRect(0, 0, W, 930); g.globalAlpha = prog(b, 43.62, .3) * (1 - prog(b, 48.02, .16)); g.lineCap = 'round'; const calm = EZ.io(prog(b, 44.7, .4)) * (1 - EZ.io(prog(b, 46.2, .3)));
    const lots = Array.from({ length: 24 }, () => new Path2D()); for (const p of P) { const [x, y, z] = place(p, b), [ox, oy] = place(p, b - .036), deep = z < -.25 ? 0 : z > .45 ? 2 : 1; let dx = x - ox, dy = y - oy; const l = Math.hypot(dx, dy); if (l < .6) { dx = .6; dy = 0; } const o = lots[p.c * 3 + deep]; o.moveTo(x, y); o.lineTo(x - dx, y - dy); }
    lots.forEach((o, i) => { const deep = i % 3; g.strokeStyle = deep ? SH[i / 3 | 0] : mixc(SH[i / 3 | 0], C.ink, .62); g.lineWidth = [3, 4.6, 6][deep] + 2.6 * calm; g.stroke(o); });
  });

  /* WebGL: a skin of triangles, bent by waves, that bends the light of the word behind it. The canvas is as large as the drop and travels with it. */
  const el = $('#glass'), gl = el.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true }), G = WORDS.WebGL, GS = .384, wx0 = 960 - G.wide * GS / 2, HALF = 430, shade = $('#shade'), gword = $('#gword');
  const gls = G.letters.map(([x, d], i) => ({ e: svgel('path', { d, fill: C.ink }, gword), x, cx: wx0 + (x + ((G.letters[i + 1] ? G.letters[i + 1][0] : G.wide) - x) / 2) * GS }));
  const pic = document.createElement('canvas'); pic.width = 1920; pic.height = 930; const pg = pic.getContext('2d'); pg.fillStyle = '#000'; pg.fillRect(0, 0, 1920, 930); pg.fillStyle = '#fff'; pg.setTransform(GS, 0, 0, GS, wx0, 606); G.letters.forEach(([, d]) => pg.fill(new Path2D(d)));
  const prgm = (vs, fs) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([k, s]) => { const h = gl.createShader(k); gl.shaderSource(h, '#version 300 es\nprecision highp float;\n' + s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }); gl.linkProgram(p); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p, u }; };
  const skin = prgm(`in vec3 n; out vec3 N; out vec2 px; out float hi; uniform vec3 c; uniform float rad, t, amp; uniform vec2 sq;
    float f(vec3 p) { return amp * (.42 * sin(2.1 * p.x + t * 1.9) * cos(1.7 * p.y - t * 1.3) + .3 * sin(3.1 * p.y + 2.3 * p.z + t * 2.3) + .2 * sin(4.3 * p.z - 2.9 * p.x + t * 1.7) + .12 * sin(6.1 * p.x + 5.3 * p.y - t * 3.1)); }
    vec3 at(vec3 p) { p = normalize(p); return p * (1. + f(p)) * vec3(sq, 1.); }
    void main() { vec3 a = normalize(abs(n.y) < .95 ? cross(n, vec3(0., 1., 0.)) : cross(n, vec3(1., 0., 0.))), b = cross(n, a), p = at(n); N = normalize(cross(at(n + a * .02) - p, at(n + b * .02) - p)); if (dot(N, n) < 0.) N = -N; vec2 o = vec2(p.x, -p.y) * rad; px = c.xy + o; hi = p.z; gl_Position = vec4(o.x / ${HALF}., -o.y / ${HALF}., -p.z * .4, 1.); }`,
    `in vec3 N; in vec2 px; in float hi; out vec4 o; uniform sampler2D w; uniform float rad, wipe, tint;
    vec3 ground(vec2 p) { float a = max(texture(w, p / vec2(1920., 930.)).r, 1. - clamp((wipe - distance(p, vec2(960., 470.))) * .05, 0., 1.)); return mix(vec3(.957, .945, .918), vec3(.043, .043, .07), a); }
    float box(vec3 r, vec3 d, vec2 s, float soft) { vec3 x = normalize(cross(d, vec3(0., 1., .01))), y = cross(x, d); float f = dot(r, d); vec2 p = vec2(dot(r, x), dot(r, y)) / max(f, .001); vec2 e = smoothstep(s + soft, s - soft, abs(p)); return f > 0. ? e.x * e.y : 0.; }
    void main() {
      vec3 n = normalize(N); float z = clamp(n.z, 0., 1.); vec3 sum = vec3(0.), ws = vec3(0.);
      for (int i = 0; i < 7; i++) { float k = float(i) / 6., ior = mix(1.16, 1.42, k); vec3 r = refract(vec3(0., 0., -1.), n, 1. / ior); vec2 at = px + vec2(r.x, -r.y) / max(.35, -r.z) * rad * 1.05 * max(hi, .0); vec3 m = vec3(smoothstep(.62, .0, k), 1. - smoothstep(.0, .5, abs(k - .5)), smoothstep(.38, 1., k)); sum += ground(at) * m; ws += m; }
      vec3 c = sum / ws, r = reflect(vec3(0., 0., -1.), n); float q = 1. - z, fr = .04 + .96 * q * q * q * q;
      c *= mix(vec3(1.), vec3(1., .36, .2), tint * (.22 + .78 * pow(q, 1.3))); c *= mix(1., .62, pow(q, 2.5));
      float s = box(r, normalize(vec3(-.55, .75, .6)), vec2(.52, .3), .06) + .75 * box(r, normalize(vec3(.8, .35, .55)), vec2(.1, .62), .04) + .35 * box(r, normalize(vec3(.1, -.95, .4)), vec2(.7, .16), .1);
      c = mix(c, vec3(1., .42, .26), fr * .8 * tint); c = mix(c, vec3(1., .82, .74), fr * .25) + s * mix(.5, 1.1, fr); c += vec3(1., .5, .3) * .18 * smoothstep(-.1, -.9, n.y) * z;
      float al = smoothstep(.0, .11, n.z); o = vec4(min(c, 1.) * al, al); }`);
  const buf = (data, kind = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(kind, b); gl.bufferData(kind, data, gl.STATIC_DRAW); return b; };
  // Only the half that faces the camera is ever seen.
  const U = 120, V = 80, pos = [], idx = []; for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) { const a = -.35 + i / U * (PI + .7), e = j / V * PI; pos.push(Math.cos(a) * Math.sin(e), Math.cos(e), Math.sin(a) * Math.sin(e)); if (i < U && j < V) { const o = j * (U + 1) + i; idx.push(o, o + 1, o + U + 1, o + 1, o + U + 2, o + U + 1); } }
  const vb = gl.createVertexArray(); gl.bindVertexArray(vb); buf(new Float32Array(pos)); const ln = gl.getAttribLocation(skin.p, 'n'); gl.enableVertexAttribArray(ln); gl.vertexAttribPointer(ln, 3, gl.FLOAT, false, 0, 0); buf(new Uint16Array(idx), gl.ELEMENT_ARRAY_BUFFER);
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, pic); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const BX = track([[47, 960], [48.45, 520, 1.1, 'io'], [49.7, 1400, 1.35, 'io'], [51.15, 300, .85, 'io']]), BY = track([[47, 470], [48.45, 452, 1, 'io'], [49.7, 486, 1.2, 'io'], [51.15, 330, .85, 'in']]), BR = track([[47, 40], [47.72, 262, .55, 'back'], [51.2, 14, .8, 'in']]);
  every(47.6, 51.99, (t, off) => {
    el.style.visibility = off ? 'hidden' : 'inherit'; const b = t / B; gword.style.visibility = shade.style.visibility = off || b < 48 ? 'hidden' : 'inherit'; if (off) return;
    const x = BX(t), y = BY(t), R = BR(t), kick = Math.exp(-((b % 1) * 4.2)), vx = x - BX(t - 1 / 60), sq = clamp(Math.abs(vx) / 90, 0, .34), p = prog(b, 48, .7), wipe = 2 + 1120 * EZ.in(p) * (.55 + .45 * p);
    // On its way back the glass takes the letters with it.
    gls.forEach(k => { const gone = b < 51.15 ? 0 : Math.max(clamp((k.cx + 90 - x) / 150), prog(b, 51.68, .2)), s = Math.max(.0001, 1 - EZ.in(gone)); k.e.setAttribute('transform', `translate(${(k.cx + (wx0 - k.cx) * s).toFixed(2)} ${(470 + 136 * s).toFixed(2)}) scale(${(GS * s).toFixed(5)})`); });
    el.style.transform = `translate(${(x - HALF).toFixed(2)}px,${(y - HALF).toFixed(2)}px)`; shade.style.transform = `translate(${(x + 26).toFixed(2)}px,${(y + 78).toFixed(2)}px) scale(${(R / 262).toFixed(4)})`; shade.style.opacity = (EZ.in(prog(b, 48, .35)) * (1 - prog(b, 51.5, .35))).toFixed(3);
    gl.viewport(0, 0, 2 * HALF, 2 * HALF); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.useProgram(skin.p); gl.uniform1i(skin.u.w, 0); gl.uniform3f(skin.u.c, x, y, 1); gl.uniform1f(skin.u.rad, R); gl.uniform1f(skin.u.wipe, b < 48 ? -40 : b > 48.7 ? 4000 : wipe); gl.uniform1f(skin.u.t, b * 1.05); gl.uniform1f(skin.u.amp, .13 + .2 * kick * prog(b, 48, .1) + .12 * (1 - prog(b, 47.7, .8))); gl.uniform2f(skin.u.sq, 1 + sq, 1 - sq * .55); gl.uniform1f(skin.u.tint, lerp(1, .8, prog(b, 48, .6)));
    gl.bindVertexArray(vb); gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0); gl.bindVertexArray(null);
  });
  HZ.push([39.74, 1.12, .26, 'in']); HO.push([39.999, 0, .001, 'none'], [51.97, 1, .01, 'none']); WIPES.push([48, C.paper, 960, 470, 'circle', .7], [51.75, C.ink, 300, 330, 'circle', .6]);

  /* GSAP and sound: this film on a timeline. The shape is the playhead. */
  const L0 = 300, L1 = 1800, long = L1 - L0, pan = $('#cut'), names = ['play', 'square', 'heart', 'lightning', 'camera', 'star', 'rocket-launch', 'butterfly', 'flame', 'drop'];
  pan.innerHTML = `<div class="rul">${Array.from({ length: 17 }, (_, i) => `<i style="left:${210 + i * long / 16}px;height:${i % 4 ? 12 : 22}px"></i>`).join('')}${['0:00', '0:15', '0:30', '0:45'].map((x, i) => `<span style="left:${218 + i * long / 4}px">${x}</span>`).join('')}</div>`
    + ['shape', 'type', 'ease', 'music'].map((x, i) => `<div class="tr" style="top:${[52, 178, 290, 442][i]}px;height:${[116, 102, 142, 142][i]}px"><b>${x}</b></div>`).join('')
    + names.map((x, i) => `<div class="cl ic" style="left:${210 + i * long / 10}px;top:62px;width:${long / 10 - 8}px;height:96px"></div>`).join('')
    + [['HTML', 1.3], ['CSS 3D', 1.6], ['SVG', 2.2], ['Filters', 1.5], ['Canvas', 1.6], ['WebGL', 1.8]].reduce((a, [x, w]) => { a.h += `<div class="cl ty" style="left:${210 + a.x}px;top:188px;width:${w * long / 10 - 8}px;height:82px">${x}</div>`; a.x += w * long / 10; return a; }, { x: 0, h: '' }).h
    + '<svg class="cv" width="1740" height="620"></svg>';
  const sv = $('.cv', pan), ics = $$('.ic', pan), tys = $$('.ty', pan), EASES = [['back.out', p => EZ.back(p)], ['elastic.out', p => p >= 1 ? 1 : 1 - Math.exp(-5 * p) * Math.cos(15 * p)], ['bounce.out', p => gsap.parseEase('bounce.out')(p)], ['expo.inOut', p => gsap.parseEase('expo.inOut')(p)]], curves = [];
  EASES.forEach(([name, f], i) => { const x0 = 214 + i * long / 4, w = long / 4 - 16; let d = ''; for (let k = 0; k <= 60; k++) d += (k ? 'L' : 'M') + (x0 + w * k / 60).toFixed(1) + ' ' + (412 - 86 * f(k / 60)).toFixed(1); svgel('path', { d, fill: 'none', stroke: '#3c3c55', 'stroke-width': 5, 'stroke-linecap': 'round' }, sv); const e = svgel('path', { d, fill: 'none', stroke: C.nyala, 'stroke-width': 6, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '0 2' }, sv), dot = svgel('circle', { r: 13, fill: C.paper }, sv); const tx = svgel('text', { x: x0 + w - 2, y: 416, fill: '#77758a', 'text-anchor': 'end', 'font-size': 20, 'font-family': 'Mono', 'font-weight': 500 }, sv); tx.textContent = name; curves.push({ e, dot, f, x0, w }); });
  names.forEach((x, i) => { const cs = contoursOf(x); ics[i]._p = svgel('path', { d: outline(cs, 210 + (i + .5) * long / 10 - 4, 110, .33), fill: C.nyala, 'fill-rule': 'evenodd' }, sv); });
  const bars = WAVE.map((v, i) => svgel('rect', { x: (212 + i * long / WAVE.length).toFixed(1), y: (513 - 62 * v).toFixed(1), width: (long / WAVE.length - 3).toFixed(1), height: Math.max(3, 124 * v).toFixed(1), rx: 2.5, fill: '#3c3c55' }, sv));
  const PX = t => L0 + long * prog(t / B, 52.5, 3.5);
  every(51.7, 56.6, (t, off) => {
    if (off) return; const x = PX(t) - 90, on = t / B > 52.4;
    ics.forEach((c, i) => { const a = 210 + i * long / 10, h = on && x > a, p = clamp((x - a) / 60), w = h ? Math.sin(PI * p) * (1 - p) : 0; c.style.background = h ? C.nyala : '#262637'; c.style.transform = `translateY(${(-16 * w).toFixed(2)}px)`; c._p.setAttribute('fill', h ? C.ink : C.nyala); c._p.setAttribute('transform', `translate(0 ${(-26 * w).toFixed(2)})`); });
    tys.forEach(c => { const h = on && x > parseFloat(c.style.left); c.style.background = h ? C.paper : '#262637'; c.style.color = h ? C.ink : '#b9b7c4'; });
    curves.forEach(k => { const p = on ? clamp((x - k.x0) / k.w) : 0; k.e.setAttribute('stroke-dasharray', `${p.toFixed(4)} 2`); k.e.setAttribute('opacity', p > 0 ? 1 : 0); k.dot.setAttribute('cx', (k.x0 + k.w * p).toFixed(1)); k.dot.setAttribute('cy', (412 - 86 * k.f(p)).toFixed(1)); k.dot.setAttribute('opacity', p > 0 && p < 1 ? 1 : 0); });
    bars.forEach((c, i) => c.setAttribute('fill', on && x > 212 + i * long / WAVE.length ? C.nyala : '#3c3c55'));
  });
  rise('#g1', 51.85, { st: .03, d: 1.1 }); rise('#g2', 52.3, { st: .025, d: 1.1 });
  tl.fromTo('#cut', { y: 700, rotationX: -34 }, { y: 0, rotationX: 0, duration: 1.05 * B, ease: 'expo.out' }, at(51.8)); tl.fromTo('#cut .cl', { scale: .3, opacity: 0 }, { scale: 1, opacity: 1, duration: .55 * B, ease: 'back.out(1.8)', stagger: .022 * B }, at(52));
  HS.push([51.7, 'circle', .02], [51.98, 'playhead', .5, 'back', .3]); HX.push([51.6, 300, .02, 'none'], [52.5, L1, 3.5, 'none']); HY.push([51.6, 330, .02, 'none'], [51.95, 588, .5, 'back']); HZ.push([51.6, .16, .02, 'none'], [51.95, 2.98, .5, 'back']); HR.push([51.6, 1440, .02, 'none']);
})();
