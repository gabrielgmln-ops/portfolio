# Plano: portfólio v8 "Baralho"

## Missão

1. Trocar as cartas antigas por um baralho comum no site inteiro, conforme o protótipo aprovado.
2. Publicar o projeto novo "Sistema de Inscrição para Encontros" (`inscricao-encontros`), como Ás de Copas.

A abertura "Olá / Hello / Hola" da versão atual continua.

## Arquitetura

- `src/content/baralho.ts` (Back) é a fonte única do mapa slug → carta. O MDX não repete a carta.
- `src/lib/conteudo.ts` continua sendo a única porta do Front. Contrato em `CONTRATO.md`, v2.0.
- Naipe, valor e contagem são calculados. Nenhuma contagem de projetos é escrita à mão.
- As cartas são desenhadas em HTML, CSS ou SVG, sem arte em imagem. **Mudança de 23/12/2026, a pedido do Gabriel:** a ilustração central passa a ser uma arte gerada no Gemini; índice, naipe, nome e moldura continuam em HTML e SVG. O Rei de Copas mantém a foto. CSP sem `unsafe-inline`: nada de `style=""` nem `<script is:inline>`.
- Fontes auto-hospedadas: Playfair Display, Inter e JetBrains Mono (já instaladas).

## Mapa oficial

| Carta   | Projeto                             | Slug                    |
| ------- | ----------------------------------- | ----------------------- |
| A ♠     | Ledger API (principal)              | `ledger-api`            |
| K ♠     | Gateway de Segurança                | `gateway-seguranca`     |
| Q ♠     | Pix Simulado                        | `pix-simulado`          |
| J ♠     | Motor Antifraude                    | `motor-antifraude`      |
| 10 ♠    | Esteira DevSecOps + SIEM            | `devsecops-siem`        |
| 9 ♠     | Operação Cofre                      | `operacao-cofre`        |
| 8 ♠     | Robô de Fechamento Diário           | `robo-fechamento`       |
| K ♦     | Rastreador de Importação            | `rastreador-importacao` |
| Q ♦     | Landed                              | `landed`                |
| J ♦     | Despachante Digital                 | `despachante-digital`   |
| 10 ♦    | Monitor de Câmbio                   | `monitor-cambio`        |
| A ♥     | Sistema de Inscrição para Encontros | `inscricao-encontros`   |
| K ♥     | Gabriel Moraes (Sobre)              | não é projeto           |
| Coringa | O próprio portfólio e contato       | `portfolio`             |

♠ plataforma bancária · ♦ comércio exterior · ♥ pessoas e comunidade · ♣ ferramentas (stack, sem projeto). Projetos `planejado` ficam sem carta e fora do site.

## Donos dos arquivos

| Setor         | Dono de                                                                                                                                                                             |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Back**      | `src/content/`, `src/types/`, `src/lib/`, `src/data/`, `scripts/github.ts`, `tests/unit/`                                                                                           |
| **Front**     | `src/components/`, `src/layouts/`, `src/pages/`, `src/styles/`, `src/scripts/`, `src/ui/`, `src/assets/`, `public/`, `tests/e2e/`, `qa/`, `docs/design-system.md`, `docs/motion.md` |
| **Tech Lead** | `CONTRATO.md`, `docs/baralho/`, `README.md`, `package.json`, configurações da raiz, `.github/`, `vercel.json`                                                                       |

Mudança em arquivo de outro dono: registre em `docs/baralho/pedidos-<setor>.md`, na própria branch. O Tech Lead decide.

## Tarefas

### Back

- B1. Tipos e funções da v2.0, com as antigas mantidas e marcadas como `@deprecated`.
- B2. `src/content/baralho.ts` e testes: mapa completo, sem repetição, `planejado` sem carta.
- B3. Arcano `provisorio` para o projeto novo (ver o contrato).
- B4. MDX `inscricao-encontros`, a partir de `ficha-inscricao.md`, com `imagens`.
- B5. Corrigir a Ledger: `metricas` diz 33 testes e 94,7%, e o corpo diz 47 testes e 94,2%. Os números precisam bater entre si e com `medidoEm`. O protótipo também traz os números antigos: vale o MDX corrigido.
- B6. Trocar a `demo` da Ledger por `[PENDENTE]` enquanto o serviço não responder.
- B7. `validarBaralho()` recusa carta de Paus em projeto, com teste.
- B8. `lerGithubDe()` só aceita linguagens com número finito e não negativo, com teste.
- B9. Portão aprovado: `inscricao-encontros` passa a `concluido`, com `resultado`, `medidoEm` e `metricas` da ficha.
- B10. Em `imagens`, as telas `-1280` primeiro, com o painel da unidade por último entre elas, e depois as `-375`. A legenda dos painéis diz que os dados são fictícios.
- B11. `bank-platform.mdx` sem contagem escrita à mão.
- B12. `operacao-cofre.mdx`: trocar "ainda não foi publicada" por "ainda não foi implantada no Render".

