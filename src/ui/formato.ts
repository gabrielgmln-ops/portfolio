// Formatação compartilhada pela interface (datas UTC, rótulos de status, títulos).
import type { Status } from './baralho';

const dataLonga = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});
const mesLongo = new Intl.DateTimeFormat('pt-BR', { month: 'short', year: 'numeric', timeZone: 'UTC' });
const mes = new Intl.DateTimeFormat('pt-BR', { month: 'short', timeZone: 'UTC' });

export const formatarData = (d: Date): string => dataLonga.format(d).replace(/\./g, '');
export const formatarMes = (d: Date): string => mesLongo.format(d).replace(/\./g, '');
/** "out/2026" */
export const mesAno = (d: Date): string => `${mes.format(d).replace('.', '')}/${d.getUTCFullYear()}`;
export const isoData = (d: Date): string => d.toISOString().slice(0, 10);

export const ROTULO_STATUS: Record<Status, string> = {
  planejado: 'planejado',
  'em-desenvolvimento': 'em desenvolvimento',
  concluido: 'concluído',
};

/** Separa a última palavra, que vai em itálico dourado nos títulos de seção. */
export function partirTitulo(t: string): [string, string] {
  const i = t.lastIndexOf(' ');
  return i < 0 ? ['', t] : [t.slice(0, i), t.slice(i + 1)];
}
