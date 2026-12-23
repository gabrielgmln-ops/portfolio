import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { atualizar, descobrirRepos, extrairRepo, serializar, type Cache } from '../../../scripts/github';
import { lerGithub, lerGithubDe } from '../../../src/lib/github';

const R = 'dono/repo';
const agora = new Date('2026-10-21T12:00:00Z');
const json = (b: unknown, status = 200, h: Record<string, string> = {}) =>
  new Response(JSON.stringify(b), { status, headers: { 'content-type': 'application/json', ...h } });

function fetchOk() {
  return vi.fn(async (url: string, _init?: RequestInit) => {
    if (url.endsWith('/languages')) return json({ TypeScript: 100, CSS: 5 });
    if (url.includes('/commits/')) return json({ commit: { committer: { date: '2026-10-01T10:00:00Z' } } });
    return json({ html_url: `https://github.com/${R}`, default_branch: 'main' });
  });
}
const log = () => ({ info: vi.fn(), warn: vi.fn() });
const cache: Cache = {
  [R]: {
    url: 'https://github.com/dono/repo',
    ultimoCommit: '2025-01-01T00:00:00.000Z',
    linguagens: { Go: 1 },
    buscadoEm: '2025-01-02T00:00:00.000Z',
  },
};
const headersDe = (f: ReturnType<typeof fetchOk>) =>
  (f.mock.calls[0]![1] as RequestInit).headers as Record<string, string>;

describe('atualizar', () => {
  it('sucesso', async () => {
    const f = fetchOk();
    const r = await atualizar({ repos: [R], fetch: f, cacheAnterior: {}, log: log(), agora });
    expect(r[R]).toEqual({
      url: 'https://github.com/dono/repo',
      ultimoCommit: '2026-10-01T10:00:00.000Z',
      linguagens: { CSS: 5, TypeScript: 100 },
      buscadoEm: agora.toISOString(),
    });
    expect(headersDe(f)['Authorization']).toBeUndefined();
    expect((f.mock.calls[0]![1] as RequestInit).signal).toBeInstanceOf(AbortSignal);
  });

  it('envia token quando definido', async () => {
    const f = fetchOk();
    await atualizar({ repos: [R], fetch: f, cacheAnterior: {}, log: log(), token: 'x', agora });
    expect(headersDe(f)['Authorization']).toBe('Bearer x');
  });

  it('falha com cache mantém entrada anterior', async () => {
    const l = log();
    const r = await atualizar({
      repos: [R],
      fetch: vi.fn(async () => json({}, 500)),
      cacheAnterior: cache,
      log: l,
      agora,
    });
    expect(r[R]).toEqual(cache[R]);
    expect(l.warn).toHaveBeenCalledWith(expect.stringContaining('mantendo cache'));
  });

  it('falha sem cache: entrada não existe', async () => {
    const f = vi.fn(async () => {
      throw new TypeError('fetch failed');
    });
    const r = await atualizar({ repos: [R], fetch: f, cacheAnterior: {}, log: log(), agora });
    expect(r).toEqual({});
    expect(f).toHaveBeenCalledTimes(2);
  });

  it('404 vira warning sem retry', async () => {
    const l = log();
    const f = vi.fn(async () => json({ message: 'Not Found' }, 404));
    const r = await atualizar({ repos: [R], fetch: f, cacheAnterior: {}, log: l, agora });
    expect(r).toEqual({});
    expect(f).toHaveBeenCalledTimes(1);
    expect(l.warn).toHaveBeenCalledWith(expect.stringContaining('404'));
  });

  it('rate limit (403 e 429 com remaining 0)', async () => {
    for (const s of [403, 429]) {
      const l = log();
      const f = vi.fn(async () => json({}, s, { 'x-ratelimit-remaining': '0' }));
      const r = await atualizar({ repos: [R], fetch: f, cacheAnterior: cache, log: l, agora });
      expect(r[R]).toEqual(cache[R]);
      expect(f).toHaveBeenCalledTimes(1);
      expect(l.warn).toHaveBeenCalledWith(expect.stringContaining('rate limit'));
    }
  });

  it('retry: 1ª falha de rede, 2ª ok', async () => {
    const ok = fetchOk();
    let n = 0;
    const f = vi.fn(async (u: string, i?: RequestInit) => {
      if (n++ === 0) throw new TypeError('ECONNRESET');
      return ok(u, i);
    });
    const l = log();
    const r = await atualizar({ repos: [R], fetch: f, cacheAnterior: {}, log: l, agora });
    expect(r[R]?.ultimoCommit).toBe('2026-10-01T10:00:00.000Z');
    expect(l.warn).toHaveBeenCalledWith(expect.stringContaining('tentativa 1'));
  });
});

