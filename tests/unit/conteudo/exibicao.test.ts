import { describe, expect, it } from 'vitest';
import * as core from '../../../src/lib/conteudo-core';
import { dados, recursos } from './fixtures';

const planejados = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7'];
const entradas = [
  ...planejados.map((slug, i) => ({ id: slug, data: dados({ slug, ordem: 10 + i }) })),
  { id: 'dev', data: dados({ slug: 'dev', ordem: 0, status: 'em-desenvolvimento', ano: 2025 }) },
  {
    id: 'ok',
    data: dados({
      slug: 'ok',
      ordem: 7,
      status: 'concluido',
      resultado: 'r',
      medidoEm: '2026-10-30',
    }),
  },
];

describe('regras de exibição', () => {
  it('índice só tem em-desenvolvimento e concluido, ordenado por ano desc', () => {
    const v = core.projetosVisiveis(entradas, recursos);
    expect(v.map((p) => p.slug)).toEqual(['ok', 'dev']);
  });
  it('roteiro devolve no máximo 4, mesmo pedindo 10, em ordem asc', () => {
    expect(core.roteiro(entradas, recursos, 10)).toHaveLength(4);
    expect(core.roteiro(entradas, recursos).map((p) => p.ordem)).toEqual([10, 11, 12, 13]);
    expect(core.roteiro(entradas, recursos, -3)).toHaveLength(0);
    expect(core.roteiro(entradas, recursos).every((p) => p.status === 'planejado')).toBe(true);
  });
  it('resultado só sai quando concluido', () => {
    const p = core.montarProjeto({ id: 'x', data: { ...dados(), resultado: 'r' } }, recursos);
    expect(p.resultado).toBeUndefined();
    expect(core.projetoPorSlug(entradas, recursos, 'ok')?.resultado).toBe('r');
  });
  it('[PENDENTE] chega como undefined, inclusive aninhado', () => {
    const avisos: string[] = [];
    const p = core.montarProjeto(
      {
        id: 'x',
        data: dados({
          papel: '[PENDENTE]',
          repo: '[PENDENTE]',
          tecnologias: ['TS', '[PENDENTE]'],
          changelog: [{ data: '2026-01-01', texto: '[PENDENTE]' }],
        }),
      },
      { ...recursos, aviso: (m) => avisos.push(m) },
    );
    expect(p.papel).toBeUndefined();
    expect(p.repo).toBeUndefined();
    expect(p.tecnologias).toEqual(['TS']);
    expect(JSON.stringify(p)).not.toContain('[PENDENTE]');
    expect(avisos.length).toBeGreaterThan(0);
  });
});

describe('v1.3: campos novos em montarProjeto', () => {
  it('propaga metricas/ficha/stackCurta/linhaIndice e omite [PENDENTE]', () => {
    const p = core.montarProjeto(
      {
        id: 'x',
        data: dados({
          status: 'concluido',
          resultado: 'r',
          medidoEm: '2026-10-29',
          metricas: [{ numero: 33, rotulo: 'testes' }],
          ficha: [
            { rotulo: 'Banco', valor: 'PostgreSQL' },
            { rotulo: 'Entrega', valor: '[PENDENTE]' },
          ],
          stackCurta: 'Java · Spring',
          linhaIndice: '[PENDENTE]',
        }),
      },
      recursos,
    );
    expect(p.metricas).toEqual([{ numero: 33, rotulo: 'testes' }]);
    expect(p.ficha).toEqual([{ rotulo: 'Banco', valor: 'PostgreSQL' }]);
    expect(p.stackCurta).toBe('Java · Spring');
    expect(p.linhaIndice).toBeUndefined();
  });
});
