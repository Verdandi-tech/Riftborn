// inventario/api.js — conversa com o Supabase (nada de tela aqui).
import { supabase } from '../base/supabase.js';

async function chamar(nome, args) {
  const { data, error } = await supabase.rpc(nome, args);
  if (error) throw error;
  return data;
}

export const listar = () => chamar('portal_inventory_list');
export const equipar = (id) => chamar('portal_equip_item', { p_inv_id: id });
export const desequipar = (id) => chamar('portal_unequip_item', { p_inv_id: id });
export const vender = (id, qtd) => chamar('portal_sell_item', { p_inv_id: id, p_qty: qtd });
