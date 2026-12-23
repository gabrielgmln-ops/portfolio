// Fonte única do baralho: qual carta é de qual projeto. O MDX não repete a carta.
import type { CartaBaralho, CartaId, Naipe, Valor } from '../types';

/** slug do projeto → carta. Projeto `planejado` fica fora daqui. */
export const CARTA_POR_SLUG: Readonly<Record<string, CartaId>> = {
  'ledger-api': 'A-espadas',
  'gateway-seguranca': 'K-espadas',
  'pix-simulado': 'Q-espadas',
  'motor-antifraude': 'J-espadas',
  'devsecops-siem': '10-espadas',
  'operacao-cofre': '9-espadas',
  'robo-fechamento': '8-espadas',
  'rastreador-importacao': 'K-ouros',
  landed: 'Q-ouros',
  'despachante-digital': 'J-ouros',
  'monitor-cambio': '10-ouros',
  'inscricao-encontros': 'A-copas',
  portfolio: 'coringa',
};

/** Rei de Copas: reservado para o perfil, nunca para um projeto. */
export const CARTA_PERFIL = 'K-copas' satisfies CartaId;
/** O único projeto que pode usar o coringa. */
export const SLUG_CORINGA = 'portfolio';

export interface NaipeDef {
  naipe: Naipe;
  simbolo: '♠' | '♦' | '♥' | '♣';
  cor: 'preta' | 'vermelha';
  /** nome do naipe na carta: "Ás de Espadas" */
  nome: string;
  titulo: string;
  descricao: string;
}

/** Na ordem em que os grupos aparecem. */
export const NAIPES: readonly NaipeDef[] = [
  {
    naipe: 'espadas',
    simbolo: '♠',
    cor: 'preta',
    nome: 'Espadas',
    titulo: 'Plataforma bancária',
    descricao: 'Uma API bancária e os serviços em volta dela.',
  },
  {
    naipe: 'ouros',
    simbolo: '♦',
    cor: 'vermelha',
    nome: 'Ouros',
    titulo: 'Comércio exterior',
    descricao: 'A outra formação: conferir documento, câmbio e prazo. Em software, esse hábito vira teste.',
  },
  {
    naipe: 'copas',
    simbolo: '♥',
    cor: 'vermelha',
    nome: 'Copas',
    titulo: 'Pessoas e comunidade',
    descricao: 'Software para gente de verdade, com privacidade desde a primeira ficha.',
  },
  {
    naipe: 'paus',
    simbolo: '♣',
    cor: 'preta',
    nome: 'Paus',
    titulo: 'Ferramentas',
    descricao: 'O que uso para construir os projetos.',
  },
];

/** Do maior para o menor: é a ordem dentro do naipe. */
export const VALORES: readonly Valor[] = ['A', 'K', 'Q', 'J', '10', '9', '8', '7', '6', '5', '4', '3', '2'];

const NOME_VALOR: Partial<Record<Valor, string>> = { A: 'Ás', K: 'Rei', Q: 'Dama', J: 'Valete' };

export function ehCartaId(id: string): id is CartaId {
  return id === 'coringa' || NAIPES.some((n) => VALORES.some((v) => id === `${v}-${n.naipe}`));
}

export function montarCarta(id: CartaId): CartaBaralho {
  if (id === 'coringa') return { id, simbolo: '★', cor: 'dourada', nome: 'Coringa' };
  for (const n of NAIPES)
    for (const valor of VALORES)
      if (id === `${valor}-${n.naipe}`)
        return {
          id,
          valor,
          naipe: n.naipe,
          simbolo: n.simbolo,
          cor: n.cor,
          nome: `${NOME_VALOR[valor] ?? valor} de ${n.nome}`,
        };
  throw new Error(`Carta desconhecida: ${id}`);
}

export function cartaDoSlug(slug: string): CartaBaralho | undefined {
  const id = Object.hasOwn(CARTA_POR_SLUG, slug) ? CARTA_POR_SLUG[slug] : undefined;
  return id && montarCarta(id);
}
