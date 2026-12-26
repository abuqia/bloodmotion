// names.mjs: asks Chrome which CSS properties, globals and canvas calls it knows, and writes dom/chrome.json. Needed again only when Chrome moves on.
import { createRequire } from 'module'; import { writeFileSync } from 'fs';
const { default: puppeteer } = await import(createRequire(process.env.HF + '/x.js').resolve('puppeteer-core'));
const b = await puppeteer.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox', '--headless'] }), p = await b.newPage();
await p.goto('about:blank');
const out = await p.evaluate(() => {
  const kebab = s => s.startsWith('webkit') ? '-' + s.replace(/[A-Z]/g, c => '-' + c.toLowerCase()) : s.replace(/[A-Z]/g, c => '-' + c.toLowerCase());
  const css = new Set(); for (const k in document.body.style) { const n = kebab(k); if (CSS.supports(n, 'initial')) css.add(n); }
  const own = (...l) => [...new Set(l.flatMap(o => Object.getOwnPropertyNames(o)))].filter(n => n !== 'constructor').sort();
  const tags = 'a abbr audio b bdi bdo blockquote br button canvas center code dd details dialog div dl dt em embed fieldset figure font form frame frameset h1 hr i iframe img input ins kbd label legend li mark marquee math menu meter object ol optgroup option output p picture pre progress q rp rt ruby s select small span strong sub summary sup svg table tbody td template textarea tfoot th thead tr u ul var video wbr'.split(' ');
  return { css: [...css].sort(), globals: Object.getOwnPropertyNames(window).filter(n => !/^on|^webkit|^chrome$|^cdc_/.test(n)).sort(), canvas: own(CanvasRenderingContext2D.prototype), tags,
    node: own(Node.prototype, Element.prototype, HTMLElement.prototype, SVGElement.prototype, SVGGraphicsElement.prototype, SVGGeometryElement.prototype), document: own(Document.prototype) };
});
await b.close(); writeFileSync(new URL('../dom/chrome.json', import.meta.url), JSON.stringify(out) + '\n'); console.log(Object.entries(out).map(([k, v]) => k + ' ' + v.length).join(', '));
