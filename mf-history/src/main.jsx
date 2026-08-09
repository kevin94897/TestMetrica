// Entrada standalone: sirve para probar este MF de forma aislada en http://localhost:3002
import React from 'react';
import ReactDOM from 'react-dom/client';
import History from './History.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <div style={{ padding: 24, fontFamily: 'system-ui' }}>
      <p style={{ color: '#888' }}>MF2 en modo standalone</p>
      <History onBack={() => history.back()} onSelect={(p) => alert(`Seleccionado: ${p.name}`)} />
    </div>
  </React.StrictMode>
);
