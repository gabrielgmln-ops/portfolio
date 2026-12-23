// Naipes desenhados à mão em SVG (viewBox 0 0 100 100). Os caracteres ♠♦♥♣ viram emoji em alguns celulares.
// Usados por Naipe.astro e pela imagem OG.
import type { CartaBaralho, Naipe } from './baralho';

export type Simbolo = Naipe | 'coringa';

export const CAMINHO: Record<Simbolo, string> = {
  espadas:
    'M50 4C59 23 93 39 93 62C93 75 83 83 72 83C64 83 58 79 54 73C55 83 59 91 67 96L33 96C41 91 45 83 46 73C42 79 36 83 28 83C17 83 7 75 7 62C7 39 41 23 50 4Z',
  ouros: 'M50 3C58 21 72 38 87 50C72 62 58 79 50 97C42 79 28 62 13 50C28 38 42 21 50 3Z',
  copas: 'M50 95C41 77 6 59 6 32C6 16 17 7 29 7C39 7 47 13 50 24C53 13 61 7 71 7C83 7 94 16 94 32C94 59 59 77 50 95Z',
  paus: 'M50 4A21 21 0 0 1 64.5 40.2A21.5 21.5 0 1 1 54 69C55 81 59 90 67 96L33 96C41 90 45 81 46 69A21.5 21.5 0 1 1 35.5 40.2A21 21 0 0 1 50 4Z',
  coringa: 'M50 3L61.5 36.2L96.6 36.9L68.6 58.1L78.8 91.7L50 71.6L21.2 91.7L31.4 58.1L3.4 36.9L38.5 36.2Z',
};

export const simboloDe = (c: Pick<CartaBaralho, 'naipe'>): Simbolo => c.naipe ?? 'coringa';
