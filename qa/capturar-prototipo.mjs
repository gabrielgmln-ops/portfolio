// Capturas do protótipo aprovado, para comparar com o site.
// Uso: node qa/capturar-prototipo.mjs <caminho do portfolio-v8-baralho.html>
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';

const html = process.argv[2];
if (!html) throw new Error('informe o caminho do protótipo');
const SAIDA = 'qa/baralho/prototipo';
mkdirSync(SAIDA, { recursive: true });
const gravar = (png, nome) => sharp(png).webp({ quality: 80 }).toFile(`${SAIDA}/${nome}.webp`);
const browser = await chromium.launch();
await Promise.all(
  [375, 768, 1440].map(async (largura) => {
    const page = await browser.newPage({ viewport: { width: largura, height: 900 }, reducedMotion: 'reduce' });
    await page.goto(pathToFileURL(html).href, { waitUntil: 'networkidle' });
    await gravar(await page.screenshot({ fullPage: true }), `home-${largura}`);
    await page.locator('#ace .card').click();
    await gravar(await page.locator('#ace .card').screenshot(), `verso-${largura}`);
  }),
);
await browser.close();
