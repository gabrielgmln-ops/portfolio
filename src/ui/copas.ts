// Textos da seção de Copas sobre o Sistema de Inscrição. Só fatos de docs/baralho/ficha-inscricao.md, sem números.
// Ficam aqui até o conteúdo ganhar campos próprios (pedido ao Back em docs/baralho/pedidos-front.md).
export const SLUG_COPAS = 'inscricao-encontros';

export const PROBLEMA =
  'Uma organização comunitária com várias unidades precisa receber inscrições de adolescentes sem expor os dados de uma unidade a outra. O participante se inscreve sem criar conta e recebe um protocolo; a coordenação acompanha numa área com login.';

export const DECISOES = [
  {
    titulo: 'Cada unidade vê só os seus inscritos',
    texto: 'A coordenação geral vê todas as unidades, mas não vê dados de saúde nem endereço.',
  },
  {
    titulo: 'Dado de saúde tem consentimento próprio',
    texto: 'O campo é opcional e tem uma autorização separada.',
  },
  {
    titulo: 'CPF único por edição, garantido no banco',
    texto: 'Se duas inscrições chegam juntas com o mesmo CPF, uma grava e a outra recebe erro.',
  },
];

export const AVISO_DEMO = 'Versão de demonstração, com dados fictícios. As inscrições reais ainda não foram abertas.';
