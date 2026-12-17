// base/main.js — decide qual tela mostrar e liga os botões.
import { supabase } from './supabase.js';
import { entrar, cadastrar, sair, sessaoAtual } from './auth.js';
import { mostrarTela, toast, traduzirErro } from './util.js';
import { iniciarCriacao } from '../despertar/despertar.js';
import { carregarProgresso } from '../xp_levelup/progresso.js';

async function rotear() {
  const sessao = await sessaoAtual();
  if (!sessao) {
    mostrarTela('tela-auth');
    return;
  }
  try {
    const cacador = await carregarProgresso();
    if (!cacador) {
      mostrarTela('tela-criacao');
      await iniciarCriacao(rotear);
      return;
    }
    mostrarTela('tela-jogo');
  } catch (e) {
    toast(traduzirErro(e), 'erro');
  }
}

document.getElementById('form-auth').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const email = document.getElementById('auth-email').value.trim();
  const senha = document.getElementById('auth-senha').value;
  try {
    await entrar(email, senha);
    await rotear();
  } catch (e) {
    toast(traduzirErro(e), 'erro');
  }
});

document.getElementById('btn-cadastrar').addEventListener('click', async () => {
  const email = document.getElementById('auth-email').value.trim();
  const senha = document.getElementById('auth-senha').value;
  if (!email || senha.length < 6) {
    toast('Preencha o e-mail e uma senha de pelo menos 6 caracteres.', 'erro');
    return;
  }
  try {
    const data = await cadastrar(email, senha);
    if (!data.session) {
      toast('Conta criada! Confirme seu e-mail e depois entre.');
      return;
    }
    await rotear();
  } catch (e) {
    toast(traduzirErro(e), 'erro');
  }
});

document.getElementById('btn-sair').addEventListener('click', sair);
document.getElementById('btn-atualizar').addEventListener('click', () => {
  carregarProgresso().catch((e) => toast(traduzirErro(e), 'erro'));
});

supabase.auth.onAuthStateChange((evento) => {
  if (evento === 'SIGNED_OUT') mostrarTela('tela-auth');
});

rotear();
