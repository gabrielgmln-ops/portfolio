# Back: Arquiteto do baralho

23/12/2026. Passo 1 da migração: entra o contrato v2.0 e o tema antigo continua funcionando.

## O que mudou

- `src/content/baralho.ts`: tabela slug → carta, naipes, ordem dos valores, carta do perfil e `montarCarta()`.
- `src/types/index.ts`: tipos da v2.0. `Arcano`, `ArcanoId`, `Carta` e `Project.arcano` estão `@deprecated`.
- `src/lib/conteudo.ts`: `getCartaProjeto`, `getMao`, `getCartaPerfil` e `getContagem`. `getCarta()` está `@deprecated`.
- `src/lib/validacao.ts`: `validarBaralho()` (dentro de `validarColecao`) e `validarCobertura()` (só no build).
- `imagens` no schema: arquivo em `src/assets/projetos/<slug>/` e `alt` obrigatório. `[PENDENTE]` no `alt` retira a imagem; na legenda, retira só a legenda.
- Arcano temporário `provisorio`, sem arte: a carta antiga mostra o verso.

A carta vem só da tabela, como manda o contrato. Um MDX com o campo `carta` quebra o build.

## Verificação

| Comando ou cenário                                      | Resultado                                                       |
| ------------------------------------------------------- | --------------------------------------------------------------- |
| `astro check`                                           | 81 arquivos, 0 erros, 0 avisos, 51 dicas                        |
| `eslint .`                                              | ok                                                              |
| `vitest run`                                            | 63 de 63 (testes antigos, sem alteração)                        |
| `pnpm build` com o front antigo, sem `validarCobertura` | ok, 18 páginas                                                  |
| `astro build` no estado atual                           | **falha de propósito**: `inscricao-encontros` ainda não tem MDX |
| `astro build` com um MDX temporário e imagem existente  | ok; 7 ♠, 4 ♦, 1 ♥, total 12                                     |
| `astro build` com nome de imagem errado                 | falha: `ImageNotFound`                                          |
| `astro build` com `carta` no MDX                        | falha com a mensagem do schema                                  |

As dicas passaram de 1 para 51: todas (`ts(6385)` e `ts(6387)`) apontam uso do que está `@deprecated` e somem na limpeza.
Os arquivos temporários foram apagados. As regras novas ainda não têm teste de unidade: é tarefa do QA.

## Pendência

- O build só volta a fechar com `src/content/projetos/inscricao-encontros.mdx`, com `arcano: provisorio`.
