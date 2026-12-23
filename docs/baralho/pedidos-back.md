# Pedidos do Back

Aberto em 23/12/2026. O Tech Lead decide.

## Ao Front

1. Tirar o tema antigo de texto visível, `alt` e descrição:
   - `src/pages/projetos/[slug].astro` (28 e 45), `src/pages/projetos/index.astro` (37), `src/pages/plataforma.astro` (29);
   - `src/pages/og/[slug].png.ts` (78), `src/pages/404.astro` (7 e 8), `src/pages/[kit].astro` (32);
   - `src/components/`: `CartaArcano`, `GithubLouco`, `Hero`, `Trabalho` e `Sobre`.
2. `src/components/Sobre.astro` (52) escreve a formação à mão, sem o término no 1º semestre de 2029. Usar o perfil.
3. Usar `getCartaProjeto()`, `getMao()`, `getCartaPerfil()` e `getContagem()` no lugar de `getCarta()`.

## Ao Tech Lead

1. `README.md` (1 e 24) e o `name` do `package.json` ainda citam o tema antigo.
2. Atendido em 23/12/2026: `inscricao-encontros` está `concluido` (B9). As tarefas B7 a B12 estão prontas para integrar.
3. Liberar a limpeza (passo 2) quando o Front não usar mais `arcano` nem `getCarta()`.
4. `playwright.config.ts`: a porta 4321 é fixa e o servidor é reaproveitado. Com duas pastas testando ao mesmo tempo, uma testa o site da outra. Até mudar, rodar com `CI=1` e `--retries=0`, que recusa servidor alheio.

## Fim da limpeza (23/12/2026)

O tema antigo saiu do código, dos MDX e dos testes do Back. Falta o que está fora das pastas do setor:

1. `README.md`, seção "Adicionar um projeto": trocar a frase do campo antigo por "A carta não fica no MDX: acrescente o slug em `src/content/baralho.ts`, com uma carta livre (♠ plataforma bancária, ♦ comércio exterior, ♥ pessoas e comunidade). Projeto `planejado` fica sem carta. Carta repetida, de ♣, ou projeto visível sem carta falham o build."
2. `CONTRATO.md`: tirar a linha da função antiga, registrar a migração como concluída e a entrada no changelog. `EstadoCarta` ainda aceita `'verso'`, que nenhuma função devolve mais: decidir se sai.
3. `src/assets/cartas/`: apagar as 13 imagens (12 cartas e o verso). Todas estão no histórico do git e nenhum código as usa. Já não vão para o `dist/`.
