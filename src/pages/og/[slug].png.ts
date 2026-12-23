// Imagem Open Graph 1200×630 gerada no build, sobre o feltro: a carta do projeto à esquerda e o título à direita.
// A da home (/og/home.png) traz três cartas com a arte e o que procuro.
import type { APIRoute, GetStaticPaths } from 'astro';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp, { type OverlayOptions } from 'sharp';
import { getCartaProjeto, getPerfil, getProjeto, getProjetosVisiveis, type Project } from '../../ui/baralho';
import { ESTAGIO } from '../../ui/estagio';
import { ROTULO_STATUS } from '../../ui/formato';
import { CAMINHO, simboloDe } from '../../ui/naipes';
import { woffParaSfnt } from '../../ui/woff';

const L = 1200;
const A = 630;
// Cores espelham tokens.css (o PNG não lê CSS).
const COR = {
  feltro: '#0e3b2c',
  feltro2: '#0a2c21',
  luz: '#145140',
  carta: '#f7f1e3',
  cinza: '#dcd9d0',
  tinta: '#16181a',
  tinta2: '#5d5a52',
  estrela: '#c9a55a',
  vermelho: '#b3232f',
  ouro: '#dcbd78',
  texto: '#efe9da',
};
// Medidas da carta: 1u = 1/200 da largura, como no componente.
const CL = 330;
const CA = Math.round((CL * 290) / 200);
const CX = 110;
const CY = Math.round((A - CA) / 2);
const u = (n: number): number => (n * CL) / 200;

const HOME = 'home';

type Fonte = readonly [familia: string, arquivo: string];
// pasta fixa e ignorada pelo git: não acumula uma cópia das fontes por build
const pasta = join(process.cwd(), 'node_modules/.cache/og-fontes');
const pronta = mkdir(pasta, { recursive: true });
async function ttf(familia: string, pacote: string): Promise<Fonte> {
  await pronta;
  const destino = join(pasta, `${familia}.ttf`);
  await writeFile(destino, woffParaSfnt(await readFile(fileURLToPath(import.meta.resolve(pacote)))));
  return [familia, destino];
}
const forte = ttf(
  'Playfair Display ExtraBold',
  '@fontsource/playfair-display/files/playfair-display-latin-800-normal.woff',
);
const media = ttf(
  'Playfair Display SemiBold',
  '@fontsource/playfair-display/files/playfair-display-latin-600-normal.woff',
);
const mono = ttf('JetBrains Mono Medium', '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff');

export const getStaticPaths = (async () =>
  [HOME, ...(await getProjetosVisiveis()).map((p) => p.slug)].map((slug) => ({
    params: { slug },
  }))) satisfies GetStaticPaths;

interface Bloco {
  buf: Buffer;
  w: number;
  h: number;
}
async function texto(
  t: string,
  [familia, fontfile]: Fonte,
  tamanho: number,
  cor: string,
  largura: number,
  align: 'left' | 'centre' = 'left',
): Promise<Bloco> {
  const limpo = t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const { data, info } = await sharp({
    text: {
      text: `<span foreground="${cor}" font_features="lnum">${limpo}</span>`,
      fontfile,
      font: `${familia} ${tamanho}`,
      dpi: 72,
      width: Math.round(largura),
      wrap: 'word',
      align,
      rgba: true,
    },
  })
    .png()
    .toBuffer({ resolveWithObject: true });
  return { buf: data, w: info.width, h: info.height };
}

