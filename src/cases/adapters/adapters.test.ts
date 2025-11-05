import { describe, test, expect, beforeEach, afterEach } from 'vitest';
import { TinyTest } from 'syntrojs/testing';
import { RouteRegistry } from 'syntrojs';
import { registerAdaptersDemo } from './app';

describe('Adapters Example', () => {
  beforeEach(() => RouteRegistry.clear());
  afterEach(() => RouteRegistry.clear());

  test('should use status code from route config', async () => {
    const api = new TinyTest();
    registerAdaptersDemo(api);

    const res = await api.request('GET', '/ad/headers');
    
    // Status from route config is respected
    expect(res.status).toBe(201);
    
    // Handler returns body data
    expect(res.data).toEqual({
      ok: true,
      message: 'Created successfully',
    });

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


