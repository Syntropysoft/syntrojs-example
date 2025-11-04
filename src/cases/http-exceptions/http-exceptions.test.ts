import { describe, test, expect, beforeEach, afterEach } from 'vitest';
import { TinyTest } from 'syntrojs/testing';
import { RouteRegistry } from 'syntrojs';
import { registerHttpExceptions } from './app';

describe('HTTP Exceptions Example', () => {
  beforeEach(() => RouteRegistry.clear());
  afterEach(() => RouteRegistry.clear());

  test('maps standard exceptions to proper status codes', async () => {
    const api = new TinyTest();
    registerHttpExceptions(api);

    const nf = await api.expectError('GET', '/ex/not-found', 404);
    expect(nf.status).toBe(404);

    const una = await api.expectError('GET', '/ex/unauthorized', 401);
    expect(una.status).toBe(401);

    const forb = await api.expectError('GET', '/ex/forbidden', 403);
    expect(forb.status).toBe(403);

    const conf = await api.expectError('GET', '/ex/conflict', 409);
    expect(conf.status).toBe(409);

    const unavail = await api.expectError('GET', '/ex/unavailable', 503);
    expect(unavail.status).toBe(503);

    const custom = await api.expectError('GET', '/ex/custom', 418);
    expect(custom.status).toBe(418);
    // Header propagation
    // Using TinyTest expectError returns body+status; for header check, we can add a raw request
    const res = await api.request('GET', '/ex/custom');
    expect(res.status).toBe(418);
    expect(res.headers?.['X-Custom'] || res.headers?.['x-custom']).toBe('yes');

    await api.close();
  });
});


