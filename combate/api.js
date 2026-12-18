// combate/api.js — conversa com o Supabase (nada de tela aqui).
import { supabase } from '../base/supabase.js';

async function chamar(nome, args) {
  const { data, error } = await supabase.rpc(nome, args);
  if (error) throw error;
  return data;
}

export const entrar = (portalId) => chamar('portal_enter_portal', { p_portal_id: portalId });
export const estado = () => chamar('portal_combat_state');
export const agir = (acao, invId = null) => chamar('portal_combat_action', { p_action: acao, p_inv_id: invId });
