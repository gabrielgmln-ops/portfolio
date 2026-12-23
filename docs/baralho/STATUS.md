# Status

Atualizado em 23/12/2026.

## A fazer

- Dar folga à página inicial no Lighthouse do celular

## Em aprovação

- Nada

## Aprovado

- Fase 0: branches, pastas, contrato v2.0, imagens neutras
- Back, B1 a B12, e Front, com artes e dados reais, integrados em `baralho/integracao` (`001d049`)
- Portão do sistema de inscrição: nome neutro, testes, imagens e texto conferidos em 23/12/2026
- Limpeza do tema antigo (T2) feita pelos dois setores em 23/12/2026: `dist/` caiu de cerca de 71 MB para 5,9 MB
- Correções do Diretor, telas ampliáveis e cinco marcos na linha do tempo, integrados em 23/12/2026

## Medição da junção (23/12/2026)

- 128 de 128 testes de unidade; e2e com 147 aprovados e 1 pulado (sitemap, só com `SITE_URL`)
- Lighthouse, Performance no mobile, mediana de 3: home 95 (93, 95, 95); as outras 9 páginas de 95 a 98
- Desktop, 1 execução: home 99, inscrição 100, Ledger 100
- Acessibilidade 100 em todas; "Boas práticas" 82 nesta máquina, pelo antivírus

## Medição final (23/12/2026)

- 124 de 124 testes de unidade; e2e com 162 aprovados e 1 pulado (sitemap)
- Lighthouse da home no mobile: 95 em 12 de 12 rodadas com a máquina ociosa, em duas sessões. Fora dessa condição, de 84 a 96
- Outras páginas no mobile, mediana de 3: `/projetos/` 95; as outras sete de 96 a 97; 404 com 98
- Desktop, 1 execução: 100 em todas. Acessibilidade 100. "Boas práticas" 82 e 81 nesta máquina, pelo antivírus

## Publicação (23/12/2026)

- Versão 8 na `main` (`abaa6bc`), com a CI verde; 17 páginas conferidas no ar
- Lighthouse na CI, mobile, mediana de 3, em duas execuções: home 97 e 96, com uma medição em 87; as outras de 97 a 98. Desktop: 100 em todas
- A CI em Linux reprovou três vezes antes: etiqueta da carta, teste dessa etiqueta e salto das fontes em `/projetos/`

## Linha de base (commit f312a09, 23/12/2026)

| Verificação              | Resultado                                                                        |
| ------------------------ | -------------------------------------------------------------------------------- |
| `pnpm install`           | ok                                                                               |
| `pnpm check`             | 79 arquivos, 0 erros, 0 avisos, 1 dica                                           |
| `pnpm lint`              | ok                                                                               |
| `pnpm format:check`      | ok                                                                               |
| `pnpm test`              | 63 de 63                                                                         |
| `pnpm build`             | ok, 18 páginas                                                                   |
| `pnpm test:e2e` na CI    | 127 passaram, 6 pulados                                                          |
| `pnpm test:e2e` local    | 127 passaram, 6 pulados, com o Chromium 1248 instalado em 23/12/2026             |
| e2e local, Chromium 1259 | 92 passaram, 35 falharam, 6 pulados                                              |
| Lighthouse mobile na CI  | **reprovado só na home**: Performance 91 (84, 91 e 90); as outras 8 páginas ≥ 95 |
| Lighthouse desktop       | não medido: a CI para quando o mobile reprova                                    |

As 35 falhas com o Chromium 1259 têm uma causa só: avisos no console sobre `interest-cohort` e `browsing-topics` no cabeçalho `Permissions-Policy` do `vercel.json`. Quando o Playwright for atualizado, o e2e vai quebrar na CI. A correção é tirar os dois recursos do cabeçalho.
