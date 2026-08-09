import { svgImage, artworkImage } from '../api/pokeapi.js';

export default function PokemonCard({ pokemon, onClick, ...rest }) {
  return (
    <button className="card" onClick={() => onClick(pokemon)} title={pokemon.name} {...rest}>
      <div className="card-img">
        <img
          src={svgImage(pokemon.id)}
          alt={pokemon.name}
          loading="lazy"
          onError={(e) => {
            if (!e.currentTarget.dataset.fallback) {
              e.currentTarget.dataset.fallback = '1';
              e.currentTarget.src = artworkImage(pokemon.id);
            }
          }}
        />
      </div>
      <div className="flex flex-col gap-2">
        <span className="card-name">{pokemon.name}</span>
        <span className="card-id">#{String(pokemon.id).padStart(3, '0')}</span>
      </div>
    </button>
  );
}
