export function Loader({ label = 'Cargando…' }) {
  return (
    <div className="state">
      <span className="spinner" aria-hidden="true" />
      <p>{label}</p>
    </div>
  );
}

export function ErrorState({ message = 'Ocurrió un error al cargar los datos.', onRetry }) {
  return (
    <div className="state">
      <p className="state-icon">⚠️</p>
      <p>{message}</p>
      {onRetry && (
        <button className="btn" onClick={onRetry}>
          Reintentar
        </button>
      )}
    </div>
  );
}

export function EmptyState({ message = 'No encontrado' }) {
  return (
    <div className="state">
      <p className="state-icon">🔍</p>
      <p>{message}</p>
    </div>
  );
}
