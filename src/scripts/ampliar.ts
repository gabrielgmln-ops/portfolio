// Abre a tela clicada no diálogo de Ampliador.astro. Um listener só, no document (vale depois do ClientRouter).
document.addEventListener('click', (e) => {
  const alvo = e.target instanceof Element ? e.target : null;
  const aberto = document.querySelector<HTMLDialogElement>('[data-ampliador]');
  if (!alvo || !aberto) return;
  if (alvo === aberto) {
    aberto.close(); // clique no fundo ou na borda
    return;
  }
  const botao = alvo.closest<HTMLButtonElement>('[data-amplia]');
  const area = aberto.querySelector('.ampliador__area');
  if (!botao || !area) return;
  const img = document.createElement('img');
  img.width = Number(botao.dataset['l']);
  img.height = Number(botao.dataset['a']);
  img.classList.toggle('em-pe', img.height > img.width);
  img.alt = botao.querySelector('img')?.alt ?? '';
  img.src = botao.dataset['amplia'] ?? '';
  area.replaceChildren(img);
  aberto.showModal();
  area.scrollTo((area.scrollWidth - area.clientWidth) / 2, 0); // tela larga no celular: abre pelo meio, não pela margem
});
