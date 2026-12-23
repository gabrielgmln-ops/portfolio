// M0: "Olá → Hello → Hola" e a cortina curva subindo (~1,1 s no total), uma vez por sessão.
// Quando a cortina começa a subir, o leque é distribuído (M1).
import { marcarAberturaVista } from './ativar';
import { distribuir } from './distribuir';

const PALAVRAS = ['Olá', 'Hello', 'Hola'];
const TROCA = 240; // ms por palavra
const CORTINA = 400; // ms da subida (a mesma da transição em Abertura.astro)

export function abertura(): void {
  const raiz = document.documentElement;
  const intro = document.querySelector<HTMLElement>('.intro');
  if (!intro || raiz.dataset['intro'] === undefined) {
    intro?.remove();
    return;
  }
  marcarAberturaVista();
  // as costas só aparecem na distribuição: baixam agora, e só para quem vai vê-las
  document.querySelector<HTMLImageElement>('.leque__monte img')?.setAttribute('loading', 'eager');
  const p = intro.querySelector('p');
  let i = 0;
  const iv = setInterval(() => {
    i++;
    if (i < PALAVRAS.length) {
      if (p) p.textContent = PALAVRAS[i] ?? '';
      return;
    }
    clearInterval(iv);
    intro.classList.add('sai');
    distribuir();
    setTimeout(() => {
      intro.remove();
      delete raiz.dataset['intro'];
    }, CORTINA);
  }, TROCA);
  // saiu da página antes do fim: nada fica rodando
  document.addEventListener('astro:before-swap', () => clearInterval(iv), { once: true });
}
