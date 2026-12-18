// menu/menu.js — barra de menu fixa embaixo da tela e troca de abas.
// Abas: Perfil, Portais, Inventário, Mercado, Ranking.
import { el } from '../base/util.js';

const ABAS = [
  ['perfil', '👤', 'Perfil'],
  ['portais', '🌀', 'Portais'],
  ['inventario', '🎒', 'Inventário'],
  ['mercado', '💰', 'Mercado'],
  ['ranking', '🏆', 'Ranking'],
];

const css = document.createElement('link');
css.rel = 'stylesheet';
css.href = new URL('./menu.css', import.meta.url).href;
document.head.append(css);

const tela = document.getElementById('tela-jogo');

function aviso(id, titulo, texto) {
  const card = el('div', `card aba-${id}`);
  card.append(el('h2', '', titulo), el('p', 'sub', texto));
  return card;
}

function iniciar() {
  tela.append(
    aviso('mercado', 'Mercado', 'O mercado de itens chega em breve. Mercadores terão vantagens exclusivas aqui.'),
    aviso('ranking', 'Ranking', 'O ranking dos Caçadores chega em breve.'),
  );

  const nav = el('nav', 'menu-inferior');
  nav.hidden = tela.hidden;

  function abrir(id) {
    tela.dataset.aba = id;
    nav.querySelectorAll('.menu-item').forEach((b) => b.classList.toggle('ativo', b.dataset.aba === id));
    document.dispatchEvent(new CustomEvent('aba-mudou', { detail: id }));
    window.scrollTo(0, 0);
  }

  ABAS.forEach(([id, icone, nome]) => {
    const botao = el('button', 'menu-item');
    botao.type = 'button';
    botao.dataset.aba = id;
    botao.append(el('span', 'menu-icone', icone), el('span', 'menu-nome', nome));
    botao.addEventListener('click', () => abrir(id));
    nav.append(botao);
  });
  document.body.append(nav);

  tela.dataset.aba = 'perfil';
  new MutationObserver(() => {
    nav.hidden = tela.hidden;
    if (!tela.hidden) abrir('perfil');
  }).observe(tela, { attributes: true, attributeFilter: ['hidden'] });

  if (!tela.hidden) abrir('perfil');
}

if (tela) iniciar();
