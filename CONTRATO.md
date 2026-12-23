# Contrato back-end ↔ front-end

O front-end importa **somente** de `src/lib/conteudo.ts` (e `src/lib/contato.ts` para o formulário).
Tipos completos: `src/types/index.ts` (reexportados por `conteudo.ts`).

## Funções

| Função                  | Retorno                              | Garantia                                                                                        |
| ----------------------- | ------------------------------------ | ----------------------------------------------------------------------------------------------- |
| `getProjetosVisiveis()` | `Promise<Project[]>`                 | só `em-desenvolvimento` e `concluido`; ano desc, depois `ordem` asc                             |
| `getRoteiro(n = 4)`     | `Promise<Project[]>`                 | só `planejado`, `ordem` asc, **no máximo 4** (n é limitado a [0, 4])                            |
| `getProjeto(slug)`      | `Promise<Project \| undefined>`      | um projeto por vez                                                                              |
| `getMarcos()`           | `Promise<Milestone[]>`               | ordem cronológica                                                                               |
| `getCompetencias()`     | `Promise<Record<string, Project[]>>` | só projetos visíveis                                                                            |
| `getPerfil()`           | `Perfil`                             | campos pendentes vêm `undefined`                                                                |
| `getEstudo(slug)`       | `Promise<Estudo \| undefined>`       | corpo MDX renderizável + títulos `##` com id; `undefined` se vazio ou com qualquer `[PENDENTE]` |
| `enviarContato(dados)`  | ver `src/lib/contato.ts`             | `{ ok: true } \| { ok: false; erro; campos? }`                                                  |

## Regras garantidas (com teste)

- Nenhuma função pública devolve todos os projetos de uma vez.
- `resultado` / `resultadoNumero` / `medidoEm` só existem quando `status === 'concluido'`.
- Todo `[PENDENTE]` chega como `undefined` (ou `[]` em listas); nunca como texto.
- `github` pode faltar (falha da API nunca vira dado estimado).
- `resultadoNumero` ausente → o contador não anima.

## v2.0: baralho

Vale a partir de 2026-12-23. As funções da v1.3 continuam iguais, exceto `getCarta()`, que saiu na v2.1.

```ts
export type Naipe = 'espadas' | 'ouros' | 'copas' | 'paus';
export type Valor = 'A' | 'K' | 'Q' | 'J' | '10' | '9' | '8' | '7' | '6' | '5' | '4' | '3' | '2';

export type CartaId = `${Valor}-${Naipe}` | 'coringa';

export interface CartaBaralho {
  id: CartaId;
  valor?: Valor; // ausente no coringa
  naipe?: Naipe; // ausente no coringa
  simbolo: '♠' | '♦' | '♥' | '♣' | '★';
  cor: 'preta' | 'vermelha' | 'dourada';
  nome: string; // "Ás de Espadas", "Dama de Ouros", "Coringa"
}

export type EstadoCarta = 'em-desenvolvimento' | 'revelada';

export interface CartaProjeto {
  carta: CartaBaralho;
  estado: EstadoCarta;
  rotulo: string; // nome acessível: "Ás de Copas: Sistema de Inscrição para Encontros, concluído"
}

export interface GrupoNaipe {
  naipe: Naipe;
  titulo: string;
  descricao: string;
  projetos: Project[];
}

export function getCartaProjeto(p: Project): CartaProjeto | undefined; // planejado → undefined
export function getMao(): Promise<GrupoNaipe[]>; // ♠, ♦, ♥, nesta ordem; só visíveis; sem grupo vazio
export function getCartaPerfil(): CartaBaralho; // Rei de Copas
export function getContagem(): Promise<{ total: number; porNaipe: Record<Naipe, number> }>;
```

`Project` ganha dois campos opcionais: `carta?: CartaBaralho` e `imagens?: { src: ImageMetadata; alt: string; legenda?: string }[]`.

### Garantias

- O mapa slug → carta mora só em `src/content/baralho.ts`. O MDX não repete a carta.
- Em `getMao()`, os projetos vêm por valor: A, K, Q, J, 10, 9, 8.
- O coringa (`portfolio`) não tem naipe: fica fora de `getMao()` e de `getContagem()`. Assim, `total` é sempre a soma de `porNaipe`.
- O Rei de Copas é o perfil: não entra em `getMao()` nem na contagem.
- `porNaipe` traz sempre os quatro naipes. `paus` vale 0.
- `imagens` só traz arquivos que existem em `src/assets/projetos/<slug>/`. Nome errado no MDX quebra o build. `alt` nunca é vazio.

