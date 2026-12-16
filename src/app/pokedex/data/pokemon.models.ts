/** View models rendered by the Pokédex UI, decoupled from the raw PokéAPI payloads. */

export interface PokemonStat {
  readonly name: string;
  readonly value: number;
}

export interface PokemonDetails {
  /** National Pokédex number. */
  readonly id: number;
  readonly name: string;
  readonly speciesName: string;
  readonly speciesUrl: string;
  readonly types: readonly string[];
  readonly abilities: readonly string[];
  readonly height: number;
  readonly weight: number;
  readonly stats: readonly PokemonStat[];
  /** Alphabetically sorted move names. */
  readonly moves: readonly string[];
  /** Alphabetically sorted game (version) names. */
  readonly games: readonly string[];
  /** Main artwork followed by its shiny variant, when available (mutable: fed straight to p-carousel). */
  readonly carouselSprites: string[];
  /** Every sprite URL available, front sprites first. */
  readonly sprites: readonly string[];
}

export interface EvolutionStage {
  readonly name: string;
  /** `null` while loading or when the stage has no artwork. */
  readonly sprite: string | null;
}

export interface SpeciesDetails {
  readonly genus: string | null;
  /** `null` while the evolution chain is still loading. */
  readonly evolutions: readonly EvolutionStage[] | null;
}

export interface PokemonPage {
  readonly total: number;
  readonly urls: readonly string[];
}
