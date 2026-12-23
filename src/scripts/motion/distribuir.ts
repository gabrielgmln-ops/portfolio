// M1: as cartas do leque saem de debaixo de um monte de costas e chegam ao lugar que o CSS define.
// Só o ponto de partida é escrito aqui; o destino é sempre o estilo da página (hover e virada inclusive).
import { curva } from './util';

const DURACAO = 480;
const INTERVALO = 60;
const RECOLHER = 260;
const DESCIDA = '58%'; // o monte fica abaixo do centro do leque

export function distribuir(): void {
  const leque = document.querySelector<HTMLElement>('[data-leque]');
  const monte = leque?.querySelector<HTMLElement>('.leque__monte');
  const slots = [...(leque?.querySelectorAll<HTMLElement>('.leque__slot') ?? [])];
  if (!leque || !monte || !slots.length) return;

  const escala = getComputedStyle(leque).getPropertyValue('--escala').trim() || '1';
  const noMonte = `translateY(${DESCIDA}) rotate(0deg) scale(${escala})`;
  monte.style.display = 'block';
  monte.style.zIndex = '9'; // cobre as cartas que ainda não saíram

  const cartas = slots.map((s, i) =>
    s.animate([{ transform: noMonte }, {}], {
      duration: DURACAO,
      delay: i * INTERVALO,
      easing: curva('--saida'),
      fill: 'backwards',
    }),
  );
  const saida = monte.animate(
    [
      { transform: noMonte, opacity: 1 },
      { transform: `translateY(75%) rotate(0deg) scale(${escala})`, opacity: 0 },
    ],
    { duration: RECOLHER, delay: slots.length * INTERVALO, easing: 'ease-in', fill: 'both' },
  );

  // clique ou tecla: quem quer usar a página não espera
  const controle = new AbortController();
  const terminar = (): void => {
    for (const a of [...cartas, saida]) a.finish();
  };
  addEventListener('pointerdown', terminar, { signal: controle.signal });
  addEventListener('keydown', terminar, { signal: controle.signal });

  void saida.finished
    .catch(() => undefined)
    .then(() => {
      monte.style.removeProperty('display');
      monte.style.removeProperty('z-index');
      saida.cancel();
    });
  void Promise.allSettled(cartas.map((a) => a.finished)).then(() => controle.abort());
}
