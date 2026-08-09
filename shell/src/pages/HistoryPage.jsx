import { Suspense, lazy } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader, ErrorState } from '../components/States.jsx';
import RemoteBoundary from '../components/RemoteBoundary.jsx';

// Carga el componente de historial desde el microfrontend que corre en el puerto 3002.
const History = lazy(() => import('mfHistory/History'));

export default function HistoryPage() {
  const navigate = useNavigate();

  return (
    <RemoteBoundary
      fallback={<ErrorState message="No se pudo cargar el microfrontend de Historial (puerto 3002). Verifica que esté levantado." />}
    >
      <Suspense fallback={<Loader label="Cargando historial…" />}>
        <History
          onBack={() => navigate(-1)}
          onSelect={(item) => navigate(`/pokemon/${item.id}`)}
        />
      </Suspense>
    </RemoteBoundary>
  );
}
