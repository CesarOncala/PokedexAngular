import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { type ComponentFixture, TestBed } from '@angular/core/testing';

import {
  bulbasaurChain,
  chainUrl,
  pokemonResponse,
  pokemonUrl,
  speciesResponse,
  speciesUrl,
} from '../../../testing/pokeapi-fixtures';
import { PokeCard } from './poke-card';

describe('PokeCard', () => {
  let fixture: ComponentFixture<PokeCard>;
  let http: HttpTestingController;
  let element: HTMLElement;

  const text = (selector: string): string => element.querySelector(selector)?.textContent.trim() ?? '';
  const texts = (selector: string): string[] =>
    Array.from(element.querySelectorAll(selector), (node) => node.textContent.trim());

  async function render(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
  }

  async function loadBulbasaurFamily(): Promise<void> {
    http.expectOne(speciesUrl(1)).flush(speciesResponse(1, 'bulbasaur'));
    http.expectOne(chainUrl(1)).flush(bulbasaurChain);
    http.expectOne(pokemonUrl(2)).flush(pokemonResponse(2, 'ivysaur'));
    http.expectOne(pokemonUrl(3)).flush(pokemonResponse(3, 'venusaur'));
    await render();
  }

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [PokeCard],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(PokeCard);
    element = fixture.nativeElement as HTMLElement;
    fixture.componentRef.setInput('url', pokemonUrl(1));
    await render();
  });

  afterEach(() => {
    http.verify();
  });

  it('renders nothing while the Pokémon is loading', () => {
    http.expectOne(pokemonUrl(1));
    expect(element.querySelector('p-card')).toBeNull();
  });

  it('requests the Pokémon exactly once', async () => {
    const requests = http.match(pokemonUrl(1));
    expect(requests).toHaveLength(1);

    requests[0]?.flush(pokemonResponse(1, 'bulbasaur'));
    await render();
    await loadBulbasaurFamily();
  });

  it('renders the card header, stats and details', async () => {
    http.expectOne(pokemonUrl(1)).flush(pokemonResponse(1, 'bulbasaur'));
    await render();

    expect(text('.p-card-title')).toBe('bulbasaur');
    expect(text('.pokedex_number')).toBe('#1');
    expect(texts('.stats span')).toEqual(['hp: 45', 'attack: 49']);
    expect(texts('.details span')).toEqual([
      'Types:  grass, poison',
      'Abilities:  overgrow, chlorophyll',
      'Height:  7',
      'Weight:  69',
    ]);
    expect(element.querySelectorAll('p-carousel')).toHaveLength(1);

    await loadBulbasaurFamily();
    expect(text('.p-card-subtitle')).toBe('Seed Pokémon');
  });

  it('shows the accordion headers with their counts', async () => {
    http.expectOne(pokemonUrl(1)).flush(pokemonResponse(1, 'bulbasaur'));
    await render();
    await loadBulbasaurFamily();

    expect(texts('p-accordion-header').map((header) => header.replace(/\s+/g, ' '))).toEqual([
      'Evolutions: 3',
      'Moves: 2',
      'Sprites: 8',
      'Games List: 2',
    ]);
    expect(texts('.pokemon_moves li')).toEqual(['cut', 'tackle', 'red', 'yellow']);
    expect(element.querySelectorAll('img.mini_sprite')).toHaveLength(8);
  });

  it('lists the evolution chain with names and sprites, highlighting the current Pokémon', async () => {
    http.expectOne(pokemonUrl(1)).flush(pokemonResponse(1, 'bulbasaur'));
    await render();
    await loadBulbasaurFamily();

    expect(texts('.evolutions_list li')).toEqual(['bulbasaur', 'ivysaur', 'venusaur']);

    const sprites = Array.from(element.querySelectorAll<HTMLImageElement>('.evolution_sprites img'));
    expect(sprites.map((img) => img.alt)).toEqual(['bulbasaur', 'ivysaur', 'venusaur']);
    expect(sprites.map((img) => img.classList.contains('current'))).toEqual([true, false, false]);
    expect(sprites[1]?.src).toContain('/other/home/2.png');
  });

  it('loads a new Pokémon when the url input changes', async () => {
    http.expectOne(pokemonUrl(1)).flush(pokemonResponse(1, 'bulbasaur'));
    await render();
    await loadBulbasaurFamily();

    fixture.componentRef.setInput('url', pokemonUrl(4));
    await render();
    http.expectOne(pokemonUrl(4)).flush(pokemonResponse(4, 'charmander'));
    await render();
    http.expectOne(speciesUrl(4)).flush(speciesResponse(4, 'charmander', { evolution_chain: null }));
    await render();

    expect(text('.p-card-title')).toBe('charmander');
    expect(text('.pokedex_number')).toBe('#4');
  });

  it('shows an error message when the Pokémon cannot be loaded', async () => {
    http.expectOne(pokemonUrl(1)).flush('boom', { status: 500, statusText: 'Server Error' });
    await render();

    expect(element.querySelector('p-card')).toBeNull();
    expect(text('.card_error')).toBe('Não foi possível carregar este pokémon.');
  });

  it('still renders the card when the species request fails', async () => {
    http.expectOne(pokemonUrl(1)).flush(pokemonResponse(1, 'bulbasaur'));
    await render();
    http.expectOne(speciesUrl(1)).flush('boom', { status: 500, statusText: 'Server Error' });
    await render();

    expect(text('.p-card-title')).toBe('bulbasaur');
    expect(element.querySelector('.p-card-subtitle')).toBeNull();
    expect(texts('p-accordion-header')[0]?.replace(/\s+/g, ' ')).toBe('Evolutions: 0');
  });
});
