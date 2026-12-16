/**
 * Pure functions that turn PokéAPI payloads into view models.
 * They have no Angular dependencies so they can be unit tested in isolation.
 */
import type {
  EvolutionChainLink,
  Genus,
  NamedApiResource,
  PokemonResponse,
  PokemonSprites,
  SpriteTree,
} from './pokeapi.models';
import type { PokemonDetails } from './pokemon.models';

/** Collects every non-null sprite URL in depth-first order, optionally keeping only URLs containing `fragment`. */
export function collectSpriteUrls(tree: SpriteTree, fragment = ''): string[] {
  const urls: string[] = [];
  const visit = (node: SpriteTree): void => {
    for (const value of Object.values(node)) {
      if (typeof value === 'string') {
        if (value.includes(fragment)) {
          urls.push(value);
        }
      } else if (value) {
        visit(value);
      }
    }
  };
  visit(tree);
  return urls;
}

/** Moves back-facing sprites to the end while preserving the relative order of each group. */
export function frontSpritesFirst(urls: readonly string[]): string[] {
  const isBack = (url: string): boolean => url.includes('back');
  return [...urls.filter((url) => !isBack(url)), ...urls.filter(isBack)];
}

/** Best available artwork: HOME render, then Dream World, then the default sprite, then anything. */
export function selectMainSprite(sprites: PokemonSprites): string | null {
  return (
    sprites.other?.home?.front_default ??
    sprites.other?.dream_world?.front_default ??
    sprites.front_default ??
    collectSpriteUrls(sprites)[0] ??
    null
  );
}

/** Shiny artwork, preferring the HOME render and otherwise the first front-facing shiny sprite. */
export function selectShinySprite(sprites: PokemonSprites): string | null {
  const shiny = collectSpriteUrls(sprites, 'shiny');
  return shiny.find((url) => url.includes('home/')) ?? shiny.find((url) => !url.includes('back')) ?? null;
}

/** Picks the genus ("Seed Pokémon") in the requested language, falling back to English and then to any entry. */
export function selectGenus(genera: readonly Genus[], language = 'en'): string | null {
  const byLanguage = (name: string): Genus | undefined => genera.find((entry) => entry.language.name === name);
  return (byLanguage(language) ?? byLanguage('en') ?? genera[0])?.genus ?? null;
}

/** Flattens an evolution chain (a tree) into species in pre-order: base form first, then each branch. */
export function flattenEvolutionChain(link: EvolutionChainLink): NamedApiResource[] {
  return [link.species, ...link.evolves_to.flatMap(flattenEvolutionChain)];
}

/** Extracts the numeric id from a PokéAPI resource URL such as `.../pokemon-species/25/`. */
export function idFromResourceUrl(url: string): number | null {
  const match = /\/(\d+)\/?$/.exec(url);
  return match ? Number(match[1]) : null;
}

/** Normalizes user input into a PokéAPI identifier: trimmed, lower-case, spaces as dashes, no leading `#`/zeros. */
export function normalizeSearchTerm(raw: string): string {
  const term = raw.trim().toLowerCase().replace(/^#/, '').replace(/\s+/g, '-');
  return /^\d+$/.test(term) ? String(Number(term)) : term;
}

export function toPokemonDetails(pokemon: PokemonResponse): PokemonDetails {
  const carouselSprites = [selectMainSprite(pokemon.sprites), selectShinySprite(pokemon.sprites)].filter(
    (url): url is string => url !== null,
  );

  return {
    id: pokemon.id,
    name: pokemon.name,
    speciesName: pokemon.species.name,
    speciesUrl: pokemon.species.url,
    types: pokemon.types.map(({ type }) => type.name),
    abilities: pokemon.abilities.map(({ ability }) => ability.name),
    height: pokemon.height,
    weight: pokemon.weight,
    stats: pokemon.stats.map(({ stat, base_stat }) => ({ name: stat.name, value: base_stat })),
    moves: pokemon.moves.map(({ move }) => move.name).sort(),
    games: pokemon.game_indices.map(({ version }) => version.name).sort(),
    carouselSprites,
    sprites: frontSpritesFirst(collectSpriteUrls(pokemon.sprites)),
  };
}
