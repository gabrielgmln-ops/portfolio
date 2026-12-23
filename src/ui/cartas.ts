// Textos curtos que cabem na carta, sempre tirados do conteúdo (nada escrito à mão).
import type { Project } from './baralho';

/** Primeira oração do resumo: o que vem antes de ":", ou a frase inteira. */
export function fraseDaCarta(p: Project): string | undefined {
  const t = p.resumo?.split(':')[0]?.trim();
  if (!t) return undefined;
  // U+2060 depois do hífen impede a quebra no meio de "livro-razão"
  const inteiro = t.replace(/(\p{L})-(?=\p{L})/gu, '$1-\u2060');
  return /[.!?]$/.test(t) ? inteiro : `${inteiro}.`;
}

/** A prova, na forma mais curta que existir. */
export const provaDaCarta = (p: Project): string | undefined => p.linhaIndice ?? p.prova;

/** Etiqueta da frente: os dois primeiros itens da stack, se couberem numa linha; senão só o primeiro. */
export function etiquetaDaCarta(p: Project, max = 21): string | undefined {
  const itens = p.stackCurta?.split(' · ');
  if (!itens?.length) return undefined;
  const dois = itens.slice(0, 2).join(' · ');
  return dois.length <= max ? dois : itens[0];
}
