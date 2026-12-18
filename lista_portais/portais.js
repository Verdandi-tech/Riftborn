// lista_portais/portais.js — arquivo principal da tela de portais.
// "Entrar" agora começa a luta dentro do portal (pasta combate).
import { el, toast, traduzirErro } from '../base/util.js';
import { iniciarCombate } from '../combate/combate.js';
import { buscarPortais } from './api.js';
import { renderLista, atualizarTempos } from './render.js';

// carrega o CSS desta pasta sozinho
const css = document.createElement('link');
css.rel = 'stylesheet';
css.href = new URL('./portais.css', import.meta.url).href;
document.head.append(css);

let lista = null;
let timerTempo = null;
let timerBusca = null;
let carregando = false;

function montar() {
  if (lista) return;
  const tela = document.getElementById('tela-jogo');
  if (!tela) return;

  const secao = el('div', 'card portais-secao');
  const topo = el('div', 'portais-topo');
  topo.append(el('h2', '', 'Portais abertos'));
  const botaoAtualizar = el('button', 'btn btn-sec', 'Atualizar');
  botaoAtualizar.addEventListener('click', carregar);
  topo.append(botaoAtualizar);

  lista = el('div', 'portais-lista');
  secao.append(topo, lista);
  tela.append(secao);
}

async function carregar() {
  if (carregando || !lista) return;
  carregando = true;
  try {
    const portais = await buscarPortais();
    renderLista(lista, portais, entrar);
  } catch (e) {
    toast(traduzirErro(e), 'erro');
  } finally {
    carregando = false;
  }
}

async function entrar(portal, botao) {
  botao.disabled = true;
  botao.textContent = 'Entrando...';
  try {
    await iniciarCombate(portal.id);
  } catch (e) {
    toast(traduzirErro(e), 'erro');
  }
  await carregar();
}

function iniciar() {
  if (timerTempo) return;
  montar();
  carregar();
  timerTempo = setInterval(() => {
    if (atualizarTempos(lista)) carregar();
  }, 1000);
  timerBusca = setInterval(carregar, 60000);
}

function parar() {
  clearInterval(timerTempo);
  clearInterval(timerBusca);
  timerTempo = null;
  timerBusca = null;
}

document.addEventListener('combate-fim', carregar);

const tela = document.getElementById('tela-jogo');
if (tela) {
  new MutationObserver(() => (tela.hidden ? parar() : iniciar()))
    .observe(tela, { attributes: true, attributeFilter: ['hidden'] });
  if (!tela.hidden) iniciar();
}
