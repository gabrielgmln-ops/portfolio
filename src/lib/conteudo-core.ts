// Funções puras do contrato: recebem entradas já carregadas. Sem runtime do Astro.
import { CARTA_PERFIL, NAIPES, VALORES, cartaDoSlug } from '../content/baralho';
import type { CartaProjeto, GithubInfo, GrupoNaipe, ImagemProjeto, Milestone, Naipe, Project } from '../types';
import { PENDENTE, type DadosMarco, type DadosProjeto } from './validacao';

export const TETO_ROTEIRO = 4;
type Aviso = (msg: string) => void;
const avisoPadrao: Aviso = (m) => console.warn(m);

export interface EntradaProjeto {
  id: string;
  data: DadosProjeto;
  body?: string | undefined;
}
export interface Recursos {
  lerGithub?: (repo: string) => GithubInfo | undefined;
  aviso?: Aviso;
}

/** Remove recursivamente strings com [PENDENTE] (viram undefined; em arrays, são retiradas). */
export function limparPendentes<T>(v: T, aviso: Aviso = avisoPadrao, caminho = ''): T {
  if (typeof v === 'string') {
    if (v.includes(PENDENTE)) {
      aviso(`[conteudo] [PENDENTE] omitido: ${caminho}`);
      return undefined as T;
    }
    return v;
  }
  if (Array.isArray(v))
    return v.map((x, i) => limparPendentes(x, aviso, `${caminho}[${i}]`)).filter((x) => x !== undefined) as T;
  if (v && typeof v === 'object' && !(v instanceof Date)) {
    const out: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v)) {
      const r = limparPendentes(x, aviso, caminho ? `${caminho}.${k}` : k);
      if (r !== undefined) out[k] = r;
    }
    return out as T;
  }
  return v;
}

/** `src` passa por referência (é o objeto do Astro). [PENDENTE] no alt retira a imagem; na legenda, só a legenda. */
export function montarImagens(imagens: DadosProjeto['imagens'], aviso: Aviso = avisoPadrao): ImagemProjeto[] {
  return (imagens ?? []).flatMap(({ src, alt, legenda }, i) => {
    if (alt.includes(PENDENTE)) {
      aviso(`[conteudo] imagem omitida, alt [PENDENTE]: imagens[${i}]`);
      return [];
    }
    return [{ src, alt, ...(legenda && !legenda.includes(PENDENTE) ? { legenda } : {}) }];
  });
}

export function montarProjeto(e: EntradaProjeto, r: Recursos): Project {
  const aviso = r.aviso ?? avisoPadrao;
  const avisar: Aviso = (m) => aviso(`${m} (${e.data.slug})`);
  const { imagens: brutas, ...resto } = e.data;
  const d = limparPendentes(resto, avisar);
  const imagens = montarImagens(brutas, avisar);
  const cartaBaralho = d.status === 'planejado' ? undefined : cartaDoSlug(d.slug);
  const concluido = d.status === 'concluido';
  const github = d.githubRepo && r.lerGithub ? r.lerGithub(d.githubRepo) : undefined;
  const p: Project = {
    slug: d.slug,
    titulo: d.titulo,
    ordem: d.ordem,
    status: d.status,
    trilha: d.trilha,
    tecnologias: d.tecnologias,
    competencias: d.competencias,
    estudoDeCaso: d.estudoDeCaso,
    ano: d.ano,
    atualizadoEm: d.atualizadoEm,
    changelog: d.changelog,
  };
  if (cartaBaralho) p.carta = cartaBaralho;
  if (imagens.length) p.imagens = imagens;
  if (d.resumo !== undefined) p.resumo = d.resumo;
  if (d.papel !== undefined) p.papel = d.papel;
  if (d.prova !== undefined) p.prova = d.prova;
  if (concluido && d.resultado !== undefined) p.resultado = d.resultado;
  if (concluido && d.resultadoNumero !== undefined) p.resultadoNumero = d.resultadoNumero;
  if (concluido && d.medidoEm !== undefined) p.medidoEm = d.medidoEm;
  if (concluido && d.metricas?.length) {
    // limparPendentes pode ter removido o rótulo: sem rótulo, a métrica sai inteira
    const ms = d.metricas
      .filter((m) => typeof m.rotulo === 'string')
      .map(({ numero, rotulo, casas, prefixo, sufixo }) => ({
        numero,
        rotulo,
        ...(casas !== undefined ? { casas } : {}),
        ...(prefixo !== undefined ? { prefixo } : {}),
        ...(sufixo !== undefined ? { sufixo } : {}),
      }));
    if (ms.length) p.metricas = ms;
  }
  if (d.ficha?.length) {
    const fs = d.ficha.filter((f) => typeof f.rotulo === 'string' && typeof f.valor === 'string');
    if (fs.length) p.ficha = fs;
  }
  if (d.stackCurta !== undefined) p.stackCurta = d.stackCurta;
  if (d.linhaIndice !== undefined) p.linhaIndice = d.linhaIndice;
  if (d.repo !== undefined) p.repo = d.repo;
  if (d.demo !== undefined) p.demo = d.demo;
  if (d.destaque !== undefined) p.destaque = d.destaque;
  if (d.plataforma !== undefined) p.plataforma = d.plataforma;
  if (github) p.github = github;
  return p;
}

