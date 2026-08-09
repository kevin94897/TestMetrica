import { Suspense, lazy, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { recordVisit } from '../lib/history.js';
import { Loader, ErrorState } from '../components/States.jsx';
import RemoteBoundary from '../components/RemoteBoundary.jsx';

// Carga el componente de detalle desde el microfrontend que corre en el puerto 3001.
const PokemonDetail = lazy(() => import('mfDetail/PokemonDetail'));

export default function DetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Cuando el MF nos avisa que terminó de cargar el Pokémon, registramos la visita en el historial.
  const handleLoaded = useCallback((pokemon) => recordVisit(pokemon), []);

  return (
    <RemoteBoundary
      fallback={<ErrorState message="No se pudo cargar el microfrontend de Detalle (puerto 3001). Verifica que esté levantado." />}
    >
      <Suspense fallback={<Loader label="Cargando detalle…" />}>
        <PokemonDetail pokemonId={id} onBack={() => navigate(-1)} onLoaded={handleLoaded} />
      </Suspense>
    </RemoteBoundary>
  );
}
