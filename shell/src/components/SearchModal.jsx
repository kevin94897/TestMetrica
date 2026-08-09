import { useEffect, useRef, useState } from 'react';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { fetchPokemonPage, fetchPokemonByName, sanitizeName } from '../api/pokeapi.js';
import PokemonCard from './PokemonCard.jsx';
import { Loader, ErrorState, EmptyState } from './States.jsx';

/**
 * Modal de búsqueda: carga los primeros 30 Pokémon y añade más mientras el
 * usuario hace scroll. Si escribe un nombre y presiona Buscar, hace una
 * búsqueda exacta en la API en lugar de mostrar el listado.
 */
export default function SearchModal({ open, onClose, onSelect }) {
  const [input, setInput] = useState('');
  const [term, setTerm] = useState('');
  const sentinelRef = useRef(null);

  const list = useInfiniteQuery({
    queryKey: ['pokemon-list'],
    queryFn: ({ pageParam }) => fetchPokemonPage(pageParam, 30),
    initialPageParam: 0,
    getNextPageParam: (last, pages) => (last.next ? pages.length * 30 : undefined),
    enabled: open,
  });

  const search = useQuery({
    queryKey: ['pokemon-search', term],
    queryFn: () => fetchPokemonByName(term),
    enabled: open && term.length > 0,
    retry: false,
  });

  useEffect(() => {
    if (!open || term) return;
    const el = sentinelRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && list.hasNextPage && !list.isFetchingNextPage) {
          list.fetchNextPage();
        }
      },
      { rootMargin: '300px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [open, term, list.hasNextPage, list.isFetchingNextPage, list.fetchNextPage]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  const pokemons = list.data?.pages.flatMap((p) => p.results) ?? [];

  if (!open) return null;

  const submit = (e) => {
    e.preventDefault();
    setTerm(sanitizeName(input));
  };

  const clear = () => {
    setInput('');
    setTerm('');
  };

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label="Buscar un Pokémon">
      <div className="modal-header">
        <form className="search-form" onSubmit={submit}>
          <input
            autoFocus
            className="search-input"
            placeholder="Buscar un Pokémon (nombre exacto, ej. pikachu)"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button className="btn" type="submit">
            Buscar
          </button>
          {term && (
            <button className="btn btn-ghost" type="button" onClick={clear}>
              Limpiar
            </button>
          )}
        </form>
        <button className="modal-close" onClick={onClose} aria-label="Cerrar">
          ✕
        </button>
      </div>

      <div className="modal-body">
        {term ? (
          search.isLoading ? (
            <Loader label="Buscando…" />
          ) : search.isError ? (
            search.error?.status === 404 ? (
              <EmptyState message={`No encontrado: "${term}"`} />
            ) : (
              <ErrorState onRetry={search.refetch} />
            )
          ) : search.data ? (
            <div className="grid">
              <PokemonCard pokemon={search.data} onClick={onSelect} />
            </div>
          ) : null
        ) : list.isLoading ? (
          <Loader />
        ) : list.isError ? (
          <ErrorState onRetry={list.refetch} />
        ) : (
          <>
            <div className="grid">
              {pokemons.map((p, i) => (
                <PokemonCard
                  key={p.id}
                  pokemon={p}
                  onClick={onSelect}
                  style={{ animationDelay: `${(i % 6) * 50}ms` }}
                />
              ))}
            </div>
            <div ref={sentinelRef} />
            {list.isFetchingNextPage && <Loader label="Cargando más…" />}
            {!list.hasNextPage && <p className="end-note">Fin de la lista</p>}
          </>
        )}
      </div>
    </div>
  );
}
