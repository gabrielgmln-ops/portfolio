// O baralho sobre o conteúdo REAL (src/content).
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse as lerYaml } from 'yaml';
import { NAIPES } from '../../../src/content/baralho';
import { GITHUB_RESUMO, GRUPOS } from '../../../src/content/github-resumo';
import * as core from '../../../src/lib/conteudo-core';
import { getPerfil } from '../../../src/lib/perfil';
import { criarProjetoSchema, encontrarStrings, validarCobertura, validarColecao } from '../../../src/lib/validacao';
import { recursos } from '../conteudo/fixtures';

const DIR = resolve(__dirname, '../../../src/content/projetos');
const schema = criarProjetoSchema(() => {});
const entradas = readdirSync(DIR)
  .filter((f) => f.endsWith('.mdx'))
  .map((id) => {
    const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(readFileSync(join(DIR, id), 'utf8'));
    const fm = lerYaml(m?.[1] ?? '') as Record<string, unknown>;
    return { id, fm, data: schema.parse(fm), body: m?.[2] ?? '' };
  });
const visiveis = entradas.filter((e) => e.data.status !== 'planejado');
const projetos = core.projetosVisiveis(entradas, recursos);

describe('baralho no acervo real', () => {
  it('as regras de coleção e a cobertura da tabela passam', () => {
    expect([...validarColecao(entradas), ...validarCobertura(entradas)]).toEqual([]);
  });
  it('12 projetos nos naipes (7 ♠, 4 ♦, 1 ♥); o coringa fica fora da conta', () => {
    const c = core.contagem(projetos);
    expect(c).toEqual({ total: 12, porNaipe: { espadas: 7, ouros: 4, copas: 1, paus: 0 } });
    expect(c.total).toBe(visiveis.filter((e) => e.data.slug !== 'portfolio').length);
  });
  it('todo visível tem carta e rótulo', () => {
    for (const p of projetos) expect(core.cartaProjeto(p)?.rotulo, p.slug).toContain(p.titulo);
  });
  it('toda imagem citada existe', () => {
    const srcs = visiveis.flatMap((e) => ((e.fm['imagens'] ?? []) as { src: string }[]).map((i) => i.src));
    expect(srcs.length).toBeGreaterThan(0);
    for (const s of srcs) expect(existsSync(resolve(DIR, s)), s).toBe(true);
  });
});

it('plataforma bancária sem contagem de projetos escrita à mão', () => {
  const p = entradas.find((x) => x.data.slug === 'bank-platform')!;
  expect(JSON.stringify(p.fm) + p.body).not.toMatch(/(?:\d+|seis|sete|oito|nove|dez) projetos/i);
});

