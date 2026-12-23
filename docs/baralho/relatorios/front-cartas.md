# Relatório: Cartas (Front)

23/12/2026. Medido no servidor de desenvolvimento, em modo `fixtures`, com o Chromium do Playwright.

## Entregue

- `src/ui/naipes.ts`: ♠ ♦ ♥ ♣ e a estrela em SVG próprio. `Naipe.astro` desenha.
- `OrnamentoFigura.astro`: coroa (K), tiara (Q) e penacho (J), em linhas geométricas próprias. As cartas de número levam as pintas na quantidade certa (10 = 5 + 5) e o ás tem a pinta grande.
- `CartaBaralho.astro`: frente, verso com a prova, versão estática, miniatura e versão que abre diálogo.
- `CostasBaralho.astro` e `LequeCartas.astro`.
- `src/scripts/motion/cartas.ts`: virar, abrir diálogo e nomear a View Transition.

## Verificado em 1440 e 375 px

- Os textos cabem na frente e no verso das 12 cartas de projeto (altura e largura do conteúdo medidas). Menor corpo: 11 px.
- Clique e toque na face atravessam até o botão. Virada, a carta também desvira pelo clique no verso.
- Enter e Espaço viram. Com a carta fechada, o Tab pula o link do verso (`inert`); aberta, chega nele.
- O link do verso recebe o ponteiro e tem 28 px de altura.
- O leque inteiro cabe em 375 px (de 25 a 349 px), sem rolagem horizontal. Só uma carta do leque fica virada.
- Prettier e ESLint limpos.

## Não verificado aqui

- View Transition carta → capa: depende das páginas novas. Fica para o QA.
- Firefox e Safari, axe e movimento reduzido no navegador.
