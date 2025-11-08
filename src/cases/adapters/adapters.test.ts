import { describe, test, expect, beforeAll, afterAll } from 'vitest';
import { SyntroJS } from 'syntrojs';
import { registerAdaptersDemo } from './app';

describe('Adapters Example', () => {
  let app: SyntroJS;
  let baseUrl: string;

  beforeAll(async () => {
    app = new SyntroJS();
    registerAdaptersDemo(app);
    baseUrl = await app.listen(0);
  });

  afterAll(async () => {
    await app.close();
  });

  test('should use status code from route config', async () => {
    const response = await fetch(`${baseUrl}/ad/headers`);
    
    // Status from route config is respected
    expect(response.status).toBe(201);
    
    // Handler returns body data
    const data = await response.json();
    expect(data).toEqual({
      ok: true,
      message: 'Created successfully',
    });
  });

  test('defaults to 200 and no custom headers', async () => {
    const response = await fetch(`${baseUrl}/ad/default`);
    expect(response.status).toBe(200);
    
    const data = await response.json();
    expect(data).toEqual({ ok: true });
    
    expect(response.headers.get('x-test')).toBeNull();
  });
});


