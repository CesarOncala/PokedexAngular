import type { Routes } from '@angular/router';

import { Home } from './home/home';

export const routes: Routes = [
  { path: '', pathMatch: 'full', component: Home, title: 'Pokedex' },
  {
    path: 'pokemons',
    title: 'Pokedex',
    loadComponent: () => import('./pokedex/pokedex-page/pokedex-page'),
  },
  { path: '**', redirectTo: '' },
];
