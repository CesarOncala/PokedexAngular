import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { Navbar } from './navbar';

@Component({ template: '', changeDetection: ChangeDetectionStrategy.OnPush })
class Blank {}

describe('Navbar', () => {
  async function renderAt(url: string): Promise<HTMLElement> {
    TestBed.configureTestingModule({
      imports: [Navbar],
      providers: [
        provideRouter([
          { path: '', component: Blank },
          { path: 'pokemons', component: Blank },
        ]),
      ],
    });
    await TestBed.inject(Router).navigateByUrl(url);
    const fixture = TestBed.createComponent(Navbar);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  const activeTab = (element: HTMLElement): string =>
    element.querySelector('p-tab[aria-selected="true"]')?.textContent.trim() ?? '';

  it('renders the Home and Pokedex tabs', async () => {
    const element = await renderAt('/');

    expect(Array.from(element.querySelectorAll('p-tab'), (tab) => tab.textContent.trim())).toEqual(['Home', 'Pokedex']);
    expect(element.querySelector('p-tab i.pi-home')).not.toBeNull();
  });

  it('highlights Home on the root route', async () => {
    expect(activeTab(await renderAt('/'))).toBe('Home');
  });

  it('highlights Pokedex on a deep link to /pokemons', async () => {
    expect(activeTab(await renderAt('/pokemons?page=2'))).toBe('Pokedex');
  });

  it('highlights the tab of the browser URL before the first navigation completes', async () => {
    TestBed.configureTestingModule({
      imports: [Navbar],
      providers: [provideRouter([{ path: 'pokemons', component: Blank }])],
    });
    TestBed.inject(Location).go('/pokemons');

    const fixture = TestBed.createComponent(Navbar);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(activeTab(fixture.nativeElement as HTMLElement)).toBe('Pokedex');
  });

  it('navigates when a tab is clicked', async () => {
    const element = await renderAt('/');
    const router = TestBed.inject(Router);

    element.querySelectorAll<HTMLElement>('p-tab')[1]?.click();
    await new Promise((resolve) => setTimeout(resolve));

    expect(router.url).toBe('/pokemons');
  });
});
