import { TestBed } from '@angular/core/testing';

import { Home } from './home';

describe('Home', () => {
  it('credits the author', () => {
    const fixture = TestBed.createComponent(Home);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('h1')?.textContent).toBe('Developed by César Henrique Alves Oncala');
    expect(element.querySelector('p')?.textContent).toContain('PrimeNG');
  });
});
