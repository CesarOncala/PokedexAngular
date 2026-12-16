import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import {
  API,
  bulbasaurChain,
  chainUrl,
  listResponse,
  pokemonResponse,
  pokemonUrl,
  speciesResponse,
  speciesUrl,
} from '../../../testing/pokeapi-fixtures';
import type { PokemonDetails, PokemonPage, SpeciesDetails } from './pokemon.models';
import { POKEAPI_BASE_URL, PokedexService } from './pokedex.service';

describe('PokedexService', () => {
  let service: PokedexService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(PokedexService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('uses the public PokéAPI by default', () => {
    expect(TestBed.inject(POKEAPI_BASE_URL)).toBe(API);
    expect(service.pokemonUrl(25)).toBe(pokemonUrl(25));
  });

  describe('getPokemonPage', () => {
    it('requests the page and maps it to total + urls', () => {
      let page: PokemonPage | undefined;
      service.getPokemonPage(24, 12).subscribe((value) => (page = value));

      http.expectOne(`${API}/pokemon?offset=24&limit=12`).flush(listResponse(1302, [25, 26]));

      expect(page).toEqual({ total: 1302, urls: [pokemonUrl(25), pokemonUrl(26)] });
    });
  });

  describe('getPokemon', () => {
    it('maps the response into PokemonDetails', () => {
      let details: PokemonDetails | undefined;
      service.getPokemon(pokemonUrl(1)).subscribe((value) => (details = value));

      http.expectOne(pokemonUrl(1)).flush(pokemonResponse(1, 'bulbasaur'));

      expect(details?.name).toBe('bulbasaur');
      expect(details?.types).toEqual(['grass', 'poison']);
      expect(details?.carouselSprites).toHaveLength(2);
    });

    it('caches responses per URL, including concurrent subscribers', () => {
      const names: string[] = [];
      service.getPokemon(pokemonUrl(1)).subscribe(({ name }) => names.push(name));
      service.getPokemon(pokemonUrl(1)).subscribe(({ name }) => names.push(name));

      http.expectOne(pokemonUrl(1)).flush(pokemonResponse(1, 'bulbasaur'));
      service.getPokemon(pokemonUrl(1)).subscribe(({ name }) => names.push(name));

      http.expectNone(pokemonUrl(1));
      expect(names).toEqual(['bulbasaur', 'bulbasaur', 'bulbasaur']);
    });

    it('propagates errors and evicts them from the cache so a retry hits the network', () => {
      let failure: unknown;
      service.getPokemon(pokemonUrl(1)).subscribe({ error: (error: unknown) => (failure = error) });
      http.expectOne(pokemonUrl(1)).flush('boom', { status: 500, statusText: 'Server Error' });

      expect(failure).toBeTruthy();

      let retried: PokemonDetails | undefined;
      service.getPokemon(pokemonUrl(1)).subscribe((value) => (retried = value));
      http.expectOne(pokemonUrl(1)).flush(pokemonResponse(1, 'bulbasaur'));

      expect(retried?.name).toBe('bulbasaur');
    });
  });

  describe('findPokemonUrl', () => {
    it('normalizes the query and emits the canonical URL', () => {
      let url: string | null | undefined;
      service.findPokemonUrl('  PikaChu ').subscribe((value) => (url = value));

      http.expectOne(pokemonUrl('pikachu')).flush(pokemonResponse(25, 'pikachu'));

      expect(url).toBe(pokemonUrl('pikachu'));
    });

    it('warms the cache so the card that renders the result does not refetch', () => {
      service.findPokemonUrl('pikachu').subscribe();
      http.expectOne(pokemonUrl('pikachu')).flush(pokemonResponse(25, 'pikachu'));

      service.getPokemon(pokemonUrl('pikachu')).subscribe();
      http.expectNone(pokemonUrl('pikachu'));
    });

    it('emits null for an unknown Pokémon', () => {
      let url: string | null | undefined;
      service.findPokemonUrl('missingno').subscribe((value) => (url = value));

      http.expectOne(pokemonUrl('missingno')).flush('Not Found', { status: 404, statusText: 'Not Found' });

      expect(url).toBeNull();
    });

    it('propagates other failures', () => {
      let failed = false;
      service.findPokemonUrl('pikachu').subscribe({ error: () => (failed = true) });

      http.expectOne(pokemonUrl('pikachu')).error(new ProgressEvent('network error'));

      expect(failed).toBe(true);
    });
  });

  describe('getSpeciesDetails', () => {
    function respondWithBulbasaurFamily(): void {
      http.expectOne(chainUrl(1)).flush(bulbasaurChain);
      http.expectOne(pokemonUrl(1)).flush(pokemonResponse(1, 'bulbasaur'));
      http.expectOne(pokemonUrl(2)).flush(pokemonResponse(2, 'ivysaur'));
      http.expectOne(pokemonUrl(3)).flush(pokemonResponse(3, 'venusaur'));
    }

    it('emits the genus first and then the evolution stages with their artwork', () => {
      const emissions: SpeciesDetails[] = [];
      service.getSpeciesDetails(speciesUrl(1)).subscribe((value) => emissions.push(value));

      http.expectOne(speciesUrl(1)).flush(speciesResponse(1, 'bulbasaur'));
      expect(emissions).toEqual([{ genus: 'Seed Pokémon', evolutions: null }]);

      respondWithBulbasaurFamily();

      expect(emissions[1]).toEqual({
        genus: 'Seed Pokémon',
        evolutions: [
          { name: 'bulbasaur', sprite: expect.stringContaining('/other/home/1.png') },
          { name: 'ivysaur', sprite: expect.stringContaining('/other/home/2.png') },
          { name: 'venusaur', sprite: expect.stringContaining('/other/home/3.png') },
        ],
      });
    });

    it('fetches the species once and reuses Pokémon already loaded by cards', () => {
      service.getPokemon(pokemonUrl(1)).subscribe();
      http.expectOne(pokemonUrl(1)).flush(pokemonResponse(1, 'bulbasaur'));

      service.getSpeciesDetails(speciesUrl(1)).subscribe();
      service.getSpeciesDetails(speciesUrl(1)).subscribe();
      http.expectOne(speciesUrl(1)).flush(speciesResponse(1, 'bulbasaur'));
      http.expectOne(chainUrl(1)).flush(bulbasaurChain);
      http.expectNone(pokemonUrl(1));
      http.expectOne(pokemonUrl(2)).flush(pokemonResponse(2, 'ivysaur'));
      http.expectOne(pokemonUrl(3)).flush(pokemonResponse(3, 'venusaur'));
    });

    it('keeps the chain when a single stage fails to load', () => {
      let last: SpeciesDetails | undefined;
      service.getSpeciesDetails(speciesUrl(1)).subscribe((value) => (last = value));

      http.expectOne(speciesUrl(1)).flush(speciesResponse(1, 'bulbasaur'));
      http.expectOne(chainUrl(1)).flush(bulbasaurChain);
      http.expectOne(pokemonUrl(1)).flush(pokemonResponse(1, 'bulbasaur'));
      http.expectOne(pokemonUrl(2)).flush('Not Found', { status: 404, statusText: 'Not Found' });
      http.expectOne(pokemonUrl(3)).flush(pokemonResponse(3, 'venusaur'));

      expect(last?.evolutions?.map(({ name, sprite }) => [name, sprite !== null])).toEqual([
        ['bulbasaur', true],
        ['ivysaur', false],
        ['venusaur', true],
      ]);
    });

    it('returns no evolutions when the species has no chain', () => {
      let last: SpeciesDetails | undefined;
      service.getSpeciesDetails(speciesUrl(1)).subscribe((value) => (last = value));

      http.expectOne(speciesUrl(1)).flush(speciesResponse(1, 'bulbasaur', { evolution_chain: null }));

      expect(last).toEqual({ genus: 'Seed Pokémon', evolutions: [] });
    });
  });
});
