/**
 * Мережевий виклик передається ззовні: у Tauri — `fetch` з tauri-plugin-http (без CORS,
 * лише дозволені хости), у браузері — звичайний. Пакет не знає про платформу.
 */
export type Fetch = (url: string, init?: { headers?: Record<string, string> }) => Promise<Response>;

export class ServiceError extends Error {
  constructor(
    readonly service: string,
    readonly status: number,
  ) {
    super(`${service}: HTTP ${status}`);
  }
}

export async function getJson(
  fetch: Fetch,
  service: string,
  url: string,
  headers?: Record<string, string>,
) {
  const res = await fetch(url, { headers: { Accept: "application/json", ...headers } });
  if (!res.ok) throw new ServiceError(service, res.status);
  return (await res.json()) as unknown;
}
