# Relatório: Design

**Entregue:** `tokens.css`, `fonts.css`, `base.css`, `public/feltro.webp` e `docs/design-system.md`.

- Tema escuro com os valores aprovados, sem mudança. Tema claro novo: papel quente `#e6dcc6`, mais escuro que a carta, e texto verde-escuro.
- Cores da carta iguais nos dois temas.
- Playfair Display, Inter e JetBrains Mono, só com os pesos usados (6 arquivos), e reservas locais com medidas ajustadas no Chromium.
- Textura de 4 KB em ladrilho, sem filtro SVG nem `opacity`.
- Todos os pares usados passam em AA. A tabela está em `docs/design-system.md`.

**Decisões**

- `--ouro-texto` foi acrescentado: o dourado aprovado (`#c9a55a`) tem 3,95:1 sobre a luz do topo e não passa em texto pequeno. Títulos, botões e foco continuam com o tom aprovado.
- No tema claro, a carta tem 1,21:1 contra a mesa. A borda da carta vem da sombra e do contorno de 1 px em `--sombra-carta`, então não remova essa sombra.
- A luz do topo tem altura fixa. No protótipo ela esticava com a página inteira.

**Não verificado aqui:** o site montado. O build ficou para depois da integração dos componentes.