describe('texto publicado', () => {
  // `\b` não enxerga letra acentuada: por isso o \p{L}.
  const PROIBIDO = /tar(?:[oô](?!\p{L})|ot)|arcano|navcargo/iu;
  it('o filtro pega as formas com e sem acento', () => {
    for (const s of ['cartas de tarô no site', 'Tarot', 'TARÔ', 'taro.', 'Arcanos']) expect(s).toMatch(PROIBIDO);
    expect('tarola').not.toMatch(PROIBIDO);
  });
  // Só como nome de carta. "Justiça" também é a instituição: "Ministério da Justiça" e "à Justiça" passam.
  const CARTA_ANTIGA =
    /(?<!\p{L})(?:(?:[Oo]|[Dd]o|[Aa]o|[Nn]o|[Pp]elo) Louco|A Justiça|(?:[Cc]arta|VIII)[^\p{L}\d]+(?:(?:da|a) )?Justiça)(?!\p{L})/u;
  it('o filtro de nome de carta antiga não acusa o uso comum da palavra', () => {
    for (const s of ['O Louco', 'a carta do Louco.', 'A Justiça', 'carta da Justiça', 'VIII · Justiça'])
      expect(s).toMatch(CARTA_ANTIGA);
    for (const s of ['um ritmo louco', 'o louco', 'justiça', 'Ministério da Justiça', 'recorrer à Justiça'])
      expect(s).not.toMatch(CARTA_ANTIGA);
  });
  it('sem tema antigo nem nome vetado', () => {
    const vetado = (s: string) => PROIBIDO.test(s) || CARTA_ANTIGA.test(s);
    // Todos os MDX, com os nomes dos campos: o repositório é público e o planejado aparece no roteiro.
    for (const e of entradas) {
      expect(encontrarStrings(e.fm, vetado), e.id).toEqual([]);
      expect(Object.keys(e.fm).filter(vetado), e.id).toEqual([]);
      expect(vetado(e.body), e.id).toBe(false);
    }
    const marcos = resolve(DIR, '../marcos');
    for (const f of readdirSync(marcos)) expect(vetado(readFileSync(join(marcos, f), 'utf8')), f).toBe(false);
    const outros = { perfil: getPerfil(), resumo: GITHUB_RESUMO, grupos: GRUPOS, naipes: NAIPES };
    expect(encontrarStrings(outros, vetado)).toEqual([]);
  });
  it('[PENDENTE] não chega ao Project nem ao corpo dos visíveis', () => {
    expect(encontrarStrings(projetos, (s) => s.includes('[PENDENTE]'))).toEqual([]);
    for (const e of visiveis) expect(core.corpoPublicavel(e.body), e.id).toBe(true);
  });
  it('linhaIndice (até 90) e prova existem em todo visível', () => {
    for (const p of projetos) {
      expect(p.linhaIndice, p.slug).toBeTruthy();
      expect(p.prova, p.slug).toBeTruthy();
    }
  });
  // Inteiros abaixo de 10 ficam de fora: o texto costuma escrevê-los por extenso.
  it('cada número de metricas a partir de 10, ou com casas, aparece no corpo do estudo', () => {
    for (const e of visiveis)
      for (const m of (e.data.metricas ?? []).filter((x) => x.numero >= 10 || x.casas)) {
        const casas = { minimumFractionDigits: m.casas ?? 0, maximumFractionDigits: m.casas ?? 20 };
        const n = m.numero.toLocaleString('pt-BR', casas);
        const achou = new RegExp(`(?<![\\d.,])${n.replaceAll('.', '\\.')}(?![\\d]|[.,]\\d)`).test(e.body);
        expect(achou, `${e.id}: "${n}" (${m.rotulo}) não está no corpo`).toBe(true);
      }
  });
});

describe('inscricao-encontros', () => {
  const e = entradas.find((x) => x.data.slug === 'inscricao-encontros')!;
  const texto = JSON.stringify(e.fm) + e.body;
  const telas = ((e.fm['imagens'] ?? []) as { src: string; legenda?: string }[]).map((i) => ({
    nome: i.src.split('/').at(-1)!,
    legenda: i.legenda ?? '',
  }));
  it('telas largas primeiro, com o painel da unidade por último entre elas; depois as de celular', () => {
    const nomes = telas.map((t) => t.nome);
    const largas = nomes.filter((n) => n.endsWith('-1280.png'));
    const celular = nomes.filter((n) => n.endsWith('-375.png'));
    expect(nomes).toEqual([...largas, ...celular]);
    expect(celular.length).toBeGreaterThan(0);
    expect(largas.at(-1)).toBe('6-painel-unidade-1280.png');
  });
  it('a legenda de toda tela com dados de inscrição diz que são fictícios', () => {
    for (const t of telas.filter((x) => !x.nome.startsWith('1-capa')))
      expect(t.legenda, t.nome).toMatch(/fictíci[oa]s?/);
  });
  it('sem link de repositório nem de demonstração', () => {
    for (const k of ['repo', 'githubRepo', 'demo']) expect(e.fm, k).not.toHaveProperty(k);
    expect(texto).not.toMatch(/https?:\/\//);
  });
  it('sem CPF: nem 11 dígitos seguidos, nem formatado', () => {
    expect(texto).not.toMatch(/\d{11}|\d{3}\.\d{3}\.\d{3}-?\d{2}/);
  });
  it('diz que é demonstração e que as inscrições reais não abriram', () => {
    expect(e.body).toContain('versão de demonstração');
    expect(e.body).toContain('inscrições reais ainda não foram abertas');
  });
});
