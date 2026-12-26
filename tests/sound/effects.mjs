// effects.mjs <folder> [part of a name...]: every effect with many settings, once through the code HyperFrames runs in Chrome and once through ours. Prints how far below the signal the difference lies, per kind of sound.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const puppeteer = (await import(process.env.HF + '/puppeteer-core/lib/puppeteer/puppeteer-core.js')).default;
const [dir, ...only] = process.argv.slice(2), RATE = 48000;

// The sounds, one after the other, left and right different.
const PART = 1.2, KINDS = ['sweep', 'noise', 'clicks', 'loud', 'speech'], n = Math.round(PART * RATE), frames = n * KINDS.length;
let seed = 7; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2147483648 - 1;
const L = new Float32Array(frames), R = new Float32Array(frames), T = 2 * Math.PI;
let ph = 0, low = 0;
for (let i = 0; i < n; i++) {
  const t = i / RATE, u = t / PART;
  ph += T * 30 * Math.pow(600, u) / RATE; L[i] = .5 * Math.sin(ph); R[i] = .3 * Math.cos(ph);
  L[n + i] = .4 * rnd(); R[n + i] = .2 * rnd();
  const c = i % 9600; L[2 * n + i] = c === 0 ? .9 : c === 4800 ? -.6 : 0; R[2 * n + i] = c === 37 ? .7 : 0;
  L[3 * n + i] = .98 * Math.sin(T * 220 * t); R[3 * n + i] = .95 * Math.sign(Math.sin(T * 331 * t)) * .8;
  const voice = Math.max(0, Math.sin(T * 3.3 * t)) ** 2, buzz = ((t * 140 * (1 + .1 * Math.sin(T * 2 * t))) % 1) * 2 - 1; low += .25 * (buzz - low);
  L[4 * n + i] = .6 * voice * low + .01 * rnd(); R[4 * n + i] = .5 * voice * low + .05 * (1 - voice) * rnd();
}

