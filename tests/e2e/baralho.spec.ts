// QA do v8 "Baralho": cartas, leque, diálogo do Coringa, abertura, movimento, sem JS e privacidade.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { rotasDoDist } from './rotas';

const rotas = rotasDoDist();
// O domínio vem de SITE_URL: sem ele, o build omite sitemap e canonical de propósito.
const COM_DOMINIO = existsSync('dist/sitemap-0.xml');
const CARTAS: Record<string, [naipe: string, valor: string]> = {
  'ledger-api': ['espadas', 'A'],
  'gateway-seguranca': ['espadas', 'K'],
  'pix-simulado': ['espadas', 'Q'],
  'motor-antifraude': ['espadas', 'J'],
  'devsecops-siem': ['espadas', '10'],
  'operacao-cofre': ['espadas', '9'],
  'robo-fechamento': ['espadas', '8'],
  'rastreador-importacao': ['ouros', 'K'],
  landed: ['ouros', 'Q'],
  'despachante-digital': ['ouros', 'J'],
  'monitor-cambio': ['ouros', '10'],
  'inscricao-encontros': ['copas', 'A'],
};

/** Nome do arquivo da arte, sem o hash do build: /_astro/K-ouros.abc_123.webp → K-ouros */
const arteDaCarta = (carta: Locator): Promise<string> =>
  carta.locator('.carta__arte img').evaluate((i) => (i as HTMLImageElement).src.replace(/^.*\/([^/.]+)\..*$/, '$1'));

function vigiar(page: Page): string[] {
  const erros: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') erros.push(m.text());
  });
  page.on('pageerror', (e) => erros.push(e.message));
  return erros;
}

/** Abre a rota como quem já viu a abertura (a M0 tem os próprios testes). */
async function abrir(page: Page, rota = '/'): Promise<void> {
  await page.addInitScript(() => sessionStorage.setItem('abertura-vista', '1'));
  await page.goto(rota, { waitUntil: 'networkidle' });
}

async function conferirFace(carta: Locator, virada: boolean): Promise<void> {
  await expect(carta.locator('.carta__virar')).toHaveAttribute('aria-pressed', String(virada));
  const inert = (s: string): Promise<boolean> => carta.locator(s).evaluate((el) => (el as HTMLElement).inert);
  expect(await inert('.carta__frente')).toBe(virada);
  expect(await inert('.carta__verso')).toBe(!virada);
}

