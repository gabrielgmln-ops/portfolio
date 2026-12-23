// Mapa único carta → arte. Os imports são fixos: se faltar um arquivo, o build quebra.
// Carta fora do mapa mostra o naipe em SVG (CartaBaralho.astro).
import type { ImageMetadata } from 'astro';
import type { Image } from 'astro:assets';
import type { ComponentProps } from 'astro/types';
import aCopas from '../assets/baralho/A-copas.webp';
import aEspadas from '../assets/baralho/A-espadas.webp';
import kEspadas from '../assets/baralho/K-espadas.webp';
import qEspadas from '../assets/baralho/Q-espadas.webp';
import jEspadas from '../assets/baralho/J-espadas.webp';
import dezEspadas from '../assets/baralho/10-espadas.webp';
import noveEspadas from '../assets/baralho/9-espadas.webp';
import oitoEspadas from '../assets/baralho/8-espadas.webp';
import kOuros from '../assets/baralho/K-ouros.webp';
import qOuros from '../assets/baralho/Q-ouros.webp';
import jOuros from '../assets/baralho/J-ouros.webp';
import dezOuros from '../assets/baralho/10-ouros.webp';
import coringa from '../assets/baralho/coringa.webp';
import type { CartaBaralho } from './baralho';

export { default as COSTAS } from '../assets/baralho/costas.webp';

const ARTES: Partial<Record<CartaBaralho['id'], ImageMetadata>> = {
  'A-espadas': aEspadas,
  'K-espadas': kEspadas,
  'Q-espadas': qEspadas,
  'J-espadas': jEspadas,
  '10-espadas': dezEspadas,
  '9-espadas': noveEspadas,
  '8-espadas': oitoEspadas,
  'K-ouros': kOuros,
  'Q-ouros': qOuros,
  'J-ouros': jOuros,
  '10-ouros': dezOuros,
  'A-copas': aCopas,
  coringa,
};

export const arteDe = (c: Pick<CartaBaralho, 'id'>): ImageMetadata | undefined => ARTES[c.id];

/**
 * Os mesmos formatos e tamanhos em toda carta: a arte repetida na página baixa uma vez só.
 * Prioridade sempre baixa (fetchpriority nos componentes): o LCP é texto, medido em 23/12/2026.
 */
export const TAMANHOS = {
  format: 'webp', // neste traço o AVIF pesa quase o mesmo, e um <picture> por carta engorda o HTML
  widths: [248, 496, 744],
  sizes: '15.5rem',
  quality: 60,
} satisfies Partial<ComponentProps<typeof Image>>;
