import { describe, test, expect, beforeEach, afterEach } from 'vitest';
import { TinyTest } from 'syntrojs/testing';
import { RouteRegistry } from 'syntrojs';
import { registerValidationParamsQuery } from './app';

describe('Validation Params & Query', () => {
  beforeEach(() => RouteRegistry.clear());
  afterEach(() => RouteRegistry.clear());

  test('params: valid id returns 200, invalid id returns 422', async () => {
    const api = new TinyTest();
    registerValidationParamsQuery(api);

    const ok = await api.expectSuccess('GET', '/vpq/users/123');
    expect(ok.status).toBe(200);

    const bad = await api.expectError('GET', '/vpq/users/abc', 422);
    expect(bad.status).toBe(422);

    await api.close();
  });

  test('query: valid q returns 200, missing q returns 422', async () => {
    const api = new TinyTest();
    registerValidationParamsQuery(api);

    const ok = await api.expectSuccess('GET', '/vpq/search', { query: { q: 'hello', limit: 5 } });
    expect(ok.status).toBe(200);

    const bad = await api.expectError('GET', '/vpq/search', 422, { query: { limit: 5 } });
    expect(bad.status).toBe(422);

    await api.close();
  });
});


