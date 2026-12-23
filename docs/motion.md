# Movimento

Curvas e durações ficam em `src/styles/tokens.css` (`--saida`, `--virar`, `--expo`, `--dur-*`). O código fica em `src/scripts/motion/` e `src/styles/motion.css`, sem biblioteca: CSS e Web Animations API.

## Regras

- Só `transform` e `opacity` são animados. A barra do log, que usa `width`, é a exceção.
- O conteúdo existe pronto no HTML. Nenhum CSS esconde algo à espera de script, então uma falha de JS não deixa nada invisível.
- O script define só o ponto de partida. O destino é sempre o estilo da página, sem resíduo no fim.
- Com `prefers-reduced-motion: reduce`, `html.js-motion` não é ligado e nada anima. A carta troca de face na hora.
- Hover só com `(hover: hover) and (pointer: fine)`.
- CSP: nada de `style=""` nem script inline. Valores dinâmicos entram por CSSOM ou WAAPI.

## Inventário

| #   | Animação                      | Gatilho                                       | Especificação                                                                                           | Onde                              | Movimento reduzido      |
| --- | ----------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------- | --------------------------------- | ----------------------- |
| M0  | Abertura "Olá / Hello / Hola" | home, primeira visita da sessão               | 240 ms por palavra e cortina de 400 ms; não recebe cliques                                              | `abertura.ts`, `Abertura.astro`   | não aparece             |
| M1  | Dar as cartas                 | a cortina da M0 começa a subir                | 5 cartas saem de baixo do monte, 480 ms cada, intervalo de 60 ms; clique ou tecla termina na hora       | `distribuir.ts`                   | leque pronto            |
| M2  | Abrir o leque                 | hover ou foco pelo teclado                    | rotação × 1,35 e −8 px, `--dur-leque`                                                                   | `LequeCartas.astro`               | muda sem transição      |
| M3  | Virar                         | clique, toque, Enter ou Espaço                | `rotateY(180deg)` em 600 ms, transição CSS que pode ser interrompida                                    | `CartaBaralho.astro`, `cartas.ts` | troca de face na hora   |
| M4  | Entrada das seções            | o elemento abaixo da dobra entra na tela      | 12 px e, nas cartas, 2° alternados; 420 ms, intervalo de 40 ms entre vizinhos, uma vez por carregamento | `entradas.ts`                     | não roda                |
| M5  | Carta → capa                  | navegação entre lista e projeto               | View Transition de 420 ms; o resto da página faz crossfade de 200 ms                                    | `motion.css`, `cartas.ts`         | troca direta            |
| —   | Log de transações             | o log entra na tela, ou botão "Rodar de novo" | 1.000 transferências ilustrativas em cerca de 3,4 s; termina sempre no resultado medido                 | `log.ts`                          | estado final, sem botão |
| —   | Rolagem até a âncora          | clique num link `#…` da própria página        | rolagem suave nativa                                                                                    | `ancoras.ts`, `motion.css`        | salto direto            |

## Ganchos

| Gancho                                          | Quem põe                                       | Para quê                                                                 |
| ----------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------ |
| `html.js-motion`, `html[data-intro]`            | `public/movimento.js`, antes do primeiro paint | há JS sem redução de movimento; a sessão ainda não viu a abertura        |
| `[data-leque]`, `.leque__slot`, `.leque__monte` | `LequeCartas.astro`                            | M1. O monte é `display: none` fora da distribuição                       |
| `data-entra` ou `data-entra="carta"`            | páginas                                        | M4. Só o valor `carta` recebe rotação. Um gancho não vai dentro de outro |
| `data-carta`, `data-slug`, `data-vt`            | `CartaBaralho.astro`                           | M3 e M5                                                                  |
| `data-log`, `data-log-reiniciar`                | `LogTransacoes.astro`                          | log                                                                      |

## Decisões

- **M5 sem `transition:name`:** a diretiva do Astro gera um `<style>` inline, que a CSP bloqueia. O nome entra por CSSOM, em uma carta só por página, porque nomes repetidos cancelam a transição.
- **Rolagem suave só durante o clique:** ligada o tempo todo, ela faria o "voltar" do navegador deslizar a página inteira, já que o ClientRouter restaura a posição com `scrollTo()`.
- **Seguro de 2,5 s:** se o módulo principal não carregar, `ativar.ts` desliga `html.js-motion` e a abertura some.

## O que saiu da versão anterior

Lenis, letreiro, prévia que segue o cursor, botões magnéticos, declaração palavra por palavra, contadores, revelação por `animation-timeline` e a inclinação pelo ponteiro. Perderam a função no desenho novo, ou dependiam de esconder conteúdo antes de animar.

## Medições (23/12/2026)

Chromium headless do Playwright, 1440 × 900, home construída e servida com os cabeçalhos do `vercel.json`.

| O quê                                                      | Resultado                                                                |
| ---------------------------------------------------------- | ------------------------------------------------------------------------ |
| M0, da primeira palavra ao fim da cortina                  | cerca de 1,13 s; de 1,42 a 1,54 s contando a carga da página (20 cargas) |
| M0 na segunda carga da mesma sessão                        | ausente                                                                  |
| Cliques durante a M0                                       | chegam ao link que está por baixo                                        |
| Leque depois da M1, comparado com o leque só com CSS       | idêntico                                                                 |
| Elementos `data-entra` com `transform` ou `opacity` no fim | 0 de 15                                                                  |
| M5                                                         | 420 ms, com o grupo da carta nomeado                                     |
| Movimento reduzido                                         | 0 animações, 0 elementos translúcidos                                    |
