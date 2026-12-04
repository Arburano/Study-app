// Web Crypto є і в браузері/WebView, і в Node ≥ 19. Оголошуємо мінімум, щоб core не тягнув DOM-типи.
declare const crypto: { getRandomValues<T extends ArrayBufferView>(array: T): T };
