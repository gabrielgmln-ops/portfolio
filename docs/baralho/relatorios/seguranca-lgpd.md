# Segurança e LGPD: Sistema de Inscrição para Encontros

Data: 23/12/2026. Commit conferido: `abe07da`, branch `baralho/integracao`. Conferência sem rede e sem abrir arquivos `.env`.

## Resultado

| Item                                 | Resultado | Evidência                                                                                                                                                                                                 |
| ------------------------------------ | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nome neutro no conteúdo atual        | PASSOU    | Busca própria em UTF-8, com e sem acento, em arquivos, nomes, commits, branches e `dist/`: nenhum termo da lista. Única coincidência: um hash do `pnpm-lock.yaml`                                         |
| Script `portao.sh`                   | FALHOU    | Saiu com 0 e tudo "ok", mas não encontra termos acentuados (achado 1)                                                                                                                                     |
| Metadados das imagens                | PASSOU    | Os 16 PNG só têm `IHDR`, `IDAT` e `IEND`: sem EXIF, sem texto e sem bytes depois do fim                                                                                                                   |
| Conteúdo das imagens                 | PASSOU    | As 16 foram abertas uma a uma: sem termo da lista, tarja ou borrão. Ressalvas nos achados 2, 3 e 5                                                                                                        |
| Contagens dos testes                 | PASSOU    | Recontadas nos logs: 23; 965 (948 em 13 arquivos SQL, 1 de corrida, 16 de seed e reset); 49; 27. Nenhuma falha                                                                                            |
| Afirmações de "O que é"              | PASSOU    | Conferidas no código da cópia: 5 etapas, protocolo, RLS por unidade, saúde e endereço só para a unidade, CPF único por edição, responsável e autorização, consentimento de saúde, importação, duplicidade |
| Stack                                | PASSOU    | Dependências, migrations, função em Deno, Turnstile, Playwright e `vercel.json` presentes; nenhum framework de interface                                                                                  |
| Texto obrigatório na página          | PENDENTE  | A ficha exige os dois avisos, mas a página MDX não existe                                                                                                                                                 |
| "Inscrições reais ainda não abertas" | PENDENTE  | Não dá para provar pelo código. Precisa da confirmação do Gabriel                                                                                                                                         |
| Credenciais e dados pessoais         | PASSOU    | Nenhum segredo, CPF, telefone ou e-mail nos arquivos de texto novos. O e-mail do autor aparece só nos metadados dos commits                                                                               |

## Achados

1. **Alta: o portão não vê termos com acento.** Em arquivos de teste temporários, `git grep` e o `grep` do script não encontraram os termos escritos com acento, em minúsculas ou maiúsculas; só a forma sem acento foi encontrada. Com `LC_ALL=C.UTF-8`, o `grep` encontra; o `git grep` continua sem encontrar. Correção: exportar `LC_ALL=C.UTF-8`, trocar `git grep` por `git ls-files -z` com `xargs -0 grep` e testar com um caso positivo.
2. **Média: as telas e a ficha são mais específicas que o nome neutro.** O título nas telas e a primeira frase da ficha descrevem o tipo de encontro além do nome aprovado. O Gabriel deve aceitar isso ou pedir telas só com "Encontro".
3. **Média: telefones com DDD real.** As telas 3 e 4 mostram dois números fictícios com DDD válido, que podem existir, e a tela 4 mostra a UF. As telas 6 e 8 já usam DDD `00`. Correção: usar `00` em todas e tirar a UF.
4. **Média: o portão aprova quando deveria falhar.** Erro do `grep` vira "ok"; sem `dist/`, ele pula e sai com 0; um `dist/` antigo é aceito; quebras de linha na lista grudam os termos. Ele não olha arquivos não versionados, tags, variantes HTML do acento nem imagens. A lista é curta: não cobre todos os nomes próprios nem os endereços do sistema.
5. **Baixa: incoerências entre telas.** A mesma pessoa fictícia tem nascimento e protocolo diferentes nas telas 4 e 5 e nas telas 6 a 8. O CPF parcial da tela 4 tem os dígitos de um número de exemplo muito conhecido. O domínio `exemplo.org` não é reservado; `example.org` é.
6. **Baixa: apagamento em 30 dias.** A tela 3 promete apagar o dado de saúde 30 dias depois. A função existe, mas o agendamento está só em comentário na migration. Não repetir a promessa na página sem confirmar em produção.

O `dist/` conferido é das 13:52, anterior aos commits novos: não contém a página nem as imagens.

## Veredito

**NÃO APROVADO por enquanto.** Não encontrei vazamento no conteúdo atual. Para aprovar: corrigir o achado 1, resolver ou aceitar os achados 2, 3 e 4, e conferir a página MDX com um `dist/` novo.

## Resposta do Tech Lead (23/12/2026)

O que está acima é o parecer original do agente. Correções feitas depois dele, ainda sem nova conferência independente:

| Achado | Situação                                                                                                                                                                             |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1      | Corrigido. `portao.sh` foi trocado por `portao.mjs`, que ignora acentos, resolve entidades HTML e faz autoteste. Um arquivo de teste com termo acentuado foi reprovado               |
| 2      | Decidido pelo Gabriel: telas refeitas com o título fictício "Encontro de Adolescentes". O título anterior entrou na lista de termos do portão                                        |
| 3      | Corrigido. Telas refeitas com DDD `00` e UF fictícia `XX`                                                                                                                            |
| 4      | Corrigido. Erro interrompe o script, `dist/` ausente ou antigo reprova, arquivos novos e tags entram na busca, e a lista cresceu. Imagens continuam dependendo de conferência a olho |
| 5      | Corrigido nas telas: mesmo nascimento, telefone, e-mail e protocolo. O CPF parcial de exemplo e o domínio ficaram                                                                    |
| 6      | A ficha proíbe repetir a promessa de 30 dias na página. A imagem `3-responsavel`, que a mostrava, foi removida                                                                       |

Situação do portão: **aprovado** em 23/12/2026, depois da conferência da página MDX. O Gabriel confirmou em 23/12/2026 que as inscrições reais continuam fechadas.
