import type {
  EvolutionChainLink,
  EvolutionChainResponse,
  PokemonListResponse,
  PokemonResponse,
  PokemonSpeciesResponse,
  PokemonSprites,
} from '../app/pokedex/data/pokeapi.models';

export const API = 'https://pokeapi.co/api/v2';
const SPRITES = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon';

export const pokemonUrl = (id: number | string): string => `${API}/pokemon/${id}/`;
export const speciesUrl = (id: number): string => `${API}/pokemon-species/${id}/`;
export const chainUrl = (id: number): string => `${API}/evolution-chain/${id}/`;

export function spritesFor(id: number): PokemonSprites {
  return {
    front_default: `${SPRITES}/${id}.png`,
    back_default: `${SPRITES}/back/${id}.png`,
    front_shiny: `${SPRITES}/shiny/${id}.png`,
    back_shiny: `${SPRITES}/back/shiny/${id}.png`,
    other: {
      dream_world: { front_default: `${SPRITES}/other/dream-world/${id}.svg`, front_female: null },
      home: {
        front_default: `${SPRITES}/other/home/${id}.png`,
        front_shiny: `${SPRITES}/other/home/shiny/${id}.png`,
        front_female: null,
      },
    },
    versions: {
      'generation-i': {
        'red-blue': { front_default: `${SPRITES}/versions/generation-i/red-blue/${id}.png`, back_default: null },
      },
    },
  };
}

export function pokemonResponse(id: number, name: string, overrides: Partial<PokemonResponse> = {}): PokemonResponse {
  return {
    id,
    name,
    height: 7,
    weight: 69,
    species: { name, url: speciesUrl(id) },
    sprites: spritesFor(id),
    types: [
      { slot: 1, type: { name: 'grass', url: `${API}/type/12/` } },
      { slot: 2, type: { name: 'poison', url: `${API}/type/4/` } },
    ],
    abilities: [
      { slot: 1, ability: { name: 'overgrow', url: `${API}/ability/65/` } },
      { slot: 3, ability: { name: 'chlorophyll', url: `${API}/ability/34/` } },
    ],
    stats: [
      { base_stat: 45, stat: { name: 'hp', url: `${API}/stat/1/` } },
      { base_stat: 49, stat: { name: 'attack', url: `${API}/stat/2/` } },
    ],
    moves: [{ move: { name: 'tackle', url: `${API}/move/33/` } }, { move: { name: 'cut', url: `${API}/move/15/` } }],
    game_indices: [
      { version: { name: 'yellow', url: `${API}/version/3/` } },
      { version: { name: 'red', url: `${API}/version/1/` } },
    ],
    ...overrides,
  };
}

export function speciesResponse(
  id: number,
  name: string,
  overrides: Partial<PokemonSpeciesResponse> = {},
): PokemonSpeciesResponse {
  return {
    id,
    name,
    genera: [
      { genus: 'たねポケモン', language: { name: 'ja', url: `${API}/language/11/` } },
      { genus: 'Pokémon Graine', language: { name: 'fr', url: `${API}/language/5/` } },
      { genus: 'Seed Pokémon', language: { name: 'en', url: `${API}/language/9/` } },
    ],
    evolution_chain: { url: chainUrl(1) },
    ...overrides,
  };
}

export const link = (id: number, name: string, evolvesTo: EvolutionChainLink[] = []): EvolutionChainLink => ({
  species: { name, url: speciesUrl(id) },
  evolves_to: evolvesTo,
});

export const bulbasaurChain: EvolutionChainResponse = {
  id: 1,
  chain: link(1, 'bulbasaur', [link(2, 'ivysaur', [link(3, 'venusaur')])]),
};

export function listResponse(count: number, ids: readonly number[]): PokemonListResponse {
  return {
    count,
    next: null,
    previous: null,
    results: ids.map((id) => ({ name: `pokemon-${id}`, url: pokemonUrl(id) })),
  };
}
