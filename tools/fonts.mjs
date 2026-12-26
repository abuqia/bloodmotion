// fonts.mjs <hyperframes dist> <out>: writes the font pack. HyperFrames gives every family it knows a set of faces before it opens a page;
// this asks its own function for them and stores the files with one faces.css per family. The Noto CJK families are too large to carry.
import { createHash } from 'node:crypto'; import fs from 'node:fs'; import path from 'node:path';
const [dist, out] = process.argv.slice(2);
const entry = fs.readdirSync(dist).find(f => /^deterministicFonts-.*\.js$/.test(f));
const { FONT_ALIASES, injectDeterministicFontFaces } = await import(path.resolve(dist, entry));
fs.mkdirSync(out, { recursive: true });
const slugs = [...new Set(Object.values(FONT_ALIASES))].filter(s => !/^noto-sans-/.test(s));
const many = String.fromCharCode(...Array.from({ length: 700 }, (_, i) => 0x100 + i)); // so many letters that it asks for whole fonts
for (const slug of slugs) {
  const name = Object.keys(FONT_ALIASES).find(k => FONT_ALIASES[k] === slug && k.replace(/ /g, '-') === slug);
  const html = await injectDeterministicFontFaces(`<html><head><style>p{font-family:"${name}"}</style></head><body>${many}</body></html>`, { logger: { info() {}, warn: console.warn } });
  let css = html.match(/<style data-hyperframes-deterministic-fonts[^>]*>([\s\S]*?)<\/style>/)[1], n = 0; const seen = new Map();
  fs.mkdirSync(path.join(out, slug), { recursive: true });
  css = css.replace(/data:font\/[\w-]+;base64,([A-Za-z0-9+/=]+)/g, (_, b) => {
    const h = createHash('sha1').update(b).digest('hex'); if (!seen.has(h)) { seen.set(h, `${n++}.woff2`); fs.writeFileSync(path.join(out, slug, seen.get(h)), Buffer.from(b, 'base64')); } return seen.get(h);
  }).replace(/font-family: "[^"]*"/g, 'font-family: "$NAME"').replace(/\n+ */g, ' ');
  fs.writeFileSync(path.join(out, slug, 'faces.css'), css.trim() + '\n'); console.log(slug, seen.size, 'files');
}
fs.writeFileSync(path.join(out, 'names.json'), JSON.stringify(FONT_ALIASES) + '\n');
