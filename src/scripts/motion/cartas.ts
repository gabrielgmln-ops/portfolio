// Cartas: virar, abrir o diálogo do Coringa e nomear a View Transition carta → capa.
// Um listener só, no document: continua valendo depois que o ClientRouter troca a página.
// O giro é transição de CSS (interrompível); aqui só mudam estado, aria-pressed e inert.

const virada = (c: HTMLElement): boolean => c.dataset['virada'] !== undefined;

function virar(carta: HTMLElement, para = !virada(carta)): void {
  // o link do verso vai ficar inert: se o foco está nele, volta para o botão da carta
  const verso = carta.querySelector('.carta__verso');
  if (!para && verso?.contains(document.activeElement))
    carta.querySelector<HTMLElement>('.carta__virar')?.focus({ preventScroll: true });
  carta.toggleAttribute('data-virada', para);
  carta.querySelector('.carta__virar')?.setAttribute('aria-pressed', String(para));
  carta.querySelector('.carta__frente')?.toggleAttribute('inert', para);
  verso?.toggleAttribute('inert', !para);
}

document.addEventListener('click', (e) => {
  const alvo = e.target instanceof Element ? e.target : null;
  // no leque, clicar ou tocar fora fecha a carta virada
  for (const aberta of document.querySelectorAll<HTMLElement>('[data-leque] [data-virada]'))
    if (alvo && !aberta.contains(alvo)) virar(aberta, false);
  const botao = alvo?.closest<HTMLButtonElement>('.carta__virar');
  if (!botao) return;
  const dialogo = botao.dataset['abreDialogo'];
  if (dialogo) {
    const d = document.getElementById(dialogo);
    if (d instanceof HTMLDialogElement && !d.open) d.showModal();
    return;
  }
  const carta = botao.closest<HTMLElement>('[data-carta]');
  if (!carta) return;
  virar(carta);
});

/* ---- View Transition ----
   transition:name geraria <style> inline, que a CSP bloqueia: o nome entra por CSSOM.
   A mesma carta pode aparecer no leque e na seção; dois nomes iguais cancelam a transição,
   então só uma por página recebe o nome. */
const nomear = (el: HTMLElement, nome: string): void => el.style.setProperty('view-transition-name', nome);
const slugDaRota = (u: URL): string | undefined => /^\/projetos\/([\w-]+)\/?$/.exec(u.pathname)?.[1];
const naTela = (el: HTMLElement): boolean => {
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.bottom > 0 && r.top < innerHeight;
};

document.addEventListener('astro:before-preparation', (e) => {
  const slug = slugDaRota(e.to);
  if (!slug || slugDaRota(e.from)) return; // de projeto para lista, a capa já tem o nome
  const clicada = e.sourceElement?.closest<HTMLElement>('[data-carta]');
  const alvo =
    clicada ??
    e.sourceElement?.closest('li, article, section')?.querySelector<HTMLElement>(`[data-carta][data-slug="${slug}"]`);
  if (!alvo) return;
  // na home, a carta em destaque já tem este nome: ele passa para a que foi clicada
  for (const c of document.querySelectorAll<HTMLElement>(`[data-carta][data-slug="${slug}"]`))
    c.style.removeProperty('view-transition-name');
  nomear(alvo, `carta-${slug}`);
});

let origem: string | undefined;
document.addEventListener('astro:before-swap', (e) => (origem = slugDaRota(e.from)));
document.addEventListener('astro:after-swap', () => {
  if (nomearCapa() || !origem) return;
  const iguais = [...document.querySelectorAll<HTMLElement>(`[data-carta][data-slug="${origem}"]`)];
  const alvo = iguais.find((c) => !c.closest('[data-leque]') && naTela(c)) ?? iguais.find(naTela);
  if (alvo) nomear(alvo, `carta-${origem}`);
});

/** A capa do projeto declara o próprio nome em data-vt. */
function nomearCapa(): boolean {
  const capa = document.querySelector<HTMLElement>('[data-carta][data-vt]');
  if (capa) nomear(capa, capa.dataset['vt'] ?? 'none');
  return !!capa;
}
document.addEventListener('astro:page-load', nomearCapa);