const estouro = (page: Page): Promise<number> =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test.describe('HTML construído', () => {
  test('nenhum estilo ou script inline em dist', () => {
    const achados: string[] = [];
    for (const f of (readdirSync('dist', { recursive: true }) as string[]).filter((x) => x.endsWith('.html'))) {
      const html = readFileSync(`dist/${f}`, 'utf8');
      if (/\sstyle\s*=/i.test(html)) achados.push(`${f}: atributo style`);
      if (/<style[\s>]/i.test(html)) achados.push(`${f}: <style>`);
      if (/\son[a-z]+\s*=\s*["']/i.test(html)) achados.push(`${f}: atributo on…`);
      for (const [, attrs = ''] of html.matchAll(/<script([^>]*)>/gi))
        if (!/\ssrc=/.test(attrs) && !/ld\+json/.test(attrs)) achados.push(`${f}: <script${attrs}>`);
    }
    expect(achados).toEqual([]);
  });

  for (const rota of rotas)
    test(`${rota}: um h1, título, descrição e canonical`, async ({ page }) => {
      await page.goto(rota);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page).toHaveTitle(/\S/);
      expect(await page.locator('meta[name="description"]').getAttribute('content')).toMatch(/\S/);
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(COM_DOMINIO ? 1 : 0);
    });

  test('sitemap lista as rotas públicas', async ({ request }) => {
    test.skip(!COM_DOMINIO, 'build sem SITE_URL não tem sitemap');
    const mapa = await (await request.get('/sitemap-0.xml')).text();
    for (const r of rotas.filter((x) => !x.startsWith('/_kit'))) expect(mapa).toContain(`${r.replace(/\/$/, '')}<`);
    expect(mapa).not.toContain('_kit');
  });

  test('cada projeto tem imagem OG', async ({ page, request }) => {
    for (const slug of [...Object.keys(CARTAS), 'portfolio', 'home']) {
      const og = await request.get(`/og/${slug}.png`);
      expect([slug, og.status(), og.headers()['content-type']]).toEqual([slug, 200, 'image/png']);
    }
    await page.goto('/projetos/inscricao-encontros');
    expect(await page.locator('meta[property="og:image"]').getAttribute('content')).toContain(
      '/og/inscricao-encontros.png',
    );
    for (const rota of ['/', '/sobre']) {
      await page.goto(rota);
      expect(await page.locator('meta[property="og:image"]').getAttribute('content')).toContain('/og/home.png');
    }
  });

  test('plataforma: a ligação Ledger → Antifraude aparece como planejada, no desenho e na lista', async ({ page }) => {
    await page.goto('/plataforma');
    const d = page.locator('.diagrama');
    const planejado = 'ligar os dois é o próximo passo';
    await expect(d.locator('svg desc')).toContainText(planejado);
    await expect(d.locator('li', { hasText: planejado })).toHaveCount(1);
    await expect(d.locator('svg text', { hasText: '(planejado)' })).toHaveCount(1);
    await expect(d.locator('.d-planejada')).toHaveCount(1);
    await expect(d).not.toContainText(/consome|observa tudo/);
  });
});

test.describe('virar a carta', () => {
  const alvo = '#espadas [data-slug="gateway-seguranca"]';

  test('clique na face, e o link do verso leva ao projeto', async ({ page }) => {
    await abrir(page);
    const carta = page.locator(alvo);
    await carta.scrollIntoViewIfNeeded();
    await conferirFace(carta, false);
    await carta.click({ position: { x: 100, y: 120 } });
    await conferirFace(carta, true);
    await carta.click({ position: { x: 100, y: 120 } });
    await conferirFace(carta, false);
    await carta.click({ position: { x: 100, y: 120 } });
    await page.waitForTimeout(700);
    await carta.locator('.carta__link').click();
    await page.waitForURL(/\/projetos\/gateway-seguranca\/?$/);
  });

  test('Enter e Espaço', async ({ page }) => {
    await abrir(page);
    const carta = page.locator(alvo);
    await carta.locator('.carta__virar').focus();
    await page.keyboard.press('Enter');
    await conferirFace(carta, true);
    await page.keyboard.press('Space');
    await conferirFace(carta, false);
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    await expect(carta.locator('.carta__link')).toBeFocused();
  });

  test('o botão tem nome acessível com a carta e o projeto', async ({ page }) => {
    await abrir(page);
    await expect(
      page.locator('#espadas').getByRole('button', { name: /Rei de Espadas.*Gateway de Segurança/ }),
    ).toHaveCount(1);
  });

  test('foco no link do verso volta ao botão quando a carta fecha', async ({ page }) => {
    await abrir(page);
    const leque = page.locator('[data-leque]');
    const [a, b] = [leque.locator('[data-slug="ledger-api"]'), leque.locator('[data-slug="landed"]')];
    const clicar = (c: Locator): Promise<void> =>
      c.locator('.carta__virar').evaluate((el) => (el as HTMLElement).click());
    await clicar(a);
    await a.locator('.carta__link').focus();
    await clicar(a);
    await expect(a.locator('.carta__virar')).toBeFocused();
    // fechada por outra carta do leque
    await clicar(a);
    await a.locator('.carta__link').focus();
    await clicar(b);
    await conferirFace(a, false);
    await conferirFace(b, true);
    await expect(a.locator('.carta__virar')).toBeFocused();
    await expect(leque.locator('[data-virada]')).toHaveCount(1);
  });

  test.describe('no celular', () => {
    test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });
    test('toque vira, e a carta aberta cabe no leque', async ({ page }) => {
      await abrir(page);
      const leque = page.locator('[data-leque]');
      const carta = leque.locator('[data-slug="ledger-api"]');
      await carta.tap();
      await conferirFace(carta, true);
      await page.waitForTimeout(800);
      const [l, c] = [(await leque.boundingBox())!, (await carta.boundingBox())!];
      expect(c.y).toBeGreaterThanOrEqual(l.y);
      expect(c.y + c.height).toBeLessThanOrEqual(l.y + l.height);
      expect(c.x).toBeGreaterThanOrEqual(0);
      expect(c.x + c.width).toBeLessThanOrEqual(375);
    });
  });
});

