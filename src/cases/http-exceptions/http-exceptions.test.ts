import { describe, test, expect, beforeAll, afterAll } from 'vitest';
import { SyntroJS } from 'syntrojs';
import { registerHttpExceptions } from './app';

describe('HTTP Exceptions Example', () => {
  let app: SyntroJS;
  let baseUrl: string;

  beforeAll(async () => {
    app = new SyntroJS();
    registerHttpExceptions(app);
    baseUrl = await app.listen(0);
  });

  afterAll(async () => {
    await app.close();
  });

  test('maps standard exceptions to proper status codes', async () => {
    // Not Found - 404
    const nf = await fetch(`${baseUrl}/ex/not-found`);
    expect(nf.status).toBe(404);

    // Unauthorized - 401
    const una = await fetch(`${baseUrl}/ex/unauthorized`);
    expect(una.status).toBe(401);

    // Forbidden - 403
    const forb = await fetch(`${baseUrl}/ex/forbidden`);
    expect(forb.status).toBe(403);

    // Conflict - 409
    const conf = await fetch(`${baseUrl}/ex/conflict`);
    expect(conf.status).toBe(409);

    // Service Unavailable - 503
    const unavail = await fetch(`${baseUrl}/ex/unavailable`);
    expect(unavail.status).toBe(503);

    // Custom Exception - 418
    const custom = await fetch(`${baseUrl}/ex/custom`);
    expect(custom.status).toBe(418);
    expect(custom.headers.get('x-custom')).toBe('yes');
  });
});


