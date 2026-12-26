// bundle.mjs <project dir> <out.html>: the page as HyperFrames itself assembles it, for the judge.
import fs from 'node:fs';
const [dir, out] = process.argv.slice(2);
const { bundleToSingleHtml } = await import(process.env.HF + '/hyperframes/dist/compiler-RPKFSGM7.js');
const html = await bundleToSingleHtml(dir);
fs.writeFileSync(out, html.replace(/<head[^>]*>/i, m => `${m}<base href="file://${dir}/">`));
