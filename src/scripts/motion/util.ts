// Preferência do usuário e gancho por página.
const reduzir = matchMedia('(prefers-reduced-motion: reduce)');
export const movimentoReduzido = (): boolean => reduzir.matches;
/** html.js-motion presente = há JS e não há redução de movimento. */
export const comMovimento = (): boolean => document.documentElement.classList.contains('js-motion');

/** Executa a cada página (carga inicial e cada navegação do ClientRouter). */
export function aCadaPagina(fn: () => void): void {
  document.addEventListener('astro:page-load', fn);
}

/** Lê uma curva dos tokens, para o JS não repetir os números do CSS. */
export const curva = (token: string): string =>
  getComputedStyle(document.documentElement).getPropertyValue(token).trim() || 'ease-out';
