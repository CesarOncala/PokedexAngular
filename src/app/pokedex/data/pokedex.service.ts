import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, InjectionToken, inject } from '@angular/core';
import {
  type Observable,
  catchError,
  defer,
  forkJoin,
  map,
  of,
  shareReplay,
  startWith,
  switchMap,
  throwError,
} from 'rxjs';

import type {
  EvolutionChainResponse,
  NamedApiResource,
  PokemonListResponse,
  PokemonResponse,
  PokemonSpeciesResponse,
} from './pokeapi.models';
import type { EvolutionStage, PokemonDetails, PokemonPage, SpeciesDetails } from './pokemon.models';
import {
  flattenEvolutionChain,
  idFromResourceUrl,
  normalizeSearchTerm,
  selectGenus,
  toPokemonDetails,
} from './pokemon.mappers';

export const POKEAPI_BASE_URL = new InjectionToken<string>('POKEAPI_BASE_URL', {
  providedIn: 'root',
  factory: () => 'https://pokeapi.co/api/v2',
});

/**
 * Read-only gateway to the PokéAPI.
 *
 * Every GET is cached per URL (PokéAPI data is static), so a Pokémon fetched by a card is reused
 * by the evolution chain of its relatives, and the species request is shared between the genus
 * and the evolution chain. Failed requests are evicted so they can be retried.
 */
@Injectable({ providedIn: 'root' })
export class PokedexService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(POKEAPI_BASE_URL);
  private readonly cache = new Map<string, Observable<unknown>>();

  getPokemonPage(offset: number, limit: number): Observable<PokemonPage> {
    return this.get<PokemonListResponse>(`${this.baseUrl}/pokemon?offset=${offset}&limit=${limit}`).pipe(
      map(({ count, results }) => ({ total: count, urls: results.map(({ url }) => url) })),
    );
  }

  getPokemon(url: string): Observable<PokemonDetails> {
    return this.get<PokemonResponse>(url).pipe(map(toPokemonDetails));
  }

  /**
   * Looks a Pokémon up by name or number and emits its (now cached) URL, or `null` when it does not exist.
   * Other failures (network, 5xx) are propagated.
   */
  findPokemonUrl(query: string): Observable<string | null> {
    const url = this.pokemonUrl(normalizeSearchTerm(query));
    return this.get<PokemonResponse>(url).pipe(
      map((): string | null => url),
      catchError((error: unknown) =>
        error instanceof HttpErrorResponse && error.status === 404 ? of(null) : throwError(() => error),
      ),
    );
  }

  /**
   * Genus and evolution chain of a species. Emits the genus as soon as the species arrives
   * (with `evolutions: null`), then again once every evolution stage has its artwork.
   */
  getSpeciesDetails(speciesUrl: string): Observable<SpeciesDetails> {
    return this.get<PokemonSpeciesResponse>(speciesUrl).pipe(
      switchMap((species) => {
        const genus = selectGenus(species.genera);
        const chainUrl = species.evolution_chain?.url;
        const evolutions$ = chainUrl ? this.getEvolutionStages(chainUrl) : of([]);
        return evolutions$.pipe(
          map((evolutions): SpeciesDetails => ({ genus, evolutions })),
          startWith<SpeciesDetails>({ genus, evolutions: null }),
        );
      }),
    );
  }

  /** Canonical URL (same shape as the list endpoint returns) so cache keys line up. */
  pokemonUrl(nameOrId: string | number): string {
    return `${this.baseUrl}/pokemon/${nameOrId}/`;
  }

  private getEvolutionStages(chainUrl: string): Observable<EvolutionStage[]> {
    return this.get<EvolutionChainResponse>(chainUrl).pipe(
      map(({ chain }) => flattenEvolutionChain(chain)),
      switchMap((species) =>
        forkJoin(species.map((entry) => this.getStageSprite(entry))).pipe(
          map((sprites) => species.map(({ name }, index) => ({ name, sprite: sprites[index] ?? null }))),
        ),
      ),
    );
  }

  /** A species id is also the id of its default Pokémon form, which avoids an extra species request. */
  private getStageSprite(species: NamedApiResource): Observable<string | null> {
    const url = this.pokemonUrl(idFromResourceUrl(species.url) ?? species.name);
    return this.getPokemon(url).pipe(
      map(({ carouselSprites }) => carouselSprites[0] ?? null),
      catchError(() => of(null)),
    );
  }

  private get<T>(url: string): Observable<T> {
    const cached = this.cache.get(url) as Observable<T> | undefined;
    if (cached) {
      return cached;
    }

    const request$ = defer(() => this.http.get<T>(url)).pipe(
      catchError((error: unknown) => {
        this.cache.delete(url);
        return throwError(() => error);
      }),
      shareReplay({ bufferSize: 1, refCount: false }),
    );
    this.cache.set(url, request$);
    return request$;
  }
}