// The cases: a name, a chain and lanes that move it.
const fx = (type, params = {}, more = {}) => ({ type, id: 'a', params, ...more });
const lane = (key, points, id = 'a') => ({ target: `fx.${id}.${key}`, points: points.map(([t, v, o]) => ({ t, v, ...o })) });
const D = frames / RATE, CASES = [
  ['gain default', [fx('gain')]], ['gain low', [fx('gain', { gain: -60 })]], ['gain high', [fx('gain', { gain: 12 })]], ['gain moving', [fx('gain')], [lane('gain', [[.3, 0], [2, -20, { curve: .5 }], [4, 6], [5, -3]])]],
  ['peaking default', [fx('peaking')]], ['peaking up', [fx('peaking', { frequency: 20, gain: 40, q: .1 })]], ['peaking down', [fx('peaking', { frequency: 20000, gain: -40, q: 20 })]],
  ['peaking set', [fx('peaking', { frequency: 2500, gain: 6, q: 1.4 })]], ['peaking moving', [fx('peaking', { gain: 12 })], [lane('frequency', [[0, 100], [3, 8000], [6, 300]]), lane('gain', [[0, -12], [6, 12]]), lane('q', [[1, .5], [5, 8, { curve: -.4 }]])]],
  ['lowshelf set', [fx('lowshelf', { gain: 9 })]], ['lowshelf extreme', [fx('lowshelf', { frequency: 2000, gain: -40 })]], ['lowshelf moving', [fx('lowshelf')], [lane('frequency', [[0, 20], [6, 2000]]), lane('gain', [[0, 12], [6, -12]])]],
  ['highshelf set', [fx('highshelf', { gain: -9 })]], ['highshelf extreme', [fx('highshelf', { frequency: 500, gain: 40 })]], ['highshelf moving', [fx('highshelf')], [lane('frequency', [[0, 500], [6, 20000]]), lane('gain', [[0, 12], [6, -12]])]],
  ['highpass default', [fx('highpass')]], ['highpass extreme', [fx('highpass', { frequency: 20, q: 20 })]], ['highpass gentle', [fx('highpass', { frequency: 800, poles: '1' })]], ['highpass moving', [fx('highpass')], [lane('frequency', [[.5, 20], [4, 9000]]), lane('q', [[0, .3], [6, 12]])]],
  ['lowpass default', [fx('lowpass')]], ['lowpass extreme', [fx('lowpass', { frequency: 100, q: 20 })]], ['lowpass top', [fx('lowpass', { frequency: 20000 })]], ['lowpass gentle', [fx('lowpass', { frequency: 1200, poles: '1' })]], ['lowpass moving', [fx('lowpass')], [lane('frequency', [[0, 12000], [2, 200, { viaX: .3, viaY: .8 }], [4, 12000], [4, 500], [5.5, 500]])]],
  ['compressor default', [fx('compressor')]], ['compressor extreme', [fx('compressor', { threshold: -60, ratio: 20, attack: .01, release: .01, knee: 8, makeup: 36, mix: .5 })]], ['compressor hard', [fx('compressor', { threshold: -30, ratio: 8, attack: 2000, release: 9000, knee: 1, makeup: 6 })]],
  ['limiter default', [fx('limiter')]], ['limiter extreme', [fx('limiter', { limit: -24, attack: .1, release: 8000, level_out: 24 })]],
  ['truepeak default', [fx('truepeak')]], ['truepeak extreme', [fx('truepeak', { ceiling: -24, lookahead: 10, release: 10 })]], ['truepeak short', [fx('truepeak', { ceiling: -6, lookahead: .5, release: 2000 })]],
  ['gate default', [fx('gate')]], ['gate extreme', [fx('gate', { threshold: 0, range: -80, ratio: 20, attack: .01, release: .01 })]], ['gate slow', [fx('gate', { threshold: -20, range: -40, ratio: 2, attack: 50, release: 900 })]],
  ...['tanh', 'atan', 'cubic', 'exp', 'alg', 'quintic', 'sin', 'erf', 'hard'].map((type, i) => ['saturate ' + type, [fx('saturate', { type, threshold: -6 - i, oversample: [4, 2, 1][i % 3], output: 3 })]]),
  ['saturate default', [fx('saturate')]], ['saturate extreme', [fx('saturate', { type: 'hard', threshold: -40, output: 24, oversample: 8 })]], ['saturate moving', [fx('saturate')], [lane('output', [[0, -24], [3, 12], [6, 0]])]],
  ['bitcrush default', [fx('bitcrush')]], ['bitcrush extreme', [fx('bitcrush', { bits: 1, samples: 250 })]], ['bitcrush mixed', [fx('bitcrush', { bits: 4.5, samples: 7, mix: .6 })]], ['bitcrush fine', [fx('bitcrush', { bits: 32 })]],
  ['pitchshift default', [fx('pitchshift')]], ['pitchshift up', [fx('pitchshift', { semitones: 12 })]], ['pitchshift down', [fx('pitchshift', { semitones: -12 })]], ['pitchshift mixed', [fx('pitchshift', { semitones: 3, mix: .5 })]],
  ['delay default', [fx('delay')]], ['delay short', [fx('delay', { time: 1, feedback: .95, mix: 1 })]], ['delay long', [fx('delay', { time: 5000, feedback: .5, mix: .5 })]], ['delay ringing', [fx('delay', { time: 333.3, feedback: .9, mix: .7 })]], ['delay two blocks', [fx('delay', { time: 5.33, feedback: .8, mix: .6 })]],
  ['delay moving', [fx('delay')], [lane('time', [[0, 100], [3, 400], [6, 50]]), lane('feedback', [[0, .1], [6, .8]]), lane('mix', [[0, 0], [2, 1], [6, .3]])]],
  ['chorus default', [fx('chorus')]], ['chorus extreme', [fx('chorus', { delay: 1, depth: 10, speed: 10, mix: 1 })]], ['chorus slow', [fx('chorus', { delay: 100, depth: 5, speed: .01, mix: .8 })]], ['chorus moving', [fx('chorus')], [lane('delay', [[0, 5], [6, 40]]), lane('depth', [[0, 0], [6, 8]]), lane('speed', [[0, .5], [6, 4]]), lane('mix', [[0, 1], [6, .2]])]],
  ['phaser default', [fx('phaser')]], ['phaser extreme', [fx('phaser', { in_gain: 1, out_gain: 2, delay: .1, decay: .99, speed: 2, type: '1' })]], ['phaser low', [fx('phaser', { delay: 5, decay: .99, speed: .1 })]], ['phaser still', [fx('phaser', { decay: 0 })]], ['phaser moving', [fx('phaser', { type: '1' })], [lane('speed', [[0, .1], [6, 2]]), lane('in_gain', [[0, .1], [6, 1]]), lane('out_gain', [[0, 2], [6, .5]])]],
  ['reverb default', [fx('reverb')]], ['reverb small', [fx('reverb', { size: .05, damping: 0, wet: 1, dry: 0 })]], ['reverb large', [fx('reverb', { size: 1, damping: 1, wet: 1, dry: 1 })]], ['reverb moving', [fx('reverb')], [lane('wet', [[0, 0], [3, 1], [6, .1]]), lane('dry', [[0, 1], [6, 0]])]],
  ['preset half', [fx('lowpass', { frequency: 600 }, { fromPreset: 'p', presetAmount: .4 }), fx('gain', { gain: 6 }, { id: 'b', fromPreset: 'p' }), fx('delay', {}, { id: 'c' })]],
  ['preset moving', [fx('saturate', { threshold: -20 }, { fromPreset: 'p', presetAmount: .4 }), fx('highpass', {}, { id: 'b', fromPreset: 'q', presetAmount: .5 })], [{ target: 'fx.preset.p', points: [{ t: 0, v: 0 }, { t: 5, v: 1 }] }]],
  ['preset off', [fx('reverb', {}, { fromPreset: 'p', presetAmount: 0 })]], ['preset with latency', [fx('truepeak', { ceiling: -10 }, { fromPreset: 'p', presetAmount: .5 }), fx('lowpass', {}, { id: 'b' })], [lane('frequency', [[0, 200], [6, 9000]], 'b')]],
  ['chain of six', [fx('highpass', { frequency: 90 }), fx('compressor', {}, { id: 'b' }), fx('saturate', { threshold: -12 }, { id: 'c' }), fx('chorus', { mix: .3 }, { id: 'd' }), fx('delay', { time: 180 }, { id: 'e' }), fx('reverb', {}, { id: 'f' }), fx('limiter', {}, { id: 'g', enabled: false })]],
].filter(c => !only.length || only.some(o => c[0].includes(o)));

