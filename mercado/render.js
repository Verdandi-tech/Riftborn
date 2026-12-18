// mercado/render.js — desenha a loja do NPC e o mercado de jogadores.
import { el } from '../base/util.js';

const COR = { comum: '#9ca3af', raro: '#3b82f6', epico: '#a855f7', lendario: '#f59e0b', mitico: '#ef4444' };
const TIPOS = { arma: 'Arma', armadura: 'Armadura', acessorio: 'Acessório', consumivel: 'Consumível', material: 'Material' };
const ATRS = { forca: 'Força', destreza: 'Destreza', inteligencia: 'Inteligência', sabedoria: 'Sabedoria', carisma: 'Carisma', percepcao: 'Percepção' };
const ouro = (n) => `🪙 ${Number(n).toLocaleString('pt-BR')}`;

function resumo(item) {
  if (item.identified === false) return 'Atributos desconhecidos';
  const soma = {};
  [item.base_stats, item.bonus_stats].forEach((src) => {
    Object.entries(src || {}).forEach(([k, v]) => { soma[k] = (soma[k] || 0) + v; });
  });
  const partes = Object.entries(soma).map(([k, v]) => `+${v} ${ATRS[k] || k}`);
  if (item.effect && item.effect.heal_hp) partes.push(`Cura ${item.effect.heal_hp} de vida`);
  if (item.effect && item.effect.restore_mp) partes.push(`Restaura ${item.effect.restore_mp} de mana`);
  return partes.join(' • ') || 'Sem efeito';
}

function nome(item, extra = '') {
  const n = el('strong', 'item-nome', item.name + extra);
  n.style.color = COR[item.rarity] || COR.comum;
  return n;
}

export function renderLoja(raiz, dados, cb) {
  raiz.replaceChildren();
  if (dados.desconto_pct > 0) {
    raiz.append(el('p', 'mercado-vantagem', `⭐ Vantagem de Mercador: ${dados.desconto_pct}% de desconto`));
  }
  const lista = el('div', 'mercado-lista');
  dados.itens.forEach((it) => {
    const card = el('div', 'item-card');
    card.append(
      nome(it),
      el('span', 'sub', `${TIPOS[it.type] || it.type} • Rank ${it.rank}`),
      el('span', 'item-resumo', resumo(it)),
    );

    const preco = el('span', 'mercado-preco', ouro(it.preco));
    if (it.preco < it.preco_base) {
      const antigo = el('s', 'sub', ouro(it.preco_base));
      preco.append(' ', antigo);
    }

    const acoes = el('div', 'item-acoes');
    const b1 = el('button', 'btn-mini', 'Comprar');
    b1.addEventListener('click', () => cb.aoComprarNpc(it, 1));
    acoes.append(preco, b1);
    if (it.stackable) {
      const b5 = el('button', 'btn-mini btn-claro', 'Comprar x5');
      b5.addEventListener('click', () => cb.aoComprarNpc(it, 5));
      acoes.append(b5);
    }
    card.append(acoes);
    lista.append(card);
  });
  raiz.append(lista);
}

function formAnunciar(dados, inventario, cb) {
  const caixa = el('div', 'mercado-form');
  caixa.append(el('h3', '', 'Anunciar item'));
  caixa.append(el('p', 'sub', `Taxa de venda: ${dados.taxa_pct}% (cai 1 ponto a cada 25 níveis, mínimo 1%). Máx. 10 anúncios.`));

  const mochila = (inventario.itens || []).filter((i) => !i.equipped_slot);
  if (!mochila.length) {
    caixa.append(el('p', 'sub', 'Sua mochila está vazia.'));
    return caixa;
  }

  const select = document.createElement('select');
  mochila.forEach((i) => {
    const o = document.createElement('option');
    o.value = i.id;
    o.textContent = i.quantity > 1 ? `${i.name} (x${i.quantity})` : i.name;
    select.append(o);
  });

  const qtd = document.createElement('input');
  qtd.type = 'number'; qtd.min = '1'; qtd.value = '1'; qtd.placeholder = 'Qtd.';
  const preco = document.createElement('input');
  preco.type = 'number'; preco.min = '1'; preco.placeholder = 'Preço por unidade (ouro)';

  const sincronizar = () => {
    const i = mochila.find((x) => x.id === select.value);
    qtd.max = String(i.quantity);
    if (Number(qtd.value) > i.quantity) qtd.value = String(i.quantity);
  };
  select.addEventListener('change', sincronizar);
  sincronizar();

  const botao = el('button', 'btn', 'Anunciar');
  botao.addEventListener('click', () => {
    const p = Math.floor(Number(preco.value));
    const q = Math.floor(Number(qtd.value));
    cb.aoAnunciar(select.value, q, p);
  });

  caixa.append(select, qtd, preco, botao);
  return caixa;
}

export function renderJogadores(raiz, dados, inventario, cb) {
  raiz.replaceChildren();

  if (dados.e_mercador) {
    raiz.append(formAnunciar(dados, inventario, cb));
  } else {
    raiz.append(el('p', 'sub', 'Só Mercadores podem anunciar itens aqui. Você pode comprar dos anúncios abaixo.'));
  }

  raiz.append(el('h3', '', 'Anúncios'));
  if (!dados.itens.length) {
    raiz.append(el('p', 'sub', 'Nenhum anúncio no momento.'));
    return;
  }

  const lista = el('div', 'mercado-lista');
  dados.itens.forEach((a) => {
    const card = el('div', 'item-card');
    const topo = el('div', 'item-topo');
    topo.append(nome(a), a.quantity > 1 ? el('span', 'item-qtd', `x${a.quantity}`) : el('span'));
    card.append(
      topo,
      el('span', 'sub', `${TIPOS[a.type] || a.type} • Rank ${a.rank} • vendedor: ${a.seller}`),
      el('span', 'item-resumo', resumo(a)),
    );

    const acoes = el('div', 'item-acoes');
    const total = a.quantity > 1 ? `${ouro(a.total)} (${ouro(a.unit_price)} cada)` : ouro(a.total);
    acoes.append(el('span', 'mercado-preco', total));
    if (a.mine) {
      const c = el('button', 'btn-mini btn-claro', 'Cancelar anúncio');
      c.addEventListener('click', () => cb.aoCancelar(a));
      acoes.append(c);
    } else {
      const b = el('button', 'btn-mini', 'Comprar');
      b.addEventListener('click', () => cb.aoComprarAnuncio(a));
      acoes.append(b);
    }
    card.append(acoes);
    lista.append(card);
  });
  raiz.append(lista);
}
