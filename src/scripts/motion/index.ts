// Entrada do movimento (importada pelo Layout, depois de ativar.ts). Tudo depende de html.js-motion.
import { movimentoPronto } from './ativar';
import { abertura } from './abertura';
import './ancoras';
import './cartas';
import { entradas } from './entradas';
import { logs } from './log';
import { aCadaPagina, comMovimento } from './util';

aCadaPagina(() => {
  movimentoPronto();
  if (!comMovimento()) return;
  logs();
  entradas();
  abertura();
});
