# Diretor de Aprovação

## Back-end, commit `034f35f` (23/12/2026): APROVADO

Agente independente, só leitura. Rodou o portão (6 de 6) e os testes de unidade (123 de 123). Sem correção obrigatória.

| Pendência apontada                                      | Situação                                                                             |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Confirmar "período" validado no banco                   | Confirmado pelo Tech Lead no código de origem: situação, início e fim são conferidos |
| Confirmar campo de saúde opcional                       | Confirmado: vazio é aceito; preenchido exige o consentimento próprio                 |
| Trecho do papel que ajudava a identificar a organização | Cortado em 23/12/2026, por decisão do Gabriel                                        |
| Reconfirmar inscrições fechadas antes de publicar       | Fica para a pergunta final de publicação                                             |
| Tela `3-responsavel` com a promessa de 30 dias          | Removida                                                                             |
| Paus e valores abaixo de 8, texto do Cofre e legenda    | Vão para o Back, tarefas B7 a B12 do plano                                           |

## Back e Front juntos, árvore do commit `001d049` (23/12/2026): APROVADO COM CORREÇÕES

Agente independente, só leitura, com teste próprio no navegador: mouse, toque, teclado, movimento reduzido e CSP. Rodou os testes de unidade (128 de 128), `check`, `lint` e o portão. Nada bloqueia a integração.

| Correção                                                                                   | Quem           | Quando            |
| ------------------------------------------------------------------------------------------ | -------------- | ----------------- |
| As 12 imagens do tema antigo vão para `dist/_astro/` (64 dos 69 MB), sem uso, mas públicas | os dois        | antes de publicar |
| `src/ui/copas.ts`: explicação errada no item do dado de saúde                              | Front          | antes de publicar |
| Telas do sistema ilegíveis na página: abrir maiores                                        | Front          | antes de publicar |
| A primeira tela não diz que ele procura estágio                                            | Gabriel decide | antes de publicar |
| "Clique para virar" no celular; fechar a carta do leque ao tocar fora                      | Front          | opcional          |
| `robo-fechamento.mdx`: "banco de produção"; título "Bank Platform"                         | Back           | opcional          |
| Reconfirmar que as inscrições reais seguem fechadas                                        | Gabriel        | antes de publicar |

- **Contagem de unidades na tela `2-unidade-375`:** resolvido. O número é do conjunto fictício e difere do conjunto de origem.
- **"Boas práticas" 82:** o Diretor mediu 100 na home por `127.0.0.1`, com os mesmos arquivos. Falta confirmar na CI.
- **Não verificado por ele:** e2e, Performance, Firefox, Safari, aparelho real e leitor de tela.

## Site final, commit `9972a89` (23/12/2026): APROVADO COM CORREÇÕES

Agente independente, só leitura, com teste próprio no navegador. As correções da avaliação anterior foram feitas; falta só o Gabriel reconfirmar as inscrições fechadas. Portão 6 de 6, 17 páginas sem link quebrado e sem estouro horizontal em 320, 375, 768 e 1440 px.

| Correção                                                                               | Quem  | Quando            |
| -------------------------------------------------------------------------------------- | ----- | ----------------- |
| `portfolio.mdx` descreve a versão antiga e fica falso ao publicar                      | Back  | antes de publicar |
| Diagrama afirma que o Antifraude já consome a Ledger pelo Kafka; ainda é próximo passo | Front | antes de publicar |
| "Conversam com a Ledger de verdade" não vale para todas as cartas                      | Back  | antes de publicar |
| "Esteira observa tudo" sem a ressalva da versão sintética                              | Front | antes de publicar |
| Ledger pelo leque: nome de transição repetido gera erro no console                     | Front | recomendado       |
| `pix-simulado.mdx`, `motor-antifraude.mdx` e fumaça da Ledger: três frases             | Back  | recomendado       |
| Imagem de compartilhamento da home sem o nome                                          | Front | recomendado       |
| Tela ampliada no celular abre fora do centro                                           | Front | recomendado       |

- **Não verificado por ele:** e2e, unidade, Lighthouse, Firefox, Safari, aparelho real, leitor de tela e os números contra os repositórios de origem. Abriu cerca de metade das capturas.
- **Situação:** as oito correções foram feitas e conferidas pelo Tech Lead em 23/12/2026. O Diretor não reavaliou depois delas.
