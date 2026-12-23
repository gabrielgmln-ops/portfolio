// Portão do nome neutro. Uso, na raiz do repositório ou de um worktree: node docs/baralho/portao.mjs
// A lista de termos (um por linha, sem acento) fica fora do git, em .git/info/termos-neutros.txt,
// para não publicar o que ela proíbe. Imagens não são lidas: precisam de conferência a olho.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 1 << 28 });
process.chdir(git('rev-parse', '--show-toplevel').trim());

const BINARIO = /\.(png|jpe?g|webp|avif|gif|ico|woff2?|ttf|pdf|zip)$/i;
const ENTIDADES = { acute: '\u0301', grave: '\u0300', circ: '\u0302', tilde: '\u0303', cedil: '\u0327' };

// Minúsculas, sem acento e com as entidades HTML resolvidas ("&oacute;", "&#243;").
const normalizar = (s) =>
  s
    .replace(/&([a-z])(acute|grave|circ|tilde|cedil);/gi, (_, l, a) => l + ENTIDADES[a.toLowerCase()])
    .replace(/&#x([0-9a-f]{1,6});/gi, (_, h) => String.fromCodePoint(Math.min(parseInt(h, 16), 0x10ffff)))
    .replace(/&#(\d{1,7});/g, (_, d) => String.fromCodePoint(Math.min(Number(d), 0x10ffff)))
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[\s\u00a0]+/g, ' ');

const lista = join(git('rev-parse', '--git-common-dir').trim(), 'info', 'termos-neutros.txt');
const termos = readFileSync(lista, 'utf8')
  .split(/\r?\n/)
  .map(normalizar)
  .map((t) => t.trim())
  .filter(Boolean);
if (!termos.length) throw new Error(`${lista} está vazio`);
const achar = (texto) => termos.filter((t) => normalizar(texto).includes(t));

// Autoteste: cada termo tem de ser encontrado em maiúsculas, com acento e como entidade.
for (const t of termos) {
  const variantes = [
    t.toUpperCase(),
    t.replace(/[aeo]/g, (l) => `${l}\u0301`).normalize('NFC'),
    t.replace(/[aeo]/g, (l) => `&${l}acute;`),
  ];
  if (variantes.some((v) => !achar(v).includes(t))) throw new Error('autoteste falhou: o portão não é confiável');
}

let falhas = 0;
function conferir(nome, problemas) {
  console.log(problemas.length ? `FALHOU: ${nome}` : `ok: ${nome}`);
  for (const p of problemas.slice(0, 20)) console.log(`  ${p}`);
  if (problemas.length) falhas++;
}
const emArquivos = (arquivos) =>
  arquivos
    .filter((a) => !BINARIO.test(a) && existsSync(a) && statSync(a).isFile())
    .flatMap((a) => achar(readFileSync(a, 'utf8')).map((t) => `${a}: "${t}"`));
const emLinhas = (texto) => texto.split('\n').filter((l) => achar(l).length);

// Versionados e novos ainda sem commit. O lockfile fica de fora: os hashes casam por acaso.
const arquivos = [...new Set(git('ls-files', '-z', '-co', '--exclude-standard').split('\0'))].filter(Boolean);
const commits = git('log', 'main..HEAD', '--format=%h %B');
conferir('conteúdo dos arquivos', emArquivos(arquivos.filter((a) => a !== 'pnpm-lock.yaml')));
conferir('nomes de arquivo', emLinhas(arquivos.join('\n')));
conferir('commits novos', emLinhas(commits));
conferir('branches e tags', emLinhas(git('for-each-ref', '--format=%(refname:short)')));
conferir(
  'autoria dos commits novos',
  commits.split('\n').filter((l) => /co-authored-by|generated with/i.test(l)),
);

if (!existsSync('dist/index.html')) conferir('dist/', ['não existe: rode o build antes']);
else {
  const fontes = arquivos.filter((a) => /^(src|public)\//.test(a) && a !== 'src/data/github.json' && existsSync(a));
  const maisNova = Math.max(...fontes.map((a) => statSync(a).mtimeMs));
  if (statSync('dist/index.html').mtimeMs < maisNova)
    conferir('dist/', ['mais antigo que src/ ou public/: refaça o build']);
  else {
    const saida = readdirSync('dist', { recursive: true }).map((a) => join('dist', a));
    conferir('dist/', [...emArquivos(saida), ...emLinhas(saida.join('\n'))]);
  }
}
process.exit(falhas ? 1 : 0);
