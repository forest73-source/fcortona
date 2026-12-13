// Fotografa le pagine del sito (formato telefono) per metterle nei reel.
// Uso, dalla cartella principale del repository:
//   python3 -m http.server 8765 &      (serve il sito in locale)
//   node video/modelli/cattura-sito.js  (salva le schermate in video/modelli/schermate/)
// "?natale" accende il tema di Natale in qualsiasi giorno; toglilo per il sito normale.
const { chromium } = require('playwright');
const path = require('path'); const fs = require('fs');
const OUT = path.join(__dirname, 'schermate'); fs.mkdirSync(OUT, { recursive: true });
const BASE = 'http://localhost:8765/', TEMA = '?natale';
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 430, height: 765 }, deviceScaleFactor: 2.512 }); // 1080×1922
  const shot = n => p.screenshot({ path: path.join(OUT, n + '.jpg'), type: 'jpeg', quality: 88 });
  const hideCard = () => p.evaluate(() => { const c = document.querySelector('.xm-card'); if (c) c.style.display = 'none'; });
  const go = async u => { await p.goto(BASE + u, { waitUntil: 'networkidle' }); await p.waitForTimeout(2000); await hideCard(); };
  const top = sel => p.evaluate(s => document.querySelector(s).getBoundingClientRect().top + scrollY, sel);
  const scroll = async y => { await p.evaluate(y => window.scrollTo(0, y), y); await p.waitForTimeout(1300); };

  // Dopo di Noi
  await go('opere.html' + TEMA);
  await scroll((await top('#dopo-di-noi')) - 70); await shot('sezione');
  const g = await top('#dopo-di-noi .works'); await scroll(g - 80); await shot('griglia1');
  await p.click('#dopo-di-noi .works li:nth-child(1) button.work'); await p.waitForTimeout(1500); await shot('scheda1');
  await p.keyboard.press('Escape'); await p.waitForTimeout(600);
  await p.click('#dopo-di-noi .works li:nth-child(2) button.work'); await p.waitForTimeout(1500); await shot('scheda2');
  await p.keyboard.press('Escape'); await p.waitForTimeout(600);
  // Innocence I
  await scroll((await top('#innocence-1')) - 70); await shot('innocence-sezione');
  await scroll((await top('#innocence-1 .works')) - 80); await shot('innocence-griglia');
  // Contatti con il messaggio già scritto per un'opera
  await go('contatti.html' + (TEMA ? TEMA + '&' : '?') + 'opera=Luna%20piena#contact-form');
  await scroll((await top('#contact-form, form')) - 90); await shot('contatti-msg');
  // Home: giorno e notte
  await go('index.html' + TEMA); await shot('home-top');
  for (const bt of await p.$$('button')) {
    const t = (await bt.innerText()).trim().toLowerCase();
    if (t === 'di giorno') { await bt.click(); await p.waitForTimeout(1800); await shot('home-giorno'); }
  }
  for (const bt of await p.$$('button')) {
    const t = (await bt.innerText()).trim().toLowerCase();
    if (t === 'di notte') { await bt.click(); await p.waitForTimeout(1800); await shot('home-notte'); }
  }
  await b.close();
  console.log('Schermate salvate in', OUT);
})();
