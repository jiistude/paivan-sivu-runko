/* Päivän sivun tulostettava PDF.
 *
 * Rakentaa tulosteen itse: sivulla ei ole tulostusfunktioita, koska iPadin
 * kotivalikkoon tallennetussa webapissa ei ole Safarin jakovalikkoa eikä
 * tulostusta. Fontit upotetaan base64:nä, koska Google Fonts ei ole
 * saatavilla ajoympäristössä.
 *
 * Ajo:  node tee_pdf.mjs paivansivu.html 21.12.2026 [ulostulohakemisto]
 */
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const TAALLA = path.dirname(fileURLToPath(import.meta.url));

const SIVU = process.argv[2];
const PVM  = process.argv[3];
const ULOS = process.argv[4] || process.cwd();
if (!SIVU || !PVM) {
  console.error('Ajo: node tee_pdf.mjs <paivansivu.html> <21.12.2026> [ulostulohakemisto]');
  process.exit(1);
}

const LEVEYS = 695;   /* A4:n tekstialue, 184 mm @ 96 dpi */
const FONTIT = [
  ['IBM Plex Sans', 400, 'ibm-plex-sans-latin-400-normal.woff2'],
  ['IBM Plex Sans', 500, 'ibm-plex-sans-latin-500-normal.woff2'],
  ['IBM Plex Sans', 600, 'ibm-plex-sans-latin-600-normal.woff2'],
  ['IBM Plex Mono', 400, 'ibm-plex-mono-latin-400-normal.woff2'],
  ['IBM Plex Mono', 500, 'ibm-plex-mono-latin-500-normal.woff2'],
  ['IBM Plex Mono', 600, 'ibm-plex-mono-latin-600-normal.woff2'],
  ['Source Serif 4', 600, 'source-serif-4-latin-600-normal.woff2']
];
const css = FONTIT.map(([perhe, paino, tiedosto]) => {
  const b64 = fs.readFileSync(path.join(TAALLA, 'fontit', tiedosto)).toString('base64');
  return `@font-face{font-family:"${perhe}";font-style:normal;font-weight:${paino};`
       + `font-display:block;src:url(data:font/woff2;base64,${b64}) format("woff2");}`;
}).join('\n');

const selain = await chromium.launch();
/* Ikkunan on oltava selvästi tavoiteleveyttä leveämpi: silmukka kasvattaa .wrap-leveyttä,
   eikä se voi ylittää ikkunaa. Liian kapea ikkuna antaa kutistuneet asteikkotekstit. */
const sivu = await selain.newPage({ viewport: { width: 1200, height: 1400 } });
await sivu.goto('file://' + path.resolve(SIVU), { waitUntil: 'load' });

await sivu.evaluate(() => {
  document.querySelectorAll('link[href*="fonts.googleapis"],link[href*="fonts.gstatic"]')
          .forEach(e => e.remove());
});
await sivu.addStyleTag({ content: css });

/* Leveys asetetaan VAIN ruutumedialle, jottei tulostus-CSS:n .wrap{max-width:none;padding:0}
   mene rikki. Kaavio piirretään uudelleen resize-tapahtumasta. */
await sivu.addStyleTag({ content: '@media screen{.wrap{max-width:none!important}}' });
let wrap = LEVEYS + 128;
for (let i = 0; i < 40; i++) {
  await sivu.evaluate(w => { document.querySelector('.wrap').style.width = w + 'px'; }, wrap);
  await sivu.evaluate(() => window.dispatchEvent(new Event('resize')));
  await sivu.waitForTimeout(220);
  const leveys = await sivu.evaluate(() => document.querySelector('.kaavio').clientWidth);
  if (leveys === LEVEYS) break;
  wrap += (LEVEYS - leveys);
}
await sivu.evaluate(() => window.dispatchEvent(new Event('resize')));
await sivu.waitForTimeout(400);

const vb = await sivu.evaluate(() => document.querySelector('.kaavio svg').getAttribute('viewBox'));
console.log('viewBox:', vb, vb === `0 0 ${LEVEYS} 300` ? '(oikein)' : '(!! odotettiin 0 0 695 300)');

await sivu.evaluate(() => document.fonts.ready);
const tiedosto = path.join(ULOS, `Paivan-sivu-${PVM}.pdf`);
await sivu.pdf({ path: tiedosto, format: 'A4', printBackground: true, preferCSSPageSize: true });
await selain.close();
console.log('valmis:', tiedosto);
