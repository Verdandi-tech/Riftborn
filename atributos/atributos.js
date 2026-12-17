// atributos/atributos.js — seção de atributos na aba Perfil (gastar pontos livres).
import { supabase } from '../base/supabase.js';
import { el, toast, traduzirErro } from '../base/util.js';
import { carregarProgresso } from '../xp_levelup/progresso.js';

const css = document.createElement('link');
css.rel = 'stylesheet';
css.href = new URL('./atributos.css', import.meta.url).href;
document.head.append(css);

const ATRIBUTOS = [
  ['forca', 'Força', '💪'],
  ['destreza', 'Destreza', '⚡'],
  ['inteligencia', 'Inteligência', '🧠'],
  ['sabedoria', 'Sabedoria', '📖'],
  ['carisma', 'Carisma', '🗣️'],
  ['percepcao', 'Percepção', '👁️'],
];

let lista = null;
let pontosTxt = null;

function montar() {
  const tela = document.getElementById('tela-jogo');
  if (!tela || lista) return;

  const secao = el('div', 'card atributos-secao');
  const topo = el('div', 'atributos-topo');
  topo.append(el('h2', '', 'Atributos'));
  pontosTxt = el('span', 'atributos-pontos', '');
  topo.append(pontosTxt);

  lista = el('div', 'atributos-lista');
  secao.append(topo, lista);
  tela.append(secao);
}

async function carregar() {
  if (!lista) return;
  try {
    const h = await carregarProgresso();
    if (h) render(h);
  } catch (e) {
    toast(traduzirErro(e), 'erro');
  }
}

function render(h) {
  lista.replaceChildren();
  if (!h.stats) {
    lista.append(el('p', 'sub', 'Atributos indisponíveis: rode o SQL da pasta atributos/sql no Supabase.'));
    return;
  }

  const livres = h.unspent_points;
  pontosTxt.textContent = `Pontos livres: ${livres}`;
  pontosTxt.classList.toggle('tem-pontos', livres > 0);

  ATRIBUTOS.forEach(([chave, nome, icone]) => {
    const linha = el('div', 'atributo-linha');
    const rotulo = el('span', 'atributo-nome', `${icone} ${nome}`);
    const valor = el('strong', 'atributo-valor', String(h.stats[chave]));
    const extra = h.bonus && h.bonus[chave] > 0 ? el('span', 'atributo-bonus', `(+${h.bonus[chave]})`) : null;

    const botoes = el('div', 'atributo-botoes');
    const b1 = el('button', 'btn-mini', '+1');
    b1.disabled = livres < 1;
    b1.addEventListener('click', () => gastar(chave, 1));
    botoes.append(b1);
    if (livres >= 5) {
      const b5 = el('button', 'btn-mini', '+5');
      b5.addEventListener('click', () => gastar(chave, 5));
      botoes.append(b5);
    }

    linha.append(rotulo, valor);
    if (extra) linha.append(extra);
    linha.append(botoes);
    lista.append(linha);
  });
}

async function gastar(stat, qtd) {
  lista.querySelectorAll('button').forEach((b) => { b.disabled = true; });
  try {
    const { error } = await supabase.rpc('portal_spend_points', { p_stat: stat, p_amount: qtd });
    if (error) throw error;
  } catch (e) {
    toast(traduzirErro(e), 'erro');
  }
  await carregar();
}

montar();
document.addEventListener('aba-mudou', (ev) => {
  if (ev.detail === 'perfil') carregar();
});
