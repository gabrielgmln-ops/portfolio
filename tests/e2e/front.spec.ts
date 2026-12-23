// QA geral do front-end: tema, teclado, redução de movimento e axe. O baralho está em baralho.spec.ts.
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { rotasDoDist } from './rotas';

const rotas = rotasDoDist();

async function definirTema(page: Page, tema: 'claro' | 'escuro'): Promise<void> {
  await page.addInitScript((t) => localStorage.setItem('tema', t), tema);
}

test.use({ colorScheme: 'dark' });

test('alternância de tema troca data-tema, aria-pressed e persiste', async ({ page }) => {
  await page.goto('/');
  const botao = page.locator('[data-tema-botao]');
  await expect(botao).toHaveAttribute('aria-pressed', 'false');
  await botao.click();
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'claro');
  await expect(botao).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'claro');
  await expect(botao).toHaveAttribute('aria-pressed', 'true');
  await botao.click();
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'escuro');
  await expect(botao).toHaveAttribute('aria-pressed', 'false');
});

test('Tab percorre a home com foco sempre visível (anel de 2 px)', async ({ page }) => {
  await page.goto('/');
  const semAnel: string[] = [];
  let passos = 0;
  for (; passos < 60; passos++) {
    await page.keyboard.press('Tab');
    const info = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const cs = getComputedStyle(el);
      return {
        id: `${el.tagName.toLowerCase()} ${el.getAttribute('href') ?? el.textContent?.trim().slice(0, 30)}`,
        anel: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2,
        fim: el.closest('footer') !== null && !el.nextElementSibling && !el.parentElement?.nextElementSibling,
      };
    });
    if (!info) break;
    if (!info.anel) semAnel.push(info.id);
  }
  expect(passos).toBeGreaterThan(8);
  expect(semAnel).toEqual([]);
});

test('a primeira parada do Tab é o link "pular para o conteúdo"', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.locator(':focus')).toHaveText('Pular para o conteúdo');
});

test.describe('redução de movimento', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });
  for (const rota of rotas) {
    test(`${rota}: nenhum elemento termina com opacity < 1 e nada anima`, async ({ page }) => {
      await page.goto(rota, { waitUntil: 'networkidle' });
      await page.evaluate(async () => {
        window.scrollTo(0, document.body.scrollHeight);
        await new Promise((r) => setTimeout(r, 300));
        window.scrollTo(0, 0);
        await new Promise((r) => setTimeout(r, 300));
      });
      const r = await page.evaluate(() => {
        const translucidos = [...document.querySelectorAll('body *')]
          .filter((el) => parseFloat(getComputedStyle(el).opacity) < 1)
          .map((el) => el.tagName + '.' + el.className);
        return { translucidos, animacoes: document.getAnimations().length };
      });
      expect(r.translucidos).toEqual([]);
      expect(r.animacoes).toBe(0);
    });
  }
});

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

for (const tema of ['escuro', 'claro'] as const) {
  test.describe(`axe, tema ${tema}`, () => {
    // bypassCSP: o axe é injetado como script inline; a CSP do site é testada em site.spec.ts.
    test.use({ bypassCSP: true, contextOptions: { reducedMotion: 'reduce' } });
    const violacoes = async (page: Page): Promise<string[]> => {
      const r = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      return r.violations.map((v) => `[${v.impact}] ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
    };
    for (const rota of [...rotas, '/rota-inexistente'])
      test(`${rota}, com as cartas de frente e de verso`, async ({ page }) => {
        await definirTema(page, tema);
        await page.goto(rota, { waitUntil: 'networkidle' });
        expect(await violacoes(page)).toEqual([]);
        const viradas = await page.evaluate(() => {
          const b = document.querySelectorAll<HTMLElement>('.carta__virar[aria-pressed]');
          b.forEach((x) => x.click());
          return b.length;
        });
        if (viradas) expect(await violacoes(page)).toEqual([]);
      });
    test('tela ampliada', async ({ page }) => {
      await definirTema(page, tema);
      await page.goto('/projetos/inscricao-encontros', { waitUntil: 'networkidle' });
      await page.locator('[data-amplia]').first().click();
      await expect(page.locator('dialog[open]')).toBeVisible();
      expect(await violacoes(page)).toEqual([]);
    });
    test('diálogo do Coringa e menu abertos', async ({ page }) => {
      await definirTema(page, tema);
      await page.goto('/', { waitUntil: 'networkidle' });
      await page.locator('#contato .carta__virar').click();
      await expect(page.locator('dialog[open]')).toBeVisible();
      expect(await violacoes(page)).toEqual([]);
      await page.keyboard.press('Escape');
      await page.evaluate(() => window.scrollTo(0, innerHeight));
      await page.locator('[data-menu-botao]').click();
      expect(await violacoes(page)).toEqual([]);
    });
  });
}
