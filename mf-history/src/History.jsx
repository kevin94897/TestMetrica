import { useSyncExternalStore } from 'react';
import { getHistory, clearHistory, subscribe } from './lib/history.js';
import './history.css';

let cache = { raw: null, value: [] };
function getSnapshot() {
  const raw = localStorage.getItem('pokedex:history');
  if (raw !== cache.raw) cache = { raw, value: getHistory() };
  return cache.value;
}

export default function History({ onBack, onSelect }) {
  const items = useSyncExternalStore(subscribe, getSnapshot);

  return (
    <section className="mfh">
      <h1 className="mfh-title">Vistos recientemente</h1>

      {items.length === 0 ? (
        <div className="mfh-empty">
          <span className="mfh-empty-icon">🕒</span>
          <p>Aún no has visitado ningún Pokémon.</p>
          <p className="mfh-empty-hint">Abre el detalle de un Pokémon para verlo aquí.</p>
        </div>
      ) : (
        <ul className="mfh-list">
          {items.map((item) => (
            <li key={item.name}>
              <button className="mfh-item" onClick={() => onSelect?.(item)}>
                <img
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  onError={(e) => {
                    if (!e.currentTarget.dataset.fb && item.id) {
                      e.currentTarget.dataset.fb = '1';
                      e.currentTarget.src = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${item.id}.png`;
                    }
                  }}
                />
                <span className="mfh-name">{item.name}</span>
                <span className="mfh-visits">
                  {item.visits} {item.visits === 1 ? 'visita' : 'visitas'}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="mfh-actions">
        <button className="mfh-btn" onClick={onBack}>
          ← Regresar
        </button>
        {items.length > 0 && (
          <button className="mfh-btn mfh-btn-danger" onClick={clearHistory}>
            Limpiar historial
          </button>
        )}
      </div>
    </section>
  );
}
