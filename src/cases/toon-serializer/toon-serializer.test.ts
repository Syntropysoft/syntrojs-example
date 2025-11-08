/**
 * TOON Serializer - Integration Tests
 * 
 * Demonstrates automatic bandwidth optimization using standard Vitest + fetch
 */

import { describe, test, expect, beforeAll, afterAll } from 'vitest';
import { createTOONApp } from './app';
import type { SyntroJS } from 'syntrojs';

describe('TOON Serializer - Content Negotiation', () => {
  let app: SyntroJS;
  let baseUrl: string;

  beforeAll(async () => {
    app = createTOONApp();
    const server = await app.listen(0); // Random port
    baseUrl = server;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Automatic Format Detection', () => {
    test('returns JSON by default (no Accept header)', async () => {
      const response = await fetch(`${baseUrl}/users`);
      
      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toContain('application/json');
      
      const data = await response.json() as any;
      expect(data.users).toHaveLength(3);
      expect(data.users[0].name).toBe('Alice');
    });

    test('returns TOON when Accept: application/toon', async () => {
      const response = await fetch(`${baseUrl}/users`, {
        headers: { Accept: 'application/toon' },
      });
      
      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toBe('application/toon');
      
      const text = await response.text();
      // TOON format should contain the data
      expect(text).toContain('users');
      expect(text).toContain('Alice');
      expect(text).toContain('Bob');
    });
  });

  describe('Bandwidth Optimization', () => {
    test('TOON is smaller than JSON for arrays', async () => {
      // Get JSON response
      const jsonResponse = await fetch(`${baseUrl}/products`);
      const jsonText = await jsonResponse.text();

      // Get TOON response
      const toonResponse = await fetch(`${baseUrl}/products`, {
        headers: { Accept: 'application/toon' },
      });
      const toonText = await toonResponse.text();

      // TOON should be smaller
      expect(toonText.length).toBeLessThan(jsonText.length);
      
      // Calculate reduction
      const reduction = ((1 - toonText.length / jsonText.length) * 100).toFixed(1);
      console.log(`\n📊 Bandwidth Optimization:`);
      console.log(`   JSON: ${jsonText.length} bytes`);
      console.log(`   TOON: ${toonText.length} bytes`);
      console.log(`   Saved: ${reduction}%\n`);
    });
  });

  describe('Single Object Responses', () => {
    test('handles single object correctly', async () => {
      const response = await fetch(`${baseUrl}/users/1`, {
        headers: { Accept: 'application/toon' },
      });
      
      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toBe('application/toon');
      
      const text = await response.text();
      expect(text).toContain('Alice');
      expect(text).toContain('alice@example.com');
    });
  });

  describe('Fallback to JSON', () => {
    test('falls back to JSON when TOON not requested', async () => {
      const response = await fetch(`${baseUrl}/users`, {
        headers: { Accept: 'application/json' },
      });
      
      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toContain('application/json');
      
      const data = await response.json() as any;
      expect(data.users).toBeDefined();
      expect(data.users).toHaveLength(3);
    });
  });

  describe('Mixed Accept Headers', () => {
    test('prefers TOON when listed first', async () => {
      const response = await fetch(`${baseUrl}/users`, {
        headers: { Accept: 'application/toon, application/json' },
      });
      
      expect(response.headers.get('content-type')).toBe('application/toon');
    });

    test('falls back to JSON when TOON not in Accept', async () => {
      const response = await fetch(`${baseUrl}/users`, {
        headers: { Accept: 'text/html, application/json' },
      });
      
      expect(response.headers.get('content-type')).toContain('application/json');
    });
  });
});

