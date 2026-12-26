// mixes.mjs <folder> [name...]: writes small films that together use everything the mixer can do, with their files. Prints the names.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const [dir, ...only] = process.argv.slice(2), T = 2 * Math.PI;
let seed = 11; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2147483648 - 1;
const wav = (file, rate, seconds, ...sides) => {
  const n = Math.round(rate * seconds), c = sides.length, b = Buffer.alloc(44 + n * c * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * c * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(c, 22); b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * c * 2, 28); b.writeUInt16LE(c * 2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * c * 2, 40);
  for (let i = 0; i < n; i++) for (let k = 0; k < c; k++) b.writeInt16LE(Math.round(32767 * Math.max(-1, Math.min(1, .55 * sides[k](i / rate)))), 44 + (i * c + k) * 2);
  fs.writeFileSync(file, b);
};
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-nostdin', '-y', ...a]);
const beat = t => Math.exp(-14 * (t % .5)) * Math.sin(T * (55 * (t % .5) + 4 - 4 * Math.exp(-30 * (t % .5)))), chord = (...f) => t => f.reduce((s, x) => s + Math.sin(T * x * t), 0) / f.length;
const burst = t => (t % .4 < .06 ? rnd() : 0), voice = t => { const b = ((t * 150 * (1 + .04 * Math.sin(T * 5 * t))) % 1) * 2 - 1; return .7 * b * Math.max(0, Math.sin(T * 2.2 * t)) ** 1.5; };
const FILES = {
  'beat.wav': f => wav(f, 48000, 5, t => .8 * beat(t), t => .7 * beat(t + .003)), 'pad.wav': f => wav(f, 48000, 5, t => .4 * chord(220, 277, 330)(t), t => .4 * chord(221, 276, 331)(t)),
  'quiet.wav': f => wav(f, 48000, 5, t => .2 * beat(t), t => .18 * beat(t + .003)), 'voice.wav': f => wav(f, 48000, 3, voice), 'burst.wav': f => wav(f, 48000, 2, t => .5 * burst(t), t => .4 * burst(t)), 'short.wav': f => wav(f, 48000, .7, t => .6 * Math.sin(T * 440 * t) * (1 - t / .7), t => .5 * Math.sin(T * 550 * t) * (1 - t / .7)),
  'old.wav': f => wav(f, 44100, 4, t => .5 * chord(196, 392)(t) + .2 * voice(t)), 'loud.wav': f => wav(f, 48000, 5, t => 1.7 * chord(110, 331)(t), t => 1.7 * chord(110, 555)(t)),
  'phone.mp3': f => { wav(f + '.wav', 22050, 3, t => .5 * voice(t) + .1 * Math.sin(T * 700 * t)); ff('-i', f + '.wav', '-b:a', '64k', f); },
  'talk.mp4': f => { wav(f + '.wav', 44100, 4, voice, t => .6 * voice(t + .01)); ff('-f', 'lavfi', '-i', 'testsrc=s=64x36:r=30:d=4', '-i', f + '.wav', '-c:v', 'libx264', '-preset', 'ultrafast', '-pix_fmt', 'yuv420p', '-g', '15', '-c:a', 'aac', '-b:a', '128k', f); },
  'talk.webm': f => { wav(f + '.wav', 48000, 3, voice, t => .4 * chord(300, 450)(t)); ff('-f', 'lavfi', '-i', 'testsrc=s=64x36:r=30:d=3', '-i', f + '.wav', '-c:v', 'libvpx', '-b:v', '100k', '-c:a', 'libopus', '-b:a', '96k', f); },
  'mute.mp4': f => ff('-f', 'lavfi', '-i', 'testsrc=s=64x36:r=30:d=2', '-c:v', 'libx264', '-preset', 'ultrafast', '-pix_fmt', 'yuv420p', f),
};
const html = o => JSON.stringify({ version: 1, ...o }).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const more = o => Object.entries(o).map(([k, v]) => k === 'fx' ? ` data-fx-chain="${html({ nodes: v })}"` : k === 'lanes' ? ` data-automation="${html({ lanes: v })}"` : v === true ? ` ${k}` : ` ${k}="${v}"`).join('');
let count = 0;
const clip = (src, start, duration, o = {}) => { const { tag = 'audio', ...rest } = o, i = count++; return `<${tag}${rest.id === null ? '' : ` id="${rest.id ?? 'a' + i}"`} src="${src}" data-start="${start}"${duration ? ` data-duration="${duration}"` : ''} data-track-index="${i + 1}"${more({ ...rest, id: undefined }).replace(' id="undefined"', '')}></${tag}>`; };
const node = (type, params, id = type) => ({ type, id, params }), line = (target, ...p) => ({ target, points: p.map(([t, v, o]) => ({ t, v, ...o })) });
const group = (id, o) => `<hf-audio-group id="${id}"${more(o)}></hf-audio-group>`;
const all = { 'data-audio-group': 'all' }; // turned down after its effects, so that the delivery limiter has nothing to do
const FILMS = {
  'groups-and-master': { root: { fx: [node('compressor', { threshold: -18, ratio: 3 }), node('highshelf', { gain: 3 }), node('truepeak', { ceiling: -3 })] }, body: () => [
    group('music', { 'data-volume': .7, fx: [node('lowpass', { frequency: 4000 }), node('chorus', {})], lanes: [line('volume', [0, .4], [2, 1, { curve: .5 }], [4, .3]), line('fx.lowpass.frequency', [0, 800], [3, 9000])] }), group('talk', { 'data-volume': 1.4, fx: [node('highpass', { frequency: 120 }), node('reverb', { wet: .2 })] }),
    clip('beat.wav', 0, 5, { 'data-audio-group': 'music' }), clip('pad.wav', .5, 4, { 'data-audio-group': 'music', 'data-volume': .8 }), clip('voice.wav', 1, 3, { 'data-audio-group': 'talk', fx: [node('gate', {})] }), clip('burst.wav', 2, 2, { 'data-volume': .3, 'data-audio-group': 'nameless' })] },
  'fades-and-loops': { body: () => [clip('pad.wav', 0, 3, { 'data-fade-in': .8, 'data-fade-out': 1 }), clip('short.wav', .25, 3.4, { loop: true, 'data-volume': .5 }), clip('beat.wav', 1.2, 2, { 'data-media-start': 1.13, 'data-fade-in': 2, 'data-fade-out': 2 }), clip('voice.wav', 3, 9, { 'data-media-start': 1.5, 'data-fade-out': .5, 'data-volume': .6 }), clip('burst.wav', 3.217, 0, { id: null, 'data-volume': .5 }), clip('burst.wav', 0, 2.5, { loop: true, 'data-media-start': 1.6, 'data-volume': .4 })] },
  'speeds': { body: () => [clip('beat.wav', 0, 3, { 'data-playback-rate': 1.5, 'data-volume': .5 }), clip('pad.wav', .5, 4, { 'data-playback-rate': .7, 'data-media-start': .4 }), clip('voice.wav', 1, 2, { 'data-playback-rate': 3, loop: true, 'data-volume': .5 }), clip('old.wav', 1.5, 3, { lanes: [line('rate', [0, .5], [1, 2, { curve: .4 }], [2, 1])], 'data-volume': .6 }), clip('burst.wav', 3, 0, { 'data-playback-rate': 2 })] },
  'sound-in-video': { body: () => [clip('talk.mp4', 0, 2.5, { tag: 'video', 'data-media-start': .6, 'data-has-audio': 'true', 'data-volume': .8 }), clip('talk.mp4', 2.5, 1.5, { tag: 'video', 'data-fade-out': .5 }), clip('talk.webm', 1, 2, { tag: 'video', 'data-volume': .5, 'data-media-start': .5, 'data-has-audio': 'true', fx: [node('peaking', { gain: 6 })] }), clip('talk.mp4', 0, 4, { tag: 'video', muted: true, 'data-media-start': 1 }), clip('mute.mp4', 4, 1, { tag: 'video', 'data-has-audio': 'false' }), clip('short.wav', 4.2, .6, { muted: true })] },
  'moved-volume': { script: "tl.to('#duck',{volume:.1,duration:.6},1).to('#duck',{volume:1.6,duration:1.2,ease:'power2.in'},2.2);tl.fromTo('#wet',{volume:0},{volume:.9,duration:1.5},1.5);", body: () => [clip('pad.wav', 0, 5, { id: 'duck', 'data-volume': .8 }), clip('burst.wav', 1.51, 2, { id: 'wet', fx: [node('delay', { time: 120 })] }), clip('quiet.wav', .4, 4, { 'data-volume': 2, lanes: [line('volume', [.5, .1], [1.5, 4, { viaX: .7, viaY: .2 }], [2.5, .2], [3, 3])] }), clip('voice.wav', 2, 2.5, { 'data-volume': .5, fx: [node('lowshelf', { gain: 4 })], lanes: [line('volume', [0, 1], [1, .2], [2, 1])], 'data-fade-out': .3 })] },
  'ringing-on': { body: () => [group('all', { 'data-volume': .3 }), clip('short.wav', 0, .7, { ...all, fx: [node('reverb', { size: .4 })] }), clip('burst.wav', 1, .5, { ...all, fx: [node('delay', { time: 260, feedback: .6 })] }), clip('voice.wav', 2, 1, { ...all, fx: [node('pitchshift', { semitones: -5 }), node('gain', { gain: 12 })] }), clip('beat.wav', 3, 1, { ...all, fx: [{ ...node('phaser', {}), fromPreset: 'x', presetAmount: .5 }, node('saturate', { threshold: -15 }), node('bitcrush', { bits: 6, samples: 4 })], 'data-volume': .6 }), clip('burst.wav', 3.5, 1, { ...all, fx: [node('reverb', {})], 'data-fade-out': .4 })] },
  'too-loud': { body: () => [clip('loud.wav', 0, 5), clip('beat.wav', .5, 4.5, { 'data-volume': 1.5 }), clip('pad.wav', 1, 3)] },
  'other-files': { body: () => [clip('old.wav', 0, 4, { 'data-media-start': .77 }), clip('phone.mp3', .8, 3, { 'data-media-start': .5 }), clip('short.wav', 2.2, 2), clip('phone.mp3', 3, 1.5, { fx: [node('highpass', { poles: '1' })] })] },
  'silence': { body: () => [clip('pad.wav', 0, 3, { 'data-hidden': true }), clip('voice.wav', 1, 2, { 'data-volume': 0 }), group('off', { 'data-hidden': true }), clip('burst.wav', 1, 2, { 'data-audio-group': 'off' })] },
  'inside-a-scene': { script: "", body: () => [clip('pad.wav', 0, 5, { 'data-volume': .4 }), `<div id="scene" data-composition-id="scene" data-start="1.5" data-duration="2" data-width="160" data-height="90">${clip('beat.wav', .3, 4)}${clip('voice.wav', 0, 1.2, { 'data-volume': .7 })}</div>`] },
};
// A film for the clock: 45 seconds, six tracks, the effects a real one has. With ROOMS=1 it also has a reverb, a delay and a chorus.
const wide = process.env.ROOMS ? { a: [node('reverb', {})], b: [node('delay', {}), node('chorus', {})] } : { a: [], b: [] };
if (only.includes('clock')) FILMS.clock = { seconds: 45, root: { fx: [node('compressor', {}), node('limiter', {})] }, body: () => [group('music', { fx: [node('lowpass', {}), node('compressor', {}, 'c')] }), clip('beat.wav', 0, 45, { loop: true, 'data-audio-group': 'music', 'data-volume': .5 }), clip('long.wav', 0, 45, { 'data-volume': .4, 'data-audio-group': 'music', lanes: [line('volume', [0, 1], [10, .4], [20, 1])] }),
  clip('long.wav', 1, 40, { 'data-volume': .4, fx: [node('highpass', { frequency: 90 }), node('peaking', { gain: 3 }), node('compressor', {}), ...wide.a] }), clip('old.wav', 5, 4, { 'data-volume': .5 }), clip('burst.wav', 20, 2, { 'data-volume': .5, fx: [node('gain', { gain: -3 }), ...wide.b] }), clip('long.wav', 10, 30, { 'data-media-start': 5, 'data-volume': .2 })] };
