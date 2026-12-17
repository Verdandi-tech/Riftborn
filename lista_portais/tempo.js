// lista_portais/tempo.js — contagem regressiva dos portais.

export function restante(expiraEm) {
  return Math.max(0, new Date(expiraEm).getTime() - Date.now());
}

export function formatar(ms) {
  if (ms <= 0) return 'Encerrado';
  const total = Math.floor(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}min`;
  return `${m}:${String(s).padStart(2, '0')}`;
}