test('/projetos: as 12 cartas no naipe e no valor certos, e o Coringa à parte', async ({ page }) => {
  await abrir(page, '/projetos');
  for (const naipe of new Set(Object.values(CARTAS).map((c) => c[0]))) {
    const esperadas = Object.entries(CARTAS)
      .filter(([, c]) => c[0] === naipe)
      .map(([slug, [n, v]]) => `${slug} ${n} ${v}`);
    const vistas = await page.locator(`section[aria-labelledby="g-${naipe}"] [data-carta]`).evaluateAll((els) =>
      els.map((e) => {
        const d = (e as HTMLElement).dataset;
        return `${d['slug']} ${d['naipe']} ${d['valor']}`;
      }),
    );
    expect(vistas).toEqual(esperadas);
  }
  await expect(page.locator('.indice li')).toHaveCount(12);
  await expect(page.locator('[data-slug="portfolio"][data-naipe="coringa"]')).toHaveCount(1);
});

test('contagem do rodapé igual às cartas da página', async ({ page }) => {
  await abrir(page, '/projetos');
  const slugs = await page
    .locator('.grupo:not(.coringa) [data-carta]')
    .evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset['naipe']));
  const conta = (n: string): number => slugs.filter((x) => x === n).length;
  const texto = (await page.locator('.rod__conta').textContent())?.replace(/\s+/g, ' ') ?? '';
  expect(texto).toContain(`${slugs.length} cartas na mesa`);
  const porNaipe = await page
    .locator('.rod__naipe')
    .evaluateAll((els) => els.map((e) => Number.parseInt(e.textContent, 10)));
  expect(porNaipe).toEqual(['espadas', 'ouros', 'copas'].map(conta));
});

test('Coringa: abre o resumo do GitHub, Esc fecha e o foco volta', async ({ page }) => {
  await abrir(page);
  const botao = page.locator('#contato .carta__virar');
  await expect(botao).toHaveAttribute('aria-haspopup', 'dialog');
  await botao.focus();
  await page.keyboard.press('Enter');
  const dialogo = page.locator('dialog[data-dialogo-coringa]');
  await expect(dialogo).toBeVisible();
  await expect(dialogo.getByRole('link', { name: 'Abrir o GitHub' })).toBeVisible();
  await expect(dialogo).not.toContainText(/louco|tar[oô]|arcano/i);
  await page.keyboard.press('Escape');
  await expect(dialogo).toBeHidden();
  await expect(botao).toBeFocused();
});

test('menu: abre, foca o primeiro link, Esc fecha e devolve o foco', async ({ page }) => {
  await abrir(page);
  await page.evaluate(() => window.scrollTo(0, innerHeight * 1.5));
  const botao = page.locator('[data-menu-botao]');
  const painel = page.locator('[data-menu-painel]');
  await expect(painel).toHaveAttribute('inert', '');
  await botao.click();
  await expect(botao).toHaveAttribute('aria-expanded', 'true');
  await expect(painel.locator('a').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(botao).toBeFocused();
  await expect(painel).toHaveAttribute('inert', '');
});

test('os links do topo levam à seção certa', async ({ page }) => {
  await abrir(page);
  const hrefs = await page.locator('.cab__nav a').evaluateAll((els) => els.map((e) => e.getAttribute('href') ?? ''));
  expect(hrefs).toEqual(['#mao', '#espadas', '#ouros', '#copas', '#sobre', '#contato']);
  for (const h of hrefs) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator(`.cab__nav a[href="${h}"]`).click();
    await expect(page.locator(h)).toBeInViewport();
  }
});

