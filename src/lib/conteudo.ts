// CONTRATO com o front-end. Importe somente daqui.
import { getCollection, render } from 'astro:content';
import { CARTA_PERFIL, montarCarta } from '../content/baralho';
import * as core from './conteudo-core';
import { lerGithub } from './github';
import { validarCobertura, validarColecao } from './validacao';
import type { CartaBaralho, CartaProjeto, GrupoNaipe, Milestone, Naipe, Project } from '../types';

export type * from '../types';
export { getPerfil } from './perfil';

const recursos: core.Recursos = { lerGithub };

let cache: Promise<core.EntradaProjeto[]> | undefined;
function entradas(): Promise<core.EntradaProjeto[]> {
  cache ??= getCollection('projetos').then((es) => {
    const erros = [...validarColecao(es), ...validarCobertura(es)];
    if (erros.length) throw new Error(`Conteúdo inválido:\n- ${erros.join('\n- ')}`);
    return es;
  });
  return cache;
}

export async function getProjetosVisiveis(): Promise<Project[]> {
  return core.projetosVisiveis(await entradas(), recursos);
}
export async function getRoteiro(n: number = core.TETO_ROTEIRO): Promise<Project[]> {
  return core.roteiro(await entradas(), recursos, n);
}
export async function getProjeto(slug: string): Promise<Project | undefined> {
  return core.projetoPorSlug(await entradas(), recursos, slug);
}
/** Carta do baralho, estado e nome acessível. planejado → undefined. */
export function getCartaProjeto(p: Project): CartaProjeto | undefined {
  return core.cartaProjeto(p);
}
/** Projetos visíveis por naipe (♠, ♦, ♥), de A a 8. Sem grupo vazio e sem o coringa. */
export async function getMao(): Promise<GrupoNaipe[]> {
  return core.mao(await getProjetosVisiveis());
}
/** Rei de Copas. */
export function getCartaPerfil(): CartaBaralho {
  return montarCarta(CARTA_PERFIL);
}
export async function getContagem(): Promise<{ total: number; porNaipe: Record<Naipe, number> }> {
  return core.contagem(await getProjetosVisiveis());
}
export async function getMarcos(): Promise<Milestone[]> {
  return core.marcos(await getCollection('marcos'));
}
export async function getCompetencias(): Promise<Record<string, Project[]>> {
  return core.competencias(await getProjetosVisiveis());
}

export interface Estudo {
  /** componente do corpo MDX já renderizável */
  Conteudo: Awaited<ReturnType<typeof render>>['Content'];
  /** títulos de nível 2, com o id gerado pelo Astro, para o índice */
  secoes: { id: string; titulo: string }[];
}
/** Corpo do MDX do projeto (seções escritas à mão). undefined se ausente ou com [PENDENTE]. */
export async function getEstudo(slug: string): Promise<Estudo | undefined> {
  const e = (await entradas()).find((x) => x.data.slug === slug);
  if (!e || !core.corpoPublicavel(e.body)) return undefined;
  const { Content, headings } = await render(e as Parameters<typeof render>[0]);
  return {
    Conteudo: Content,
    secoes: headings.filter((h) => h.depth === 2).map((h) => ({ id: h.slug, titulo: h.text })),
  };
}