### Migração: concluída em 2026-12-23

O tema antigo saiu dos tipos, das funções, do conteúdo e dos componentes. `getCartaProjeto()` é a única forma de obter a carta de um projeto.

## Changelog

- 2026-10-21 · v1 publicada.
  - Diferenças em relação ao rascunho do prompt: `resumo`, `papel` e `prova` são **opcionais** (`[PENDENTE]` → `undefined`).
  - `trilha` sempre array (pode ser `[]` quando pendente).
  - `Perfil` definido: `nome`, `apresentacao?`, `email?`, `github?: { usuario, url }`, `linkedin?`, `idiomas`.
- 2026-10-21 · v1.1
  - Contato: `src/lib/contato.ts` com `enviarContato`, `validarContato`, `montarMailto`, `HONEYPOT_CAMPO = 'site'`.
    Lançamento usa `mailto:`; o erro `'limite'` fica reservado para uma futura função serverless.
  - `validarContato` devolve `{ ok: true }` sem `dados` quando o honeypot vem preenchido (descarte silencioso).
  - SEO: `src/lib/seo.ts` (`jsonLdPerson()`, metas OG/canonical) para o layout do front usar.
  - Restrições da CSP para o front: nada de `<script is:inline>` nem atributo `style`.
- 2026-10-23 · v1.2
  - `getEstudo(slug)`: expõe o corpo do MDX ao estudo de caso (issue 1 do front). Corpo com `[PENDENTE]` não é publicado (`corpoPublicavel`, com teste).
- 2026-10-29 · v1.3
  - `Project` ganha campos opcionais: `metricas?: { numero; casas?; prefixo?; sufixo?; rotulo }[]` (só com status `concluido`, como `resultado`), `ficha?: { rotulo; valor }[]`, `stackCurta?: string` e `linhaIndice?: string` (≤ 90 caracteres).
  - Item de `ficha` com `[PENDENTE]` é retirado inteiro; `metricas` só chega quando `concluido`.
  - Novo arcano `imperatriz` (III). Mapeamento: I Mago → motor-antifraude, II Sacerdotisa → operacao-cofre, III Imperatriz → pix-simulado, IV Imperador → gateway-seguranca, V Hierofante → devsecops-siem. Planejados remanejados: comex-stat → lua, agendamento → forca, assistente-aduaneiro → torre.
  - Artes 01–05 declaradas como `.png`; enquanto o arquivo não existir, a carta usa o verso. O glob das cartas aceita `*.{jpg,png}`.
- 2026-10-30 · v1.3.1 (só conteúdo; o schema não muda)
  - Novos arcanos `enforcado` (XII, O Enforcado) e `diabo` (XV, O Diabo). `enamorados` passa a se chamar "Os Amantes".
  - Mapeamento: VI Amantes → rastreador-importacao, VII Carro → despachante-digital, IX Eremita → landed, X Roda da Fortuna → monitor-cambio, XI Força → robo-fechamento. Planejados remanejados: open-finance → enforcado, motor-de-busca → diabo; `agendamento` saiu do acervo (ficou sem carta livre).
  - Artes 06, 07 e 09–11 declaradas como `.png`; enquanto o arquivo não existir, a carta usa o verso.
- 2026-12-23 · v2.0
  - Baralho: `Naipe`, `Valor`, `CartaId`, `CartaBaralho`, `CartaProjeto`, `GrupoNaipe`, `getCartaProjeto()`, `getMao()`, `getCartaPerfil()` e `getContagem()`.
  - `Project` ganha `carta?` e `imagens?`. `arcano` e `getCarta()` ficam `@deprecated` até a limpeza.
  - Projeto novo `inscricao-encontros`, com o arcano temporário `provisorio`.
- 2026-12-23 · v2.1 (limpeza)
  - Saem `Project.arcano`, `ArcanoId`, `Arcano`, `Carta`, `getCarta()` e `src/content/arcanos.ts`. Campo antigo num MDX é acusado pelo teste do acervo.
  - `EstadoCarta` perde `'verso'`, que nenhuma função devolvia: projeto `planejado` não tem carta.
