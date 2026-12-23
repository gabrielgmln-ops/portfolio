# Back: QA de dados

23/12/2026. Só mexi em `tests/unit/` e neste relatório.

## Testes novos

55 testes em `tests/unit/baralho/`:

- `regras.test.ts`: tabela oficial escrita à mão, nomes, símbolos e cores; cada regra de `validarBaralho`, `validarCobertura` e do schema, com exemplo inválido e a mensagem exata; `mao`, `contagem`, `cartaProjeto` e `imagens`.
- `acervo.test.ts`, sobre os MDX reais: 12 projetos (7 ♠, 4 ♦, 1 ♥) sem o coringa, imagens em disco, nenhum texto do tema antigo, nenhum `[PENDENTE]` publicado, números de `metricas` presentes no corpo, e o projeto novo sem link e sem CPF.

## Mutações

Feitas numa cópia isolada, com 121 testes. As 13 foram detectadas:

| Mutação                              | Testes que falham |
| ------------------------------------ | ----------------- |
| Trocar duas cartas na tabela         | 3                 |
| Inverter a ordem da mão              | 1                 |
| Tirar a regra do Rei de Copas        | 1                 |
| Tirar a regra de carta repetida      | 1                 |
| Tirar a regra de planejado com carta | 1                 |
| Tirar a regra de visível sem carta   | 3                 |
| Aceitar `carta` no MDX               | 1                 |
| Tirar a regra da pasta das imagens   | 1                 |
| Clonar o objeto da imagem            | 1                 |
| Pôr `demo` no projeto novo           | 1                 |
| Pôr um CPF no projeto novo           | 1                 |
| Voltar a métrica da Ledger para 33   | 1                 |
| Citar uma imagem que não existe      | 1                 |

## Comandos

| Comando              | Resultado                                                             |
| -------------------- | --------------------------------------------------------------------- |
| `astro check`        | 83 arquivos, 0 erros, 0 avisos, 51 dicas (uso do que é `@deprecated`) |
| `eslint .`           | ok                                                                    |
| `prettier --check .` | ok                                                                    |
| `vitest run`         | 122 de 122                                                            |
| `pnpm build`         | ok, 19 páginas                                                        |
| `portao.mjs`         | os 6 itens ok                                                         |
| `playwright test`    | 133 passaram, 6 pulados, 0 falhas, com o front antigo                 |

## Busca manual

Além do portão, procurei em arquivos, nomes, `dist/` e commits os nomes próprios extraídos do sistema de origem, o endereço dele e termos do mesmo campo, com e sem acento. Nenhuma ocorrência. O único acerto era o fuso "São Paulo", que não identifica nada.

## Correção na revisão

O filtro do tema antigo não pegava a palavra com acento (`\b` não reconhece letra acentuada). Corrigido, com um teste do próprio filtro.

## Limites

- Inteiros abaixo de 10 em `metricas` não são conferidos contra o corpo, porque o texto costuma escrevê-los por extenso.
- Os testes não leem imagens. As quatro telas usadas foram conferidas a olho pelo Conteúdo.
- As funções de `conteudo.ts` dependem do Astro: os testes cobrem o núcleo puro que elas chamam, e o build cobre o carregamento e a validação. `getMao()` e `getContagem()` só rodam no build quando o Front passar a usá-las.
