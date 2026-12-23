# Lighthouse

v8 "Baralho", medido em 23/12/2026 com Lighthouse 12.6.1 (`@lhci/cli` 0.15) e o Chromium 1248 do Playwright, sobre o build com os dados de teste (`--mode fixtures`). Linha de base: v7.1, de 30/10/2026; a home no mobile estava em 91 na conferência do Tech Lead antes do v8.

Ordem das notas: Performance | Acessibilidade | Boas práticas | SEO. As quatro primeiras páginas são a mediana de 3 execuções; as outras, 1 execução.

| Página                         | Mobile v7.1            | Mobile v8              | LCP mobile | Desktop v8              | LCP desktop |
| ------------------------------ | ---------------------- | ---------------------- | ---------- | ----------------------- | ----------- |
| /                              | 93 \| 100 \| 82 \| 100 | 92 \| 100 \| 82 \| 100 | 2,7 s      | 99 \| 100 \| 81 \| 100  | 0,58 s      |
| /projetos/                     | 98 \| 100 \| 82 \| 100 | 94 \| 100 \| 82 \| 100 | 2,6 s      | 100 \| 100 \| 81 \| 100 | 0,53 s      |
| /projetos/ledger-api/          | 95 \| 100 \| 82 \| 100 | 97 \| 100 \| 82 \| 100 | 2,3 s      | 100 \| 100 \| 81 \| 100 | 0,49 s      |
| /projetos/inscricao-encontros/ | nova                   | 97 \| 100 \| 82 \| 100 | 2,3 s      | 100 \| 100 \| 81 \| 100 | 0,50 s      |
| /plataforma/                   | 95 \| 100 \| 82 \| 100 | 95 \| 100 \| 82 \| 100 | 2,4 s      | 100 \| 100 \| 81 \| 100 | 0,55 s      |
| /sobre/                        | 97 \| 100 \| 82 \| 100 | 97 \| 100 \| 82 \| 100 | 2,3 s      | 100 \| 100 \| 81 \| 100 | 0,49 s      |
| /projetos/portfolio/           | 97 \| 100 \| 82 \| 100 | 98 \| 100 \| 82 \| 100 | 2,1 s      | 100 \| 100 \| 81 \| 100 | 0,45 s      |
| /404.html (`noindex`)          | 97 \| 100 \| 82 \| 66  | 98 \| 100 \| 82 \| 63  | 2,1 s      | 100 \| 100 \| 81 \| 63  | 0,46 s      |

CLS de no máximo 0,001 e TBT de 0 ms em todas.

## Depois dos ajustes de peso (23/12/2026, mesma máquina, build com os dados de teste)

| Página                 | Perf mobile (3 execuções) | LCP   | Antes | Perf desktop (1 execução) |
| ---------------------- | ------------------------- | ----- | ----- | ------------------------- |
| `/`                    | **95** (95, 95, 95)       | 2,4 s | 92    | 100                       |
| `/projetos`            | 95 (95, 95, 95) \*        | 2,4 s | 94    | 100                       |
| `/projetos/inscricao…` | 97 (97, 97, 97) \*        | 2,3 s | 97    | não repetido              |

\* Medidas antes do último corte de HTML, que também vale para elas.

O LCP é o parágrafo de apoio, que sai junto com o primeiro paint, e este espera o HTML. A home caiu de 109 para 70 KB: os desenhos das cartas aparecem uma vez só (`Sprite.astro`) e o CSS das cartas deixou de repetir o atributo de escopo do Astro em cada peça. As 60 capturas ficaram idênticas antes e depois desse segundo corte.

- **O antivírus desta máquina piora o número:** ele descomprime a página para injetar um script, então o HTML chega ao navegador com 110 KB mesmo quando o servidor manda 12 KB em gzip. A Vercel comprime. O ganho em produção não foi medido.
- **Boas práticas em 81–82:** só `is-on-https` reprova, por um endereço HTTP do antivírus. Servido por `127.0.0.1`, onde ele injeta por HTTPS, a nota foi 100 em `/`, `/projetos/` e na inscrição.

## Com as artes das cartas (23/12/2026)

A home ficou em 95 no mobile (93, 95, 95). Números e o que foi preciso para chegar lá: `docs/baralho/relatorios/front-artes.md`.

## Com os dados reais (23/12/2026)

Mediana de 3 execuções no mobile, pelo `lhci`, com o build normal: `/` 95 (95, 95, 95), `/projetos/` 95, `/projetos/inscricao-encontros/` 97, `/plataforma/` 97, `/sobre/` 97. LCP entre 2,3 s e 2,4 s. Acessibilidade e SEO em 100. Boas práticas em 82, pelo antivírus. O desktop não foi repetido.

## Depois da ampliação das telas e da limpeza (23/12/2026)

Home no mobile, seis execuções de cada versão, intercaladas na mesma máquina:

| Versão            | Notas                  | Mediana | HTML    |
| ----------------- | ---------------------- | ------- | ------- |
| Antes (`28208ba`) | 93, 94, 94, 95, 95, 95 | 94,5    | 68,4 KB |
| Agora             | 92, 94, 94, 94, 95, 95 | 94      | 66,5 KB |

A diferença é menor que a oscilação da máquina, que estava maior do que nas medições anteriores do dia. A home fica entre 94 e 95, sem folga: o valor que vale é o da CI.

## Salto da página na troca das fontes (23/12/2026)

A CI (Linux) mediu CLS de 0,294 em `/projetos/` e 0,073 na home. As reservas só pediam Georgia e Arial por `local()`, que não existem lá. Reproduzido no Windows com as fontes do Linux e as woff2 atrasadas 700 ms, em 412 px:

| Reserva usada                                           | Página       | Antes | Depois |
| ------------------------------------------------------- | ------------ | ----- | ------ |
| Liberation Serif, DejaVu Sans e DejaVu Sans Mono (≈ CI) | `/projetos/` | 0,299 | ver \* |
| Liberation Serif, DejaVu Sans e DejaVu Sans Mono (≈ CI) | `/`          | 0,072 | ver \* |
| Ajustada, famílias Times, Noto ou DejaVu                | `/projetos/` | —     | 0,001  |
| Ajustada, famílias Times, Noto ou DejaVu                | `/`          | —     | 0,001  |
| Ajustada, com 10% de erro de largura para mais ou menos | as cinco     | —     | 0,057  |

\* Depois da mudança, as mesmas fontes entram já ajustadas: são as linhas seguintes (pior valor de cada uma).

Com uma reserva 20% ou 25% mais larga, a home ainda passa de 0,1 (até 0,298): o ajuste cobre as fontes comuns, não qualquer fonte. Lighthouse local, três execuções: home 95, 95, 95 antes e 94, 95, 95 depois; `/projetos/` 95 nas seis. O Windows não mostra o ganho, porque aqui a Georgia e a Arial já existiam.

## Como medir de novo

```bash
LHCI_SEM_INJECAO=1 pnpm lhci
```

Na CI, sem o antivírus, sai o valor que vale. A última CI medida, de 25/10/2026, passou com tudo em 95 ou mais, ainda na versão antiga. No Git Bash, use `MSYS2_ARG_CONV_EXCL="--url"` ao passar `--url=/`: o `MSYS_NO_PATHCONV=1` pode quebrar o `corepack`.
