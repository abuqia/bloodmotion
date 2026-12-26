// rects.mjs <page.html> <t> [app]: every visible element whose box or matrix differs between the engine and Chrome playing the HyperFrames bundle.
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
const puppeteer = (await import(process.env.HF + '/puppeteer-core/lib/puppeteer/puppeteer-core.js')).default;
const { bundleToSingleHtml } = await import(process.env.HF + '/hyperframes/dist/compiler-RPKFSGM7.js');
const [file, at, app = process.env.APP || new URL('../out/bloodmotion', import.meta.url).pathname] = process.argv.slice(2), dir = path.dirname(file), t = +at;
const probe = `(()=>{const seen={},out=[];for(const e of document.querySelectorAll('body *')){const T=e.tagName.toLowerCase();if(/^(script|style|defs|filter|fe.*|clippath|mask|pattern|.*gradient|stop|title|template|audio|source|symbol|marker|br)$/.test(T)||e.closest('defs')||(e.classList&&e.classList.contains('__render_frame__')))continue;const c=getComputedStyle(e);if(c.visibility==='hidden'||c.display==='none')continue;const r=e.getBoundingClientRect();if(!r.width&&!r.height)continue;const own=e.closest('[id]'),k=(own?own.id:'')+'>'+T+(e.getAttribute('class')?'.'+e.getAttribute('class').split(' ')[0]:'');const n=seen[k]=(seen[k]||0)+1;out.push([k+'#'+n,+r.x.toFixed(2),+r.y.toFixed(2),+r.width.toFixed(2),+r.height.toFixed(2),(+c.opacity).toFixed(3),c.transform])}return JSON.stringify(out)})()`;
const ours = () => { const q = spawnSync(app, [file, '--at', at, '--out', '/tmp/rects-x', '--eval', `console.log('RECTS'+${probe})`], { maxBuffer: 1 << 28, encoding: 'utf8' }), o = q.stdout + q.stderr; fs.rmSync('/tmp/rects-x-0.ppm', { force: true }); const l = o.split('\n').find(l => l.includes('RECTS')); if (!l) throw o.slice(-600); return JSON.parse(l.slice(l.indexOf('RECTS') + 5)); };
const b = await puppeteer.launch({ executablePath: process.env.CHROME, headless: 'shell', protocolTimeout: 100000, args: ['--no-sandbox', '--allow-file-access-from-files', '--font-render-hinting=none'] });
const page = `/tmp/rects-${process.pid}.html`; fs.writeFileSync(page, (await bundleToSingleHtml(dir, { entryFile: path.basename(file) })).replace(/<head[^>]*>/i, m => `${m}<base href="file://${dir}/">`));
const p = await b.newPage(); const root = fs.readFileSync(file, 'utf8').match(/data-composition-id[^>]*>/)?.[0] || ''; const n = (k, d) => +(root.match(new RegExp(`data-${k}="([\\d.]+)`))?.[1] || d);
await p.setViewport({ width: n('width', 1080), height: n('height', 1920) }); await p.goto('file://' + page, { timeout: 90000 }); await p.evaluate(async t => { await document.fonts.ready; await new Promise(r => setTimeout(r, 300)); window.__player.renderSeek(t); }, t);
const theirs = JSON.parse(await p.evaluate(probe)); await b.close(); fs.rmSync(page);
const mine = new Map(ours().map(r => [r[0], r])), nums = m => (m.match(/-?[\d.e-]+/g) || []).map(Number); let bad = 0, gone = 0;
for (const r of theirs) {
  const q = mine.get(r[0]); if (!q) { if (gone++ < 12) console.log('missing', r.slice(0, 5).join(' ')); continue; } mine.delete(r[0]);
  const off = Math.max(...[1, 2, 3, 4].map(i => Math.abs(q[i] - r[i]))), a = nums(q[6]), c = nums(r[6]), mat = !(q[6] === 'none' && r[0].match(/>(g|text|path|rect|circle|image|use)[.#]/)) && (a.length !== c.length || a.some((v, i) => Math.abs(v - c[i]) > 0.01));
  if (off > 0.05 || mat || Math.abs(q[5] - r[5]) > 0.004) { if (bad++ < 40) console.log(r[0], '\n   ours  ', q.slice(1).join(' '), '\n   chrome', r.slice(1).join(' ')); }
}
for (const r of [...mine.values()].slice(0, 12)) console.log('extra', r.slice(0, 5).join(' '));
console.log(`${theirs.length} elements, ${bad} differ, ${gone} missing, ${mine.size} extra`); process.exit(0);
