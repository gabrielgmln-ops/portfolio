# Revisão externa do front

Chamadas diretas às CLIs, só leitura (`gemini --approval-mode plan`, `codex exec --sandbox read-only`), com as capturas e o código da carta. Nenhum segredo ou dado pessoal foi enviado.

## Momento 1: a carta (23/12/2026)

Capturas em `qa/baralho/revisao-1/`.

| Critério                 | Gemini | Codex (frentes · versos · leque 1440 · leque 375 · virada 375) |
| ------------------------ | ------ | -------------------------------------------------------------- |
| Hierarquia               | 9      | 8 · 8 · 9 · 8 · 5                                              |
| Legibilidade             | 8      | 8 · 7 · 9 · 8 · 4                                              |
| Fidelidade               | 9      | 8 · 8 · 9 · 8 · 6                                              |
| Elegância                | 10     | 8 · 8 · 9 · 9 · 7                                              |
| Consistência entre temas | 10     | 9 · 8 · 9 · 9 · 8                                              |

O Codex não recebeu `versos-claro` e não deu nota para ela. Na primeira chamada ele não conseguiu ler o código; a segunda levou o código no próprio pedido: acessibilidade 7, `inert` e foco 6, CSP 5, desempenho 8, bugs 7.

| Achado                                                         | Quem    | Decisão                                                                                                               |
| -------------------------------------------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------- |
| Carta virada no leque de 375 px cortada e por cima do conteúdo | os dois | Aceito. O leque agora reserva a altura da carta em tamanho real (medido: carta de 60 a 385 px, leque de 57 a 389 px). |
| Traço acima da prova não existe no protótipo                   | Gemini  | Aceito, removido.                                                                                                     |
| Link do verso perto da borda                                   | Gemini  | Aceito, a margem de baixo ficou igual às outras.                                                                      |
| Foco no link do verso se perde quando a carta fecha            | Codex   | Aceito, o foco volta para o botão da carta.                                                                           |
| `<style>` de componente pode sair inline e a CSP bloquear      | Codex   | Recusado: `inlineStylesheets: 'never'` já está no `astro.config.mjs`. O QA confere a CSP em todas as rotas.           |
| Índices cobertos no leque de 375 px                            | Gemini  | Recusado: abrir mais estoura a tela, e o leque do protótipo tem a mesma sobreposição.                                 |
| Pintas do 8, 9 e 10 na distribuição francesa                   | Gemini  | Recusado: o centro da carta leva o nome do projeto.                                                                   |
| Corpo pequeno no verso                                         | Codex   | Recusado por ora: mínimo de 11 px com contraste AA, e o texto inteiro está na página do projeto.                      |
| Textura do papel e grade da prancha                            | Codex   | Recusado: a grade é só da captura, e a textura não toca nas cartas.                                                   |

## Momento 2: home e página de inscrição (23/12/2026)

Capturas do ciclo 2 (1440, 768 e 375), ao lado do protótipo. A meta é 8 ou mais.

| Critério                 | Gemini | Codex |
| ------------------------ | ------ | ----- |
| Hierarquia               | 8      | 8     |
| Legibilidade             | 10     | 8     |
| Fidelidade               | 8      | 6     |
| Elegância                | 10     | 8     |
| Consistência entre temas | 10     | 8     |

| Achado                                                | Quem    | Decisão                                                                                                                      |
| ----------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Seções muito espaçadas                                | Codex   | Aceito. O protótipo usa 70 px por seção e o site usava 88. Agora são 70.                                                     |
| Rolagem horizontal pouco evidente no celular          | Codex   | Aceito. A carta seguinte já aparecia; a dica agora diz "Deslize para ver as outras".                                         |
| A carta do projeto ocupa a primeira tela no celular   | os dois | Aceito, a capa ficou menor (11,5rem).                                                                                        |
| Nota das telas espremida ao lado do rótulo no celular | Codex   | Aceito, a nota vai para a linha de baixo.                                                                                    |
| Título de Copas depois da carta no celular            | Gemini  | Recusado: o protótipo também põe a carta antes do texto no celular, e trocar só no visual separaria a ordem de foco da tela. |
| Etiquetas em pílula divergem do protótipo             | Gemini  | Recusado, não procede: o protótipo usa `border-radius: 999px` nas etiquetas.                                                 |
| Status e data na frente da carta, no lugar da stack   | Gemini  | Recusado: o pedido do projeto manda a stack na etiqueta.                                                                     |
| Título acima do bloco na página do projeto            | Gemini  | Recusado: nessa página a carta é a capa, ao lado da ficha.                                                                   |
| Botões colados no leque (375) e leque na borda (768)  | Gemini  | Recusado, não procede: há cerca de 90 px até o leque e 125 px de margem lateral.                                             |
| Tema claro só num trecho                              | Codex   | Recusado: era só a seleção enviada. O QA mede os dois temas em todas as páginas.                                             |
| Título em uma linha no tablet                         | Codex   | Recusado: em 768 px o protótipo também mostra o título em uma linha.                                                         |

## Momento 3: código final (23/12/2026)

Código atual de `src/` do Front (143 KB) enviado pela entrada padrão. Nenhum achado crítico ou alto.

| Critério           | Codex | Gemini |
| ------------------ | ----- | ------ |
| Bugs               | 8     | -      |
| Acessibilidade     | 7     | 9      |
| `inert` e foco     | 6     | 10     |
| ClientRouter       | 8     | 10     |
| Movimento reduzido | 8     | 10     |
| CSP                | 8     | 10     |
| Desempenho         | 9     | 9      |
| Código morto       | 9     | -      |

| Achado                                                    | Quem   | Gravidade | Decisão                                                                                         |
| --------------------------------------------------------- | ------ | --------- | ----------------------------------------------------------------------------------------------- |
| Com o menu aberto, Tab chega à página atrás do véu        | Codex  | média     | Aceito. O fundo fica `inert` enquanto o menu está aberto, com teste.                            |
| Fontes da imagem OG sobram na pasta temporária            | Gemini | média     | Aceito. Agora é uma pasta fixa em `node_modules/.cache`.                                        |
| Menu não diz qual é a página atual                        | Gemini | baixa     | Aceito, `aria-current` no painel.                                                               |
| Movimento reduzido ligado com a página aberta             | Codex  | baixa     | Recusado: vale na próxima navegação, e os efeitos em curso duram menos de 4 s.                  |
| `main` sem contorno ao receber o foco do link de salto    | Codex  | baixa     | Recusado: `main` não é um controle, e o próximo Tab mostra o foco.                              |
| Barra do log sem `role="progressbar"`                     | Gemini | média     | Recusado: é uma reconstrução ilustrativa. O fim é anunciado e o texto "n / 1.000" está ao lado. |
| Botão de tema com nome fixo "Modo claro"                  | Gemini | baixa     | Recusado: nome fixo com `aria-pressed` é o padrão de botão de alternância.                      |
| Observador do log não é desligado ao sair                 | Gemini | baixa     | Recusado, não procede: `parar()` já chama `io.disconnect()`.                                    |
| Foco se perde ao clicar no véu                            | Gemini | baixa     | Recusado, não procede: esse clique já chama `fechar()`, que devolve o foco.                     |
| Índice do estudo sem corpo; `aria-label` no link da lista | Gemini | baixa     | Recusado: os dois casos não acontecem no site, e o link já tem o título em texto.               |
