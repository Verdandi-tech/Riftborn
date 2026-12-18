// mercado/mercado.js — aba Mercado: Loja do NPC e Mercado de jogadores.
import { el, toast, traduzirErro } from '../base/util.js';
import { carregarProgresso } from '../xp_levelup/progresso.js';
import { listar as listarInventario } from '../inventario/api.js';
import * as api from './api.js';
import { renderLoja, renderJogadores } from './render.js';

const css = document.createElement('link');
css.rel = 'stylesheet';
css.href = new URL('./mercado.css', import.meta.url).href;
document.head.append(css);

let corpo = null;
let ouroTxt = null;
let abaAtual = 'loja';
let ocupado = false;
const botoesAba = {};

function montar() {
  const tela = document.getElementById('tela-jogo');
  if (!tela || corpo) return;

  const secao = el('div', 'card aba-mercado mercado-secao');
  const topo = el('div', 'mercado-topo');
  topo.append(el('h2', '', 'Mercado'));
  ouroTxt = el('span', 'mercado-ouro', '');
  topo.append(ouroTxt);

  const abas = el('div', 'mercado-abas');
  [['loja', 'Loja do NPC'], ['jogadores', 'Jogadores']].forEach(([id, rotulo]) => {
    const b = el('button', 'btn-aba', rotulo);
    b.addEventListener('click', () => trocar(id));
    botoesAba[id] = b;
    abas.append(b);
  });

  corpo = el('div', 'mercado-corpo');
  secao.append(topo, abas, corpo);
  tela.append(secao);
  botoesAba[abaAtual].classList.add('ativa');
}

function trocar(id) {
  abaAtual = id;
  Object.entries(botoesAba).forEach(([k, b]) => b.classList.toggle('ativa', k === id));
  carregar();
}

async function carregar() {
  if (!corpo) return;
  try {
    const h = await carregarProgresso();
    if (h) ouroTxt.textContent = `🪙 ${Number(h.gold).toLocaleString('pt-BR')}`;
    if (abaAtual === 'loja') {
      renderLoja(corpo, await api.loja(), cb);
    } else {
      const [dados, inv] = await Promise.all([api.anuncios(), listarInventario()]);
      renderJogadores(corpo, dados, inv, cb);
    }
  } catch (e) {
    toast(traduzirErro(e), 'erro');
  }
}

async function agir(fn, mensagem) {
  if (ocupado) return;
  ocupado = true;
  try {
    const r = await fn();
    if (mensagem) toast(mensagem(r));
  } catch (e) {
    toast(traduzirErro(e), 'erro');
  }
  ocupado = false;
  await carregar();
}

const cb = {
  aoComprarNpc: (item, qtd) =>
    agir(() => api.comprarNpc(item.item_id, qtd), (r) => `Comprado: ${r.item} x${r.qty} (-${Number(r.custo).toLocaleString('pt-BR')} ouro)`),
  aoComprarAnuncio: (a) => {
    if (!window.confirm(`Comprar ${a.name} por ${Number(a.total).toLocaleString('pt-BR')} ouro?`)) return;
    return agir(() => api.comprarAnuncio(a.id), (r) => `Comprado: ${r.item}`);
  },
  aoCancelar: (a) => agir(() => api.cancelarAnuncio(a.id), () => 'Anúncio cancelado. O item voltou para a mochila.'),
  aoAnunciar: (invId, qtd, preco) => {
    if (!(preco >= 1) || !(qtd >= 1)) {
      toast('Informe a quantidade e o preço.', 'erro');
      return;
    }
    return agir(() => api.anunciar(invId, qtd, preco), (r) => `Anunciado: ${r.item}`);
  },
};

montar();
document.addEventListener('aba-mudou', (ev) => {
  if (ev.detail === 'mercado') carregar();
});