test('log de transações termina em 1.000 / 1.000, com a legenda de honestidade', async ({ page }) => {
  await abrir(page);
  const log = page.locator('[data-log]').first();
  await log.scrollIntoViewIfNeeded();
  await expect(log.locator('.log__estado')).toHaveText('concluído', { timeout: 10_000 });
  await expect(log.locator('.f-proc')).toHaveText('1.000 / 1.000');
  await expect(log.locator('.f-dif')).toHaveText('R$ 0,00');
  await expect(log).toContainText('Reconstrução visual do teste');
});

test('/plataforma: diagrama com título, descrição e texto equivalente', async ({ page }) => {
  await abrir(page, '/plataforma');
  const svg = page.locator('svg[role="img"]').first();
  expect(await svg.locator('title').textContent()).toMatch(/\S/);
  expect(await svg.locator('desc').textContent()).toContain('Robô de Fechamento');
  await expect(page.locator('.diagrama__texto')).toContainText('Ás de Espadas');
});

test.describe('privacidade do sistema de inscrição', () => {
  test('sem link de código nem de demo, com os avisos', async ({ page }) => {
    await abrir(page, '/projetos/inscricao-encontros');
    const main = page.locator('main');
    await expect(main).toContainText('Código privado: o sistema trata dados pessoais');
    await expect(main).toContainText('dados fictícios');
    await expect(main).toContainText('inscrições reais ainda não');
    const externos = await main
      .locator('a[href]')
      .evaluateAll((els) =>
        els.map((e) => (e as HTMLAnchorElement).href).filter((h) => !h.startsWith(location.origin)),
      );
    expect(externos).toEqual([]);
    await expect(main.getByRole('link', { name: /^(Código|Demo)/ })).toHaveCount(0);
    await expect(main).not.toContainText(/30 dias/);
    // a arte da carta é decorativa (alt vazio); as telas do sistema precisam de descrição
    for (const img of await main.locator('img:not(.carta__arte img)').all())
      expect(await img.getAttribute('alt')).toMatch(/\S/);
  });
});

test.describe('abertura (M0 e M1)', () => {
  test('uma vez por sessão, sem bloquear cliques, e o leque termina igual ao CSS', async ({ page }) => {
    const erros = vigiar(page);
    await page.goto('/', { waitUntil: 'commit' });
    const intro = page.locator('.intro');
    await expect(intro).toBeVisible();
    const embaixo = await page.evaluate(
      () => document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest('.intro') === null,
    );
    expect(embaixo).toBe(true);
    await expect(intro).toHaveCount(0, { timeout: 3000 });
    await page.waitForFunction(() => document.getAnimations().length === 0);
    const transforms = (): Promise<string[]> =>
      page.locator('.leque__slot').evaluateAll((els) => els.map((e) => getComputedStyle(e).transform));
    const depois = await transforms();
    await expect(page.locator('.leque__monte')).toBeHidden();
    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.locator('.intro')).toHaveCount(0);
    expect(await transforms()).toEqual(depois);
    expect(erros).toEqual([]);
  });
});

test.describe('movimento reduzido', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });
  test('sem abertura, e a face troca na hora', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page.locator('html')).not.toHaveClass(/js-motion/);
    await expect(page.locator('.intro')).toBeHidden();
    const r = await page.locator('#espadas [data-slug="pix-simulado"]').evaluate((c) => {
      c.querySelector<HTMLElement>('.carta__virar')?.click();
      const giro = c.querySelector('.carta__giro')!;
      return { matriz: getComputedStyle(giro).transform, animacoes: document.getAnimations().length };
    });
    expect(r.animacoes).toBe(0);
    expect(r.matriz).toMatch(/^matrix3d\(-1,/);
  });
});