async function desenharCarta(p: Project): Promise<OverlayOptions[]> {
  const c = getCartaProjeto(p);
  if (!c) return [];
  const emDev = c.estado === 'em-desenvolvimento';
  const pinta = emDev ? COR.tinta2 : c.carta.cor === 'vermelha' ? COR.vermelho : COR.tinta;
  const d = CAMINHO[simboloDe(c.carta)];
  const nome = await texto(p.titulo, await media, Math.round(u(16)), COR.tinta, u(120), 'centre');
  const naipe = u(58);
  const topo = CA / 2 - (naipe + u(14) + nome.h) / 2;
  const valor = c.carta.valor ? await texto(c.carta.valor, await forte, Math.round(u(24)), pinta, u(40)) : undefined;
  const mini = u(14);
  const meioIndice = u(17.5);
  const yMini = u(10) + (valor ? valor.h + u(4) : 0);
  const pip = (x: number, y: number, t: number, cor = pinta): string =>
    `<path transform="translate(${x} ${y}) scale(${t / 100})" fill="${cor}" d="${d}"/>`;
  const canto = pip(meioIndice - mini / 2, yMini, mini);
  const svg = `<svg width="${CL}" height="${CA}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${CL}" height="${CA}" rx="${u(13)}" fill="${emDev ? COR.cinza : COR.carta}"/>
    <rect x="${u(33)}" y="${u(18)}" width="${u(134)}" height="${u(254)}" rx="${u(6)}" fill="none" stroke="${pinta}" stroke-width="1.5"/>
    ${pip(CL / 2 - naipe / 2, topo, naipe, c.carta.naipe ? pinta : COR.estrela)}${canto}<g transform="rotate(180 ${CL / 2} ${CA / 2})">${canto}</g></svg>`;
  const camadas: OverlayOptions[] = [
    { input: Buffer.from(svg), left: CX, top: CY },
    {
      input: nome.buf,
      left: Math.round(CX + (CL - nome.w) / 2),
      top: Math.round(CY + topo + naipe + u(14)),
    },
  ];
  if (valor) {
    const x = Math.round(meioIndice - valor.w / 2);
    const y = Math.round(u(10));
    camadas.push(
      { input: valor.buf, left: CX + x, top: CY + y },
      {
        input: await sharp(valor.buf).rotate(180).toBuffer(),
        left: CX + CL - x - valor.w,
        top: CY + CA - y - valor.h,
      },
    );
  }
  return camadas;
}

async function gerar(p: Project): Promise<Buffer> {
  const tx = CX + CL + 80;
  const largura = L - tx - 80;
  const rotulo = [p.carta?.nome, ROTULO_STATUS[p.status]].filter(Boolean).join(' · ');
  const linhas = [
    { ...(await texto(rotulo, await mono, 24, COR.ouro, largura)), gap: 26 },
    { ...(await texto(p.titulo, await forte, p.titulo.length > 20 ? 54 : 66, COR.texto, largura)), gap: 32 },
  ];
  const prova = p.linhaIndice ?? p.resultado;
  if (prova) linhas.push({ ...(await texto(prova, await mono, 24, COR.texto, largura)), gap: 0 });
  let ty = Math.round((A - linhas.reduce((s, l, i) => s + l.h + (i < linhas.length - 1 ? l.gap : 0), 0)) / 2);
  const camadas = await desenharCarta(p);
  for (const l of linhas) {
    camadas.push({ input: l.buf, left: tx, top: ty });
    ty += l.h + l.gap;
  }
  const sombra = `<rect x="${CX}" y="${CY + 12}" width="${CL}" height="${CA}" rx="${u(13)}" fill="#000" fill-opacity=".28"/>`;
  return sharp(mesa(sombra)).composite(camadas).png().toBuffer();
}

const mesa = (extra = ''): Buffer =>
  Buffer.from(`<svg width="${L}" height="${A}" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="g" cx=".5" cy="0" r="1">
    <stop offset="0" stop-color="${COR.luz}"/><stop offset=".5" stop-color="${COR.feltro}"/><stop offset="1" stop-color="${COR.feltro2}"/>
    </radialGradient></defs><rect width="${L}" height="${A}" fill="url(#g)"/>${extra}</svg>`);