### Front

- F1. Tokens, fontes e a carta do baralho, com fixtures da v2.0.
- F2. Home, projetos, Sobre e contato conforme o protótipo, nos dois temas.
- F3. Virar carta com mouse, toque e teclado; tudo legível com movimento reduzido.
- F4. Abertura "Olá / Hello / Hola" preservada.
- F5. Trocar fixtures por dados reais depois da integração do Back.
- F6. Lighthouse da home no mobile de volta a ≥ 95 (linha de base: 91).

### Tech Lead

- T1. Integrar Back, atualizar a branch do Front, integrar Front.
- T2. Liberar a limpeza das cartas antigas.
- T3. Revisão externa, Diretor e relatório final.

## Fases

| Fase | O que acontece                                                  | Quem              |
| ---- | --------------------------------------------------------------- | ----------------- |
| 1    | Dados e conteúdo / design e carta com fixtures                  | Back e Front      |
| 2    | Integra o Back; o Front troca fixtures por dados reais          | Tech Lead → Front |
| 3    | Integra o Front; QA roda a suíte completa                       | Tech Lead         |
| 4    | Limpeza das cartas antigas                                      | Back e Front      |
| 5    | Revisão externa final                                           | Codex e Gemini    |
| 6    | Avaliação do site inteiro em 375, 768 e 1440 px, nos dois temas | Diretor           |
| 7    | Relatório final e pedido de autorização para o deploy           | Tech Lead         |

## Critérios de aceite

1. Em 10 segundos, um recrutador entende quem é o Gabriel, o que procura e qual é o projeto principal.
2. O baralho parece um baralho de verdade, é fiel ao protótipo e não tem cara de template. A abertura continua funcionando.
3. Cada carta corresponde ao mapa, sem repetição e sem projeto faltando.
4. Todo número bate com o MDX e tem data de medição. A contagem de projetos é calculada.
5. O sistema de inscrição passou no portão, não expõe dado pessoal e não deixa identificar a organização.
6. O HTML de `dist/` não tem nenhum resto do tema antigo nem termo proibido.
7. Virar carta funciona com mouse, toque e teclado. Com movimento reduzido, tudo continua legível.
8. `check`, lint, formatação, testes, build e e2e passam. axe sem violação séria. Lighthouse não piora (meta ≥ 95).
9. Nenhum commit novo tem coautoria.
10. Codex e Gemini revisaram design e projeto, sem achado crítico ou alto em aberto.

## Regras gerais

- Autor único: Gabriel Moraes Lopes. Nenhum commit com linha de coautoria ou de geração por ferramenta.
- Dado que falta vira `[PENDENTE]` e não é renderizado. Mostre a saída real dos comandos.
- Sem push, deploy ou merge em `main` sem confirmação explícita do Gabriel.
- Commits pequenos, em Conventional Commits, com o setor no escopo.
- Antes de cada entrega: `node docs/baralho/portao.mjs`, com o `dist/` recém-construído.
- `src/data/github.json` muda a cada build (datas e ordem). Não faça commit dessa mudança sem motivo.

## Revisão externa (Codex e Gemini)

**Quando:** ao fim de cada setor e na rodada final. **Os dois revisam design e projeto**, em separado, sem ver a resposta um do outro.

| Revisão     | Principal | Segunda opinião | O que olhar                                                                                                                                       |
| ----------- | --------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Projeto** | Codex     | Gemini          | bugs, contrato, tipos, testes frágeis, CSP, acessibilidade no código, texto que contradiz o conteúdo                                              |
| **Design**  | Gemini    | Codex           | capturas nos três tamanhos e dois temas, ao lado do protótipo: hierarquia, legibilidade, ritmo, contraste, cara de template, lembrança de cassino |

**Pedido padrão:** contexto em 5 linhas, arquivos ou capturas, critérios acima e o formato da resposta: nota de 0 a 10 por critério e lista de achados com arquivo ou tela, gravidade (crítica, alta, média, baixa) e correção sugerida.

**O que fazer com a resposta:**

1. Confira cada achado no código ou na tela antes de aceitar. Revisor também erra.
2. Classifique em **aceito**, **recusado** (com o motivo) ou **para depois**, em `docs/baralho/relatorios/revisao-externa.md`.
3. Crítico ou alto confirmado volta ao setor e bloqueia a aprovação.
4. Se Codex e Gemini discordarem, o Tech Lead decide e registra. Se for questão de gosto no visual, mostra as duas opções ao Gabriel.
5. No máximo **3 rodadas** por entrega.
6. Sugestão que contrarie as decisões do Gabriel é recusada: baralho, abertura "Olá / Hello / Hola", nome neutro, regras de honestidade.
7. Se uma CLI falhar ou ficar sem cota, escreva **"NÃO REVISADO por <nome>"** e avise. Nunca simule a resposta dela.
