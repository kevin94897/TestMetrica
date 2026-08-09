/**
 * Lee el historial desde localStorage y expone funciones para limpiarlo
 * y suscribirse a cambios. El contrato de datos (clave `pokedex:history`
 * y el evento `pokedex:history-updated`) lo define el Shell; este MF solo lo consume.
 */
const KEY = 'pokedex:history';

export function getHistory() {
  try {
    const raw = localStorage.getItem(KEY);
    const list = raw ? JSON.parse(raw) : [];
    return [...list].sort((a, b) => (b.lastVisit ?? 0) - (a.lastVisit ?? 0));
  } catch {
    return [];
  }
}

export function clearHistory() {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new CustomEvent('pokedex:history-updated'));
}

export function subscribe(callback) {
  window.addEventListener('pokedex:history-updated', callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener('pokedex:history-updated', callback);
    window.removeEventListener('storage', callback);
  };
}
