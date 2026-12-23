import { describe, expect, it } from 'vitest';
import { CARTA_PERFIL, CARTA_POR_SLUG, cartaDoSlug, ehCartaId, montarCarta } from '../../../src/content/baralho';
import * as core from '../../../src/lib/conteudo-core';
import { criarProjetoSchema, validarBaralho, validarCobertura, validarColecao } from '../../../src/lib/validacao';
import type { Project } from '../../../src/types';
import { bruto, dados, img, recursos } from '../conteudo/fixtures';

// Escrito à mão, de propósito: é a tabela aprovada, não uma cópia calculada do código.
const OFICIAL = [
  ['ledger-api', 'A-espadas', 'Ás de Espadas', '♠', 'preta'],
  ['gateway-seguranca', 'K-espadas', 'Rei de Espadas', '♠', 'preta'],
  ['pix-simulado', 'Q-espadas', 'Dama de Espadas', '♠', 'preta'],
  ['motor-antifraude', 'J-espadas', 'Valete de Espadas', '♠', 'preta'],
  ['devsecops-siem', '10-espadas', '10 de Espadas', '♠', 'preta'],
  ['operacao-cofre', '9-espadas', '9 de Espadas', '♠', 'preta'],
  ['robo-fechamento', '8-espadas', '8 de Espadas', '♠', 'preta'],
  ['rastreador-importacao', 'K-ouros', 'Rei de Ouros', '♦', 'vermelha'],
  ['landed', 'Q-ouros', 'Dama de Ouros', '♦', 'vermelha'],
  ['despachante-digital', 'J-ouros', 'Valete de Ouros', '♦', 'vermelha'],
  ['monitor-cambio', '10-ouros', '10 de Ouros', '♦', 'vermelha'],
  ['inscricao-encontros', 'A-copas', 'Ás de Copas', '♥', 'vermelha'],
  ['portfolio', 'coringa', 'Coringa', '★', 'dourada'],
] as const;

const concluido = { status: 'concluido', resultado: 'r', medidoEm: '2026-10-30' };
const entrada = (slug: string, over: Record<string, unknown> = concluido) => ({
  id: `${slug}.mdx`,
  data: dados({ slug, ...over }),
});
const projeto = (slug: string, over?: Record<string, unknown>): Project =>
  core.montarProjeto(entrada(slug, over), recursos);

describe('tabela oficial', () => {
  it('é exatamente a aprovada', () => {
    expect(CARTA_POR_SLUG).toEqual(Object.fromEntries(OFICIAL.map(([slug, id]) => [slug, id])));
  });
  it.each(OFICIAL)('%s → %s: nome, símbolo e cor', (slug, id, nome, simbolo, cor) => {
    expect(cartaDoSlug(slug)).toMatchObject({ id, nome, simbolo, cor });
  });
  it('valor e naipe vêm do id; o coringa não tem nenhum dos dois', () => {
    expect(montarCarta('10-ouros')).toMatchObject({ valor: '10', naipe: 'ouros' });
    expect(montarCarta('coringa')).not.toHaveProperty('valor');
    expect(montarCarta('coringa')).not.toHaveProperty('naipe');
    expect(montarCarta('2-paus')).toMatchObject({ nome: '2 de Paus', simbolo: '♣', cor: 'preta' });
  });
  it('a carta do perfil é o Rei de Copas', () => {
    expect(montarCarta(CARTA_PERFIL)).toMatchObject({ id: 'K-copas', nome: 'Rei de Copas', cor: 'vermelha' });
  });
  it('slug sem carta e chaves herdadas de Object → undefined', () => {
    for (const s of ['cashback', 'toString', 'constructor']) expect(cartaDoSlug(s)).toBeUndefined();
  });
  it('ehCartaId só aceita cartas que existem', () => {
    for (const id of ['A-espadas', '2-paus', 'coringa']) expect(ehCartaId(id), id).toBe(true);
    for (const id of ['1-copas', 'A-', 'A-estrelas', 'Coringa', '']) expect(ehCartaId(id), id).toBe(false);
  });
});

