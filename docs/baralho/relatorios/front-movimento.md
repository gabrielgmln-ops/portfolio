# Front: Movimento

**Feito**

- M0: abertura mantida, na paleta nova. Não depende mais do seletor do hero e não recebe cliques.
- M1: `distribuir.ts`, novo. As cinco cartas saem de baixo do monte quando a cortina sobe.
- M4: `entradas.ts`, novo. Só anima o que está abaixo da dobra; nenhum CSS esconde conteúdo.
- M5: 420 ms na carta e crossfade de 200 ms na página.
- Log: passou a ter o próprio `IntersectionObserver`.
- Âncoras: rolagem suave nativa, ligada só durante o clique.
- Removidos: `rolagem.ts` (Lenis e letreiro), `cursor.ts` e `revelar.ts`. `lenis` pode sair do `package.json`.

**Medido** no build com a CSP de produção: ver a tabela em `docs/motion.md`. Sem erro no console.

**Problema achado e corrigido:** ao seguir uma âncora, o navegador dispara `popstate`, e isso desligava a rolagem suave antes de ela começar.

**Não verificado:** fluidez em aparelho real e em Safari ou Firefox. `scripts/gravar-traces.mjs` ainda aponta para seletores antigos e não foi atualizado (é da raiz, do Tech Lead).
