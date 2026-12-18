// inventario/render.js — desenha equipamento e mochila.
import { el } from '../base/util.js';

const COR = { comum: '#9ca3af', raro: '#3b82f6', epico: '#a855f7', lendario: '#f59e0b', mitico: '#ef4444' };
const TIPOS = { arma: 'Arma', armadura: 'Armadura', acessorio: 'Acessório', consumivel: 'Consumível', material: 'Material' };
const ATRS = { forca: 'Força', destreza: 'Destreza', inteligencia: 'Inteligência', sabedoria: 'Sabedoria', carisma: 'Carisma', percepcao: 'Percepção' };
const SLOTS = [
  ['arma', 'Arma'], ['cabeca', 'Cabeça'], ['peito', 'Peito'], ['pernas', 'Pernas'],
  ['botas', 'Botas'], ['acessorio_1', 'Acessório 1'], ['acessorio_2', 'Acessório 2'],
];

function resumo(item) {
  if (!item.identified) return 'Atributos desconhecidos';
  const soma = {};
  [item.base_stats, item.bonus_stats].forEach((src) => {
    Object.entries(src || {}).forEach(([k, v]) => { soma[k] = (soma[k] || 0) + v; });
  });
  const partes = Object.entries(soma).map(([k, v]) => `+${v} ${ATRS[k] || k}`);
  if (item.effect && item.effect.heal_hp) partes.push(`Cura ${item.effect.heal_hp} de vida`);
  if (item.effect && item.effect.restore_mp) partes.push(`Restaura ${item.effect.restore_mp} de mana`);
  return partes.join(' • ') || 'Sem efeito';
}

function nomeColorido(item) {
  const n = el('strong', 'item-nome', item.name);
  n.style.color = COR[item.rarity] || COR.comum;
  return n;
}

function linhaEquipado(rotulo, item, cb) {
  const linha = el('div', 'slot-linha');
  linha.append(el('span', 'slot-rotulo', rotulo));
  if (!item) {
    linha.append(el('span', 'sub slot-vazio', 'vazio'));
    return linha;
  }
  const meio = el('div', 'slot-item');
  meio.append(nomeColorido(item), el('span', 'sub', resumo(item)));
  const tirar = el('button', 'btn-mini btn-claro', 'Remover');
  tirar.addEventListener('click', () => cb.aoDesequipar(item));
  linha.append(meio, tirar);
  return linha;
}

function cartaoMochila(item, cb) {
  const card = el('div', 'item-card');
  const topo = el('div', 'item-topo');
  topo.append(nomeColorido(item));
  if (item.quantity > 1) topo.append(el('span', 'item-qtd', `x${item.quantity}`));

  card.append(
    topo,
    el('span', 'sub', `${TIPOS[item.type] || item.type} • Rank ${item.rank}`),
    el('span', 'item-resumo', resumo(item)),
  );

  const acoes = el('div', 'item-acoes');
  if (item.slot) {
    const eq = el('button', 'btn-mini', 'Equipar');
    eq.addEventListener('click', () => cb.aoEquipar(item));
    acoes.append(eq);
  }
  const v1 = el('button', 'btn-mini btn-claro', `Vender 🪙${Number(item.sell_price).toLocaleString('pt-BR')}`);
  v1.addEventListener('click', () => cb.aoVender(item, 1));
  acoes.append(v1);
  if (item.quantity > 1) {
    const vt = el('button', 'btn-mini btn-claro', 'Vender tudo');
    vt.addEventListener('click', () => cb.aoVender(item, item.quantity));
    acoes.append(vt);
  }
  card.append(acoes);
  return card;
}

export function renderInventario(raiz, dados, cb) {
  raiz.replaceChildren();
  const itens = dados.itens || [];
  const equipados = itens.filter((i) => i.equipped_slot);
  const mochila = itens.filter((i) => !i.equipped_slot);

  raiz.append(el('h3', '', 'Equipamento'));
  const slots = el('div', 'slots');
  SLOTS.forEach(([chave, rotulo]) => {
    slots.append(linhaEquipado(rotulo, equipados.find((i) => i.equipped_slot === chave), cb));
  });
  raiz.append(slots);

  raiz.append(el('h3', '', `Mochila (${dados.usados}/${dados.capacidade})`));
  if (!mochila.length) {
    raiz.append(el('p', 'sub', 'Sua mochila está vazia. Limpe portais para conseguir itens.'));
    return;
  }
  const lista = el('div', 'mochila-lista');
  mochila.forEach((i) => lista.append(cartaoMochila(i, cb)));
  raiz.append(lista);
}
