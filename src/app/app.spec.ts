import { HttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { PrimeNG } from 'primeng/config';

import { App } from './app';
import { appConfig } from './app.config';
import { routes } from './app.routes';
import { PokedexPreset } from './theme/pokedex-preset';

describe('App', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [App], providers: [provideRouter(routes)] });
  });

  it('renders the navbar and a router outlet', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('app-navbar')).not.toBeNull();
    expect(element.querySelector('router-outlet')).not.toBeNull();
  });

  it('shows the home page at the root route', async () => {
    const harness = await RouterTestingHarness.create('/');

    expect(harness.routeNativeElement?.textContent).toContain('Developed by César Henrique Alves Oncala');
  });

  it('redirects unknown routes to the home page', async () => {
    const harness = await RouterTestingHarness.create('/does-not-exist');

    expect(harness.routeNativeElement?.querySelector('h1')).not.toBeNull();
  });

  it('lazy loads the Pokédex page', async () => {
    const route = routes.find(({ path }) => path === 'pokemons');
    const page = await route?.loadComponent?.();

    expect(page).toBeDefined();
  });

  it('wires HttpClient and the PokedexPreset dark theme', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: appConfig.providers });

    expect(TestBed.inject(HttpClient)).toBeInstanceOf(HttpClient);
    expect(TestBed.inject(PrimeNG).theme()).toEqual(
      expect.objectContaining({
        preset: PokedexPreset,
        options: expect.objectContaining({ darkModeSelector: '.app-dark' }),
      }),
    );
  });
});
