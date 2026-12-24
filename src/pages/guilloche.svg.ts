// Fundo guilloché do hero, gerado no build (mesma fórmula do protótipo v7: 8 hipotrocoides).
// Arquivo à parte (cacheável) em vez de paths dentro do HTML.
// r e a são proporcionais a R, então as 8 curvas são a mesma em escalas diferentes: um path só, repetido com
// <use>. O traço é dividido pela escala para manter a espessura. De 27 KB para menos de 5 KB com gzip.
import type { APIRoute } from 'astro';

const R = 440;

function curva(): string {
  const r = R * 0.29;
  const a = R * 0.22;
  let d = '';
  for (let t = 0; t <= Math.PI * 2 + 0.01; t += Math.PI / 360) {
    const x = (R - r) * Math.cos(t) + a * Math.cos(((R - r) / r) * t);
    const y = (R - r) * Math.sin(t) - a * Math.sin(((R - r) / r) * t);
    d += (t ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
  }
  return d;
}

function copias(): string {
  let h = '';
  for (let k = 0; k < 8; k++) {
    const escala = (10 - k) / 10; // R = 440 - 44k
    const traco = (k % 2 ? 0.6 : 1) / escala;
    h += `<use href="#c" transform="scale(${escala})" stroke-width="${+traco.toFixed(4)}"/>`;
  }
  return h;
}

export const GET: APIRoute = () =>
  new Response(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-500 -500 1000 1000" fill="none" stroke="#C9A96A" stroke-opacity=".11"><defs><path id="c" d="${curva()}"/></defs>${copias()}</svg>`,
    { headers: { 'Content-Type': 'image/svg+xml' } },
  );
