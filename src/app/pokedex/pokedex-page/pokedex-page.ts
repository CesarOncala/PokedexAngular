import { ChangeDetectionStrategy, Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { Paginator, type PaginatorState } from 'primeng/paginator';
import { Observable, map, switchMap } from 'rxjs';

import { LOADING, type LoadState, toLoadState } from '../../shared/load-state';
import { PokedexService } from '../data/pokedex.service';
import { normalizeSearchTerm } from '../data/pokemon.mappers';
import { PokeCard } from '../poke-card/poke-card';

export const DEFAULT_PAGE_SIZE = 12;

/** What the list is currently showing: a page of the national dex or the result of a search. */
type ListQuery =
  | { readonly kind: 'page'; readonly first: number; readonly rows: number }
  | { readonly kind: 'search'; readonly term: string };

interface ListResult {
  readonly urls: readonly string[];
  /** Total Pokémon count; only known when browsing pages. */
  readonly total?: number;
}

@Component({
  selector: 'app-pokedex-page',
  templateUrl: './pokedex-page.html',
  styleUrl: './pokedex-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Paginator, IconField, InputIcon, InputText, PokeCard],
})
export default class PokedexPage {
  private readonly pokedex = inject(PokedexService);

  protected readonly rowsPerPageOptions = [DEFAULT_PAGE_SIZE, 15, 20, 30];
  protected readonly query = signal<ListQuery>({ kind: 'page', first: 0, rows: DEFAULT_PAGE_SIZE });
  protected readonly searchText = signal('');

  /** Paginator position, kept while a search is displayed so returning to the list feels natural. */
  protected readonly first = signal(0);
  protected readonly rows = signal(DEFAULT_PAGE_SIZE);

  protected readonly result = toSignal(
    toObservable(this.query).pipe(switchMap((query) => this.load(query).pipe(toLoadState()))),
    { initialValue: LOADING as LoadState<ListResult> },
  );

  /** Keeps the last known total so the paginator does not collapse while loading or searching. */
  protected readonly totalRecords = linkedSignal<LoadState<ListResult>, number>({
    source: this.result,
    computation: (state, previous) =>
      state.status === 'loaded' && state.value.total !== undefined ? state.value.total : (previous?.value ?? 0),
  });

  protected readonly searchedTerm = computed(() => {
    const query = this.query();
    return query.kind === 'search' ? query.term : null;
  });

  onPageChange({ first = 0, rows = DEFAULT_PAGE_SIZE }: PaginatorState): void {
    this.first.set(first);
    this.rows.set(rows);
    this.searchText.set('');
    this.query.set({ kind: 'page', first, rows });
  }

  /** Enter in the search box: empty input goes back to the first page, anything else is looked up. */
  search(raw: string): void {
    const term = normalizeSearchTerm(raw);
    if (term) {
      this.query.set({ kind: 'search', term });
    } else {
      this.onPageChange({ first: 0, rows: this.rows() });
    }
  }

  private load(query: ListQuery): Observable<ListResult> {
    if (query.kind === 'page') {
      return this.pokedex.getPokemonPage(query.first, query.rows);
    }
    return this.pokedex.findPokemonUrl(query.term).pipe(map((url) => ({ urls: url ? [url] : [] })));
  }
}
