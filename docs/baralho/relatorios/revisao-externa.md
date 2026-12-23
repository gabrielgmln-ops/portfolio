# Revisão externa do Tech Lead

## Back-end, commit `034f35f` (23/12/2026), rodada 1

Só leitura, na pasta de revisão sem `.env`. Os dois receberam o contrato e o diff de `src/` e `tests/`. Nenhum achado crítico ou alto.

| Revisor | Projeto | Conteúdo | Testes |
| ------- | ------- | -------- | ------ |
| Codex   | 7       | 7        | 6      |
| Gemini  | 9,5     | 9,5      | 10     |

| Achado                                                | Quem    | Gravidade | Decisão                                                                                         |
| ----------------------------------------------------- | ------- | --------- | ----------------------------------------------------------------------------------------------- |
| Imagem de outra pasta poderia passar pela validação   | Codex   | média     | Recusado. Testado com o schema real: o build falha com "imagem fora de src/assets/projetos/..." |
| Projeto pode receber carta de Paus                    | Codex   | média     | Aceito, B7                                                                                      |
| Valores abaixo de 8 aceitos na mão                    | os dois | média     | Recusado. O contrato lista os valores de hoje; o baralho pode crescer, e a ordem já cobre todos |
| `getRoteiro(n)` não limitaria `n` a 4                 | Gemini  | média     | Recusado. O limite existe em `roteiro()`                                                        |
| Linguagens do GitHub aceitam `NaN`, negativo ou texto | os dois | baixa     | Aceito, B8                                                                                      |
| Teste de imagem não prova a resolução pelo Astro      | Codex   | baixa     | Recusado. O build resolve cada imagem e quebra quando falta                                     |

## Back e Front juntos, árvore do commit `001d049` (23/12/2026), rodada 1

Só leitura. Código: diff de `src/`. Design: capturas em 375, 768 e 1440 px, sem a foto e sem o e-mail. Nenhum achado crítico; os dois altos foram recusados, e o Diretor concordou.

| Código                | Codex | Gemini | Design                       | Codex | Gemini |
| --------------------- | ----- | ------ | ---------------------------- | ----- | ------ |
| Bugs                  | 6     | 10     | Hierarquia                   | 8     | 9      |
| Acessibilidade        | 6     | 10     | Legibilidade                 | 7     | 8      |
| CSP                   | 5     | 10     | Elegância                    | 9     | 10     |
| Desempenho            | 7     | 10     | Coerência entre artes e site | 8     | 10     |
| Coerência do conteúdo | 7     | 10     | Clareza em 10 segundos       | 6     | 9      |

| Achado                                          | Quem    | Gravidade   | Decisão                                                                     |
| ----------------------------------------------- | ------- | ----------- | --------------------------------------------------------------------------- |
| `setProperty` seria bloqueado pela CSP          | Codex   | alta        | Recusado. Testado no navegador: a CSP barra o atributo `style`, não o CSSOM |
| Carta virada cobre o leque em 375 px            | os dois | alta/média  | Recusado. Fica na área reservada, é o desenho do protótipo e um toque fecha |
| Cargo pretendido não aparece no começo          | Codex   | média       | Levado ao Gabriel                                                           |
| Telas do sistema ilegíveis no tamanho da página | Codex   | média       | Aceito, Front                                                               |
| Carta do leque sem dica de que vira             | Codex   | média       | Recusado. A frase logo acima diz para virar                                 |
| Lista do diagrama pode ser recolhida            | Codex   | média       | Recusado. Vem aberta                                                        |
| Métricas da inscrição sem fonte                 | Codex   | média       | Recusado. A seção "Testes" da página traz suíte, data e escopo              |
| Tela da home escolhida pela ordem               | Codex   | baixa       | Recusado. Há teste que fixa a ordem                                         |
| Ficha técnica apertada e carta grande em 375 px | os dois | média/baixa | Recusado. Nada é cortado, e a carta é a capa                                |

## Site final, commits `de2df9a` (código) e `9972a89` (textos da Ledger), 23/12/2026, rodada 2

Só leitura. Código: diff desde `001d049`. Design: capturas de `de2df9a`, sem a foto e sem o e-mail. Depois das capturas só mudaram o espaçamento das letras do sobretítulo no celular e quatro frases sobre a demonstração. Nenhum achado crítico.

| Código                | Codex | Gemini | Design                       | Codex | Gemini |
| --------------------- | ----- | ------ | ---------------------------- | ----- | ------ |
| Bugs                  | 8     | 10     | Hierarquia                   | 8     | 10     |
| Acessibilidade        | 8     | 10     | Legibilidade                 | 7     | 9      |
| CSP                   | 9     | 10     | Elegância                    | 9     | 10     |
| Desempenho            | 8     | 10     | Coerência entre artes e site | 8     | 10     |
| Coerência do conteúdo | 6     | 10     | Clareza em 10 segundos       | 8     | 10     |

| Achado                                                   | Quem    | Gravidade   | Decisão                                                                             |
| -------------------------------------------------------- | ------- | ----------- | ----------------------------------------------------------------------------------- |
| Textos sobre o banco da Ledger sem confirmação           | Codex   | baixa       | Aceito. O banco foi recriado no mesmo dia; textos corrigidos em `9972a89`           |
| Cinco marcos com a mesma data                            | Codex   | média       | Recusado. É a data em que cada resultado foi medido, igual à do MDX de cada projeto |
| Captura termina nas métricas; "Código" isolado na Ledger | Codex   | alta        | Recusado. É o recorte da captura; "Estudo de caso" ali é título de seção            |
| Telas do sistema pequenas                                | Codex   | média       | Já resolvido: o botão da imagem abre em tamanho maior                               |
| Contraste no tema claro e em "Toque numa carta"          | os dois | média/baixa | Recusado. O axe passa nos dois temas                                                |
| `Ampliador` repetido se uma página tiver Copas e galeria | Gemini  | baixa       | Recusado. Nenhuma página tem os dois                                                |
| Leque alto no celular, ritmo das seções, sombras         | os dois | média/baixa | Recusado. Preferência de estilo, sem defeito                                        |

## Correções do Diretor, commit `22786e9` (23/12/2026), rodada 3, só código

Codex: 8, 8, 9, 7 e 8. Gemini: 10 nos cinco critérios. Nenhum defeito confirmado.

| Achado                                                   | Quem    | Gravidade | Decisão                                                                     |
| -------------------------------------------------------- | ------- | --------- | --------------------------------------------------------------------------- |
| Recorte da arte na imagem social poderia falhar no build | Codex   | alta      | Recusado. O build gera a imagem, e as três artes usadas são fixas           |
| Cartas poderiam cobrir o texto da imagem social          | Codex   | média     | Recusado. Imagem aberta e conferida: não há colisão                         |
| "1 em cada 9" é aproximação de 88,4%                     | os dois | baixa     | Mantido. O texto diz "cerca de"                                             |
| "Mediana entre 94 e 95" é ambíguo                        | Codex   | baixa     | Aceito. Texto trocado pelas medições finais                                 |
| `process.cwd()` e `scrollTo` negativo                    | Gemini  | baixa     | Recusado. A CI e a Vercel rodam na raiz; valor negativo é tratado como zero |
