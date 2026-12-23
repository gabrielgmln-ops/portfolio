// Rolagem suave só em clique de âncora da própria página. Não fica ligada o tempo todo porque o ClientRouter
// restaura a posição com scrollTo() ao voltar, e o "voltar" sairia deslizando a página inteira.
import { comMovimento } from './util';

const raiz = document.documentElement;
const desligar = (): void => void delete raiz.dataset['suave'];
let prazo = 0;

document.addEventListener(
  'click',
  (e) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !comMovimento()) return;
    const a = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[href]') : null;
    if (!a?.hash || a.origin !== location.origin || a.pathname !== location.pathname) return;
    raiz.dataset['suave'] = '';
    clearTimeout(prazo);
    prazo = window.setTimeout(desligar, 1500);
  },
  { capture: true },
);
addEventListener('scrollend', desligar);
document.addEventListener('astro:before-swap', desligar);
