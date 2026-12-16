import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Accordion, AccordionContent, AccordionHeader, AccordionPanel } from 'primeng/accordion';
import type { CarouselResponsiveOptions } from 'primeng/carousel';
import { Carousel } from 'primeng/carousel';
import { Card } from 'primeng/card';
import { catchError, of, switchMap } from 'rxjs';

import { LOADING, type LoadState, toLoadState } from '../../shared/load-state';
import { PokedexService } from '../data/pokedex.service';
import type { PokemonDetails, SpeciesDetails } from '../data/pokemon.models';

@Component({
  selector: 'app-poke-card',
  templateUrl: './poke-card.html',
  styleUrl: './poke-card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Card, Carousel, Accordion, AccordionPanel, AccordionHeader, AccordionContent],
})
export class PokeCard {
  private readonly pokedex = inject(PokedexService);

  /** PokéAPI URL of the Pokémon to display. */
  readonly url = input.required<string>();

  protected readonly responsiveOptions: CarouselResponsiveOptions[] = [
    { breakpoint: '1024px', numVisible: 3, numScroll: 3 },
    { breakpoint: '768px', numVisible: 2, numScroll: 2 },
    { breakpoint: '560px', numVisible: 1, numScroll: 1 },
  ];

  protected readonly pokemon = toSignal(
    toObservable(this.url).pipe(switchMap((url) => this.pokedex.getPokemon(url).pipe(toLoadState()))),
    { initialValue: LOADING as LoadState<PokemonDetails> },
  );

  private readonly speciesUrl = computed(() => {
    const state = this.pokemon();
    return state.status === 'loaded' ? state.value.speciesUrl : null;
  });

  /** Genus and evolutions are secondary data: a failure only leaves them blank. */
  protected readonly species = toSignal(
    toObservable(this.speciesUrl).pipe(
      switchMap((url) =>
        url
          ? this.pokedex
              .getSpeciesDetails(url)
              .pipe(catchError(() => of<SpeciesDetails>({ genus: null, evolutions: [] })))
          : of(null),
      ),
    ),
    { initialValue: null },
  );
}
