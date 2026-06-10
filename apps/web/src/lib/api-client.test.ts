import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiFetch, ApiError, setToken } from './api-client';

describe('api-client', () => {
  afterEach(() => {
    setToken(null);
    vi.restoreAllMocks();
  });

  it('injects Authorization header when token is set', async () => {
    setToken('test-jwt');
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ok: true }),
    });
    vi.stubGlobal('fetch', fetchMock);

    await apiFetch('/auth/me');

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const headers = init.headers as Headers;
    expect(headers.get('Authorization')).toBe('Bearer test-jwt');
  });

  it('throws ApiError on failed response', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
        statusText: 'Not Found',
        json: async () => ({ message: 'No encontrado' }),
      }),
    );

    await expect(apiFetch('/missing')).rejects.toBeInstanceOf(ApiError);
  });
});
