const BASE = 'https://pokeapi.co/api/v2';

async function get(path) {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) {
    const err = new Error(`HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

export const idFromUrl = (url) => Number(url.split('/').filter(Boolean).pop());

export const svgImage = (id) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/dream-world/${id}.svg`;

export const artworkImage = (id) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

export async function fetchByType(type, limit = 10) {
  const data = await get(`/type/${type}`);
  return data.pokemon.slice(0, limit).map(({ pokemon }) => {
    const id = idFromUrl(pokemon.url);
    return { id, name: pokemon.name };
  });
}

export async function fetchPokemonPage(offset = 0, limit = 30) {
  const data = await get(`/pokemon?limit=${limit}&offset=${offset}`);
  return {
    next: data.next,
    results: data.results.map((r) => ({ id: idFromUrl(r.url), name: r.name })),
  };
}

/**
 * Limpia el texto antes de enviarlo a la API: quita espacios, pasa a minúsculas
 * y elimina tildes, porque PokeAPI solo acepta nombres en formato ASCII puro.
 */
export function sanitizeName(input) {
  return input
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '');
}

export async function fetchPokemonByName(name) {
  const data = await get(`/pokemon/${name}`);
  return { id: data.id, name: data.name };
}