FILES['long.wav'] = f => { const v = (a, b) => t => .4 * chord(a, b)(t) * (.6 + .4 * Math.sin(T * .7 * t)) + .1 * voice(t); wav(f, 48000, 45, v(200, 301), v(203, 299)); };
for (const [name, film] of Object.entries(FILMS)) {
  if (only.length && !only.includes(name)) continue;
  const { seconds = 5, root = {}, script = '', body } = film, to = `${dir}/${name}`; count = 0; seed = 11; fs.mkdirSync(to, { recursive: true }); const inner = body().join('\n');
  for (const [f, make] of Object.entries(FILES)) if (inner.includes(`"${f}"`)) { seed = 11; make(`${to}/${f}`); fs.rmSync(`${to}/${f}.wav`, { force: true }); }
  fs.copyFileSync(`${process.env.HF}/gsap/dist/gsap.min.js`, `${to}/gsap.min.js`);
  fs.writeFileSync(`${to}/index.html`, `<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;background:#234}video{position:absolute;width:64px;height:36px}#dot{position:absolute;width:20px;height:20px;background:#fc6}</style></head><body>
<div id="main" data-composition-id="main" data-start="0" data-duration="${seconds}" data-width="160" data-height="90" data-fps="30"${more(root)}><div id="dot" class="clip" data-start="0" data-duration="${seconds}" data-track-index="0"></div>
${inner}</div>
<script src="gsap.min.js"></script><script>const tl=gsap.timeline({paused:true});tl.to('#dot',{x:100,duration:${seconds},ease:'none'},0);${script}window.__timelines=window.__timelines||{};window.__timelines.main=tl;</script></body></html>\n`);
  console.log(name);
}