describe('validarBaralho', () => {
  const [a, b] = [entrada('a'), entrada('b')];
  it('tabela e projetos coerentes passam', () => {
    expect(validarBaralho([a, b, entrada('c', {})], { a: 'A-copas', b: 'K-ouros' })).toEqual([]);
  });
  it.each([
    ['concluido', concluido],
    ['em-desenvolvimento', { status: 'em-desenvolvimento' }],
  ])('%s sem carta falha', (status, over) => {
    expect(validarBaralho([entrada('x', over)], {})).toEqual([`baralho: x.mdx está "${status}" e não tem carta`]);
  });
  it('planejado com carta falha', () => {
    expect(validarBaralho([entrada('x', {})], { x: 'Q-ouros' })).toEqual([
      'baralho: x.mdx está "planejado" e não pode ter carta ("Q-ouros")',
    ]);
  });
  it('carta repetida falha', () => {
    expect(validarBaralho([a, b], { a: 'A-copas', b: 'A-copas' })).toEqual([
      'baralho: carta "A-copas" repetida em "a" e "b"',
    ]);
  });
  it('carta fora do baralho falha', () => {
    expect(validarBaralho([a], { a: '1-copas' })).toEqual(['baralho: carta "1-copas" de "a" não existe']);
  });
  it('Rei de Copas em projeto falha', () => {
    expect(validarBaralho([a], { a: 'K-copas' })).toEqual([
      'baralho: "K-copas" é reservada para o perfil e não pode ser de "a"',
    ]);
  });
  it('Paus em projeto falha: o naipe é das ferramentas', () => {
    expect(validarBaralho([a], { a: 'A-paus' })).toEqual([
      'baralho: "A-paus" é de Paus, naipe das ferramentas, e não pode ser de "a"',
    ]);
  });
  it('coringa só no portfólio', () => {
    expect(validarBaralho([a], { a: 'coringa' })).toEqual(['baralho: o coringa é só de "portfolio", não de "a"']);
    expect(validarBaralho([entrada('portfolio')], { portfolio: 'coringa' })).toEqual([]);
  });
  it('o portfólio não aceita outra carta: entraria na contagem', () => {
    expect(validarBaralho([entrada('portfolio')], { portfolio: 'A-espadas' })).toEqual([
      'baralho: "portfolio" só pode ser o coringa, não "A-espadas"',
    ]);
  });
  it('validarColecao aplica as regras com a tabela oficial', () => {
    expect(validarColecao([entrada('ledger-api')])).toEqual([]);
    expect(validarColecao([a])).toEqual(['baralho: a.mdx está "concluido" e não tem carta']);
  });
});

describe('validarCobertura', () => {
  it('carta que aponta para projeto sem MDX falha', () => {
    const tabela = { a: 'A-copas', y: 'Q-copas' };
    expect(validarCobertura([entrada('a')], tabela)).toEqual([
      'baralho: a carta "Q-copas" aponta para "y", que não tem MDX',
    ]);
    expect(validarCobertura([entrada('a'), entrada('y')], tabela)).toEqual([]);
  });
});

describe('schema: carta e imagens', () => {
  const erros = (over: Record<string, unknown>) =>
    criarProjetoSchema(() => {})
      .safeParse(bruto(over))
      .error?.issues.map((i) => i.message) ?? [];
  const src = '../../assets/projetos/x/tela.png';
  it('imagem na pasta do projeto, com alt, passa', () => {
    expect(erros({ imagens: [{ src, alt: 'Tela', legenda: 'L' }] })).toEqual([]);
  });
  it('MDX com `carta` falha, mesmo com a carta certa', () => {
    expect(erros({ slug: 'ledger-api', carta: 'A-espadas' })).toEqual([
      'o MDX não declara "carta": ela vem de src/content/baralho.ts',
    ]);
  });
  it('imagem de outra pasta falha', () => {
    expect(erros({ imagens: [{ src: '../../assets/projetos/outro/tela.png', alt: 'Tela' }] })).toEqual([
      'imagem fora de src/assets/projetos/x/',
    ]);
  });
  it.each(['', '   '])('alt vazio (%j) falha', (alt) => {
    expect(erros({ imagens: [{ src, alt }] })).toContain('toda imagem precisa de "alt"');
  });
  it('alt ausente falha', () => expect(erros({ imagens: [{ src }] })).toHaveLength(1));
});

