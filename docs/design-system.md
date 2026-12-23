# Design system — v8 "Baralho"

Fonte única: `src/styles/tokens.css`. Utilitários em `src/styles/base.css`. Referência visual: o protótipo v8 aprovado.

## Tema

- `data-tema` no `<html>`: `escuro` (padrão, feltro) ou `claro` (mesa de papel quente). Chave `tema` no `localStorage`.
- `public/tema.js` aplica a escolha antes do primeiro paint; `src/scripts/tema.ts` alterna pelo botão `[data-tema-botao]`.
- As cartas têm as mesmas cores nos dois temas. Só a mesa muda.

## Cores da mesa

| Token           | Escuro    | Claro     | Uso                                      |
| --------------- | --------- | --------- | ---------------------------------------- |
| `--feltro`      | `#0e3b2c` | `#e6dcc6` | fundo                                    |
| `--feltro-2`    | `#0a2c21` | `#dccfb4` | fundo profundo, rodapé, abertura         |
| `--feltro-luz`  | `#145140` | `#eee6d5` | luz no topo da mesa                      |
| `--painel`      | `#0b3024` | `#dacdb2` | blocos de destaque (opaco)               |
| `--texto`       | `#efe9da` | `#12301f` | texto                                    |
| `--texto-2`     | `#cfd2c3` | `#37493d` | texto de apoio                           |
| `--texto-3`     | `#adbcae` | `#3f4d42` | rótulos                                  |
| `--ouro`        | `#c9a55a` | `#664a10` | títulos grandes, foco, botões, traços    |
| `--ouro-texto`  | `#dcbd78` | `#664a10` | dourado em texto pequeno                 |
| `--ouro-tinta`  | `#0a2c21` | `#fffaf0` | texto sobre `--ouro`                     |
| `--linha`       | `#2a5746` | `#c5b796` | divisória decorativa                     |
| `--linha-forte` | `#7fa391` | `#776c50` | borda de controle, traço com significado |

## Cores da carta (fixas)

| Token             | Valor     | Uso                                |
| ----------------- | --------- | ---------------------------------- |
| `--carta`         | `#f7f1e3` | papel                              |
| `--carta-cinza`   | `#dcd9d0` | papel de "Em desenvolvimento"      |
| `--tinta`         | `#16181a` | ♠, ♣, títulos e fundo do verso     |
| `--tinta-2`       | `#5d5a52` | etiqueta da stack no papel         |
| `--vermelho`      | `#b3232f` | ♦ e ♥                              |
| `--ouro-carta`    | `#c9a55a` | título e prova no verso; monograma |
| `--verso-texto`   | `#efe9da` | texto do verso                     |
| `--verso-texto-2` | `#b9b4a7` | stack no verso                     |
| `--costas-2`      | `#8d1f28` | fundo das costas sob a arte        |

**O vermelho só entra sobre o papel da carta.** Sobre o feltro ele tem 1,90:1 e não passa nem como ícone.

## Contraste (WCAG 2.x)

Calculado por script com a fórmula de luminância relativa. Texto normal pede 4,5:1; texto grande, ícone e borda de controle, 3:1.

| Tema   | Cor             | `--feltro` | `--feltro-2` | `--feltro-luz` | `--painel` | Mínimo exigido |
| ------ | --------------- | ---------- | ------------ | -------------- | ---------- | -------------- |
| escuro | `--texto`       | 10,32      | 12,43        | 7,60           | 11,86      | 4,5            |
| escuro | `--texto-2`     | 8,13       | 9,79         | 5,99           | 9,34       | 4,5            |
| escuro | `--texto-3`     | 6,30       | 7,58         | 4,64           | 7,24       | 4,5            |
| escuro | `--ouro-texto`  | 6,90       | 8,31         | 5,08           | 7,93       | 4,5            |
| escuro | `--ouro`        | 5,36       | 6,46         | 3,95           | 6,16       | 3 (só grande)  |
| escuro | `--linha-forte` | 4,49       | 5,41         | 3,31           | 5,16       | 3              |
| claro  | `--texto`       | 10,50      | 9,28         | 11,52          | 9,10       | 4,5            |
| claro  | `--texto-2`     | 7,06       | 6,24         | 7,75           | 6,12       | 4,5            |
| claro  | `--texto-3`     | 6,56       | 5,79         | 7,19           | 5,68       | 4,5            |
| claro  | `--ouro`        | 6,04       | 5,34         | 6,63           | 5,23       | 4,5            |
| claro  | `--linha-forte` | 3,81       | 3,37         | 4,18           | 3,30       | 3              |

