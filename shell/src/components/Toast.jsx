import { useState } from 'react';
import { Link } from 'react-router-dom';
import { shouldShowToast, getLastVisited, dismissToast } from '../lib/history.js';
import { artworkImage } from '../api/pokeapi.js';

// Se evalua una sola vez al montar. Si el usuario lo cierra, no vuelve a
// aparecer hasta que visite un nuevo Pokémon.
export default function Toast() {
  const [visible, setVisible] = useState(() => shouldShowToast());
  const last = getLastVisited();

  if (!visible || !last) return null;

  const close = () => {
    dismissToast();
    setVisible(false);
  };

  return (
    <div className="toast" role="status">
      <img
        src={last.image}
        alt={last.name}
        onError={(e) => (e.currentTarget.src = artworkImage(last.id))}
      />
      <div className="toast-body">
        <strong>Último Pokémon visitado</strong>
        <Link to={`/pokemon/${last.id}`} className="toast-name" onClick={close}>
          {last.name}
        </Link>
      </div>
      <button className="toast-close" onClick={close} aria-label="Cerrar">
        ✕
      </button>
    </div>
  );
}
