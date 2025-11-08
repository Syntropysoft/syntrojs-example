import { describe, test, expect, beforeAll, afterAll } from 'vitest';
import { SyntroJS } from 'syntrojs';
import { registerValidationParamsQuery } from './app';

describe('Validation Params & Query', () => {
  let app: SyntroJS;
  let baseUrl: string;

  beforeAll(async () => {
    app = new SyntroJS();
    registerValidationParamsQuery(app);
    baseUrl = await app.listen(0);
  });

  afterAll(async () => {
    await app.close();
  });

  test('params: valid id returns 200, invalid id returns 422', async () => {
    // Valid param
    const okResponse = await fetch(`${baseUrl}/vpq/users/123`);
    expect(okResponse.status).toBe(200);
    const okData = await okResponse.json() as any;
    expect(okData.id).toBe(123);

    // Invalid param (not a number)
    const badResponse = await fetch(`${baseUrl}/vpq/users/abc`);
    expect(badResponse.status).toBe(422);
  });

  test('query: valid q returns 200, missing q returns 422', async () => {
    // Valid query
    const okResponse = await fetch(`${baseUrl}/vpq/search?q=hello&limit=5`);
    expect(okResponse.status).toBe(200);
    const okData = await okResponse.json() as any;
    expect(okData.q).toBe('hello');
    expect(okData.limit).toBe(5);

    // Missing required query param 'q'
    const badResponse = await fetch(`${baseUrl}/vpq/search?limit=5`);
    expect(badResponse.status).toBe(422);
  });
});


