import { z } from 'zod';
import { SyntroJS } from 'syntrojs';
import { TinyTest } from 'syntrojs/testing';

type App = SyntroJS | TinyTest;

export function registerValidationParamsQuery(app: App): void {
  // Params validation
  app.get('/vpq/users/:id', {
    params: z.object({ id: z.coerce.number().int().positive() }),
    handler: ({ params }: { params: { id: number } }) => ({ id: params.id }),
  });

  // Query validation
  app.get('/vpq/search', {
    query: z.object({ q: z.string().min(1), limit: z.coerce.number().int().min(1).max(50).optional() }),
    handler: ({ query }: { query: { q: string; limit?: number } }) => ({ q: query.q, limit: query.limit ?? 10 }),
  });
}