export function projetosVisiveis(es: readonly EntradaProjeto[], r: Recursos): Project[] {
  return es
    .filter((e) => e.data.status === 'em-desenvolvimento' || e.data.status === 'concluido')
    .map((e) => montarProjeto(e, r))
    .sort((a, b) => b.ano - a.ano || a.ordem - b.ordem);
}

export function roteiro(es: readonly EntradaProjeto[], r: Recursos, n: number = TETO_ROTEIRO): Project[] {
  const base = Number.isFinite(n) ? Math.floor(n) : TETO_ROTEIRO;
  const lim = Math.max(0, Math.min(TETO_ROTEIRO, base));
  return es
    .filter((e) => e.data.status === 'planejado')
    .sort((a, b) => a.data.ordem - b.data.ordem)
    .slice(0, lim)
    .map((e) => montarProjeto(e, r));
}

export function projetoPorSlug(es: readonly EntradaProjeto[], r: Recursos, slug: string): Project | undefined {
  const e = es.find((x) => x.data.slug === slug);
  return e ? montarProjeto(e, r) : undefined;
}

export function competencias(visiveis: readonly Project[]): Record<string, Project[]> {
  const out: Record<string, Project[]> = {};
  for (const p of visiveis) for (const c of p.competencias) (out[c] ??= []).push(p);
  return out;
}

/** planejado (ou sem carta na tabela) → undefined */
export function cartaProjeto(p: Project): CartaProjeto | undefined {
  if (p.status === 'planejado' || !p.carta) return undefined;
  const concluido = p.status === 'concluido';
  return {
    carta: p.carta,
    estado: concluido ? 'revelada' : 'em-desenvolvimento',
    rotulo: `${p.carta.nome}: ${p.titulo}, ${concluido ? 'concluído' : 'em desenvolvimento'}`,
  };
}

/** Grupos na ordem ♠ ♦ ♥ ♣, por valor, sem grupo vazio. O coringa (sem naipe) e o Rei de Copas ficam fora. */
export function mao(visiveis: readonly Project[]): GrupoNaipe[] {
  const posicao = (p: Project) => (p.carta?.valor ? VALORES.indexOf(p.carta.valor) : VALORES.length);
  return NAIPES.map(({ naipe, titulo, descricao }) => ({
    naipe,
    titulo,
    descricao,
    projetos: visiveis
      .filter((p) => p.status !== 'planejado' && p.carta?.naipe === naipe && p.carta.id !== CARTA_PERFIL)
      .sort((a, b) => posicao(a) - posicao(b)),
  })).filter((g) => g.projetos.length > 0);
}

export function contagem(visiveis: readonly Project[]): { total: number; porNaipe: Record<Naipe, number> } {
  const porNaipe: Record<Naipe, number> = { espadas: 0, ouros: 0, copas: 0, paus: 0 };
  let total = 0;
  for (const g of mao(visiveis)) {
    porNaipe[g.naipe] = g.projetos.length;
    total += g.projetos.length;
  }
  return { total, porNaipe };
}

export function marcos(ms: readonly { data: DadosMarco }[]): Milestone[] {
  return ms
    .map(({ data: d }): Milestone => ({
      data: d.data,
      titulo: d.titulo,
      tipo: d.tipo,
      planejado: d.planejado,
      ...(d.descricao && !d.descricao.includes(PENDENTE) ? { descricao: d.descricao } : {}),
    }))
    .sort((a, b) => a.data.getTime() - b.data.getTime());
}

/** O corpo do MDX só é publicado se existir e não tiver nenhum [PENDENTE] (não há como omitir só um trecho). */
export function corpoPublicavel(body: string | undefined): boolean {
  return !!body?.trim() && !body.includes(PENDENTE);
}
