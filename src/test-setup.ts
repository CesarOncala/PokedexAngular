/**
 * jsdom does not implement ResizeObserver, which PrimeNG Tabs uses to position its ink bar.
 * A no-op stub is enough: layout is not under test in jsdom.
 */
class ResizeObserverStub implements ResizeObserver {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

if (!('ResizeObserver' in globalThis)) {
  globalThis.ResizeObserver = ResizeObserverStub;
}
