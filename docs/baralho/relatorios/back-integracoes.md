# Back: Integrações

23/12/2026.

## O que mudou

- `src/lib/github.ts`: entrada malformada no JSON (sem URL, data inválida, `null`) vira `undefined`. Antes, virava `Invalid Date` ou quebrava o build.
- `src/lib/perfil.ts`: a apresentação abre com "Back-end para bancos e fintechs", diz que procuro estágio e traz as datas de FATEC e FIAP.
- Testes: 4 novos (3 de GitHub e 1 de perfil).

## O que já estava certo

- `scripts/github.ts`: projeto sem `githubRepo` já era ignorado em silêncio, e falha da API já não derrubava o build nem gerava estimativa. Só ganhou testes.
- `src/lib/seo.ts`: sem tema antigo. Não mudou.

## Limite conhecido

Se um repositório que já está no cache virar privado, o site mantém o último dado real, com a data da busca.

## Verificação

| Comando                                            | Resultado                  |
| -------------------------------------------------- | -------------------------- |
| `vitest run tests/unit/github tests/unit/contrato` | 24 de 24                   |
| `eslint` nos arquivos alterados                    | ok                         |
| `tsc --noEmit`, filtrado nesses arquivos           | nenhum erro                |
| `pnpm build`                                       | não rodado por este agente |
