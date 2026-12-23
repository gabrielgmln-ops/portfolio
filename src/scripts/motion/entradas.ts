// M4: o que está abaixo da dobra chega com 12 px (e até 2° nas cartas), uma única vez.
// Nenhum CSS esconde esses elementos: sem este script, a página já está pronta.
import { curva } from './util';

const DURACAO = 420;
const INTERVALO = 40;

let io: IntersectionObserver | undefined;

export function entradas(): void {
  io?.disconnect();
  const easing = curva('--saida');
  io = new IntersectionObserver((es, obs) => {
    let n = 0;
    for (const e of es) {
      const passou = e.boundingClientRect.bottom <= 0;
      if (!e.isIntersecting && !passou) continue;
      obs.unobserve(e.target);
      if (passou) continue;
      const carta = e.target.matches('[data-entra="carta"], [data-carta]');
      const giro = carta ? ` rotate(${n % 2 ? 2 : -2}deg)` : '';
      e.target.animate([{ opacity: 0, transform: `translateY(12px)${giro}` }, {}], {
        duration: DURACAO,
        delay: n * INTERVALO,
        easing,
        fill: 'backwards',
      });
      n++;
    }
  });
  // o que já está na tela (ou acima dela) fica como está
  for (const el of document.querySelectorAll('[data-entra]'))
    if (el.getBoundingClientRect().top >= innerHeight) io.observe(el);
}
