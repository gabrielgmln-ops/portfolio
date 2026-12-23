// Mede as fontes de reserva e escreve os @font-face ajustados de src/styles/fonts.css (a parte depois de "Reservas").
// Uso: node qa/reservas.mjs [caminho de Roboto-Regular.ttf] [caminho de Roboto-Bold.ttf]
// Precisa das fontes instaladas na máquina; a Roboto, comum só no Android, pode vir de arquivo.
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const FRASE =
  'Construo sistemas financeiros e mostro, com números, que eles funcionam. Cada projeto é uma carta, e o verso traz a prova. Vire uma carta para ver. Toda carta na mesa. A mão inteira. Procuro estágio em back-end.';
const PASTA = 'node_modules/@fontsource/';
const p = (n) => `${PASTA}playfair-display/files/playfair-display-latin-${n}.woff2`;
const i = (n) => `${PASTA}inter/files/inter-latin-${n}-normal.woff2`;
// ascent e descent das fontes finais (tabela hhea), em em
const FINAIS = [
  { nome: 'Playfair', peso: 600, arq: p('600-normal'), asc: 1.082, desc: 0.251, tipo: 'serifa', rosto: 'Bold' },
  { nome: 'Playfair', peso: 800, arq: p('800-normal'), asc: 1.082, desc: 0.251, tipo: 'serifa', rosto: 'Bold' },
  {
    nome: 'Playfair',
    peso: 600,
    italico: true,
    arq: p('600-italic'),
    asc: 1.082,
    desc: 0.251,
    tipo: 'serifa',
    rosto: 'Bold Italic',
  },
  { nome: 'Inter', peso: 400, arq: i(400), asc: 0.96875, desc: 0.2412, tipo: 'sans', rosto: '' },
  { nome: 'Inter', peso: 600, arq: i(600), asc: 0.96875, desc: 0.2412, tipo: 'sans', rosto: 'Bold' },
  {
    nome: 'JetBrains',
    peso: 500,
    arq: `${PASTA}jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff2`,
    asc: 1.02,
    desc: 0.3,
    tipo: 'mono',
    rosto: '',
  },
];
// Na mesma linha, famílias com as mesmas larguras: basta uma delas existir.
const RESERVAS = {
  serifa: [
    ['Reserva', ['Georgia']],
    ['Reserva Times', ['Times New Roman', 'Liberation Serif', 'Tinos']],
    ['Reserva Noto', ['Noto Serif']],
    ['Reserva DejaVu', ['DejaVu Serif']],
  ],
  sans: [
    ['Reserva', ['Arial', 'Liberation Sans', 'Arimo', 'Helvetica']],
    ['Reserva Roboto', ['Roboto']],
    ['Reserva Noto', ['Noto Sans']],
    ['Reserva DejaVu', ['DejaVu Sans']],
  ],
  mono: [
    ['Reserva', ['Consolas']],
    ['Reserva DejaVu', ['Menlo', 'DejaVu Sans Mono']],
    ['Reserva Courier', ['Liberation Mono', 'Cousine', 'Courier New', 'Roboto Mono', 'Droid Sans Mono']],
  ],
};
/** Nome completo e nome PostScript: cada sistema procura por um deles. */
const locais = (familia, rosto) => {
  const ps = familia.replaceAll(' ', '');
  const sufixo = rosto.replaceAll(' ', '');
  const postscript = {
    Arial: `Arial${sufixo ? `-${sufixo}MT` : 'MT'}`,
    'Times New Roman': `TimesNewRomanPS-${sufixo}MT`,
    'Courier New': 'CourierNewPSMT',
  };
  const semSufixo = ['Georgia', 'Helvetica', 'Consolas', 'DejaVu Sans', 'DejaVu Sans Mono', 'DejaVu Serif'];
  const outro =
    postscript[familia] ?? (sufixo ? `${ps}-${sufixo}` : semSufixo.includes(familia) ? ps : `${ps}-Regular`);
  return [...new Set([rosto ? `${familia} ${rosto}` : familia, outro])];
};
const roboto = { '': process.argv[2], Bold: process.argv[3] };
const dados = (arq) =>
  `data:font/${arq.endsWith('woff2') ? 'woff2' : 'ttf'};base64,${readFileSync(arq).toString('base64')}`;

const b = await chromium.launch();
try {
  const pagina = await b.newPage();
  const largura = (src) =>
    pagina.evaluate(
      async ([origem, frase]) => {
        const f = new FontFace('Medida', origem);
        try {
          await f.load();
        } catch {
          return 0;
        }
        document.fonts.clear();
        document.fonts.add(f);
        const s = document.createElement('span');
        s.style.cssText = 'font: 100px Medida; white-space: nowrap; position: absolute; font-synthesis: none';
        s.textContent = frase;
        document.body.append(s);
        const w = s.getBoundingClientRect().width;
        s.remove();
        return w;
      },
      [src, FRASE],
    );
  const pct = (n) => `${(n * 100).toFixed(2).replace(/\.?0+$/, '')}%`;
  for (const f of FINAIS) {
    const alvo = await largura(`url(${dados(f.arq)})`);
    for (const [apelido, familias] of RESERVAS[f.tipo]) {
      const nomes = familias.flatMap((x) => locais(x, f.rosto));
      let w = 0;
      for (const n of nomes) w ||= await largura(`local('${n}')`);
      if (!w && familias[0] === 'Roboto' && roboto[f.rosto]) w = await largura(`url(${dados(roboto[f.rosto])})`);
      if (!w) {
        console.error(`sem medida: ${f.nome} ${f.peso} ${apelido}`);
        continue;
      }
      const s = alvo / w;
      console.log(`@font-face {
  font-family: '${f.nome} ${apelido}';
  font-style: ${f.italico ? 'italic' : 'normal'};
  font-weight: ${f.peso};
  src: ${nomes.map((n) => `local('${n}')`).join(', ')};
  size-adjust: ${pct(s)};
  ascent-override: ${pct(f.asc / s)};
  descent-override: ${pct(f.desc / s)};
  line-gap-override: 0%;
}`);
    }
  }
} finally {
  await b.close();
}