test.describe('sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('a prova, o estudo de caso e a navegação aparecem', async ({ page }) => {
    await page.goto('/');
    const carta = page.locator('#espadas [data-slug="gateway-seguranca"]');
    await expect(carta.locator('.carta__semjs')).toContainText('25/25');
    await expect(carta.locator('.carta__semjs a')).toBeVisible();
    await expect(page.locator('.intro')).toBeHidden();
    await expect(page.locator('.cab__nav a').first()).toBeVisible();
  });
});

test.describe('largura', () => {
  for (const largura of [320, 375, 768, 1440])
    test(`${largura}px sem estouro horizontal, com o leque aberto por foco`, async ({ page }) => {
      await page.setViewportSize({ width: largura, height: 900 });
      const ruins: string[] = [];
      for (const rota of [...rotas, '/rota-inexistente']) {
        await abrir(page, rota);
        if ((await estouro(page)) > 0) ruins.push(`${rota}: ${await estouro(page)}px`);
      }
      await abrir(page);
      await page.locator('[data-leque] .carta__virar').first().focus();
      await page.keyboard.press('Tab');
      await page.waitForTimeout(700);
      if ((await estouro(page)) > 0) ruins.push(`leque aberto: ${await estouro(page)}px`);
      const cortadas = await page.locator('[data-leque] .carta__frente').evaluateAll(
        (els) =>
          els.filter((e) => {
            const r = e.getBoundingClientRect();
            return r.left < 0 || r.right > innerWidth;
          }).length,
      );
      if (cortadas) ruins.push(`leque aberto: ${cortadas} carta(s) passam da borda da tela`);
      expect(ruins).toEqual([]);
    });
});

test('View Transition da carta para a capa, sem erro, e a volta', async ({ page }) => {
  const erros = vigiar(page);
  await abrir(page);
  await page.evaluate(() => {
    const w = window as unknown as { __vt: string[] };
    w.__vt = [];
    document.addEventListener('astro:after-swap', () =>
      requestAnimationFrame(() => {
        for (const a of document.getAnimations()) {
          const alvo = (a.effect as KeyframeEffect | null)?.pseudoElement;
          if (alvo) w.__vt.push(alvo);
        }
      }),
    );
  });
  const carta = page.locator('#espadas [data-slug="pix-simulado"]');
  await carta.locator('.carta__virar').focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await page.waitForURL(/\/projetos\/pix-simulado\/?$/);
  await expect(page.locator('h1')).toHaveText('Pix Simulado');
  await expect(page.locator('[data-vt="carta-pix-simulado"]')).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { __vt: string[] }).__vt.join(' ')))
    .toContain('carta-pix-simulado');
  await page.goBack();
  await page.waitForURL(/\/$/);
  await expect(page.locator('#espadas')).toHaveCount(1);
  // depois da navegação do ClientRouter as cartas continuam virando
  const outra = page.locator('#espadas [data-slug="motor-antifraude"]');
  await outra.locator('.carta__virar').click();
  await conferirFace(outra, true);
  expect(erros).toEqual([]);
});

test('menu aberto isola a página de trás e devolve tudo ao fechar', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/projetos');
  await page.locator('[data-menu-botao]').click();
  await expect(page.locator('main')).toHaveAttribute('inert', '');
  await expect(page.locator('[data-menu-painel] a[aria-current="page"]')).toHaveText('Projetos');
  for (let i = 0; i < 25; i++) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !document.activeElement?.closest('main, .cab, body > footer'))).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(page.locator('main')).not.toHaveAttribute('inert', '');
  await expect(page.locator('[data-menu-botao]')).toBeFocused();
});

