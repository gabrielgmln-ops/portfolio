# Artes e cantos das cartas (23/12/2026)

As 14 artes entraram no centro das cartas e nas costas, e as cartas com naipe ganharam os quatro cantos. Cantos, moldura, valor, nome e etiqueta continuam em HTML e SVG. Medido com os dados de teste (`--mode fixtures`).

## O que mudou

- **Artes:** `src/assets/baralho/`, em WebP sem perda, no tamanho original. Os pixels foram comparados com os originais e são idênticos. Total: 11 MB.
- **Mapa:** `src/ui/artes.ts` liga valor e naipe à arte. Os imports são fixos: sem um dos arquivos, o build para (testado tirando o `J-ouros`). Carta fora do mapa mostra o naipe em SVG.
- **Frente:** o desenho ocupa cerca de 128 × 160 u, com uma largura de imagem por tipo de arte, e só o fundo liso fica fora da caixa. Uma máscara em curva apaga a diferença de creme.
- **Cantos:** mini naipe no alto à direita e embaixo à esquerda. O Rei de Copas também tem. O Coringa e as miniaturas, não.
- **Em desenvolvimento:** papel creme e desenho sem cor.
- **Costas:** arte com o "GM" em HTML por cima. Na home, só baixa para quem vê a abertura.
- **Capa do projeto:** a etiqueta mostra só a primeira tecnologia, para caber no celular. A lista completa está logo abaixo.

## Desempenho

Lighthouse pelo `lhci`, mediana de 3 execuções no mobile e 1 no desktop (o desktop foi medido antes do último ajuste de prioridade).

| Página                           | Mobile antes | Mobile agora        | LCP   | Desktop |
| -------------------------------- | ------------ | ------------------- | ----- | ------- |
| `/`                              | 95           | **95** (93, 95, 95) | 2,4 s | 99      |
| `/projetos/`                     | 95           | 95 (94, 95, 95)     | 2,4 s | 100     |
| `/projetos/inscricao-encontros/` | 97           | 97 (97, 97, 97)     | 2,3 s | 100     |
| `/projetos/ledger-api/`          | 97           | 97 (97, 97, 97)     | 2,3 s | -       |
| `/404.html`                      | 98           | 98 (98, 98, 98)     | 2,0 s | 100     |

A primeira versão derrubou a home para 77 a 87. O que resolveu:

1. Prioridade baixa em todas as artes: o LCP é texto, e elas disputavam a rede com ele.
2. Costas menores: de 85 KB para cerca de 35 KB no celular.
3. Um `<img>` em WebP por carta, no lugar de `<picture>`.
4. Estilo global no log e no resumo do GitHub, que repetiam o atributo de escopo do Astro.

A home está no limite, sem folga. Boas práticas segue em 81 e 82 pelo motivo já descrito em `qa/lighthouse.md`.

## Testes

- `astro check`, lint, formatação e 63 testes unitários sem erro.
- No navegador: 147 passaram e 1 foi pulado (sitemap, só existe com `SITE_URL`). Inclui axe nos dois temas.
- Cinco testes novos: par carta e arte, cantos, download único com espaço reservado, texto dentro da moldura com no mínimo 11 px, e monograma centrado.

## Revisão externa

Codex e Gemini, só leitura, com o diff e as capturas (sem a foto).

| Critério de design | Codex | Gemini | Critério de código | Codex | Gemini |
| ------------------ | ----- | ------ | ------------------ | ----- | ------ |
| Hierarquia         | 8     | 10     | Bugs               | 7     | 9,5    |
| Legibilidade       | 7     | 8      | Acessibilidade     | 8     | 10     |
| Integração da arte | 8     | 10     | CSP                | 9     | 10     |
| Cantos             | 7     | 9      | Desempenho         | 7     | 8,5    |
| Costas             | 8     | 10     | Testes             | 6     | 9      |

As notas são de antes dos ajustes abaixo. Não houve segunda rodada.

| Achado                                         | Quem   | Gravidade   | Decisão                                                                                      |
| ---------------------------------------------- | ------ | ----------- | -------------------------------------------------------------------------------------------- |
| A imagem das costas pode cobrir o "GM"         | Codex  | alta        | Recusado, não procede: o selo é posicionado e vem depois da imagem. Aparece nas capturas.    |
| Prioridade baixa atrasa a capa do projeto      | Ambos  | média       | Testado e recusado: o LCP é o resumo. Sem a prioridade baixa, a página cai de 97 para 94-95. |
| Teste conta as artes sem dizer qual falta      | Codex  | baixa       | Aceito: compara a lista exata.                                                               |
| Índice de baixo, invertido, é difícil de ler   | Ambos  | média       | Recusado: é o padrão do baralho e a decisão do desenho aprovado.                             |
| Nome em três linhas fica apertado              | Codex  | média       | Recusado: cabe na moldura, com teste, e diminuir a letra não é permitido.                    |
| Estilo global pode vazar                       | Gemini | média       | Recusado: as classes só existem nesses dois componentes.                                     |
| "GM" sem fundo próprio                         | Codex  | média       | Recusado: o círculo liso já está na arte.                                                    |
| Máscara sem prefixo                            | Ambos  | média/baixa | Recusado: sem suporte, só a borda do creme aparece um pouco.                                 |
| `loading` trocado por script chega tarde       | Gemini | baixa       | Recusado: é de propósito, só baixa para quem vê a abertura.                                  |
| Captura da distribuição não prova o tempo real | Codex  | baixa       | Procede como limite, registrado abaixo.                                                      |
| Sombra, espaço entre seções e texto pequeno    | Ambos  | baixa       | Recusado: já era assim no desenho aprovado.                                                  |

## Diferenças do pedido

- **Leque:** as duas cartas da direita mostram o mini naipe novo, não o índice da esquerda, porque a carta principal fica por cima, como no protótipo.
- **Imagem de compartilhamento:** continua com o naipe em SVG. O pedido não falava dela.

## Não verificado

- Firefox, Safari, aparelho real e leitor de tela.
- Rede lenta de verdade: se as costas não chegarem a tempo, aparece o vermelho liso com o "GM".
- Lighthouse na CI e na Vercel.
- A troca pelos dados reais, que ainda não estão nesta branch.

## Aprovação

O Gabriel aprovou as cartas em 23/12/2026, com as capturas à vista, incluindo a Dama de Ouros em tamanho pequeno e o leque com a carta principal por cima.
