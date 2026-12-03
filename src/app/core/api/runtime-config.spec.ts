import { DEFAULT_RUNTIME_CONFIG, loadRuntimeConfig, parseRuntimeConfig } from './runtime-config';

describe('runtime config', () => {
  it('accepts a same-origin path and trims trailing slashes', () => {
    expect(parseRuntimeConfig({ apiBaseUrl: '/api/v1/' })).toEqual({ apiBaseUrl: '/api/v1' });
  });

  it('accepts an absolute https API URL', () => {
    expect(parseRuntimeConfig({ apiBaseUrl: 'https://api.example.com/api/v1/' })).toEqual({
      apiBaseUrl: 'https://api.example.com/api/v1',
    });
  });

  it('falls back to the same-origin default for anything unsafe or malformed', () => {
    for (const value of [
      undefined,
      42,
      '',
      '//evil.example/api',
      'javascript:alert(1)',
      'ftp://example.com/api',
      'https://user:pw@example.com/api',
      'https://example.com/api?x=1',
      'api/v1',
    ]) {
      expect(parseRuntimeConfig({ apiBaseUrl: value })).toEqual(DEFAULT_RUNTIME_CONFIG);
    }
    expect(parseRuntimeConfig(null)).toEqual(DEFAULT_RUNTIME_CONFIG);
  });

  it('loads /config.json without caching and falls back when it is missing or unreachable', async () => {
    const ok = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify({ apiBaseUrl: 'https://api.example.com/api/v1' })),
      );
    await expect(loadRuntimeConfig(ok)).resolves.toEqual({
      apiBaseUrl: 'https://api.example.com/api/v1',
    });
    expect(ok).toHaveBeenCalledWith('/config.json', { cache: 'no-store' });

    const missing = vi.fn().mockResolvedValue(new Response('not found', { status: 404 }));
    await expect(loadRuntimeConfig(missing)).resolves.toEqual(DEFAULT_RUNTIME_CONFIG);

    const offline = vi.fn().mockRejectedValue(new TypeError('network'));
    await expect(loadRuntimeConfig(offline)).resolves.toEqual(DEFAULT_RUNTIME_CONFIG);
  });
});
