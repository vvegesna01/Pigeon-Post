/** Renders every template to artifacts/html/<id>.html (data-URI version) and <id>.cid.html (as Gmail receives it). */
import fs from 'node:fs';
import path from 'node:path';
import { THEMES } from '../lib/themes';
import { renderLetter, byteLength } from '../lib/render';
import { extractCidImages } from '../lib/mime';
import { fixture } from '../tests/fixtures/entries';

async function main() {
  const dir = path.join(process.cwd(), 'artifacts', 'html');
  fs.mkdirSync(dir, { recursive: true });
  for (const t of THEMES) {
    const { html } = await renderLetter(fixture(t.id));
    fs.writeFileSync(path.join(dir, `${t.id}.html`), html);
    const cid = extractCidImages(html).html;
    fs.writeFileSync(path.join(dir, `${t.id}.cid.html`), cid);
    console.log(t.id.padEnd(12), `${(byteLength(cid) / 1024).toFixed(1)}KB (cid)`);
  }
}
main();
