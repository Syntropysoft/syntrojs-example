import { describe, expect, test, beforeEach, afterEach } from 'vitest';
import { TinyTest } from 'syntrojs/testing';
import { RouteRegistry } from 'syntrojs';
import { registerValidationZod } from './app';

describe('Validation Zod Example', () => {
  beforeEach(() => {
    RouteRegistry.clear();
  });

  afterEach(() => {
    RouteRegistry.clear();
  });

  test('returns 201 for valid email and 422 for invalid', async () => {
    const api = new TinyTest();
    registerValidationZod(api);

    const ok = await api.expectSuccess('POST', '/zod-users', {
      body: { email: 'valid@example.com' },
    });
    expect(ok.status).toBe(201);
    expect((ok.data as any).ok).toBe(true);

    const bad = await api.expectError('POST', '/zod-users', 422, {
      body: { email: 'invalid-email' },
    });
    expect(bad.status).toBe(422);

    await api.close();
  });
});


