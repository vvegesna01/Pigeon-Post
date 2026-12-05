/** Renders every template, then screenshots each at 375px and 600px -> artifacts/screenshots/<id>-<w>.png
 *  Requires: npx playwright install chromium */
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { THEMES } from '../lib/themes';
import { renderLetter } from '../lib/render';
import { fixture } from '../tests/fixtures/entries';

async function main() {
  const root = path.join(process.cwd(), 'artifacts');
  const htmlDir = path.join(root, 'html');
  const shotDir = path.join(root, 'screenshots');
  fs.mkdirSync(htmlDir, { recursive: true });
  fs.mkdirSync(shotDir, { recursive: true });
  const browser = await chromium.launch();
  for (const t of THEMES) {
    const file = path.join(htmlDir, `${t.id}.html`);
    fs.writeFileSync(file, (await renderLetter(fixture(t.id))).html);
    for (const width of [375, 600]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      await page.goto('file://' + file);
      await page.screenshot({ path: path.join(shotDir, `${t.id}-${width}.png`), fullPage: true });
      await page.close();
    }
    console.log('shot', t.id);
  }
  await browser.close();
}
main();
