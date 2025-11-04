import { describe, test, expect, beforeEach, afterEach } from 'vitest';
import { TinyTest } from 'syntrojs/testing';
import { RouteRegistry } from 'syntrojs';
import { registerAdaptersDemo } from './app';

describe('Adapters Example', () => {
  beforeEach(() => RouteRegistry.clear());
  afterEach(() => RouteRegistry.clear());

  test('propagates headers and status from handler', async () => {
    const api = new TinyTest();
    registerAdaptersDemo(api);

    const res = await api.request('GET', '/ad/headers');
    expect(res.status).toBe(201);
    const headers = res.headers || {};
    const xTest = headers['X-Test'] || headers['x-test'];
    const xAdapter = headers['X-Adapter'] || headers['x-adapter'];
    expect(xTest).toBe('1');
    expect(xAdapter).toBe('fastify');

    await api.close();
  });

  test('defaults to 200 and no custom headers', async () => {
    const api = new TinyTest();
    registerAdaptersDemo(api);

    const res = await api.request('GET', '/ad/default');
    expect(res.status).toBe(200);
    const headers = res.headers || {};
    expect(headers['X-Test'] || headers['x-test']).toBeUndefined();

    await api.close();
  });
});


