// xp_levelup/progresso.js — mostra nível, rank, barra de XP e avisa quando sobe de nível.
import { supabase } from '../base/supabase.js';
import { toast } from '../base/util.js';
import { RARIDADES } from '../despertar/despertar.js';

let ultimoNivel = null;
let ultimoRank = null;

export async function carregarProgresso() {
  const { data, error } = await supabase.rpc('portal_get_my_hunter');
  if (error) throw error;
  if (!data) return null; // ainda não criou personagem

  render(data);

  if (ultimoNivel !== null && data.level > ultimoNivel) {
    toast(`⬆️ LEVEL UP! Você chegou ao nível ${data.level}`);
  }
  if (ultimoRank !== null && data.rank !== ultimoRank) {
    toast(`🏅 Novo rank: ${data.rank}!`);
  }
  ultimoNivel = data.level;
  ultimoRank = data.rank;
  return data;
}

function render(h) {
  const set = (id, texto) => { document.getElementById(id).textContent = texto; };

  set('cacador-nome', h.name);
  set('cacador-classe', `${h.class.name} — ${h.class.role}`);
  set('cacador-nivel', h.level);
  set('cacador-ouro', Number(h.gold).toLocaleString('pt-BR'));
  set('cacador-pontos', h.unspent_points);

  const badge = document.getElementById('rank-badge');
  badge.textContent = h.rank;
  badge.dataset.rank = h.rank;

  const barra = document.getElementById('barra-xp');
  if (h.xp_to_next) {
    set('cacador-xp-texto', `${Number(h.xp).toLocaleString('pt-BR')} / ${Number(h.xp_to_next).toLocaleString('pt-BR')} XP`);
    barra.style.width = `${Math.min(100, (h.xp / h.xp_to_next) * 100)}%`;
  } else {
    set('cacador-xp-texto', 'Nível máximo');
    barra.style.width = '100%';
  }

  const r = RARIDADES[h.talent.rarity] || RARIDADES.comum;
  const tag = document.getElementById('cacador-talento-raridade');
  tag.textContent = r.nome;
  tag.style.color = r.cor;
  set('cacador-talento-nome', h.talent.name);
  set('cacador-talento-desc', h.talent.description);
}
