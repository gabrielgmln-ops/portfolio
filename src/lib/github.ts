import type { GithubInfo } from '../types';
import dados from '../data/github.json';

const data = (v: unknown): Date | undefined => {
  const d = typeof v === 'string' ? new Date(v) : undefined;
  return d && !Number.isNaN(d.getTime()) ? d : undefined;
};

/** Entrada ausente ou malformada → undefined: o projeto fica sem dados do GitHub, nunca com dado inventado. */
export function lerGithubDe(fonte: Record<string, unknown>, repo: string): GithubInfo | undefined {
  if (!Object.hasOwn(fonte, repo)) return undefined;
  const e = fonte[repo];
  if (!e || typeof e !== 'object') return undefined;
  const { url, linguagens, ...datas } = e as Record<string, unknown>;
  const ultimoCommit = data(datas['ultimoCommit']);
  const buscadoEm = data(datas['buscadoEm']);
  if (typeof url !== 'string' || !url || !ultimoCommit || !buscadoEm) return undefined;
  const validas = Object.entries(linguagens ?? {}).filter(
    (l): l is [string, number] => Number.isFinite(l[1]) && Number(l[1]) >= 0,
  );
  return { url, ultimoCommit, linguagens: Object.fromEntries(validas), buscadoEm };
}

export function lerGithub(repo: string): GithubInfo | undefined {
  return lerGithubDe(dados as Record<string, unknown>, repo);
}
