import { z } from 'zod';
import { SyntroJS } from 'syntrojs';
import { TinyTest } from 'syntrojs/testing';

type App = SyntroJS | TinyTest;

export function registerValidationZod(app: App): void {
  app.post('/zod-users', {
    body: z.object({
      email: z.string().email(),
    }),
    status: 201,
    handler: ({ body }: { body: { email: string } }) => ({ ok: true, ...body }),
  });
}


