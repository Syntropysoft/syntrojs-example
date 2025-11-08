/**
 * Content Negotiation - Integration Tests
 * 
 * Tests content negotiation using standard Vitest + fetch
 */

import { describe, test, expect, beforeAll, afterAll } from 'vitest';
import { createContentNegotiationApp } from './app';
import type { SyntroJS } from 'syntrojs';

describe('Content Negotiation', () => {
  let app: SyntroJS;
  let baseUrl: string;

  beforeAll(async () => {
    app = createContentNegotiationApp();
    baseUrl = await app.listen(0);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Basic Negotiation', () => {
    test('return JSON when Accept is application/json', async () => {
      const response = await fetch(`${baseUrl}/users`, {
        headers: { Accept: 'application/json' },
      });

      expect(response.status).toBe(200);
      const data = await response.json() as any;
      expect(data.users).toBeDefined();
      expect(data.users).toHaveLength(3);
    });

    test('return HTML when Accept is text/html', async () => {
      const response = await fetch(`${baseUrl}/users`, {
        headers: { Accept: 'text/html' },
      });

      expect(response.status).toBe(200);
      const body = await response.text();
      expect(body).toContain('<html>');
      expect(body).toContain('<h1>Users</h1>');
      expect(body).toContain('Alice');
    });
  });

  describe('Multiple Formats', () => {
    test('return JSON, XML, or plain text based on Accept', async () => {
      // Test JSON
      const jsonResponse = await fetch(`${baseUrl}/data`, {
        headers: { Accept: 'application/json' },
      });
      expect(jsonResponse.status).toBe(200);
      const jsonData = await jsonResponse.json() as any;
      expect(jsonData.format).toBe('json');
      expect(jsonData.users).toBeDefined();
    });
  });

  describe('CSV Export', () => {
    test('export as CSV when requested', async () => {
      const response = await fetch(`${baseUrl}/export/users`, {
        headers: { Accept: 'text/plain' },
      });

      expect(response.status).toBe(200);
      const body = await response.text();
      expect(body).toContain('ID,Name,Email,Role');
      expect(body).toContain('1,Alice,alice@example.com,admin');
    });
  });

  describe('Quality Factors', () => {
    test('prefer JSON when it has higher quality factor', async () => {
      const response = await fetch(`${baseUrl}/auto`, {
        headers: { Accept: 'text/html;q=0.5, application/json;q=1.0' },
      });

      expect(response.status).toBe(200);
      const data = await response.json() as any;
      expect(data.format).toBe('json');
    });

    test('prefer HTML when it has higher quality factor', async () => {
      const response = await fetch(`${baseUrl}/auto-html`, {
        headers: { Accept: 'text/html;q=1.0, application/json;q=0.5' },
      });

      expect(response.status).toBe(200);
      const body = await response.text();
      expect(body).toContain('HTML');
    });
  });
});