test.describe('artes e cantos', () => {
  test('cada carta mostra a arte do próprio valor e naipe', async ({ page }) => {
    await abrir(page, '/projetos');
    for (const [slug, [naipe, valor]] of Object.entries(CARTAS)) {
      const carta = page.locator(`.carta[data-slug="${slug}"]:not(.carta--mini)`).first();
      expect(await arteDaCarta(carta), slug).toBe(`${valor}-${naipe}`);
      await expect(carta.locator('.carta__arte img'), slug).toHaveAttribute('alt', '');
    }
    expect(await arteDaCarta(page.locator('.carta[data-naipe="coringa"]').first())).toBe('coringa');
  });

  test('quatro cantos nos naipes, dois no Coringa, nenhum extra na miniatura', async ({ page }) => {
    for (const rota of ['/', '/projetos', '/plataforma']) {
      await abrir(page, rota);
      const cartas = await page.locator('.carta').evaluateAll((cs) =>
        cs.map((c) => ({
          mini: c.classList.contains('carta--mini'),
          naipe: (c as HTMLElement).dataset['naipe'],
          valor: (c as HTMLElement).dataset['valor'],
          cantos: c.querySelectorAll('.carta__canto').length,
          arte: c.querySelectorAll('.carta__arte').length,
          foto: c.querySelectorAll('.retrato').length,
        })),
      );
      for (const c of cartas) {
        expect(c.cantos, JSON.stringify(c)).toBe(c.mini || c.naipe === 'coringa' ? 0 : 2);
        // a foto do Rei de Copas é a única frente grande sem arte
        expect(c.arte, JSON.stringify(c)).toBe(c.mini || c.foto ? 0 : 1);
        if (c.foto) expect(`${c.valor}-${c.naipe}`).toBe('K-copas');
      }
    }
  });

  test('na home, cada arte baixa uma vez só e com o espaço reservado', async ({ page }) => {
    const pedidos: string[] = [];
    page.on('request', (q) => {
      if (/\/_astro\/(?:\w+-(?:espadas|ouros|copas)|coringa|costas)\./.test(q.url())) pedidos.push(q.url());
    });
    await abrir(page);
    const artes = page.locator('.carta__arte img');
    for (let i = 0; i < (await artes.count()); i++) {
      await artes.nth(i).scrollIntoViewIfNeeded();
      await expect(artes.nth(i)).toHaveAttribute('width', /\d+/);
      await expect(artes.nth(i)).toHaveAttribute('height', /\d+/);
      await expect
        .poll(() =>
          artes.nth(i).evaluate((x) => (x as HTMLImageElement).complete && (x as HTMLImageElement).naturalWidth),
        )
        .toBeGreaterThan(0);
    }
    const nomes = pedidos.map((u) => u.replace(/^.*\/([^/.]+)\..*$/, '$1')).sort();
    // as 12 dos projetos e o Coringa, uma vez cada; as costas não: a abertura já foi vista
    expect(nomes).toEqual([...Object.values(CARTAS).map(([n, v]) => `${v}-${n}`), 'coringa'].sort());
  });

  test('nome e etiqueta cabem na moldura e não encolhem abaixo de 11 px', async ({ page }) => {
    for (const rota of ['/projetos', ...Object.keys(CARTAS).map((s) => `/projetos/${s}`)]) {
      for (const width of [375, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await abrir(page, rota);
        const ruins = await page.locator('.carta:not(.carta--mini) .carta__moldura').evaluateAll((ms) =>
          ms.flatMap((m) => {
            const fim = m.getBoundingClientRect().bottom;
            return [...m.querySelectorAll('.carta__nome, .carta__etiqueta')]
              .filter(
                (t) => t.getBoundingClientRect().bottom > fim - 2 || parseFloat(getComputedStyle(t).fontSize) < 11,
              )
              .map((t) => t.textContent);
          }),
        );
        expect(ruins, `${rota} em ${width}`).toEqual([]);
      }
    }
  });

  // A mesma fonte sai mais larga em outros sistemas. No Linux da CI, cada letra da mono ocupa um número inteiro de
  // pixels (em 11 px, 7 em vez de 6,6): o teste completa só o que falta para isso, e lá não acrescenta nada.
  // O nome, em serifa, ganha 5% em todo sistema.
  test('com o texto mais largo de outros sistemas, a etiqueta segue em uma linha e tudo cabe na moldura', async ({
    page,
  }, info) => {
    test.slow();
    const folgas: { onde: string; lado: number; fundo: number }[] = [];
    const letras = new Set<number>();
    const ruins: string[] = [];
    for (const rota of ['/', '/projetos', ...[...Object.keys(CARTAS), 'portfolio'].map((s) => `/projetos/${s}`)]) {
      for (const width of [375, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await abrir(page, rota);
        // offset* ignora o giro das cartas do leque; a moldura é o offsetParent dos textos
        const medidas = await page.locator('.carta:not(.carta--mini) .carta__moldura').evaluateAll((ms) =>
          ms.flatMap((m) =>
            [...m.querySelectorAll<HTMLElement>('.carta__nome, .carta__etiqueta')]
              .filter((t) => t.offsetWidth > 0)
              .map((t) => {
                const estilo = getComputedStyle(t);
                const texto = t.textContent.trim();
                const etiqueta = t.matches('.carta__etiqueta');
                // medido no DOM, e não em canvas: é a largura que o layout usa neste sistema
                const regua = document.createElement('span');
                regua.textContent = texto;
                regua.style.font = estilo.font;
                regua.style.whiteSpace = 'nowrap';
                regua.style.position = 'absolute';
                document.body.append(regua);
                const letra = regua.getBoundingClientRect().width / texto.length;
                regua.remove();
                // a mono avança 0,6 em por letra; o alvo não depende da medida, para nunca somar duas vezes
                const alvo = Math.ceil(parseFloat(estilo.fontSize) * 0.6);
                const extra = etiqueta ? Math.max(0, alvo - letra) : letra * 0.05;
                t.style.letterSpacing = `${(parseFloat(estilo.letterSpacing) || 0) + extra}px`;
                const largura = Math.max(t.offsetWidth, t.scrollWidth);
                return {
                  texto,
                  etiqueta,
                  letra: Math.round(letra * 100) / 100,
                  linhas: Math.round(t.offsetHeight / parseFloat(estilo.lineHeight)),
                  lado: Math.min(t.offsetLeft, m.clientWidth - t.offsetLeft - largura),
                  fundo: m.clientHeight - t.offsetTop - t.offsetHeight,
                };
              }),
          ),
        );
        expect(medidas.length, rota).toBeGreaterThan(0);
        for (const { texto, etiqueta, letra, linhas, lado, fundo } of medidas) {
          if (etiqueta) letras.add(letra);
          const onde = `${rota} em ${width}: ${texto}`;
          folgas.push({ onde, lado, fundo });
          if ((etiqueta && linhas !== 1) || lado < 1 || fundo < 2)
            ruins.push(`${onde} (${linhas} linha(s), lado ${lado}px, fundo ${fundo}px)`);
        }
      }
    }
    expect(ruins).toEqual([]);
    const pior = (k: 'lado' | 'fundo'): string => {
      const p = folgas.reduce((x, y) => (y[k] < x[k] ? y : x));
      return `${k} ${p[k]}px, ${p.onde}`;
    };
    info.annotations.push({
      type: 'menor folga',
      description: `${pior('lado')} | ${pior('fundo')} | letra da mono: ${[...letras].join(', ')}px`,
    });
  });

  test('o monograma fica no centro das costas', async ({ page }) => {
    await abrir(page, '/rota-inexistente');
    const d = await page.locator('.costas').evaluate((c) => {
      const centro = (e: Element): [number, number] => {
        const r = e.getBoundingClientRect();
        return [r.x + r.width / 2, r.y + r.height / 2];
      };
      const [a, b] = [centro(c), centro(c.querySelector('.costas__selo') as Element)];
      return Math.hypot(a[0] - b[0], a[1] - b[1]);
    });
    expect(d).toBeLessThan(1.5);
  });
});

test('no leque, clicar fora fecha a carta virada; na seção, ela continua aberta', async ({ page }) => {
  await abrir(page);
  const doLeque = page.locator('[data-leque] [data-slug="ledger-api"]');
  await doLeque.click();
  await conferirFace(doLeque, true);
  await page.locator('#titulo').click();
  await conferirFace(doLeque, false);
  const daSecao = page.locator('#espadas [data-slug="pix-simulado"]');
  await daSecao.click();
  await page.locator('#espadas h2').click();
  await conferirFace(daSecao, true);
});

for (const width of [375, 1440])
  test(`Ledger pelo leque em ${width}: abre o estudo sem nome de transição repetido`, async ({ page }) => {
    const erros = vigiar(page);
    await page.setViewportSize({ width, height: 812 });
    await abrir(page);
    const carta = page.locator('[data-leque] [data-slug="ledger-api"]');
    await carta.locator('.carta__virar').focus();
    await page.keyboard.press('Enter');
    await conferirFace(carta, true);
    await page.waitForTimeout(700); // o giro
    await carta.locator('.carta__link').click();
    await page.waitForURL(/\/projetos\/ledger-api\/?$/);
    await page.waitForTimeout(700); // a transição
    expect(erros).toEqual([]);
  });

test.describe('telas ampliadas', () => {
  for (const [rota, width] of [
    ['/', 375],
    ['/', 1440],
    ['/projetos/inscricao-encontros', 375],
    ['/projetos/inscricao-encontros', 1440],
  ] as const) {
    test(`${rota} em ${width}: baixa só no clique, abre maior, Esc devolve o foco`, async ({ page }) => {
      const pedidos: string[] = [];
      page.on('request', (q) => pedidos.push(q.url()));
      await page.setViewportSize({ width, height: 812 });
      await abrir(page, rota);
      const botao = page.locator('[data-amplia]').first();
      await botao.scrollIntoViewIfNeeded();
      await page.waitForLoadState('networkidle');
      const grande = (await botao.getAttribute('data-amplia'))!;
      const baixou = (): boolean => pedidos.some((u) => u.endsWith(grande));
      expect(baixou()).toBe(false);
      await expect(botao).toHaveAccessibleName(/^Ampliar tela: \S/);

      const dialogo = page.locator('[data-ampliador]');
      const antes = (await botao.locator('img').boundingBox())!.width;
      await botao.focus();
      await page.keyboard.press('Enter');
      await expect(dialogo).toBeVisible();
      await expect(dialogo.getByRole('button', { name: 'Fechar' })).toBeFocused();
      const img = dialogo.locator('img');
      await expect.poll(() => img.evaluate((i) => (i as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
      expect(baixou()).toBe(true);
      expect((await img.boundingBox())!.width).toBeGreaterThan(antes * 1.3);
      // quando a tela não cabe, abre pelo meio
      const desvio = await dialogo
        .locator('.ampliador__area')
        .evaluate((a) => Math.abs(a.scrollLeft - (a.scrollWidth - a.clientWidth) / 2));
      expect(desvio).toBeLessThanOrEqual(1);
      const caixa = (await dialogo.boundingBox())!;
      expect(caixa.x).toBeGreaterThanOrEqual(0);
      expect(caixa.x + caixa.width).toBeLessThanOrEqual(width);
      await expect(dialogo.getByRole('button', { name: 'Fechar' })).toBeInViewport();
      await page.keyboard.press('Escape');
      await expect(dialogo).toBeHidden();
      await expect(botao).toBeFocused();

      // com o ponteiro: abre na miniatura, fecha no fundo
      await botao.click();
      await expect(dialogo).toBeVisible();
      await page.mouse.click(2, 2);
      await expect(dialogo).toBeHidden();
    });
  }
});
