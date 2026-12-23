# Ficha de fatos: Sistema de Inscrição para Encontros

Fonte única para o MDX `inscricao-encontros`. Só entra na página o que está aqui ou o que o Back conferir no código. Não invente número.

## O que é

Sistema de inscrição para encontros de adolescentes de uma organização comunitária com várias unidades. O participante se inscreve pelo site em 5 etapas, sem criar conta, e recebe um protocolo. A coordenação acompanha numa área com login.

- Cada unidade vê só os seus inscritos. A coordenação geral vê todas as unidades, mas não vê dados de saúde nem endereço.
- CPF único por edição em todas as unidades, garantido no banco. Duas inscrições simultâneas com o mesmo CPF: uma grava, a outra recebe erro.
- Menor de 18 na data do encontro exige responsável e autorização.
- Dado de saúde tem consentimento próprio.
- Unidades sem inscrição pelo site mandam planilha (.xlsx ou .csv). A importação mostra o resultado linha por linha antes de gravar.
- Alerta de possível duplicidade entre unidades, com opção de dispensar e desfazer.

## Stack conferida

JavaScript sem framework e Vite · Supabase (PostgreSQL com RLS e Auth) · Edge Function em Deno · Cloudflare Turnstile · Playwright · Vercel.

## Medições de 23/12/2026

Rodadas numa cópia temporária dos arquivos versionados, sem `.env` e sem tocar no banco real.

| Comando             | Resultado real                                                                        |
| ------------------- | ------------------------------------------------------------------------------------- |
| `npm test`          | 23 testes, 0 falhas                                                                   |
| `npm run test:db`   | 965 verificações, 0 falhas (948 em 13 arquivos SQL, 1 de corrida, 16 de seed e reset) |
| `npm run test:edge` | 49 testes, 0 falhas                                                                   |
| `npm run test:e2e`  | 27 testes, 0 falhas                                                                   |

As verificações do banco são asserções, não testes separados. Não some tudo num número só.

## Texto obrigatório na página

- É a versão de demonstração, com dados fictícios.
- As inscrições reais ainda não foram abertas (confirmado pelo Gabriel em 23/12/2026; confirmar de novo antes de publicar).

## Não publicar

- Link do repositório (é privado) e link ou botão de demonstração.
- Nome, cidade ou quantidade de unidades da organização.
- Qualquer dado de pessoa.
- Prazo de apagamento do dado de saúde (30 dias): a função existe, mas o agendamento em produção não foi confirmado.

## Imagens

Em `src/assets/projetos/inscricao-encontros/`, cada uma em `-375` e `-1280`. Nomes, telefones, CPFs e datas são fictícios. O título das telas é "Encontro de Adolescentes", nome fictício escolhido pelo Gabriel.

| Arquivo            | O que mostra                                                    |
| ------------------ | --------------------------------------------------------------- |
| `1-capa`           | Entrada do site, com os três passos                             |
| `2-unidade`        | Escolha da unidade, com busca e situação das inscrições         |
| `4-revisao`        | Revisão antes de confirmar, com CPF parcialmente oculto         |
| `5-protocolo`      | Confirmação com número de protocolo                             |
| `6-painel-unidade` | Painel de uma unidade: totais, gráfico por dia e lista          |
| `7-painel-geral`   | Painel da coordenação geral, com filtros por unidade            |
| `8-duplicidades`   | Alerta de mesmo nome e nascimento em duas unidades, lado a lado |
