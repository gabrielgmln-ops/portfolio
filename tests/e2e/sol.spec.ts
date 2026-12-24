// O Sol (XIX): carta e página do Sistema de Inscrição para Encontros, com as telas ampliáveis.
import { expect, test } from '@playwright/test';

const PAGINA = '/projetos/inscricao-encontros';

test('home: O Sol aparece no grupo Pessoas e comunidade e leva à página', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const grupo = page.locator('[data-grupo="grupo-comunidade"]');
  await expect(grupo.getByRole('heading', { name: 'Pessoas e comunidade' })).toBeAttached();
  const link = grupo.locator('.indice a');
  await expect(link).toHaveCount(1);
  await expect(link).toHaveAttribute('href', PAGINA);
  await expect(link.locator('.n')).toHaveText('XIX');
});

test('projeto: capa com a arte, telas e aviso de código privado', async ({ page }) => {
  await page.goto(PAGINA, { waitUntil: 'networkidle' });
  await expect(page.locator('.proj__capa img')).toHaveAttribute('alt', /^Carta XIX, O Sol: /);
  await expect(page.locator('[data-amplia]')).toHaveCount(7);
  await expect(page.getByText('Código privado: o sistema trata dados pessoais.')).toBeVisible();
});

test('tela ampliada: abre, fecha com Esc e devolve o foco', async ({ page }) => {
  await page.goto(PAGINA, { waitUntil: 'networkidle' });
  const botao = page.locator('[data-amplia]').first();
  await botao.click();
  const dialogo = page.locator('[data-ampliador]');
  await expect(dialogo).toBeVisible();
  await expect(dialogo.locator('img')).toHaveAttribute('alt', /.+/);
  await page.keyboard.press('Escape');
  await expect(dialogo).toBeHidden();
  await expect(botao).toBeFocused();
});
