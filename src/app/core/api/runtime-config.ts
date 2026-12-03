/**
 * Deployment-time settings, read from `/config.json` before the app starts (ADR-050). The same build can therefore run
 * behind any host: the Docker image's nginx generates the file from environment variables, and on AWS the CDK stack
 * writes it to the site bucket. It holds no secrets.
 */
export interface RuntimeConfig {
  /** Base URL of the DocuLens API: `/api/v1` (same origin, the default) or an absolute `https://…/api/v1`. */
  readonly apiBaseUrl: string;
}

export const DEFAULT_RUNTIME_CONFIG: RuntimeConfig = { apiBaseUrl: '/api/v1' };

/**
 * Accepts a same-origin path (`/…`) or an absolute http(s) URL without credentials, query or fragment. Anything else
 * falls back to the default, so a broken file can never point the app at an unexpected place.
 */
export function parseRuntimeConfig(raw: unknown): RuntimeConfig {
  const value = (raw as { apiBaseUrl?: unknown } | null)?.apiBaseUrl;
  if (typeof value !== 'string') {
    return DEFAULT_RUNTIME_CONFIG;
  }
  const trimmed = value.trim().replace(/\/+$/, '');
  if (/^\/(?!\/)[A-Za-z0-9._~\-/]*$/.test(trimmed)) {
    return { apiBaseUrl: trimmed };
  }
  try {
    const url = new URL(trimmed);
    const safe =
      (url.protocol === 'https:' || url.protocol === 'http:') &&
      !url.username &&
      !url.password &&
      !url.search &&
      !url.hash;
    return safe
      ? { apiBaseUrl: `${url.origin}${url.pathname.replace(/\/+$/, '')}` }
      : DEFAULT_RUNTIME_CONFIG;
  } catch {
    return DEFAULT_RUNTIME_CONFIG;
  }
}

/** Loads `/config.json`; a missing or unreadable file means the default (same-origin API). */
export async function loadRuntimeConfig(fetchFn: typeof fetch = fetch): Promise<RuntimeConfig> {
  try {
    const response = await fetchFn('/config.json', { cache: 'no-store' });
    return response.ok ? parseRuntimeConfig(await response.json()) : DEFAULT_RUNTIME_CONFIG;
  } catch {
    return DEFAULT_RUNTIME_CONFIG;
  }
}
