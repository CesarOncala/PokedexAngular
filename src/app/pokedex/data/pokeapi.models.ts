/**
 * Typed subset of the PokéAPI v2 payloads consumed by the app.
 * Only the fields the UI actually reads are declared; see https://pokeapi.co/docs/v2.
 */

export interface NamedApiResource {
  readonly name: string;
  readonly url: string;
}

export interface PokemonListResponse {
  readonly count: number;
  readonly next: string | null;
  readonly previous: string | null;
  readonly results: readonly NamedApiResource[];
}

/**
 * Sprites are a tree of arbitrary depth (`versions/generation-i/red-blue/...`)
 * whose leaves are image URLs or `null`.
 */
export interface SpriteTree {
  readonly [key: string]: string | null | SpriteTree | undefined;
}

export interface FrontSprites extends SpriteTree {
  readonly front_default?: string | null;
}

export interface PokemonSprites extends SpriteTree {
  readonly front_default: string | null;
  readonly other?: OtherSprites;
}

export interface OtherSprites extends SpriteTree {
  readonly home?: FrontSprites;
  readonly dream_world?: FrontSprites;
}

export interface PokemonResponse {
  readonly id: number;
  readonly name: string;
  readonly height: number;
  readonly weight: number;
  readonly species: NamedApiResource;
  readonly sprites: PokemonSprites;
  readonly types: readonly { readonly slot: number; readonly type: NamedApiResource }[];
  readonly abilities: readonly { readonly slot: number; readonly ability: NamedApiResource }[];
  readonly stats: readonly { readonly base_stat: number; readonly stat: NamedApiResource }[];
  readonly moves: readonly { readonly move: NamedApiResource }[];
  readonly game_indices: readonly { readonly version: NamedApiResource }[];
}

export interface Genus {
  readonly genus: string;
  readonly language: NamedApiResource;
}

export interface PokemonSpeciesResponse {
  readonly id: number;
  readonly name: string;
  readonly genera: readonly Genus[];
  readonly evolution_chain: { readonly url: string } | null;
}

export interface EvolutionChainLink {
  readonly species: NamedApiResource;
  readonly evolves_to: readonly EvolutionChainLink[];
}

export interface EvolutionChainResponse {
  readonly id: number;
  readonly chain: EvolutionChainLink;
}