describe('mão e contagem', () => {
  const embaralhados = [3, 11, 7, 12, 0, 9, 5, 10, 2, 6, 1, 8, 4].map((i) => projeto(OFICIAL[i]![0]));
  it('♠, ♦, ♥, cada um de A a 8, qualquer que seja a ordem de entrada', () => {
    expect(core.mao(embaralhados).map((g) => [g.naipe, g.projetos.map((p) => p.carta?.valor)])).toEqual([
      ['espadas', ['A', 'K', 'Q', 'J', '10', '9', '8']],
      ['ouros', ['K', 'Q', 'J', '10']],
      ['copas', ['A']],
    ]);
  });
  it('sem grupo vazio, sem coringa e sem planejado', () => {
    const m = core.mao([projeto('landed'), projeto('portfolio'), projeto('ledger-api', {})]);
    expect(m.map((g) => g.projetos.map((p) => p.slug))).toEqual([['landed']]);
    expect(core.mao([])).toEqual([]);
  });
  it('contagem traz os quatro naipes e o total é a soma', () => {
    expect(core.contagem(embaralhados)).toEqual({ total: 12, porNaipe: { espadas: 7, ouros: 4, copas: 1, paus: 0 } });
    expect(core.contagem([])).toEqual({ total: 0, porNaipe: { espadas: 0, ouros: 0, copas: 0, paus: 0 } });
  });
});

describe('cartaProjeto', () => {
  const titulo = 'Ledger API';
  it('concluido → revelada', () => {
    expect(core.cartaProjeto(projeto('ledger-api', { ...concluido, titulo }))).toMatchObject({
      carta: { id: 'A-espadas' },
      estado: 'revelada',
      rotulo: 'Ás de Espadas: Ledger API, concluído',
    });
  });
  it('em-desenvolvimento → em-desenvolvimento', () => {
    expect(core.cartaProjeto(projeto('ledger-api', { status: 'em-desenvolvimento', titulo }))).toMatchObject({
      estado: 'em-desenvolvimento',
      rotulo: 'Ás de Espadas: Ledger API, em desenvolvimento',
    });
  });
  it('planejado → undefined, e o Project não traz carta', () => {
    const p = projeto('ledger-api', {});
    expect(p.carta).toBeUndefined();
    expect(core.cartaProjeto(p)).toBeUndefined();
  });
});

describe('imagens no Project', () => {
  it('o objeto do Astro passa por referência', () => {
    const src = img('tela');
    const p = projeto('landed', { ...concluido, imagens: [{ src, alt: 'Tela', legenda: 'L' }] });
    expect(p.imagens).toEqual([{ src, alt: 'Tela', legenda: 'L' }]);
    expect(p.imagens?.[0]?.src).toBe(src);
  });
  it('[PENDENTE] no alt retira a imagem, com aviso; na legenda, só a legenda', () => {
    const avisos: string[] = [];
    const imagens = [
      { src: img('a'), alt: '[PENDENTE]' },
      { src: img('b'), alt: 'B', legenda: '[PENDENTE]' },
    ];
    expect(core.montarImagens(imagens, (m) => avisos.push(m))).toEqual([{ src: img('b'), alt: 'B' }]);
    expect(avisos).toHaveLength(1);
  });
  it('sem imagem, o campo não existe', () => expect(projeto('landed')).not.toHaveProperty('imagens'));
});
