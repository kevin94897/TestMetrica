import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import AOS from 'aos';
import { fetchByType } from '../api/pokeapi.js';
import PokemonCard from '../components/PokemonCard.jsx';
import SearchModal from '../components/SearchModal.jsx';
import { Loader, ErrorState } from '../components/States.jsx';

const CATEGORIES = ['fire', 'water', 'grass', 'electric', 'psychic'];
const LABELS = {
  fire: 'Fuego',
  water: 'Agua',
  grass: 'Planta',
  electric: 'Eléctrico',
  psychic: 'Psíquico',
};

function CategoryRow({ type, onSelect }) {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['type', type],
    queryFn: () => fetchByType(type, 10),
  });

  useEffect(() => {
    if (data) AOS.refreshHard();
  }, [data]);

  return (
    <section className="category">
      <h2 className={`category-title type-${type}`}>{LABELS[type] ?? type}</h2>
      {isLoading ? (
        <Loader />
      ) : isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <div className="row">
          {data.map((p, i) => (
            <PokemonCard
              key={p.id}
              pokemon={p}
              onClick={onSelect}
              data-aos="fade-up"
              data-aos-delay={(i % 5) * 60}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default function Home() {
  const [searchOpen, setSearchOpen] = useState(false);
  const navigate = useNavigate();

  const goToDetail = (pokemon) => {
    setSearchOpen(false);
    navigate(`/pokemon/${pokemon.id}`);
  };

  return (
    <div className="home">
      <button className="search-trigger" onClick={() => setSearchOpen(true)}>
        🔍 Buscar un Pokémon
      </button>

      {CATEGORIES.map((t) => (
        <CategoryRow key={t} type={t} onSelect={goToDetail} />
      ))}

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} onSelect={goToDetail} />
    </div>
  );
}
