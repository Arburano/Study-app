// Web Crypto є і в браузері/WebView, і в Node ≥ 19. Оголошуємо мінімум, щоб core не тягнув DOM-типи.
declare const crypto: { getRandomValues<T extends ArrayBufferView>(array: T): T };

// WHATWG URL — глобальний і в браузері, і в Node. Мінімум, потрібний core.
declare class URL {
  constructor(input: string, base?: string);
  readonly href: string;
  readonly protocol: string;
  readonly hostname: string;
  readonly pathname: string;
  readonly searchParams: { get(name: string): string | null };
}
