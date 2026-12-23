// Contraste real do texto sobre a textura da mesa, que o axe marca como "incompleto".
// Apaga o texto, fotografa o fundo e compara a cor de cada texto com os pixels da própria caixa.
// Uso: node qa/contraste-textura.mjs   (precisa do dist/ construído)
import { spawn } from 'node:child_process';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const PORTA = '4398';
const ROTAS = ['/', '/projetos', '/projetos/inscricao-encontros', '/plataforma', '/sobre', '/rota-inexistente'];
const canal = (c) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4);
const lum = (r, g, b) => 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(b);
const razao = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

const servidor = spawn(process.execPath, ['tests/e2e/servidor.mjs'], { env: { ...process.env, PORT: PORTA } });
await new Promise((ok) => servidor.stdout.once('data', ok));
const browser = await chromium.launch();
const linhas = [];
try {
  await Promise.all(
    ['escuro', 'claro'].flatMap((tema) =>
      [375, 1440].map(async (largura) => {
        const ctx = await browser.newContext({
          baseURL: `http://127.0.0.1:${PORTA}`,
          viewport: { width: largura, height: 900 },
          reducedMotion: 'reduce',
          bypassCSP: true,
        });
        await ctx.addInitScript((t) => localStorage.setItem('tema', t), tema);
        const page = await ctx.newPage();
        for (const rota of ROTAS) {
          await page.goto(rota, { waitUntil: 'networkidle' });
          const textos = await page.evaluate(() => {
            const out = [];
            for (const el of document.querySelectorAll('body *')) {
              if (el.closest('.carta, dialog, [inert], svg, [aria-hidden="true"], .sr-only, .pular, picture')) continue;
              if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
              // só a caixa das letras: a do elemento incluiria bordas e cantos
              const faixa = document.createRange();
              faixa.selectNodeContents(el);
              const r = faixa.getBoundingClientRect();
              const cs = getComputedStyle(el);
              if (r.width < 4 || r.height < 4 || cs.visibility === 'hidden') continue;
              const px = parseFloat(cs.fontSize);
              out.push({
                texto: el.textContent.trim().replace(/\s+/g, ' ').slice(0, 40),
                cor: cs.color.match(/[\d.]+/g).map(Number),
                grande: px >= 24 || (px >= 18.66 && Number(cs.fontWeight) >= 700),
                x: r.x + scrollX,
                y: r.y + scrollY,
                w: r.width,
                h: r.height,
              });
            }
            return out;
          });
          await page.addStyleTag({
            content:
              '*{color:transparent!important;border-color:transparent!important;text-decoration-color:transparent!important}',
          });
          const { data, info } = await sharp(await page.screenshot({ fullPage: true }), { limitInputPixels: false })
            .removeAlpha()
            .raw()
            .toBuffer({ resolveWithObject: true });
          for (const t of textos) {
            const frente = lum(...t.cor.slice(0, 3));
            const rs = [];
            for (let y = Math.max(0, Math.ceil(t.y)); y < Math.min(info.height, t.y + t.h); y += 2)
              for (let x = Math.max(0, Math.ceil(t.x)); x < Math.min(info.width, t.x + t.w); x += 2) {
                const i = (y * info.width + x) * 3;
                rs.push(razao(frente, lum(data[i], data[i + 1], data[i + 2])));
              }
            if (!rs.length) continue;
            rs.sort((a, b) => a - b);
            // 1% dos pixels mais desfavoráveis: um grão isolado da textura não define a leitura
            linhas.push({
              tema,
              largura,
              rota,
              ...t,
              pior: rs[Math.floor(rs.length * 0.01)],
              meio: rs[rs.length >> 1],
            });
          }
        }
        await ctx.close();
      }),
    ),
  );
} finally {
  await browser.close();
  servidor.kill();
}
for (const tema of ['escuro', 'claro'])
  for (const grande of [false, true]) {
    const g = linhas.filter((l) => l.tema === tema && l.grande === grande).sort((a, b) => a.pior - b.pior);
    const min = grande ? 3 : 4.5;
    console.log(
      `${tema}, ${grande ? 'texto grande' : 'texto normal'}: ${g.length} textos, abaixo de ${min}: ${g.filter((l) => l.pior < min).length}`,
    );
    for (const l of g.slice(0, 8))
      console.log(`  ${l.pior.toFixed(2)} (mediana ${l.meio.toFixed(2)}) ${l.largura}px ${l.rota} "${l.texto}"`);
  }
