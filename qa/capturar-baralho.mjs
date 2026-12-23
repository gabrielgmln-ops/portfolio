// Capturas do site para o refinamento visual, em WebP. Precisa do dist/ construído.
// Uso: node qa/capturar-baralho.mjs [número do ciclo]   →  qa/baralho/ciclo-N/<página>-<largura>-<tema>.webp
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const SAIDA = `qa/baralho/ciclo-${process.argv[2] ?? 1}`;
const PORTA = '4397';
const PAGINAS = {
  home: '/',
  projetos: '/projetos',
  inscricao: '/projetos/inscricao-encontros',
  ledger: '/projetos/ledger-api',
  plataforma: '/plataforma',
  sobre: '/sobre',
  404: '/rota-inexistente',
};
mkdirSync(SAIDA, { recursive: true });

const gravar = (png, nome) =>
  sharp(png, { limitInputPixels: false }).webp({ quality: 30, effort: 6 }).toFile(`${SAIDA}/${nome}.webp`);
const servidor = spawn(process.execPath, ['tests/e2e/servidor.mjs'], { env: { ...process.env, PORT: PORTA } });
await new Promise((ok) => servidor.stdout.once('data', ok));
const browser = await chromium.launch();
/** As costas só aparecem na distribuição: primeira visita, com movimento, no quadro em que o monte está na mesa. */
async function distribuicao(largura, tema) {
  const ctx = await browser.newContext({
    baseURL: `http://127.0.0.1:${PORTA}`,
    viewport: { width: largura, height: 900 },
    reducedMotion: 'no-preference',
  });
  await ctx.addInitScript((t) => localStorage.setItem('tema', t), tema);
  const page = await ctx.newPage();
  await page.goto('/', { waitUntil: 'commit' });
  await page.waitForFunction(() => {
    const m = document.querySelector('.leque__monte');
    if (!m || getComputedStyle(m).display === 'none') return false;
    for (const a of document.getAnimations()) a.pause(); // congela o quadro
    return true;
  });
  await page.evaluate(async () => {
    document.querySelector('.intro')?.remove(); // a cortina ainda estaria na frente
    await Promise.all([...document.querySelectorAll('.leque img')].map((i) => i.decode().catch(() => undefined)));
  });
  await page.locator('[data-leque]').scrollIntoViewIfNeeded();
  await gravar(await page.screenshot(), `distribuicao-${largura}-${tema}`);
  await ctx.close();
}
try {
  const casos = [375, 768, 1440].flatMap((largura) => ['escuro', 'claro'].map((tema) => ({ largura, tema })));
  await Promise.all(
    casos.map(async ({ largura, tema }) => {
      const ctx = await browser.newContext({
        baseURL: `http://127.0.0.1:${PORTA}`,
        viewport: { width: largura, height: 900 },
        reducedMotion: 'reduce',
      });
      await ctx.addInitScript((t) => localStorage.setItem('tema', t), tema);
      const page = await ctx.newPage();
      for (const [nome, rota] of Object.entries(PAGINAS)) {
        await page.goto(rota, { waitUntil: 'networkidle' });
        // carrega as imagens lazy antes da captura
        await page.evaluate(async () => {
          for (const i of document.images) i.loading = 'eager';
          await Promise.all([...document.images].map((i) => i.decode().catch(() => undefined)));
        });
        await gravar(await page.screenshot({ fullPage: true }), `${nome}-${largura}-${tema}`);
      }
      await page.goto('/', { waitUntil: 'networkidle' });
      await page.locator('[data-leque] [data-slug="ledger-api"] .carta__virar').click();
      await gravar(await page.locator('#topo').screenshot(), `leque-virado-${largura}-${tema}`);
      await page.evaluate(() => {
        for (const b of document.querySelectorAll('#espadas .carta__virar')) b.click();
      });
      await gravar(await page.locator('#espadas').screenshot(), `versos-${largura}-${tema}`);
      await page.locator('#contato .carta__virar').click();
      await gravar(await page.screenshot(), `dialogo-${largura}-${tema}`);
      await ctx.close();
      await distribuicao(largura, tema);
    }),
  );
} finally {
  await browser.close();
  servidor.kill();
}
