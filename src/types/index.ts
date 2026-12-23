import type { ImageMetadata } from 'astro';

export type Status = 'planejado' | 'em-desenvolvimento' | 'concluido';
export type Trilha = 'bancos' | 'cyber' | 'comex' | 'variado';
export type EstadoCarta = 'em-desenvolvimento' | 'revelada';

export type Naipe = 'espadas' | 'ouros' | 'copas' | 'paus';
export type Valor = 'A' | 'K' | 'Q' | 'J' | '10' | '9' | '8' | '7' | '6' | '5' | '4' | '3' | '2';
export type CartaId = `${Valor}-${Naipe}` | 'coringa';

export interface CartaBaralho {
  id: CartaId;
  /** ausente no coringa */
  valor?: Valor;
  /** ausente no coringa */
  naipe?: Naipe;
  simbolo: '♠' | '♦' | '♥' | '♣' | '★';
  cor: 'preta' | 'vermelha' | 'dourada';
  /** "Ás de Espadas", "Dama de Ouros", "Coringa" */
  nome: string;
}
export interface CartaProjeto {
  carta: CartaBaralho;
  estado: EstadoCarta;
  /** nome acessível: "Ás de Espadas: Ledger API, concluído" */
  rotulo: string;
}
export interface GrupoNaipe {
  naipe: Naipe;
  titulo: string;
  descricao: string;
  projetos: Project[];
}
export interface ImagemProjeto {
  src: ImageMetadata;
  alt: string;
  legenda?: string;
}

export interface GithubInfo {
  url: string;
  ultimoCommit: Date;
  linguagens: Record<string, number>;
  buscadoEm: Date;
}
export interface Metrica {
  numero: number;
  casas?: number;
  prefixo?: string;
  sufixo?: string;
  rotulo: string;
}
export interface LinhaFicha {
  rotulo: string;
  valor: string;
}
export interface Project {
  slug: string;
  titulo: string;
  ordem: number;
  status: Status;
  trilha: Trilha[];
  /** só nos visíveis; planejado não tem carta */
  carta?: CartaBaralho;
  imagens?: ImagemProjeto[];
  /** undefined quando [PENDENTE] */
  resumo?: string;
  /** undefined quando [PENDENTE] */
  papel?: string;
  tecnologias: string[];
  competencias: string[];
  /** undefined quando [PENDENTE] */
  prova?: string;
  resultado?: string;
  resultadoNumero?: number;
  medidoEm?: Date;
  /** só com status concluido */
  metricas?: Metrica[];
  ficha?: LinhaFicha[];
  stackCurta?: string;
  linhaIndice?: string;
  repo?: string;
  demo?: string;
  destaque?: 'principal' | 'secundario';
  plataforma?: 'bank-platform';
  estudoDeCaso: boolean;
  ano: number;
  atualizadoEm: Date;
  changelog: { data: Date; texto: string }[];
  github?: GithubInfo;
}
export interface Milestone {
  data: Date;
  titulo: string;
  descricao?: string;
  tipo: 'formacao' | 'trabalho' | 'projeto';
  planejado: boolean;
}
export interface Perfil {
  nome: string;
  apresentacao?: string;
  email?: string;
  github?: { usuario: string; url: string };
  linkedin?: string;
  idiomas: { idioma: string; nivel: string }[];
}
