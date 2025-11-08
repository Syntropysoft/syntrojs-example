/**
 * Advanced Features Tests
 * Tests Dependency Injection and Background Tasks
 */

import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { createAdvancedApp } from './app';

describe('Advanced Features Example', () => {
  const app = createAdvancedApp();
  let baseUrl: string;

  beforeAll(async () => {
    baseUrl = await app.listen(0);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Dependency Injection - Singleton', () => {
    test('should inject singleton dependency', async () => {
      const response = await fetch(`${baseUrl}/di/singleton`);
      const data = await response.json() as any;

      expect(response.status).toBe(200);
      expect(data.appName).toBe('Test App');
      expect(data.version).toBe('1.0.0');
    });

    test('should return same instance across requests', async () => {
      const res1 = await fetch(`${baseUrl}/di/singleton`);
      const data1 = await res1.json() as any;

      const res2 = await fetch(`${baseUrl}/di/singleton`);
      const data2 = await res2.json() as any;

      // Singleton returns same values
      expect(data1).toEqual(data2);
    });
  });

  describe('Dependency Injection - Request Scoped', () => {
    test('should inject request-scoped dependency', async () => {
      const response = await fetch(`${baseUrl}/di/request`);
      const data = await response.json() as any;

      expect(response.status).toBe(200);
      expect(data.requestId).toBeDefined();
      expect(data.timestamp).toBeDefined();
    });

    test('should create new instance per request', async () => {
      const res1 = await fetch(`${baseUrl}/di/request`);
      const data1 = await res1.json() as any;

      const res2 = await fetch(`${baseUrl}/di/request`);
      const data2 = await res2.json() as any;

      // Different request IDs (different instances)
      expect(data1.requestId).not.toBe(data2.requestId);
    });
  });

  describe('Background Tasks', () => {
    test('should queue background task without blocking response', async () => {
      const startTime = Date.now();
      
      const response = await fetch(`${baseUrl}/background/task`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: 'test task' }),
      });

      const responseTime = Date.now() - startTime;
      const data = await response.json() as any;

      // Response should be immediate (not wait for task)
      expect(responseTime).toBeLessThan(100); // Should be fast
      expect(response.status).toBe(200);
      expect(data.queued).toBe(true);
      expect(data.message).toBe('test task');
    });

    test('should execute background task asynchronously', async () => {
      // Clear tasks
      await fetch(`${baseUrl}/background/tasks`);

      // Queue task
      await fetch(`${baseUrl}/background/task`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: 'async task' }),
      });

      // Wait for task to complete
      await new Promise(resolve => setTimeout(resolve, 100));

      // Verify task was executed
      const response = await fetch(`${baseUrl}/background/tasks`);
      const data = await response.json() as any;

      expect(data.tasks).toContain('async task');
    });

    test('should handle multiple background tasks', async () => {
      // Queue multiple tasks
      await fetch(`${baseUrl}/background/task`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: 'task 1' }),
      });

      await fetch(`${baseUrl}/background/task`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: 'task 2' }),
      });

      // Wait for tasks
      await new Promise(resolve => setTimeout(resolve, 150));

      // Verify both executed
      const response = await fetch(`${baseUrl}/background/tasks`);
      const data = await response.json() as any;

      expect(data.tasks.length).toBeGreaterThanOrEqual(2);
    });
  });
});

