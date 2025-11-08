/**
 * HTTP Redirects - Integration Tests
 * 
 * Tests redirect functionality using standard Vitest + fetch with { redirect: 'manual' }
 */

import { describe, test, expect, beforeAll, afterAll } from 'vitest';
import { createRedirectsApp } from './app';
import type { SyntroJS } from 'syntrojs';

describe('Redirects Example', () => {
  let app: SyntroJS;
  let baseUrl: string;

  beforeAll(async () => {
    app = createRedirectsApp();
    baseUrl = await app.listen(0);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Basic Redirects', () => {
    test('temporary redirect (302)', async () => {
      const response = await fetch(`${baseUrl}/old-page`, { redirect: 'manual' });
      
      expect(response.status).toBe(302);
      expect(response.headers.get('location')).toBe('/new-page');
    });

    test('permanent redirect (301)', async () => {
      const response = await fetch(`${baseUrl}/legacy/users`, { redirect: 'manual' });
      
      expect(response.status).toBe(301);
      expect(response.headers.get('location')).toBe('/api/v2/users');
    });
  });

  describe('All Redirect Status Codes', () => {
    test('301 - Moved Permanently', async () => {
      const response = await fetch(`${baseUrl}/api/v1/products`, { redirect: 'manual' });
      
      expect(response.status).toBe(301);
      expect(response.headers.get('location')).toBe('/api/v2/products');
    });

    test('302 - Found (temporary)', async () => {
      const response = await fetch(`${baseUrl}/old-page`, { redirect: 'manual' });
      
      expect(response.status).toBe(302);
    });

    test('303 - See Other (POST → GET)', async () => {
      const response = await fetch(`${baseUrl}/submit-form`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'John', email: 'john@example.com' }),
        redirect: 'manual',
      });
      
      expect(response.status).toBe(303);
      expect(response.headers.get('location')).toContain('/success');
    });

    test('307 - Temporary (preserves method)', async () => {
      const response = await fetch(`${baseUrl}/api/temp-endpoint`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
        redirect: 'manual',
      });
      
      expect(response.status).toBe(307);
      expect(response.headers.get('location')).toBe('/api/new-endpoint');
    });

    test('308 - Permanent (preserves method)', async () => {
      const response = await fetch(`${baseUrl}/api/old-resource`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
        redirect: 'manual',
      });
      
      expect(response.status).toBe(308);
      expect(response.headers.get('location')).toBe('/api/v2/resource');
    });
  });

  describe('Property Testing', () => {
    test('all redirects have Location header', async () => {
      const redirectConfigs = [
        { url: '/old-page', code: 302, location: '/new-page' },
        { url: '/legacy/users', code: 301, location: '/api/v2/users' },
        { url: '/Products', code: 301, location: '/products' },
      ];

      for (const { url, code, location } of redirectConfigs) {
        const response = await fetch(`${baseUrl}${url}`, { redirect: 'manual' });
        
        expect(response.status).toBeGreaterThanOrEqual(300);
        expect(response.status).toBeLessThan(400);
        expect(response.headers.get('location')).toBeDefined();
        expect(response.headers.get('location')).toBe(location);
      }
    });
  });

  describe('Authentication Redirects', () => {
    test('redirect to login when not authenticated', async () => {
      const response = await fetch(`${baseUrl}/admin`, { redirect: 'manual' });
      
      expect(response.status).toBe(302);
      expect(response.headers.get('location')).toBe('/login');
    });

    test('allow access with valid token', async () => {
      const response = await fetch(`${baseUrl}/admin?token=valid-token`);
      
      expect(response.status).toBe(200);
      const data = await response.json() as any;
      expect(data.message).toContain('Welcome');
    });
  });

  describe('External & OAuth Redirects', () => {
    test('redirect to external documentation', async () => {
      const response = await fetch(`${baseUrl}/docs/external`, { redirect: 'manual' });
      
      expect(response.status).toBe(302);
      expect(response.headers.get('location')).toBe('https://docs.example.com/guide');
    });

    test('OAuth redirect flow', async () => {
      const response = await fetch(`${baseUrl}/auth/google`, { redirect: 'manual' });
      
      expect(response.status).toBe(302);
      expect(response.headers.get('location')).toContain('accounts.google.com');
      expect(response.headers.get('location')).toContain('oauth2');
    });
  });

  describe('Conditional Redirects', () => {
    test('admin role redirects to admin dashboard', async () => {
      const response = await fetch(`${baseUrl}/dashboard?role=admin`, { redirect: 'manual' });
      
      expect(response.status).toBe(302);
      expect(response.headers.get('location')).toBe('/admin/dashboard');
    });

    test('guest or unknown role redirects to login', async () => {
      const guestResponse = await fetch(`${baseUrl}/dashboard?role=guest`, { redirect: 'manual' });
      const unknownResponse = await fetch(`${baseUrl}/dashboard`, { redirect: 'manual' });
      
      expect(guestResponse.status).toBe(302);
      expect(guestResponse.headers.get('location')).toBe('/login');
      expect(unknownResponse.status).toBe(302);
      expect(unknownResponse.headers.get('location')).toBe('/login');
    });
  });

  describe('URL Normalization (SEO)', () => {
    test('normalize uppercase URLs to lowercase', async () => {
      const productsResponse = await fetch(`${baseUrl}/Products`, { redirect: 'manual' });
      const usersResponse = await fetch(`${baseUrl}/USERS`, { redirect: 'manual' });
      
      expect(productsResponse.status).toBe(301);
      expect(productsResponse.headers.get('location')).toBe('/products');
      expect(usersResponse.status).toBe(301);
      expect(usersResponse.headers.get('location')).toBe('/users');
    });

    test('short URL patterns', async () => {
      const response = await fetch(`${baseUrl}/u/john`, { redirect: 'manual' });
      
      expect(response.status).toBe(301);
      expect(response.headers.get('location')).toBe('/users/john');
    });
  });

  describe('Real-World Scenarios', () => {
    test('API versioning redirect', async () => {
      const response = await fetch(`${baseUrl}/api/v1/products`, { redirect: 'manual' });
      
      expect(response.status).toBe(301);
      expect(response.headers.get('location')).toBe('/api/v2/products');
    });

    test('API v2 returns actual data', async () => {
      const response = await fetch(`${baseUrl}/api/v2/products`);
      
      expect(response.status).toBe(200);
      const data = await response.json() as any;
      expect(data.products).toHaveLength(2);
      expect(data.products[0]).toHaveProperty('name');
    });

    test('maintenance mode disabled returns operational status', async () => {
      const response = await fetch(`${baseUrl}/app`);
      
      expect(response.status).toBe(200);
      const data = await response.json() as any;
      expect(data.status).toBe('operational');
    });
  });
});
