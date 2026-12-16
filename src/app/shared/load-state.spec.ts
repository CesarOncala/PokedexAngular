import { Subject, of, throwError, toArray } from 'rxjs';

import { type LoadState, toLoadState } from './load-state';

describe('toLoadState', () => {
  it('emits loading and then the loaded value', () => {
    const states: LoadState<number>[] = [];

    of(42)
      .pipe(toLoadState())
      .subscribe((state) => states.push(state));

    expect(states).toEqual([{ status: 'loading' }, { status: 'loaded', value: 42 }]);
  });

  it('turns errors into an error state instead of erroring', () => {
    const error = new Error('boom');
    let result: LoadState<number>[] = [];

    throwError(() => error)
      .pipe(toLoadState<number>(), toArray())
      .subscribe({ next: (states) => (result = states), error: () => expect.fail('should not error') });

    expect(result).toEqual([{ status: 'loading' }, { status: 'error', error }]);
  });

  it('stays in loading until the source emits', () => {
    const source = new Subject<string>();
    const states: LoadState<string>[] = [];
    source.pipe(toLoadState()).subscribe((state) => states.push(state));

    expect(states).toEqual([{ status: 'loading' }]);

    source.next('done');
    expect(states.at(-1)).toEqual({ status: 'loaded', value: 'done' });
  });
});
