import { type Observable, type OperatorFunction, catchError, map, of, startWith } from 'rxjs';

/** Discriminated union describing an async value, so templates can render every state explicitly. */
export type LoadState<T> =
  | { readonly status: 'loading' }
  | { readonly status: 'loaded'; readonly value: T }
  | { readonly status: 'error'; readonly error: unknown };

export const LOADING: LoadState<never> = { status: 'loading' };

/** Maps a source into `loading` → `loaded` | `error` states. Never errors itself. */
export function toLoadState<T>(): OperatorFunction<T, LoadState<T>> {
  return (source: Observable<T>) =>
    source.pipe(
      map((value): LoadState<T> => ({ status: 'loaded', value })),
      catchError((error: unknown) => of<LoadState<T>>({ status: 'error', error })),
      startWith<LoadState<T>>(LOADING),
    );
}
