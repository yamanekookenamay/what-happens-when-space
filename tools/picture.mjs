// Makes the card picture of a question from its own animation: pictures/<question>.webp, 600x360, without the words.
//   node tools/picture.mjs black-holes 70 cube-earth 28
// The number is where the slider stands, in percent. Needs Node and Playwright with Chromium.
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');

const site = path.join(import.meta.dirname, '..'), args = process.argv.slice(2);
if (!args.length || args.length % 2) throw new Error('Usage: node tools/picture.mjs <question> <percent> [<question> <percent> ...]');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 600, height: 360 }, reducedMotion: 'reduce' });
page.on('pageerror', e => { throw e; });
for (let i = 0; i < args.length; i += 2) {
  await page.goto(pathToFileURL(path.join(site, 'questions', args[i] + '.html')).href, { waitUntil: 'domcontentloaded' });
  await page.evaluate(percent => {
    const svg = document.querySelector('.pic svg'), slider = document.querySelector('.pic input[type=range]');
    slider.value = +slider.min + (slider.max - slider.min) * percent / 100;
    slider.dispatchEvent(new Event('input'));
    document.body.replaceChildren(svg);
    document.head.insertAdjacentHTML('beforeend', '<style>body{background:var(--deep)}svg text{display:none}</style>');
  }, +args[i + 1]);
  const png = (await page.screenshot()).toString('base64');
  const webp = await page.evaluate(async png => {
    const image = new Image(), canvas = document.createElement('canvas');
    image.src = 'data:image/png;base64,' + png;
    await image.decode();
    canvas.width = 600; canvas.height = 360;
    canvas.getContext('2d').drawImage(image, 0, 0);
    return canvas.toDataURL('image/webp', .85).split(',')[1];
  }, png);
  fs.writeFileSync(path.join(site, 'pictures', args[i] + '.webp'), Buffer.from(webp, 'base64'));
}
await browser.close();
