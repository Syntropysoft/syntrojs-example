/**
 * Advanced Features Test App
 * Dependency Injection + Background Tasks
 */

import { SyntroJS, inject } from 'syntrojs';
import { z } from 'zod';

export function createAdvancedApp() {
  const app = new SyntroJS({
    title: 'Advanced Test',
    version: '1.0.0',
    docs: false,
  });

  // Singleton dependency (shared across requests)
  const configService = inject(() => ({
    appName: 'Test App',
    version: '1.0.0',
  }), { scope: 'singleton' });

  // Request-scoped dependency (new per request)
  const requestService = inject((ctx) => ({
    requestId: ctx.correlationId,
    timestamp: ctx.timestamp,
  }), { scope: 'request' });

  // Test dependency injection
  app.get('/di/singleton', {
    dependencies: { config: configService },
    handler: ({ dependencies }) => dependencies.config,
  });

  app.get('/di/request', {
    dependencies: { request: requestService },
    handler: ({ dependencies }) => dependencies.request,
  });

  // Test background tasks
  const tasks: string[] = [];
  
  app.post('/background/task', {
    body: z.object({ message: z.string() }),
    handler: ({ body, background }) => {
      // Fire background task (non-blocking)
      background.addTask(async () => {
        await new Promise(resolve => setTimeout(resolve, 50));
        tasks.push(body.message);
      });

      return { queued: true, message: body.message };
    },
  });

  app.get('/background/tasks', {
    handler: () => ({ tasks }),
  });

  return app;
}

