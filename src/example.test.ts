/**
 * Example Tests with Vitest
 * Demonstrates testing patterns with SyntroJS using standard Vitest + fetch
 */

import { inject, NotFoundException, SyntroJS } from 'syntrojs';
import { describe, expect, test, beforeAll, afterAll } from 'vitest';
import { z } from 'zod';

describe('SyntroJS Testing Examples', () => {
  let app: SyntroJS;
  let baseUrl: string;

  beforeAll(async () => {
    app = new SyntroJS();

    // Mock DB for CRUD tests
    const db = new Map<number, any>();
    let nextId = 1;

    const getDb = () => ({
      create: (data: any) => {
        const user = { id: nextId++, ...data };
        db.set(user.id, user);
        return user;
      },
      findById: (id: number) => db.get(id),
      findAll: () => Array.from(db.values()),
      update: (id: number, data: any) => {
        const user = db.get(id);
        if (!user) return null;
        const updated = { ...user, ...data };
        db.set(id, updated);
        return updated;
      },
      delete: (id: number) => db.delete(id),
    });

    // Singleton config for testing
    let configInstanceCount = 0;
    const getConfig = () => {
      configInstanceCount++;
      return { env: 'test', instanceId: configInstanceCount };
    };

    // Example 1: Basic endpoints
    app.get('/hello', {
      handler: () => ({ message: 'Hello World!' }),
    });

    // Example 2: POST with validation (for basic test and boundary test)
    app.post('/users-create', {
      body: z.object({
        name: z.string().min(3),
        email: z.string().email(),
        age: z.number().min(18).max(120).optional(),
      }),
      status: 201,
      handler: ({ body }) => ({ id: 1, ...body, createdAt: new Date().toISOString() }),
    });

    // Example 3: Validation error test
    app.post('/users-invalid', {
      body: z.object({ email: z.string().email() }),
      handler: ({ body }) => body,
    });

    // Example 4: Dependency Injection
    app.get('/users-list', {
      dependencies: {
        db: inject(getDb, { scope: 'singleton' }),
      },
      handler: ({ dependencies }) => (dependencies.db as any).findAll(),
    });

    // Example 5: Singleton dependency
    app.get('/config', {
      dependencies: {
        config: inject(getConfig, { scope: 'singleton' }),
      },
      handler: ({ dependencies }) => dependencies.config,
    });

    // Example 6: Background tasks
    let emailSent = false;
    app.post('/notify', {
      body: z.object({ email: z.string().email() }),
      handler: ({ body, background }) => {
        background.addTask(
          async () => {
            await new Promise((resolve) => setTimeout(resolve, 50));
            emailSent = true;
          },
          { name: 'send-email' },
        );
        return { status: 'queued', email: body.email };
      },
    });

    // Example 7: CRUD endpoints
    app.post('/users', {
      body: z.object({ name: z.string(), email: z.string().email() }),
      status: 201,
      dependencies: { db: inject(getDb, { scope: 'singleton' }) },
      handler: ({ body, dependencies }) => (dependencies.db as any).create(body),
    });

    app.get('/users/:id', {
      params: z.object({ id: z.coerce.number() }),
      dependencies: { db: inject(getDb, { scope: 'singleton' }) },
      handler: ({ params, dependencies }) => {
        const user = (dependencies.db as any).findById(params.id);
        if (!user) throw new NotFoundException();
        return user;
      },
    });

    app.put('/users/:id', {
      params: z.object({ id: z.coerce.number() }),
      body: z.object({ name: z.string().optional(), email: z.string().email().optional() }),
      dependencies: { db: inject(getDb, { scope: 'singleton' }) },
      handler: ({ params, body, dependencies }) => {
        const user = (dependencies.db as any).update(params.id, body);
        if (!user) throw new NotFoundException();
        return user;
      },
    });

    app.delete('/users/:id', {
      params: z.object({ id: z.coerce.number() }),
      dependencies: { db: inject(getDb, { scope: 'singleton' }) },
      handler: ({ params, dependencies }) => {
        const deleted = (dependencies.db as any).delete(params.id);
        if (!deleted) throw new NotFoundException();
        return { deleted: true };
      },
    });

    baseUrl = await app.listen(0);
  });

  afterAll(async () => {
    await app.close();
  });

  test('simple GET endpoint', async () => {
    const response = await fetch(`${baseUrl}/hello`);
    
    expect(response.status).toBe(200);
    const data = await response.json() as any;
    expect(data.message).toBe('Hello World!');
  });

  test('POST with validation', async () => {
    const response = await fetch(`${baseUrl}/users-create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Gaby', email: 'gaby@example.com' }),
    });

    expect(response.status).toBe(201);
    const data = await response.json() as any;
    expect(data.id).toBe(1);
    expect(data.name).toBe('Gaby');
  });

  test('validation error', async () => {
    const response = await fetch(`${baseUrl}/users-invalid`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'invalid-email' }),
    });

    expect(response.status).toBe(422);
    const data = await response.json() as any;
    expect(data).toHaveProperty('detail');
  });

  test('validates age boundaries', async () => {
    // Below minimum
    const tooYoung = await fetch(`${baseUrl}/users-create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Minor', email: 'minor@test.com', age: 17 }),
    });
    expect(tooYoung.status).toBe(422);

    // At minimum
    const atMin = await fetch(`${baseUrl}/users-create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Adult', email: 'adult@test.com', age: 18 }),
    });
    expect(atMin.status).toBe(201);

    // Above maximum
    const tooOld = await fetch(`${baseUrl}/users-create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'TooOld', email: 'old@test.com', age: 121 }),
    });
    expect(tooOld.status).toBe(422);

    // At maximum
    const atMax = await fetch(`${baseUrl}/users-create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Senior', email: 'senior@test.com', age: 120 }),
    });
    expect(atMax.status).toBe(201);
  });

  test('response matches expected schema', async () => {
    const response = await fetch(`${baseUrl}/users-create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Gaby', email: 'gaby@example.com' }),
    });

    expect(response.status).toBe(201);
    const data = await response.json() as any;
    
    // Validate response structure
    expect(data).toHaveProperty('id');
    expect(data).toHaveProperty('name');
    expect(data).toHaveProperty('email');
    expect(data).toHaveProperty('createdAt');
    expect(typeof data.id).toBe('number');
    expect(typeof data.name).toBe('string');
    expect(data.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  });

  test('singleton dependency is reused', async () => {
    // First request
    const response1 = await fetch(`${baseUrl}/config`);
    const data1 = await response1.json() as any;

    // Second request
    const response2 = await fetch(`${baseUrl}/config`);
    const data2 = await response2.json() as any;

    // Both should return the same instance
    expect(data1.instanceId).toBe(1);
    expect(data2.instanceId).toBe(1); // Same singleton
  });

  test('executes background task without blocking', async () => {
    const startTime = Date.now();

    const response = await fetch(`${baseUrl}/notify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'gaby@example.com' }),
    });

    const responseTime = Date.now() - startTime;
    const data = await response.json() as any;

    // Response should be fast (not waiting for background task)
    expect(responseTime).toBeLessThan(50);
    expect(data.status).toBe('queued');
  });

  test('full CRUD lifecycle', async () => {
    // 1. Create user
    const createResponse = await fetch(`${baseUrl}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Gaby', email: 'gaby@example.com' }),
    });
    expect(createResponse.status).toBe(201);
    const createData = await createResponse.json() as any;
    const userId = createData.id;

    // 2. Read user
    const readResponse = await fetch(`${baseUrl}/users/${userId}`);
    expect(readResponse.status).toBe(200);
    const readData = await readResponse.json() as any;
    expect(readData.name).toBe('Gaby');

    // 3. Update user
    const updateResponse = await fetch(`${baseUrl}/users/${userId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Gabriel' }),
    });
    expect(updateResponse.status).toBe(200);
    const updateData = await updateResponse.json() as any;
    expect(updateData.name).toBe('Gabriel');

    // 4. Delete user
    const deleteResponse = await fetch(`${baseUrl}/users/${userId}`, {
      method: 'DELETE',
    });
    expect(deleteResponse.status).toBe(200);
    const deleteData = await deleteResponse.json() as any;
    expect(deleteData.deleted).toBe(true);

    // 5. Verify deleted
    const verifyResponse = await fetch(`${baseUrl}/users/${userId}`);
    expect(verifyResponse.status).toBe(404);
  });
});
