// criacao/criacao.js — tela de criação: escolher classe, dar nome e despertar o talento.
import { supabase } from '../base/supabase.js';
import { el, toast, traduzirErro } from '../base/util.js';

const ICONES = {
  guerreiro: '⚔️', arqueiro: '🏹', mago: '🔮', assassino: '🗡️', curandeiro: '✨',
  invocador: '🐺', mercador: '💰', artifice: '🔨', sentinela: '👁️',
};

export const RARIDADES = {
  comum:    { nome: 'Comum',    cor: '#9ca3af' },
  raro:     { nome: 'Raro',     cor: '#3b82f6' },
  epico:    { nome: 'Épico',    cor: '#a855f7' },
  lendario: { nome: 'Lendário', cor: '#f59e0b' },
  mitico:   { nome: 'Mítico',   cor: '#ef4444' },
};

const ATRIBUTOS = [
  ['forca', 'Força'], ['destreza', 'Destreza'], ['inteligencia', 'Inteligência'],
  ['sabedoria', 'Sabedoria'], ['carisma', 'Carisma'], ['percepcao', 'Percepção'],
];

let classes = [];
let escolhida = null;
let aoConcluir = null;
let iniciado = false;
const cacheAcoes = {};

export async function iniciarCriacao(callbackConcluir) {
  aoConcluir = callbackConcluir;
  if (iniciado) return;
  iniciado = true;

  const { data, error } = await supabase.from('portal_classes').select('*').order('name');
  if (error) {
    iniciado = false;
    toast(traduzirErro(error), 'erro');
    return;
  }
  classes = data;
  renderClasses();

  document.getElementById('nome-cacador').addEventListener('input', atualizarBotao);
  document.getElementById('btn-despertar').addEventListener('click', despertar);
  document.getElementById('btn-entrar-jogo').addEventListener('click', () => {
    fecharModal();
    if (aoConcluir) aoConcluir();
  });
}

function renderClasses() {
  const lista = document.getElementById('lista-classes');
  lista.replaceChildren();
  classes.forEach((c) => {
    const botao = el('button', 'classe-card');
    botao.type = 'button';
    botao.dataset.id = c.id;
    botao.append(el('span', 'classe-icone', ICONES[c.id] || '❔'), el('span', 'classe-nome', c.name));
    botao.addEventListener('click', () => selecionar(c));
    lista.append(botao);
  });
}

async function selecionar(classe) {
  escolhida = classe;
  document.querySelectorAll('.classe-card').forEach((b) => {
    b.classList.toggle('ativa', b.dataset.id === classe.id);
  });

  document.getElementById('det-nome').textContent = `${ICONES[classe.id] || ''} ${classe.name}`;
  document.getElementById('det-papel').textContent = classe.role;
  document.getElementById('det-atributo').textContent = classe.main_attribute;
  document.getElementById('det-habilidade').textContent = classe.starting_skill;

  const stats = document.getElementById('det-stats');
  stats.replaceChildren();
  const base = [['hp', 'Vida', classe.base_hp], ['mp', 'Mana', classe.base_mp]];
  ATRIBUTOS.forEach(([k, nome]) => base.push([k, nome, classe[k]]));
  base.forEach(([, nome, valor]) => {
    const item = el('div', 'stat');
    item.append(el('span', 'sub', nome), el('strong', '', String(valor)));
    stats.append(item);
  });

  document.getElementById('detalhe-classe').hidden = false;
  atualizarBotao();
  await mostrarExclusivas(classe.id);
}

async function mostrarExclusivas(classeId) {
  const bloco = document.getElementById('det-exclusivas');
  const ul = document.getElementById('det-exclusivas-lista');
  if (!cacheAcoes[classeId]) {
    const { data } = await supabase
      .from('portal_class_exclusive_actions')
      .select('name, description')
      .eq('class_id', classeId);
    cacheAcoes[classeId] = data || [];
  }
  if (!escolhida || escolhida.id !== classeId) return; // trocou de classe enquanto carregava
  ul.replaceChildren();
  cacheAcoes[classeId].forEach((a) => {
    const li = el('li');
    li.append(el('strong', '', `${a.name}: `), document.createTextNode(a.description));
    ul.append(li);
  });
  bloco.hidden = cacheAcoes[classeId].length === 0;
}

function atualizarBotao() {
  const nome = document.getElementById('nome-cacador').value.trim();
  document.getElementById('btn-despertar').disabled = !(escolhida && nome.length >= 3 && nome.length <= 20);
}

async function despertar() {
  const nome = document.getElementById('nome-cacador').value.trim();
  const botao = document.getElementById('btn-despertar');
  if (!escolhida || nome.length < 3) return;

  botao.disabled = true;
  abrirModal();
  const animacao = iniciarAnimacao();

  try {
    const { data: cacador, error } = await supabase.rpc('portal_create_hunter', {
      p_name: nome,
      p_class: escolhida.id,
    });
    if (error) throw error;

    const { data: talento, error: erroTalento } = await supabase
      .from('portal_talents').select('*').eq('id', cacador.talent_id).single();
    if (erroTalento) throw erroTalento;

    await animacao.revelar(talento);
  } catch (e) {
    animacao.parar();
    fecharModal();
    toast(traduzirErro(e), 'erro');
    atualizarBotao();
  }
}

// ---------- animação do despertar ----------
function abrirModal() {
  document.getElementById('talento-resultado').hidden = true;
  document.getElementById('talento-rolando').hidden = false;
  document.getElementById('modal-talento').hidden = false;
}

function fecharModal() {
  document.getElementById('modal-talento').hidden = true;
}

function iniciarAnimacao() {
  const alvo = document.getElementById('talento-rolando');
  const chaves = Object.keys(RARIDADES);
  let i = 0;
  const timer = setInterval(() => {
    const r = RARIDADES[chaves[i++ % chaves.length]];
    alvo.textContent = r.nome;
    alvo.style.color = r.cor;
  }, 140);
  const inicio = Date.now();

  return {
    parar: () => clearInterval(timer),
    revelar: async (talento) => {
      const falta = Math.max(0, 2200 - (Date.now() - inicio)); // mínimo de 2,2 s de suspense
      await new Promise((r) => setTimeout(r, falta));
      clearInterval(timer);
      const r = RARIDADES[talento.rarity] || RARIDADES.comum;
      alvo.hidden = true;
      const tag = document.getElementById('talento-raridade');
      tag.textContent = r.nome;
      tag.style.color = r.cor;
      document.getElementById('talento-nome').textContent = talento.name;
      document.getElementById('talento-desc').textContent = talento.description;
      document.getElementById('talento-resultado').hidden = false;
    },
  };
}
