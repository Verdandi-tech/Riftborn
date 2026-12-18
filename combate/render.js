// combate/render.js — desenha a tela de luta.
import { el } from '../base/util.js';

function barra(tipo) {
  const caixa = el('div', 'barra');
  const fill = el('div', `barra-fill combate-${tipo}`);
  caixa.append(fill);
  return { caixa, fill };
}

export function criarTela() {
  const raiz = el('div', 'combate-tela');
  raiz.hidden = true;
  const caixa = el('div', 'combate-caixa');

  const topo = el('div', 'combate-topo');
  const portal = el('strong', '', '');
  const progresso = el('span', 'sub', '');
  topo.append(portal, progresso);

  const monstro = el('div', 'combate-bloco');
  const monstroNome = el('strong', 'combate-monstro-nome', '');
  const monstroHp = barra('hp-monstro');
  const monstroTxt = el('span', 'sub', '');
  monstro.append(monstroNome, monstroHp.caixa, monstroTxt);

  const jogador = el('div', 'combate-bloco');
  const hp = barra('hp');
  const hpTxt = el('span', 'sub', '');
  const mp = barra('mp');
  const mpTxt = el('span', 'sub', '');
  jogador.append(el('strong', '', 'Você'), hp.caixa, hpTxt, mp.caixa, mpTxt);

  const log = el('div', 'combate-log');

  const fim = el('div', 'combate-fim');
  fim.hidden = true;
  const fimTxt = el('p', 'portal-destaque', '');
  const btnSair = el('button', 'btn', 'Sair do portal');
  fim.append(fimTxt, btnSair);

  const acoes = el('div', 'combate-acoes');
  const btnAtacar = el('button', 'btn', '⚔️ Atacar');
  const btnHabilidade = el('button', 'btn', '✨ Habilidade');
  const btnPocao = el('button', 'btn btn-sec', '🧪 Poção');
  const btnFugir = el('button', 'btn btn-sec', '🏃 Fugir');
  acoes.append(btnAtacar, btnHabilidade, btnPocao, btnFugir);

  const pocoes = el('div', 'combate-pocoes');
  pocoes.hidden = true;

  caixa.append(topo, monstro, jogador, log, fim, acoes, pocoes);
  raiz.append(caixa);

  return {
    raiz, portal, progresso, monstroNome, monstroHp, monstroTxt, hp, hpTxt, mp, mpTxt,
    log, fim, fimTxt, btnSair, acoes, btnAtacar, btnHabilidade, btnPocao, btnFugir, pocoes,
  };
}

export function desenhar(refs, e) {
  refs.portal.textContent = e.portal;
  refs.progresso.textContent = `Inimigo ${e.monstro.indice}/${e.monstro.total}`;
  refs.monstroNome.textContent = e.monstro.boss ? `👑 ${e.monstro.nome} (Chefe)` : e.monstro.nome;
  refs.monstroHp.fill.style.width = `${(e.monstro.hp / e.monstro.hp_max) * 100}%`;
  refs.monstroTxt.textContent = `Vida: ${e.monstro.hp.toLocaleString('pt-BR')} / ${e.monstro.hp_max.toLocaleString('pt-BR')}`;

  refs.hp.fill.style.width = `${(e.jogador.hp / e.jogador.hp_max) * 100}%`;
  refs.hpTxt.textContent = `Vida: ${e.jogador.hp.toLocaleString('pt-BR')} / ${e.jogador.hp_max.toLocaleString('pt-BR')}`;
  refs.mp.fill.style.width = `${(e.jogador.mp / e.jogador.mp_max) * 100}%`;
  refs.mpTxt.textContent = `Mana: ${e.jogador.mp.toLocaleString('pt-BR')} / ${e.jogador.mp_max.toLocaleString('pt-BR')}`;

  refs.btnHabilidade.textContent = `✨ ${e.habilidade.nome} (${e.habilidade.mp} MP)`;
  refs.btnHabilidade.dataset.custo = e.habilidade.mp;
  refs.btnPocao.textContent = `🧪 Poção (${e.pocoes.length})`;
}

export function anexarLog(refs, linhas) {
  linhas.forEach((t) => refs.log.append(el('p', 'log-linha', t)));
  refs.log.scrollTop = refs.log.scrollHeight;
}

export function mostrarPocoes(refs, e, aoUsar) {
  refs.pocoes.replaceChildren();
  if (!e.pocoes.length) {
    refs.pocoes.append(el('p', 'sub', 'Você não tem poções.'));
  }
  e.pocoes.forEach((p) => {
    const txt = p.effect.heal_hp ? `cura ${p.effect.heal_hp} de vida` : `restaura ${p.effect.restore_mp} de mana`;
    const b = el('button', 'btn btn-sec', `${p.name} x${p.qty} — ${txt}`);
    b.addEventListener('click', () => aoUsar(p.inv_id));
    refs.pocoes.append(b);
  });
  const voltar = el('button', 'btn-mini btn-claro', 'Voltar');
  voltar.addEventListener('click', () => { refs.pocoes.hidden = true; });
  refs.pocoes.append(voltar);
  refs.pocoes.hidden = false;
}
