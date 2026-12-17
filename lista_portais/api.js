// lista_portais/api.js — conversa com o Supabase (nada de tela aqui).
import { supabase } from '../base/supabase.js';

// Lista os portais abertos para o jogador logado.
export async function buscarPortais() {
  const { data, error } = await supabase.rpc('portal_list_active_portals');
  if (error) throw error;
  return data || [];
}

// Limpa um portal e devolve a recompensa (XP, ouro, level up).
export async function limpar(portalId) {
  const { data, error } = await supabase.rpc('portal_clear_portal', { p_portal_id: portalId });
  if (error) throw error;
  return data;
}
