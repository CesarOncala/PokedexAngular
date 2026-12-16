import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { Tab, TabList, Tabs } from 'primeng/tabs';
import { filter, map } from 'rxjs';

interface NavItem {
  readonly label: string;
  readonly path: string;
  readonly icon?: string;
}

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Tabs, TabList, Tab, RouterLink],
})
export class Navbar {
  private readonly router = inject(Router);
  private readonly location = inject(Location);

  protected readonly items: readonly NavItem[] = [
    { label: 'Home', path: '/', icon: 'pi pi-home' },
    { label: 'Pokedex', path: '/pokemons' },
  ];

  /**
   * The tab matching the current URL is highlighted, including on deep links such as /pokemons.
   * The initial value comes from the browser location because `router.url` is still `/` until the
   * first navigation completes, which would briefly highlight the wrong tab.
   */
  protected readonly activePath = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(({ urlAfterRedirects }) => this.toItemPath(urlAfterRedirects)),
    ),
    { initialValue: this.toItemPath(this.location.path() || '/') },
  );

  private toItemPath(url: string): string {
    const path = url.split(/[?#]/)[0] ?? '/';
    return this.items.find((item) => item.path !== '/' && path.startsWith(item.path))?.path ?? '/';
  }
}
