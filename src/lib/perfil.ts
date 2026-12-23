import type { Perfil } from '../types';

/** Dados da seção 1 do PROMPT.md. Campos pendentes ficariam undefined. */
export function getPerfil(): Perfil {
  return {
    nome: 'Gabriel Moraes',
    apresentacao:
      'Back-end para bancos e fintechs. Procuro estágio. Curso Tecnologia em Comércio Exterior na FATEC Guarulhos (2026–2029, término no 1º semestre de 2029) e começo Ciência da Computação na FIAP em fevereiro de 2027.',
    email: 'gabriel.gmln@gmail.com',
    github: { usuario: 'gabrielgmln-ops', url: 'https://github.com/gabrielgmln-ops' },
    linkedin: 'https://www.linkedin.com/in/gabrielmoraeslopes/',
    idiomas: [
      { idioma: 'Português', nivel: 'nativo' },
      { idioma: 'Inglês', nivel: 'avançado' },
      { idioma: 'Espanhol', nivel: 'básico' },
    ],
  };
}
