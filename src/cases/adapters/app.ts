import { SyntroJS } from 'syntrojs';
import { TinyTest } from 'syntrojs/testing';

type App = SyntroJS | TinyTest;

export function registerAdaptersDemo(app: App): void {
  // Route that sets custom headers and status
  app.get('/ad/headers', {
    status: 201,
    handler: () => ({
      status: 201,
      headers: { 'X-Test': '1', 'X-Adapter': 'fastify' },
      body: { ok: true },
    }),
  });

  // Route that returns default status and no headers
  app.get('/ad/default', {
    handler: () => ({ ok: true }),
  });
}


