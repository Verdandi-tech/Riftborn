// lista_portais/render.js — desenha os cartões dos portais e a janela de resultado.
import { el } from '../base/util.js';
import { restante, formatar } from './tempo.js';

const COR = { comum: '#9ca3af', raro: '#3b82f6', epico: '#a855f7', lendario: '#f59e0b', mitico: '#ef4444' };

export function renderLista(lista, portais, aoEntrar) {
  lista.replaceChildren();

  if (!portais.length) {
    lista.append(el('p', 'sub', 'Nenhum portal aberto agora. Novos portais surgem de tempos em tempos.'));
    return;
  }

  portais.forEach((p) => {
    const card = el('div', 'portal-card');
    card.dataset.expira = p.expires_at;

    const rank = el('span', 'portal-rank', p.rank);
    rank.dataset.rank = p.rank;

    const info = el('div', 'portal-info');
    info.append(
      el('strong', '', p.name),
      el('span', 'sub', `${p.tier} • nível recomendado ${p.recommended_level}+`),
    );

    const lado = el('div', 'portal-lado');
    const tempo = el('span', 'portal-tempo', formatar(restante(p.expires_at)));
    const botao = el('button', 'btn', p.cleared ? 'Já limpo' : 'Entrar');
    botao.disabled = p.cleared;
    botao.addEventListener('click', () => aoEntrar(p, botao));
    lado.append(tempo, botao);

    card.append(rank, info, lado);
    lista.append(card);
  });
}

// Atualiza os relógios. Retorna true se algum portal acabou de encerrar.
export function atualizarTempos(lista) {
  let encerrou = false;
  lista.querySelectorAll('.portal-card').forEach((card) => {
    const ms = restante(card.dataset.expira);
    card.querySelector('.portal-tempo').textContent = formatar(ms);
    if (ms <= 0 && !card.classList.contains('encerrado')) {
      card.classList.add('encerrado');
      card.querySelector('button').disabled = true;
      encerrou = true;
    }
  });
  return encerrou;
}

export function mostrarResultado(r) {
  const xp = r.xp || {};
  const fundo = el('div', 'portal-modal');
  const caixa = el('div', 'portal-modal-box');

  caixa.append(el('h2', '', 'Portal limpo!'), el('p', 'sub', r.portal));

  const linhas = el('div', 'portal-ganhos');
  linhas.append(el('div', '', `+${Number(xp.xp_ganho || 0).toLocaleString('pt-BR')} XP`));
  if (xp.bonus_talento > 0) {
    linhas.append(el('div', 'sub', `(bônus do talento: +${xp.bonus_talento}%)`));
  }
  linhas.append(el('div', '', `+${Number(r.ouro || 0).toLocaleString('pt-BR')} ouro`));
  caixa.append(linhas);

  if (r.itens && r.itens.length) {
    const bloco = el('div', 'portal-ganhos');
    bloco.append(el('div', 'sub', 'Itens obtidos'));
    r.itens.forEach((i) => {
      const linha = el('div', '', i.qty > 1 ? `${i.name} x${i.qty}` : i.name);
      linha.style.color = COR[i.rarity] || COR.comum;
      linha.style.fontSize = '1rem';
      bloco.append(linha);
    });
    caixa.append(bloco);
  }
  if (r.perdidos > 0) {
    caixa.append(el('p', 'sub', `${r.perdidos} item(ns) perdido(s): mochila cheia.`));
  }

  if (xp.niveis_ganhos > 0) {
    caixa.append(el('p', 'portal-destaque', `⬆️ Level up! Agora você é nível ${xp.nivel_novo} (+${xp.pontos_ganhos} pontos)`));
  }
  if (xp.subiu_de_rank) {
    caixa.append(el('p', 'portal-destaque', `🏅 Novo rank: ${xp.rank_novo}`));
  }

  const fechar = el('button', 'btn', 'Continuar');
  fechar.addEventListener('click', () => fundo.remove());
  caixa.append(fechar);

  fundo.append(caixa);
  document.body.append(fundo);
}
