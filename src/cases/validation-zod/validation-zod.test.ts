import { describe, expect, test, beforeAll, afterAll } from 'vitest';
import { SyntroJS } from 'syntrojs';
import { registerValidationZod } from './app';

describe('Validation Zod Example', () => {
  let app: SyntroJS;
  let baseUrl: string;

  beforeAll(async () => {
    app = new SyntroJS();
    registerValidationZod(app);
    baseUrl = await app.listen(0);
  });

  afterAll(async () => {
    await app.close();
  });

  test('returns 201 for valid email and 422 for invalid', async () => {
    // Valid email
    const okResponse = await fetch(`${baseUrl}/zod-users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'valid@example.com' }),
    });
    expect(okResponse.status).toBe(201);
    const okData = await okResponse.json() as any;
    expect(okData.ok).toBe(true);
    expect(okData.email).toBe('valid@example.com');

    // Invalid email
    const badResponse = await fetch(`${baseUrl}/zod-users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'invalid-email' }),
    });
    expect(badResponse.status).toBe(422);
    const badData = await badResponse.json();
    expect(badData).toHaveProperty('detail');
  });
});