describe('utilitários', () => {
  it('extrairRepo ignora [PENDENTE]', () => {
    expect(extrairRepo('---\ntitulo: x\ngithubRepo: "a/b"\n---\n')).toBe('a/b');
    expect(extrairRepo('---\ngithubRepo: "[PENDENTE]"\n---\n')).toBeUndefined();
    expect(extrairRepo('---\ntitulo: x\n---\n')).toBeUndefined();
  });
  it('projeto sem githubRepo (ex.: repositório privado) fica fora, sem warning e sem chamar a API', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'github-'));
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      await writeFile(join(dir, 'privado.mdx'), '---\nslug: privado\n---\n');
      expect(await descobrirRepos(dir)).toEqual([]);
      await writeFile(join(dir, 'publico.mdx'), "---\nslug: publico\ngithubRepo: 'a/b'\n---\n");
      expect(await descobrirRepos(dir)).toEqual(['a/b']);
      expect(warn).not.toHaveBeenCalled();
    } finally {
      warn.mockRestore();
      await rm(dir, { recursive: true });
    }
    const [f, l] = [fetchOk(), log()];
    expect(await atualizar({ repos: [], fetch: f, cacheAnterior: {}, log: l, agora })).toEqual({});
    expect(f).not.toHaveBeenCalled();
    expect(l.warn).not.toHaveBeenCalled();
  });
  it('um repositório que a API não devolve não afeta os outros', async () => {
    const ok = fetchOk();
    const f = vi.fn(async (u: string, i?: RequestInit) => (u.includes('dono/privado') ? json({}, 404) : ok(u, i)));
    const r = await atualizar({ repos: ['dono/privado', R], fetch: f, cacheAnterior: {}, log: log(), agora });
    expect(Object.keys(r)).toEqual([R]);
  });
  it('serializar ordena chaves', () => {
    const s = serializar({ b: cache[R]!, a: cache[R]! });
    expect(s.indexOf('"a"')).toBeLessThan(s.indexOf('"b"'));
  });
});

describe('lerGithub', () => {
  it('repo ausente → undefined', () => {
    expect(lerGithub('nao/existe')).toBeUndefined();
    expect(lerGithubDe({}, R)).toBeUndefined();
  });
  it('entrada malformada → undefined, sem data inválida', () => {
    const boa = cache[R]!;
    for (const ruim of [null, 'x', {}, { ...boa, url: undefined }, { ...boa, ultimoCommit: 'ontem' }])
      expect(lerGithubDe({ [R]: ruim }, R)).toBeUndefined();
    expect(lerGithubDe({ [R]: { ...boa, buscadoEm: undefined } }, R)).toBeUndefined();
    expect(lerGithubDe({ [R]: { ...boa, linguagens: null } }, R)?.linguagens).toEqual({});
  });
  it('linguagem só entra com número finito e não negativo', () => {
    const linguagens = { Go: 1, CSS: 0, A: -1, B: Number.NaN, C: Number.POSITIVE_INFINITY, D: '5', E: null };
    expect(lerGithubDe({ [R]: { ...cache[R]!, linguagens } }, R)?.linguagens).toEqual({ Go: 1, CSS: 0 });
  });
  it('datas viram Date', () => {
    const g = lerGithubDe(cache, R)!;
    expect(g.ultimoCommit).toBeInstanceOf(Date);
    expect(g.buscadoEm.toISOString()).toBe('2025-01-02T00:00:00.000Z');
    expect(g.linguagens).toEqual({ Go: 1 });
  });
});
