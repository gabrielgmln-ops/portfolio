# QA visual do front (23/12/2026)

Build com os dados de teste (`--mode fixtures`), Chromium 1248, servidor com os cabeçalhos do `vercel.json`.

## Testes

- Ponta a ponta: 139 passaram, 2 falharam, 1 pulado (sitemap, que só existe com `SITE_URL`). Num build à parte com `SITE_URL`, conferi à mão que o canonical da inscrição e o sitemap de 17 rotas saem certos.
- As 2 falhas são defeitos reais em 320 e 375 px: o estudo de caso de `/projetos/operacao-cofre` passa da tela, e o leque aberto por foco corta duas cartas.
- axe: nenhuma violação em 19 páginas (18 rotas e a 404), nos dois temas, com cartas de frente e de verso, o diálogo e o menu abertos.
- `v7.spec.ts` e as capturas do Playwright saíram; `baralho.spec.ts` e `qa/capturar-baralho.mjs` entraram.
- `servidor.mjs` agora comprime texto em gzip, como a hospedagem.

## Contraste sobre a textura

`qa/contraste-textura.mjs` compara a cor do texto com os pixels do fundo (1% mais desfavorável), em 6 páginas, a 375 e 1440 px.

- Escuro: mínimo de 4,96 em texto normal e 3,93 em texto grande.
- Claro: mínimo de 4,45 em texto normal, em linhas com `--texto-3`, por causa do grão; a mediana fica acima de 4,7. Texto grande: 4,71.
- "LinkedIn" do botão cheio aparece abaixo do mínimo por erro da medição (a caixa inclui o texto só para leitor de tela); a mediana é 6,46 no escuro e 7,91 no claro.

## Lighthouse

Mobile: home 92 e `/projetos` 94, abaixo de 95; as outras de 95 a 98. Desktop: 99 ou 100. Tabela e causas em `qa/lighthouse.md`.

## Cinco piores problemas do ciclo 1

1. Estudo de caso cortado no celular em `/projetos/operacao-cofre`.
2. Leque aberto por foco passa da borda em 320 e 375 px.
3. Cartas do leque borradas, por causa da redução de escala; no celular a etiqueta fica com uns 7 px.
4. Verso com um vazio grande entre a frase e a prova, e "livro-razão" quebrado no hífen.
5. No tablet, a carta do Rei de Copas fica centralizada em cima de um texto alinhado à esquerda.

Não verificado: Firefox, Safari, aparelho real, leitor de tela e o build com os dados reais do Back.
