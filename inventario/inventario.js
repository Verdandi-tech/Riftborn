// inventario/inventario.js — aba Inventário: ver itens, equipar, desequipar e vender para o NPC.
import { el, toast, traduzirErro } from '../base/util.js';
import { carregarProgresso } from '../xp_levelup/progresso.js';
import { listar, equipar, desequipar, vender } from './api.js';
import { renderInventario } from './render.js';

const css = document.createElement('link');
css.rel = 'stylesheet';
css.href = new URL('./inventario.css', import.meta.url).href;
document.head.append(css);

let raiz = null;
let ocupado = false;

function montar() {
  const tela = document.getElementById('tela-jogo');
  if (!tela || raiz) return;
  const secao = el('div', 'card inventario-secao');
  secao.append(el('h2', '', 'Inventário'));
  raiz = el('div', 'inventario-conteudo');
  secao.append(raiz);
  tela.append(secao);
}

async function carregar() {
  if (!raiz) return;
  try {
    renderInventario(raiz, await listar(), { aoEquipar, aoDesequipar, aoVender });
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
  carregarProgresso().catch(() => {}); // atualiza ouro e atributos no perfil
}

const aoEquipar = (item) => agir(() => equipar(item.id), (r) => `${r.item} equipado`);
const aoDesequipar = (item) => agir(() => desequipar(item.id));

function aoVender(item, qtd) {
  const raro = ['epico', 'lendario', 'mitico'].includes(item.rarity);
  if (raro && !window.confirm(`Vender ${item.name} (${item.rarity})? Essa ação não pode ser desfeita.`)) return;
  return agir(() => vender(item.id, qtd), (r) => `Vendido: +${Number(r.ouro).toLocaleString('pt-BR')} ouro`);
}

montar();
document.addEventListener('aba-mudou', (ev) => {
  if (ev.detail === 'inventario') carregar();
});
