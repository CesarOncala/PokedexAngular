import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { NEVER, type Observable, Subject, of, throwError } from 'rxjs';
import type { Mock } from 'vitest';

import { pokemonUrl } from '../../../testing/pokeapi-fixtures';
import type { PokemonPage } from '../data/pokemon.models';
import { PokedexService } from '../data/pokedex.service';
import PokedexPage from './pokedex-page';

type PokedexStub = {
  getPokemonPage: Mock<(offset: number, limit: number) => Observable<PokemonPage>>;
  findPokemonUrl: Mock<(query: string) => Observable<string | null>>;
  getPokemon: Mock<() => Observable<never>>;
  getSpeciesDetails: Mock<() => Observable<never>>;
};

const page = (offset: number, limit: number, total = 1302): PokemonPage => ({
  total,
  urls: Array.from({ length: limit }, (_, index) => pokemonUrl(offset + index + 1)),
});

describe('PokedexPage', () => {
  let fixture: ComponentFixture<PokedexPage>;
  let element: HTMLElement;
  let pokedex: PokedexStub;

  const cardCount = (): number => element.querySelectorAll('app-poke-card').length;
  const feedback = (): string => element.querySelector('.feedback')?.textContent?.trim() ?? '';
  const input = (): HTMLInputElement => element.querySelector<HTMLInputElement>('.search-bar input')!;

  async function render(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
  }

  async function searchFor(value: string): Promise<void> {
    input().value = value;
    input().dispatchEvent(new Event('input'));
    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    await render();
  }

  async function clickPage(label: string): Promise<void> {
    const button = Array.from(element.querySelectorAll<HTMLButtonElement>('.p-paginator-page')).find(
      (candidate) => candidate.textContent?.trim() === label,
    );
    button?.click();
    await render();
  }

  beforeEach(async () => {
    pokedex = {
      getPokemonPage: vi.fn((offset: number, limit: number) => of(page(offset, limit))),
      findPokemonUrl: vi.fn((query: string) => of(pokemonUrl(query.trim().toLowerCase()))),
      // Cards are covered by their own spec; here they just stay in their loading state.
      getPokemon: vi.fn(() => NEVER),
      getSpeciesDetails: vi.fn(() => NEVER),
    };

    TestBed.configureTestingModule({
      imports: [PokedexPage],
      providers: [{ provide: PokedexService, useValue: pokedex }],
    });
    fixture = TestBed.createComponent(PokedexPage);
    element = fixture.nativeElement as HTMLElement;
    await render();
  });

  it('loads the first page with 12 Pokémon', () => {
    expect(pokedex.getPokemonPage).toHaveBeenCalledExactlyOnceWith(0, 12);
    expect(cardCount()).toBe(12);
    expect(pokedex.getPokemon).toHaveBeenCalledWith(pokemonUrl(1));
    expect(pokedex.getPokemon).toHaveBeenCalledWith(pokemonUrl(12));
  });

  it('renders the paginator above the search box with the original placeholder', () => {
    const paginator = element.querySelector('p-paginator');
    const searchBar = element.querySelector('.search-bar');

    expect(paginator?.compareDocumentPosition(searchBar!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(input().placeholder).toBe("Digite o pokémon e pressione 'Enter'");
    expect(element.querySelector('.p-paginator-page-selected')?.textContent?.trim()).toBe('1');
  });

  it('loads the selected page when the paginator changes', async () => {
    await clickPage('3');

    expect(pokedex.getPokemonPage).toHaveBeenLastCalledWith(24, 12);
    expect(pokedex.getPokemon).toHaveBeenCalledWith(pokemonUrl(25));
    expect(element.querySelector('.p-paginator-page-selected')?.textContent?.trim()).toBe('3');
  });

  it('honours a new page size', async () => {
    fixture.componentInstance.onPageChange({ first: 0, rows: 20 });
    await render();

    expect(pokedex.getPokemonPage).toHaveBeenLastCalledWith(0, 20);
    expect(cardCount()).toBe(20);
  });

  it('searches on Enter and shows a single card', async () => {
    await searchFor('  Pikachu ');

    expect(pokedex.findPokemonUrl).toHaveBeenCalledExactlyOnceWith('pikachu');
    expect(cardCount()).toBe(1);
    expect(pokedex.getPokemon).toHaveBeenLastCalledWith(pokemonUrl('pikachu'));
  });

  it('does not search while typing', async () => {
    input().value = 'pika';
    input().dispatchEvent(new Event('input'));
    await render();

    expect(pokedex.findPokemonUrl).not.toHaveBeenCalled();
    expect(cardCount()).toBe(12);
  });

  it('shows a friendly message for an unknown Pokémon', async () => {
    pokedex.findPokemonUrl.mockReturnValue(of(null));

    await searchFor('MissingNo');

    expect(cardCount()).toBe(0);
    expect(feedback()).toBe('Nenhum pokémon encontrado para "missingno".');
  });

  it('shows an error message when the API fails', async () => {
    pokedex.findPokemonUrl.mockReturnValue(throwError(() => new Error('offline')));

    await searchFor('pikachu');

    expect(cardCount()).toBe(0);
    expect(element.querySelector('[role="alert"]')?.textContent).toContain('Não foi possível carregar os pokémons');
  });

  it('goes back to the first page when an empty search is submitted', async () => {
    await clickPage('3');
    await searchFor('pikachu');

    await searchFor('   ');

    expect(pokedex.getPokemonPage).toHaveBeenLastCalledWith(0, 12);
    expect(cardCount()).toBe(12);
    expect(element.querySelector('.p-paginator-page-selected')?.textContent?.trim()).toBe('1');
  });

  it('clears the search box when paging after a search', async () => {
    await searchFor('pikachu');

    await clickPage('2');

    expect(input().value).toBe('');
    expect(pokedex.getPokemonPage).toHaveBeenLastCalledWith(12, 12);
    expect(cardCount()).toBe(12);
  });

  it('keeps the paginator total while a new page is loading', async () => {
    const pending = new Subject<PokemonPage>();
    pokedex.getPokemonPage.mockReturnValue(pending);

    await clickPage('2');

    expect(cardCount()).toBe(0);
    expect(element.querySelectorAll('.p-paginator-page').length).toBeGreaterThan(1);

    pending.next(page(12, 12));
    await render();
    expect(cardCount()).toBe(12);
    expect(pokedex.getPokemon).toHaveBeenCalledWith(pokemonUrl(13));
  });
});
