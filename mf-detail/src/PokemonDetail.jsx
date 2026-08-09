import { useEffect } from 'react';
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from '@tanstack/react-query';
import AOS from 'aos';
import 'aos/dist/aos.css';
import './detail.css';

// El MF maneja su propio QueryClient para no depender del contexto del Shell.
const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 5 * 60 * 1000, retry: 1 } },
});

const TYPE_COLORS = {
  normal: '#a8a878', fire: '#f08030', water: '#6890f0', grass: '#78c850',
  electric: '#f8d030', ice: '#98d8d8', fighting: '#c03028', poison: '#a040a0',
  ground: '#e0c068', flying: '#a890f0', psychic: '#f85888', bug: '#a8b820',
  rock: '#b8a038', ghost: '#705898', dragon: '#7038f8', dark: '#705848',
  steel: '#b8b8d0', fairy: '#ee99ac',
};

const STAT_LABELS = {
  hp: 'HP', attack: 'Ataque', defense: 'Defensa',
  'special-attack': 'At. Especial', 'special-defense': 'Def. Especial', speed: 'Velocidad',
};

async function fetchPokemon(id) {
  const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function Detail({ pokemonId, onBack, onLoaded }) {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['mf-detail', pokemonId],
    queryFn: () => fetchPokemon(pokemonId),
  });

  // Una vez que llegan los datos, le avisamos al Shell con la info del Pokémon
  // para que pueda registrar la visita en el historial.
  useEffect(() => {
    if (!data || !onLoaded) return;
    const svg = data.sprites?.other?.dream_world?.front_default;
    const art = data.sprites?.other?.['official-artwork']?.front_default;
    onLoaded({ id: data.id, name: data.name, image: svg || art || data.sprites?.front_default });
  }, [data, onLoaded]);

  useEffect(() => {
    AOS.init({ duration: 550, easing: 'ease-out-cubic', once: true, offset: 20 });
    if (data) AOS.refreshHard();
  }, [data]);

  if (isLoading) {
    return (
      <div className="mfd-state">
        <span className="mfd-spinner" /> Cargando Pokémon…
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mfd-state">
        <p>No se pudo cargar el detalle del Pokémon.</p>
        <button className="mfd-btn" onClick={() => refetch()}>Reintentar</button>
      </div>
    );
  }

  const svg = data.sprites?.other?.dream_world?.front_default;
  const art = data.sprites?.other?.['official-artwork']?.front_default;
  const image = svg || art || data.sprites?.front_default;
  const maxStat = 255;

  return (
    <article className="mfd">
      <div className="mfd-hero" data-aos="fade-right">
        <img className="mfd-img" src={image} alt={data.name} />
        <div>
          <p className="mfd-id">#{String(data.id).padStart(3, '0')}</p>
          <h1 className="mfd-name">{data.name}</h1>
          <div className="mfd-types">
            {data.types.map(({ type }) => (
              <span
                key={type.name}
                className="mfd-type"
                style={{ background: TYPE_COLORS[type.name] ?? '#888' }}
              >
                {type.name}
              </span>
            ))}
          </div>
          <p className="mfd-meta">
            Altura: {(data.height / 10).toFixed(1)} m · Peso: {(data.weight / 10).toFixed(1)} kg
          </p>
        </div>
      </div>

      <section className="mfd-stats" data-aos="fade-up" data-aos-delay="150">
        <h2>Stats</h2>
        {data.stats.map(({ stat, base_stat }) => (
          <div className="mfd-stat" key={stat.name}>
            <span className="mfd-stat-label">{STAT_LABELS[stat.name] ?? stat.name}</span>
            <div className="mfd-bar">
              <div
                className="mfd-bar-fill"
                style={{ width: `${Math.min(100, (base_stat / maxStat) * 100 * 1.6)}%` }}
              />
            </div>
            <span className="mfd-stat-value">{base_stat}</span>
          </div>
        ))}
      </section>

      <button className="mfd-btn mfd-back" onClick={onBack}>
        ← Regresar
      </button>
    </article>
  );
}

export default function PokemonDetail(props) {
  return (
    <QueryClientProvider client={queryClient}>
      <Detail {...props} />
    </QueryClientProvider>
  );
}
