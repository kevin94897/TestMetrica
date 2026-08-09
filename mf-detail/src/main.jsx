// Entrada standalone: sirve para probar este MF de forma aislada en http://localhost:3001
import React from 'react';
import ReactDOM from 'react-dom/client';
import PokemonDetail from './PokemonDetail.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <div style={{ padding: 24, fontFamily: 'system-ui' }}>
      <p style={{ color: '#888' }}>MF1 en modo standalone (demo con Charmander)</p>
      <PokemonDetail pokemonId="4" onBack={() => history.back()} onLoaded={() => {}} />
    </div>
  </React.StrictMode>
);
