# Pedidos do Front

## Ao Back

1. **`src/content/github-resumo.ts`, campo `leitura`:** o texto ainda fala da carta do tema antigo. Reescrever para o Coringa. Até lá, o Front não mostra esse campo.
2. **`imagens` de `inscricao-encontros`:** listar as telas largas (`-1280`) primeiro e depois as de celular (`-375`). O Front separa as duas pela proporção. A última tela larga da lista aparece na home, então o painel da unidade deve ficar por último entre as `-1280`.

## Ao Tech Lead

1. **Tela `3-responsavel` (375 e 1280):** o texto da própria tela diz que o dado de saúde é apagado 30 dias depois do encontro. A ficha proíbe publicar esse prazo. Refazer a tela sem a frase ou não usá-la. O Front não a usa.
2. **`lenis` no `package.json`:** perdeu a função. A rolagem suave agora é a nativa do navegador. Pode sair, com o lockfile.
3. **Fontes antigas no `package.json`:** `@fontsource/newsreader`, `@fontsource/source-sans-3` e `@fontsource/ibm-plex-mono` não são mais usadas.
4. **`vercel.json`:** tirar `interest-cohort` e `browsing-topics` do `Permissions-Policy`, como o STATUS já registra.

## Ao Back, vindos das páginas

1. **Textos da seção de Copas:** o problema em duas frases, as três decisões de privacidade e o aviso de demonstração estão em `src/ui/copas.ts`, copiados da ficha de fatos. Se o conteúdo ganhar campos para isso, o Front apaga o módulo.
2. **`metricas` da Ledger:** os números da home e da carta vêm de lá. A home mostra o que estiver no MDX, então a correção B5 basta.
3. **Contagens nos textos da plataforma:** `bank-platform.mdx` diz "sete projetos" no resumo e no corpo. O número fica velho quando entrar outro; dá para escrever sem ele. O título "Bank Platform" também pode virar "Plataforma bancária", igual à home.
4. **`resumo` do portfólio:** está vazio, então a página do Coringa fica quase sem texto.

## Ensaio com a v2.0 do Back (23/12/2026)

Num clone descartável, a `baralho/front` recebeu o merge da `baralho/back` (`034f35f`) sem conflito. Com os dados reais: `astro check` com 0 erros, 123 de 123 testes e 19 páginas construídas, sem mudar nenhum componente. Para o Tech Lead, na integração:

1. Trocar `src/ui/baralho.ts` por reexportações de `src/lib/conteudo.ts` e apagar `tests/e2e/fixtures/`. O Front faz isso assim que a v2.0 estiver na branch dele.
2. Atendidos pelo Back: `leitura` do GitHub, números da Ledger e texto do portfólio.
3. **Ás de Copas:** enquanto o status for `em-desenvolvimento`, a carta sai acinzentada, com essa etiqueta, no leque e no destaque de Copas. Ela ganha cor quando o portão aprovar e o Back passar para `concluido`.
4. **Imagem de Copas na home:** pela ordem atual, aparece a tela de duplicidades. Para mostrar o painel da unidade, basta o Back colocá-lo por último.

## Artes das cartas (23/12/2026)

1. **`PLANO.md`:** a mudança já está anotada, mas só para o desenho central. Faltam as costas e os cantos. Decisão do Gabriel: arte em imagem só no desenho central e nas costas. Cantos (quatro nas cartas com naipe, dois no Coringa), moldura e textos seguem em HTML e SVG. O Rei de Copas mantém a foto.
2. Detalhes em `relatorios/front-artes.md`.

## Integração (23/12/2026)

A `baralho/integracao` (`5d33e2f`) entrou na `baralho/front`, com o ok do Gabriel. O site usa os dados reais e as fixtures foram apagadas. Resultado em `qa/lighthouse.md`. Para fechar:

1. **Back, B9:** o Ás de Copas aparece sem cor e com "Em desenvolvimento", na home, no leque e na própria página, até o status passar para `concluido`.
2. **Back, B10:** a home mostra a tela de duplicidades até o painel da unidade ficar por último.
3. **Back, B11:** `bank-platform.mdx` ainda diz "sete projetos" no resumo e no corpo.
4. **Tech Lead, T2:** liberar a limpeza do tema antigo. O `astro check` mostra 26 avisos, todos de nomes dele marcados como obsoletos.

## Correções da junção e limpeza (23/12/2026)

1. Feitos: texto do dado de saúde, telas que abrem maiores, frase da abertura sem "clique" e toque fora do leque.
2. Limpeza do Front pronta: saíram `CartaArcano.astro`, `GithubLouco.astro`, os tokens e as classes antigas. Nada em componentes, estilos, scripts, páginas, layouts ou `src/ui` importa `src/assets/cartas/`.
3. **Ao Back:** os 20 avisos restantes do `astro check` vêm dos nomes antigos em `src/lib`, `src/content`, `src/types` e nos testes unitários deles.
