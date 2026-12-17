// base/util.js
export function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text !== undefined) e.textContent = text;
  return e;
}

export function mostrarTela(id) {
  document.querySelectorAll('.tela').forEach((s) => { s.hidden = s.id !== id; });
}

export function toast(msg, tipo = 'info') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.dataset.tipo = tipo;
  t.classList.add('visivel');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove('visivel'), 3500);
}

export function traduzirErro(err) {
  const m = (err && err.message ? err.message : '').toLowerCase();
  if ((err && err.code === '23505') || m.includes('duplicate key')) return 'Esse nome já está em uso.';
  if (m.includes('invalid login')) return 'E-mail ou senha incorretos.';
  if (m.includes('already registered')) return 'Este e-mail já tem conta. Use "Entrar".';
  if (m.includes('password should be')) return 'A senha precisa ter pelo menos 6 caracteres.';
  return (err && err.message) || 'Algo deu errado. Tente de novo.';
}