/** Carta com a arte do centro, girada: as medidas seguem CartaBaralho.astro (1u = 1/200 da largura). */
async function cartaComArte(slug: string, largura: number, graus = 0): Promise<Bloco> {
  const p = await getProjeto(slug);
  const carta = p && getCartaProjeto(p)?.carta;
  if (!p || !carta) throw new Error(`[og] projeto ${slug} sem carta`);
  const v = (n: number): number => Math.round((n * largura) / 200);
  const altura = v(290);
  const folga = v(16); // espaço da sombra em volta
  const pinta = carta.cor === 'vermelha' ? COR.vermelho : COR.tinta;
  const w = v(130);
  const h = v(166);
  const arte = await sharp(join(process.cwd(), `src/assets/baralho/${carta.id}.webp`))
    .resize({ width: v(carta.valor === 'K' ? 183 : 160) })
    .toBuffer({ resolveWithObject: true });
  const desenho = await sharp(arte.data)
    .extract({
      left: Math.round((arte.info.width - w) / 2),
      top: Math.round((arte.info.height - h) / 2),
      width: w,
      height: h,
    })
    .toBuffer();
  // nas cartas de trás o nome ficaria coberto pela metade
  const nome = graus ? undefined : await texto(p.titulo, await media, v(16), COR.tinta, v(122), 'centre');
  const valor = await texto(carta.valor ?? '', await forte, v(24), pinta, v(40));
  const naipe = `<path transform="translate(${v(10.5)} ${v(10) + valor.h + v(4)}) scale(${v(14) / 100})" fill="${pinta}" d="${CAMINHO[simboloDe(carta)]}"/>`;
  const base = `<svg width="${largura + 2 * folga}" height="${altura + 2 * folga}" xmlns="http://www.w3.org/2000/svg">
    <defs><filter id="s" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${v(5)}"/></filter></defs>
    <rect x="${folga}" y="${folga + v(4)}" width="${largura}" height="${altura}" rx="${v(13)}" fill="#000" fill-opacity=".45" filter="url(#s)"/>
    <g transform="translate(${folga} ${folga})"><rect width="${largura}" height="${altura}" rx="${v(13)}" fill="${COR.carta}"/>
    ${naipe}<g transform="rotate(180 ${largura / 2} ${altura / 2})">${naipe}</g></g></svg>`;
  const moldura = `<svg width="${v(134)}" height="${v(254)}" xmlns="http://www.w3.org/2000/svg">
    <rect x="1" y="1" width="${v(134) - 2}" height="${v(254) - 2}" rx="${v(6)}" fill="none" stroke="${pinta}" stroke-width="1.5"/></svg>`;
  const xValor = Math.round(v(17.5) - valor.w / 2);
  const plana = await sharp(Buffer.from(base))
    .composite([
      { input: desenho, left: folga + v(35), top: folga + v(22) },
      { input: Buffer.from(moldura), left: folga + v(33), top: folga + v(18) },
      ...(nome ? [{ input: nome.buf, left: folga + Math.round((largura - nome.w) / 2), top: folga + v(194) }] : []),
      { input: valor.buf, left: folga + xValor, top: folga + v(10) },
      {
        input: await sharp(valor.buf).rotate(180).toBuffer(),
        left: folga + largura - xValor - valor.w,
        top: folga + altura - v(10) - valor.h,
      },
    ])
    .png()
    .toBuffer();
  const { data, info } = await sharp(plana)
    .rotate(graus, { background: '#0000' })
    .png()
    .toBuffer({ resolveWithObject: true });
  return { buf: data, w: info.width, h: info.height };
}

async function gerarHome(): Promise<Buffer> {
  // de trás para a frente: Rei de Espadas, Ás de Copas e, no centro, o projeto principal
  const leque = [
    { c: await cartaComArte('gateway-seguranca', 255, -13), x: 210, y: 330 },
    { c: await cartaComArte('inscricao-encontros', 255, 13), x: 450, y: 330 },
    { c: await cartaComArte('ledger-api', 285), x: 330, y: 310 },
  ];
  const camadas: OverlayOptions[] = leque.map(({ c, x, y }) => ({
    input: c.buf,
    left: Math.round(x - c.w / 2),
    top: Math.round(y - c.h / 2),
  }));
  const tx = 655;
  const cheia = await forte;
  // uma linha por palavra do nome: a entrelinha da fonte abriria demais neste tamanho
  const linhas = [
    ...(
      await Promise.all(
        getPerfil()
          .nome.split(' ')
          .map((n) => texto(n, cheia, 92, COR.texto, 500)),
      )
    ).map((b) => ({
      ...b,
      gap: 26,
    })),
    { ...(await texto(ESTAGIO, await mono, 28, COR.ouro, 500)), gap: 0 },
  ];
  let ty = Math.round((A - linhas.reduce((t, l) => t + l.h + l.gap, 0)) / 2);
  for (const l of linhas) {
    camadas.push({ input: l.buf, left: tx, top: ty });
    ty += l.h + l.gap;
  }
  return sharp(mesa()).composite(camadas).png().toBuffer();
}

export const GET: APIRoute = async ({ params }) => {
  const slug = params['slug'] ?? '';
  const p = slug === HOME ? undefined : await getProjeto(slug);
  if (!p && slug !== HOME) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(p ? await gerar(p) : await gerarHome()), {
    headers: { 'Content-Type': 'image/png' },
  });
};