| Par                                            | Razão                     | Mínimo exigido |
| ---------------------------------------------- | ------------------------- | -------------- |
| `--ouro-tinta` sobre `--ouro` (botão cheio)    | escuro 6,46 · claro 7,91  | 4,5            |
| `--feltro-2` sobre `--texto` (botão em hover)  | escuro 12,43 · claro 9,28 | 4,5            |
| `--tinta` sobre `--carta` / `--carta-cinza`    | 15,81 / 12,61             | 4,5            |
| `--tinta-2` sobre `--carta` / `--carta-cinza`  | 6,11 / 4,88               | 4,5            |
| `--vermelho` sobre `--carta` / `--carta-cinza` | 5,83 / 4,65               | 4,5            |
| `--verso-texto` sobre `--tinta`                | 14,70                     | 4,5            |
| `--verso-texto-2` sobre `--tinta`              | 8,60                      | 4,5            |
| `--ouro-carta` sobre `--tinta`                 | 7,64                      | 4,5            |
| `--ouro-carta` sobre `--costas-2`              | 3,82                      | 3 (monograma)  |

- O `--ouro` pedido no protótipo dá 3,95:1 sobre a luz do topo. Por isso texto pequeno dourado usa `--ouro-texto`.
- O anel de foco `--ouro` tem só 2,07:1 sobre o papel. Onde o anel cai em cima de outra carta (o leque), some um segundo anel em `--tinta`.

## Tipografia

- **Playfair Display** 600 e 800, e 600 itálico: títulos e índices das cartas.
- **Inter** 400 e 600: texto. **JetBrains Mono** 500: números e rótulos.
- Fontsource, subset latino, `font-display: swap`. Preload só da fonte do LCP.
- As famílias `… Reserva` são fontes comuns de Windows, macOS, Linux e Android (Georgia, Times, Arial, Roboto, Noto, DejaVu, Consolas, Courier e as equivalentes), ajustadas às medidas das fontes finais, para a troca não mover o texto. `node qa/reservas.mjs` mede e gera os `@font-face`.
- Link ou destaque no meio de um parágrafo perto do topo pode trocar de linha quando a fonte chega, e o CLS conta a distância horizontal. Se ele cair no fim da linha, dê uma linha própria.

| Token         | Valor                           | Uso             |
| ------------- | ------------------------------- | --------------- |
| `--t-hero`    | `clamp(2.75rem, 6vw, 4.875rem)` | título do hero  |
| `--t-secao`   | `clamp(2rem, 4vw, 3rem)`        | título de seção |
| `--t-corpo`   | `1.0625rem` / 1.6               | texto corrido   |
| `--t-pequeno` | `0.875rem`                      | notas           |
| `--t-mono`    | `0.78rem`                       | rótulos em mono |

## Medidas

`--mesa-largura` 73,75rem · `--gutter` `clamp(1rem, 4vw, 3rem)` · `--carta-l` 14rem, na proporção 200:290 · `--carta-raio` 0,875rem · `--raio` 1,25rem · espaços `--s-1` a `--s-10`.

## Utilitários

`.mesa` (largura máxima e margem lateral), `section.s`, `.sobretitulo`, `.titulo` (com `<em>` dourado), `.apoio`, `.links` + `.botao` / `.botao--cheio`, `.fichas` + `.ficha-chip`, `.rotulo`, `.mono`, `.nota-pequena`, `.externo`, `.sr-only`, `.pular`.

## Textura

`public/feltro.webp`: ladrilho de 128 px com ruído em poucos níveis de alfa, cerca de 4 KB, igual nos dois temas. A sutileza está no arquivo, e não em `opacity`. Um filtro de ruído em SVG na tela cheia custaria raster na rolagem.

## Evite

Sombra colorida, brilho neon, gradiente decorativo (a única luz é a do topo da mesa), ficha de cassino, dado, dinheiro voando. O público é banco e fintech: o site não pode lembrar aposta.
