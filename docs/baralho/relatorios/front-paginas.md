# Relatório · Páginas

Todas as páginas usam a linguagem do baralho. Textos de projeto, números e contagens vêm de `src/ui/baralho.ts`.

## Feito

- **Home:** hero com leque, Ás de Espadas com log, Espadas, Ouros, Copas, Sobre, Paus e Coringa com diálogo.
- **Internas:** `/projetos` (mão por naipe e lista), `/projetos/[slug]` (capa, números, ficha, galeria, estudo de caso), `/plataforma`, `/sobre`, `/404`, `/_kit` e `/og/[slug].png`.
- **Moldura:** topo, menu, rodapé com contagem calculada, `favicon.svg`, preload só da Playfair 800.
- **Removidos:** Declaracao, FaixaPlataforma, Trabalho, PreviaCursor e o guilloché.
- **"Código privado":** aparece quando o projeto não tem repositório nem demo, mas tem telas publicadas.

## Diferenças do protótipo

- Espadas em duas colunas no desktop: seis cartas em fileira deixavam uma sozinha.
- Fileiras com rolagem horizontal no celular: o protótipo estourava a largura em 375 px.
- Links do topo só no menu abaixo de 56rem. Sem JS eles voltam para o topo.
- Log do teste na largura toda do painel, para não sobrar vazio sob a carta.

## Verificação (build com `--mode fixtures`)

- `astro check` sem erros; eslint limpo.
- 8 rotas em 375, 768 e 1440, nos dois temas, com movimento reduzido: um h1 por página e sem estouro horizontal. O único erro de console foi o status 404 da página 404.
- axe em 375 e 1440: nenhuma violação. O contraste fica "incompleto" por causa da textura do fundo; vale a tabela de `docs/design-system.md`.
- Menu: foco entra no painel, Esc fecha e devolve o foco.

## Pendente

- Build normal e testes e2e: dependem da v2.0 do conteúdo e da revisão dos testes.
- Movimento ligado, View Transitions e Lighthouse não foram verificados aqui.
- Números da Ledger divergem no conteúdo: `metricas` diz 94,7% e 33 testes; `linhaIndice` e o estudo dizem 94,2%, e o estudo, 47 testes.
