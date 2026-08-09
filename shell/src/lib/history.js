/**
 * Este módulo se encarga de todo lo relacionado con el historial de visitas.
 * Guarda en localStorage un arreglo de Pokémon visitados con { id, name, image, visits, lastVisit }.
 * También registra el último Pokémon visto para mostrar el toast al recargar la app.
 * Cuando algo cambia, lanza el evento `pokedex:history-updated` para que el MF
 * de Historial se refresque sin necesitar acoplarse directamente al Shell.
 */
const KEY = 'pokedex:history';
const LAST = 'pokedex:lastVisited';
const DISMISS = 'pokedex:toastClosedAt';

const read = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

export function getHistory() {
  return read(KEY, []);
}

export function recordVisit({ id, name, image }) {
  const list = getHistory();
  const idx = list.findIndex((p) => p.name === name);
  const now = Date.now();
  if (idx >= 0) {
    list[idx] = { ...list[idx], id, image, visits: list[idx].visits + 1, lastVisit: now };
  } else {
    list.push({ id, name, image, visits: 1, lastVisit: now });
  }
  localStorage.setItem(KEY, JSON.stringify(list));
  localStorage.setItem(LAST, JSON.stringify({ id, name, image, visitedAt: now }));
  window.dispatchEvent(new CustomEvent('pokedex:history-updated'));
}

export function getLastVisited() {
  return read(LAST, null);
}

export function shouldShowToast() {
  const last = getLastVisited();
  if (!last) return false;
  const closedAt = Number(localStorage.getItem(DISMISS) || 0);
  return last.visitedAt > closedAt;
}

export function dismissToast() {
  localStorage.setItem(DISMISS, String(Date.now()));
}