const text = o => JSON.stringify({ version: 1, ...o }), sound = Buffer.alloc(frames * 8);
for (let i = 0; i < frames; i++) { sound.writeFloatLE(L[i], i * 8); sound.writeFloatLE(R[i], i * 8 + 4); }
fs.writeFileSync(`${dir}/in.f32`, sound);
const html = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
fs.writeFileSync(`${dir}/page.html`, `<!doctype html><div data-composition-id="main" data-start="0" data-duration="${D}" data-width="64" data-height="64">${CASES.map(([, nodes, lanes], i) =>
  `<audio id="c${i}" src="in.f32" data-start="0" data-duration="${D}" data-fx-chain="${html(text({ nodes }))}"${lanes ? ` data-automation="${html(text({ lanes }))}"` : ''}></audio>`).join('\n')}</div>`);
execFileSync(process.env.APP, ['sound', `${dir}/page.html`, dir], { stdio: ['ignore', 'inherit', 'inherit'] });

const file = fs.readdirSync(process.env.HF + '/hyperframes/dist').filter(f => /^chunk-.*\.js$/.test(f)).map(f => fs.readFileSync(`${process.env.HF}/hyperframes/dist/${f}`, 'utf8')).find(s => s.includes('var AUDIO_FX_RUNTIME_IIFE = '));
const line = file.slice(file.indexOf('var AUDIO_FX_RUNTIME_IIFE = ') + 28), code = (0, eval)(line.slice(0, line.indexOf('\n')).replace(/;\s*$/, ''));
const b = await puppeteer.launch({ executablePath: process.env.CHROME, headless: 'shell', args: ['--no-sandbox', '--allow-file-access-from-files'] });
const p = await b.newPage(); fs.writeFileSync(`${dir}/empty.html`, '<!doctype html><meta charset=utf-8>'); await p.goto(`file://${dir}/empty.html`); await p.addScriptTag({ content: code });
await p.evaluate(async s => { const a = Uint8Array.from(atob(s), c => c.charCodeAt(0)), f = new Float32Array(a.buffer); window.IN = [0, 1].map(k => Float32Array.from({ length: f.length / 2 }, (_, i) => f[i * 2 + k])); }, sound.toString('base64'));
const show = v => (v === Infinity ? 'same' : v.toFixed(0)).padStart(7);
console.log('difference below the signal in dB'.padEnd(34) + [...KINDS, 'tail'].map(k => k.padStart(7)).join('') + '  worst');
let bad = 0;
for (let c = 0; c < CASES.length; c++) {
  const [name, nodes, lanes] = CASES[c];
  const said = await p.evaluate(async (chain, lanes) => {
    const out = await __HF_AUDIO_FX.render(window.IN.map(x => x.slice()), 48000, chain, lanes); let s = '';
    const u = new Uint8Array(out[0].length * 8), v = new DataView(u.buffer); for (let i = 0; i < out[0].length; i++) { v.setFloat32(i * 8, out[0][i], true); v.setFloat32(i * 8 + 4, out[1][i], true); }
    for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s);
  }, text({ nodes }), lanes && text({ lanes }));
  const raw = Buffer.from(said, 'base64'), hf = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), own = fs.readFileSync(`${dir}/t${c}.f32`), us = new Float32Array(own.buffer.slice(own.byteOffset, own.byteOffset + own.length));
  if (process.env.KEEP) fs.writeFileSync(`${dir}/hf${c}.f32`, raw); else fs.rmSync(`${dir}/t${c}.f32`);
  // A moving delay stays at 47: Chrome finds its place with 32-bit numbers, 1/32 of a sample apart, and one ramp value in 270 is a last bit off ours.
  // The difference in each stretch against the signal of that stretch, or against the whole where the stretch is all but silent.
  let all = 0; for (const v of hf) all += v * v; all /= hf.length;
  const marks = [...KINDS.map((_, i) => [i * n, (i + 1) * n]), [frames, Math.max(hf.length, us.length) / 2]];
  const got = marks.map(([a, z]) => { if (z <= a) return Infinity; let e = 0, s = 0; for (let i = a * 2; i < z * 2; i++) { const x = hf[i] ?? 0, y = us[i] ?? 0; e += (x - y) ** 2; s += x * x; } return e ? 10 * Math.log10(Math.max(s, all * (z - a) * 2) / e) : Infinity; });
  const worst = Math.min(...got), wrong = worst < (name === 'delay moving' ? 45 : 60) || hf.length !== us.length; bad += wrong;
  console.log(name.padEnd(34) + got.map(show).join('') + show(worst) + (wrong ? '  WRONG' : '') + (hf.length !== us.length ? ` length ${us.length / 2}, HyperFrames ${hf.length / 2}` : ''));
}
console.log(`${CASES.length} cases, ${bad} differ by more than 60 dB below the signal`);
await b.close(); process.exit(bad ? 1 : 0);
