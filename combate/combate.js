// combate/combate.js — a luta dentro do portal (tela cheia por cima do jogo).
import { toast, traduzirErro } from '../base/util.js';
import { carregarProgresso } from '../xp_levelup/progresso.js';
import { mostrarResultado } from '../lista_portais/render.js';
import * as api from './api.js';
import { criarTela, desenhar, anexarLog, mostrarPocoes } from './render.js';

const css = document.createElement('link');
css.rel = 'stylesheet';
css.href = new URL('./combate.css', import.meta.url).href;
document.head.append(css);

let refs = null;
let estadoAtual = null;
let ocupado = false;
let terminou = true;

function garantirTela() {
  if (refs) return;
  refs = criarTela();
  document.body.append(refs.raiz);
  refs.btnAtacar.addEventListener('click', () => agir('atacar'));
  refs.btnHabilidade.addEventListener('click', () => agir('habilidade'));
  refs.btnPocao.addEventListener('click', () => mostrarPocoes(refs, estadoAtual, (inv) => agir('pocao', inv)));
  refs.btnFugir.addEventListener('click', () => {
    if (window.confirm('Fugir do portal? Você perde o progresso desta luta.')) agir('fugir');
  });
  refs.btnSair.addEventListener('click', fechar);
}

function botoes(ativo) {
  [refs.btnAtacar, refs.btnHabilidade, refs.btnPocao, refs.btnFugir].forEach((b) => { b.disabled = !ativo; });
  if (ativo && estadoAtual) {
    refs.btnHabilidade.disabled = estadoAtual.jogador.mp < Number(refs.btnHabilidade.dataset.custo || 0);
    refs.btnPocao.disabled = estadoAtual.pocoes.length === 0;
  }
}

function abrir(estado) {
  garantirTela();
  estadoAtual = estado;
  terminou = false;
  refs.log.replaceChildren();
  refs.fim.hidden = true;
  refs.pocoes.hidden = true;
  refs.acoes.hidden = false;
  desenhar(refs, estado);
  anexarLog(refs, estado.log || []);
  botoes(true);
  refs.raiz.hidden = false;
}

function fechar() {
  if (refs) refs.raiz.hidden = true;
  terminou = true;
  document.dispatchEvent(new CustomEvent('combate-fim'));
}

async function finalizar(r) {
  terminou = true;
  if (r.fim === 'vitoria') {
    refs.raiz.hidden = true;
    mostrarResultado(r.recompensa);
    carregarProgresso().catch(() => {});
    document.dispatchEvent(new CustomEvent('combate-fim'));
  } else if (r.fim === 'derrota') {
    refs.acoes.hidden = true;
    refs.pocoes.hidden = true;
    refs.fimTxt.textContent = 'Você foi derrotado. O portal continua aberto: tente de novo, melhor preparado.';
    refs.fim.hidden = false;
  } else {
    fechar();
    toast(r.fim === 'expirou' ? 'O portal se fechou.' : 'Você fugiu do portal.');
  }
}

async function agir(acao, invId = null) {
  if (ocupado || terminou) return;
  ocupado = true;
  botoes(false);
  try {
    const r = await api.agir(acao, invId);
    refs.pocoes.hidden = true;
    if (r.estado) {
      estadoAtual = r.estado;
      desenhar(refs, r.estado);
    }
    anexarLog(refs, r.log_novo || []);
    if (r.fim) await finalizar(r);
  } catch (e) {
    toast(traduzirErro(e), 'erro');
  }
  ocupado = false;
  if (!terminou) botoes(true);
}

// Chamado pelo botão "Entrar" da lista de portais.
export async function iniciarCombate(portalId) {
  const estado = await api.entrar(portalId);
  abrir(estado);
}

// Se o jogador fechou o site no meio da luta, ela é retomada ao voltar.
const telaJogo = document.getElementById('tela-jogo');
async function retomar() {
  if (telaJogo.hidden || (refs && !refs.raiz.hidden)) return;
  try {
    const estado = await api.estado();
    if (estado) abrir(estado);
  } catch (e) { /* sem luta em andamento */ }
}
if (telaJogo) {
  new MutationObserver(retomar).observe(telaJogo, { attributes: true, attributeFilter: ['hidden'] });
  retomar();
}
