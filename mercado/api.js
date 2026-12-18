// mercado/api.js — conversa com o Supabase (nada de tela aqui).
import { supabase } from '../base/supabase.js';

async function chamar(nome, args) {
  const { data, error } = await supabase.rpc(nome, args);
  if (error) throw error;
  return data;
}

export const loja = () => chamar('portal_shop_list');
export const comprarNpc = (itemId, qtd) => chamar('portal_buy_from_npc', { p_item_id: itemId, p_qty: qtd });
export const anuncios = () => chamar('portal_market_list');
export const anunciar = (invId, qtd, preco) =>
  chamar('portal_market_create_listing', { p_inv_id: invId, p_qty: qtd, p_unit_price: preco });
export const comprarAnuncio = (id) => chamar('portal_market_buy_listing', { p_listing_id: id });
export const cancelarAnuncio = (id) => chamar('portal_market_cancel_listing', { p_listing_id: id });
