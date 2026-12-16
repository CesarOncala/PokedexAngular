import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { Navbar } from './layout/navbar/navbar';

@Component({
  selector: 'app-root',
  template: `
    <app-navbar />
    <router-outlet />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Navbar, RouterOutlet],
})
export class App {}
