import { z } from 'zod';
import { SyntroJS } from 'syntrojs';

export function registerValidationZod(app: SyntroJS): void {
  app.post('/zod-users', {
    body: z.object({
      email: z.string().email(),
    }),
    status: 201,
    handler: ({ body }: { body: { email: string } }) => ({ ok: true, ...body }),
  });
}


