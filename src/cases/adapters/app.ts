import { SyntroJS } from 'syntrojs';
import { TinyTest } from 'syntrojs/testing';

type App = SyntroJS | TinyTest;

export function registerAdaptersDemo(app: App): void {
  // Route that sets custom status via config
  // NOTA: Headers se configuran en route config, NO en el return del handler
  app.get('/ad/headers', {
    status: 201,
    handler: () => ({
      ok: true,
      message: 'Created successfully',
    }),
  });

  // Route that returns default status (200) and no custom config
  app.get('/ad/default', {
    handler: () => ({ ok: true }),
  });
}


