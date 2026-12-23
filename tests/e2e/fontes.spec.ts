// A troca da fonte de reserva pela final não pode mover a página (CLS), em nenhum sistema.
import { expect, test, type Page } from '@playwright/test';

const ROTAS = ['/', '/projetos/', '/plataforma/', '/sobre/', '/projetos/ledger-api/'];
const RESERVA = /@font-face\s*\{[^}]*Reserva[^}]*\}/g;

/** Muda o CSS servido, sem tocar no dist/. */
async function comCss(page: Page, trocar: (css: string) => string): Promise<void> {
  await page.route('**/*.css', async (r) => {
    const resposta = await r.fetch();
    await r.fulfill({ response: resposta, body: trocar(await resposta.text()) });
  });
}

// Uma reserva 25% fora ainda move a home: o critério é a reserva ajustada com até 10% de erro de largura,
// bem mais do que a diferença de desenho da mesma fonte entre sistemas.
for (const erro of [0.9, 1, 1.1])
  test(`fontes atrasadas, reserva com ${Math.round(erro * 100)}% da largura: a página não salta`, async ({ page }) => {
    test.slow();
    await page.setViewportSize({ width: 412, height: 823 });
    await page.addInitScript(() => {
      sessionStorage.setItem('abertura-vista', '1');
      const w = window as unknown as { cls: number };
      w.cls = 0;
      new PerformanceObserver((l) => {
        for (const e of l.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[])
          if (!e.hadRecentInput) w.cls += e.value;
      }).observe({ type: 'layout-shift', buffered: true });
    });
    let trocadas = 0;
    await comCss(page, (css) =>
      css.replace(RESERVA, (f) =>
        f.replace(/size-adjust:\s*([\d.]+)%/, (_, n: string) => {
          trocadas++;
          return `size-adjust:${Number(n) * erro}%`;
        }),
      ),
    );
    await page.route('**/*.woff2', async (r) => {
      await new Promise((ok) => setTimeout(ok, 700));
      await r.continue();
    });
    const cls: Record<string, number> = {};
    for (const rota of ROTAS) {
      await page.goto(rota, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(300);
      cls[rota] = await page.evaluate(() => (window as unknown as { cls: number }).cls);
    }
    expect(trocadas).toBeGreaterThan(0);
    expect(
      Object.entries(cls).filter(([, v]) => v >= 0.1),
      JSON.stringify(cls),
    ).toEqual([]);
  });

test('este sistema encontra uma reserva com a largura da fonte final', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const razoes = await page.evaluate(async () => {
    await document.fonts.ready;
    const raiz = getComputedStyle(document.documentElement);
    const largura = (familias: string, estilo: string): number => {
      const s = document.createElement('span');
      s.textContent = 'Construo sistemas financeiros e mostro, com números, que eles funcionam. Toda carta na mesa.';
      s.style.font = `${estilo} 100px ${familias}`;
      s.style.whiteSpace = 'nowrap';
      s.style.position = 'absolute';
      document.body.append(s);
      const w = s.getBoundingClientRect().width;
      s.remove();
      return w;
    };
    const saida: Record<string, number> = {};
    for (const [token, estilos] of [
      ['--serifa', ['600', '800', 'italic 600']],
      ['--sans', ['400', '600']],
      ['--mono', ['500']],
    ] as const) {
      const familias = raiz.getPropertyValue(token).trim();
      const [final = '', ...reservas] = familias.split(',');
      for (const e of estilos) {
        await document.fonts.load(`${e} 100px ${final}`);
        saida[`${token} ${e}`] = largura(reservas.join(','), e) / largura(familias, e);
      }
    }
    return saida;
  });
  expect(
    Object.entries(razoes).filter(([, r]) => Math.abs(r - 1) > 0.03),
    JSON.stringify(razoes),
  ).toEqual([]);
});
