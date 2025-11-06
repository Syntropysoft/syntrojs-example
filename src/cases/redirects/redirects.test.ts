/**
 * HTTP Redirects - TinyTest Showcase
 * 
 * Traditional (Express/Fastify):
 * ```
 * const server = app.listen(3000);
 * const response = await fetch('http://localhost:3000/old-page', { redirect: 'manual' });
 * expect(response.status).toBe(302);
 * await server.close();
 * ```
 * 
 * TinyTest (SyntroJS):
 * ```
 * api.get('/old-page', { handler: ({ redirect }) => redirect('/new-page') });
 * const response = await api.rawRequest('GET', '/old-page', {}, false);
 * expect(response.status).toBe(302);
 * ```
 * 
 * No server setup, no cleanup, instant testing.
 */

import { describe, test, expect, beforeEach, afterEach } from 'vitest';
import { TinyTest } from 'syntrojs/testing';
import { z } from 'zod';

describe('Redirects Example - TinyTest Showcase', () => {
  let api: TinyTest;

  beforeEach(() => {
    api = new TinyTest();
  });

  afterEach(async () => {
    await api.close();
  });

  describe('Basic Redirects', () => {
    test('temporary redirect (302)', async () => {
      api.get('/old-page', {
        handler: ({ redirect }) => redirect('/new-page'),
      });

      const response = await api.rawRequest('GET', '/old-page', {}, false);
      
      expect(response.status).toBe(302);
      expect(response.headers.get('location')).toBe('/new-page');
    });

    test('permanent redirect (301)', async () => {
      api.get('/legacy/users', {
        handler: ({ redirect }) => redirect('/api/v2/users', 301),
      });

      const response = await api.rawRequest('GET', '/legacy/users', {}, false);
      
      expect(response.status).toBe(301);
      expect(response.headers.get('location')).toBe('/api/v2/users');
    });
  });

  describe('All Redirect Status Codes', () => {
    test('301 - Moved Permanently', async () => {
      api.get('/api/v1/products', {
        handler: ({ redirect }) => redirect('/api/v2/products', 301),
      });

      const response = await api.rawRequest('GET', '/api/v1/products', {}, false);
      
      expect(response.status).toBe(301);
      expect(response.headers.get('location')).toBe('/api/v2/products');
    });

    test('302 - Found (temporary)', async () => {
      api.get('/old-page', {
        handler: ({ redirect }) => redirect('/new-page'),
      });

      const response = await api.rawRequest('GET', '/old-page', {}, false);
      
      expect(response.status).toBe(302);
    });

    test('303 - See Other (POST → GET)', async () => {
      api.post('/submit-form', {
        body: z.object({
          name: z.string(),
          email: z.string().email(),
        }),
        handler: ({ body, redirect }) => {
          return redirect('/success?name=' + encodeURIComponent(body.name), 303);
        },
      });

      const response = await api.rawRequest('POST', '/submit-form', {
        body: { name: 'John', email: 'john@example.com' },
      }, false);
      
      expect(response.status).toBe(303);
      expect(response.headers.get('location')).toContain('/success');
    });

    test('307 - Temporary (preserves method)', async () => {
      api.post('/api/temp-endpoint', {
        handler: ({ redirect }) => redirect('/api/new-endpoint', 307),
      });

      const response = await api.rawRequest('POST', '/api/temp-endpoint', {
        body: {},
      }, false);
      
      expect(response.status).toBe(307);
      expect(response.headers.get('location')).toBe('/api/new-endpoint');
    });

    test('308 - Permanent (preserves method)', async () => {
      api.put('/api/old-resource', {
        handler: ({ redirect }) => redirect('/api/v2/resource', 308),
      });

      const response = await api.rawRequest('PUT', '/api/old-resource', {
        body: {},
      }, false);
      
      expect(response.status).toBe(308);
      expect(response.headers.get('location')).toBe('/api/v2/resource');
    });
  });

  describe('Property Testing', () => {
    test('all redirects have Location header', async () => {
      api.get('/old-page', {
        handler: ({ redirect }) => redirect('/new-page', 302),
      });
      api.get('/legacy/users', {
        handler: ({ redirect }) => redirect('/api/v2/users', 301),
      });
      api.get('/Products', {
        handler: ({ redirect }) => redirect('/products', 301),
      });

      const redirectConfigs = [
        { url: '/old-page', code: 302, location: '/new-page' },
        { url: '/legacy/users', code: 301, location: '/api/v2/users' },
        { url: '/Products', code: 301, location: '/products' },
      ];

      for (const { url, code, location } of redirectConfigs) {
        const response = await api.rawRequest('GET', url, {}, false);
        
        expect(response.status).toBeGreaterThanOrEqual(300);
        expect(response.status).toBeLessThan(400);
        expect(response.headers.get('location')).toBeDefined();
        expect(response.headers.get('location')).toBe(location);
      }
    });
  });

  describe('Authentication Redirects', () => {
    test('redirect to login when not authenticated', async () => {
      api.get('/admin', {
        query: z.object({
          token: z.string().optional(),
        }),
        handler: ({ query, redirect }) => {
          const isAuthenticated = query.token === 'valid-token';

          if (!isAuthenticated) {
            return redirect('/login', 302);
          }

          return { message: 'Welcome to admin dashboard' };
        },
      });

      const response = await api.rawRequest('GET', '/admin', {}, false);
      
      expect(response.status).toBe(302);
      expect(response.headers.get('location')).toBe('/login');
    });

    test('allow access with valid token', async () => {
      api.get('/admin', {
        query: z.object({
          token: z.string().optional(),
        }),
        handler: ({ query, redirect }) => {
          const isAuthenticated = query.token === 'valid-token';

          if (!isAuthenticated) {
            return redirect('/login', 302);
          }

          return { message: 'Welcome to admin dashboard' };
        },
      });

      await api.expectSuccess('GET', '/admin?token=valid-token', {
        expectedData: (data) => {
          expect(data.message).toContain('Welcome');
        },
      });
    });
  });

  describe('External & OAuth Redirects', () => {
    test('redirect to external documentation', async () => {
      api.get('/docs/external', {
        handler: ({ redirect }) => redirect('https://docs.example.com/guide', 302),
      });

      const response = await api.rawRequest('GET', '/docs/external', {}, false);
      
      expect(response.status).toBe(302);
      expect(response.headers.get('location')).toBe('https://docs.example.com/guide');
    });

    test('OAuth redirect flow', async () => {
      api.get('/auth/google', {
        handler: ({ redirect }) => {
          const authUrl = 'https://accounts.google.com/o/oauth2/v2/auth';
          const params = new URLSearchParams({
            client_id: 'YOUR_CLIENT_ID',
            redirect_uri: 'http://localhost:3000/auth/callback',
            response_type: 'code',
            scope: 'email profile',
          });

          return redirect(`${authUrl}?${params.toString()}`, 302);
        },
      });

      const response = await api.rawRequest('GET', '/auth/google', {}, false);
      
      expect(response.status).toBe(302);
      expect(response.headers.get('location')).toContain('accounts.google.com');
      expect(response.headers.get('location')).toContain('oauth2');
    });
  });

  describe('Conditional Redirects', () => {
    test('admin role redirects to admin dashboard', async () => {
      api.get('/dashboard', {
        query: z.object({
          role: z.enum(['admin', 'user', 'guest']).optional(),
        }),
        handler: ({ query, redirect }) => {
          const role = query.role || 'guest';

          switch (role) {
            case 'admin':
              return redirect('/admin/dashboard', 302);
            case 'user':
              return redirect('/user/dashboard', 302);
            case 'guest':
            default:
              return redirect('/login', 302);
          }
        },
      });

      const response = await api.rawRequest('GET', '/dashboard?role=admin', {}, false);
      
      expect(response.status).toBe(302);
      expect(response.headers.get('location')).toBe('/admin/dashboard');
    });

    test('guest or unknown role redirects to login', async () => {
      api.get('/dashboard', {
        query: z.object({
          role: z.enum(['admin', 'user', 'guest']).optional(),
        }),
        handler: ({ query, redirect }) => {
          const role = query.role || 'guest';

          switch (role) {
            case 'admin':
              return redirect('/admin/dashboard', 302);
            case 'user':
              return redirect('/user/dashboard', 302);
            case 'guest':
            default:
              return redirect('/login', 302);
          }
        },
      });

      const guestResponse = await api.rawRequest('GET', '/dashboard?role=guest', {}, false);
      const unknownResponse = await api.rawRequest('GET', '/dashboard', {}, false);
      
      expect(guestResponse.status).toBe(302);
      expect(guestResponse.headers.get('location')).toBe('/login');
      expect(unknownResponse.status).toBe(302);
      expect(unknownResponse.headers.get('location')).toBe('/login');
    });
  });

  describe('URL Normalization (SEO)', () => {
    test('normalize uppercase URLs to lowercase', async () => {
      api.get('/Products', {
        handler: ({ redirect }) => redirect('/products', 301),
      });
      api.get('/USERS', {
        handler: ({ redirect }) => redirect('/users', 301),
      });

      const productsResponse = await api.rawRequest('GET', '/Products', {}, false);
      const usersResponse = await api.rawRequest('GET', '/USERS', {}, false);
      
      expect(productsResponse.status).toBe(301);
      expect(productsResponse.headers.get('location')).toBe('/products');
      expect(usersResponse.status).toBe(301);
      expect(usersResponse.headers.get('location')).toBe('/users');
    });

    test('short URL patterns', async () => {
      api.get('/u/:username', {
        params: z.object({ username: z.string() }),
        handler: ({ params, redirect }) => redirect(`/users/${params.username}`, 301),
      });

      const response = await api.rawRequest('GET', '/u/john', {}, false);
      
      expect(response.status).toBe(301);
      expect(response.headers.get('location')).toBe('/users/john');
    });
  });

  describe('Real-World Scenarios', () => {
    test('API versioning redirect', async () => {
      api.get('/api/v1/products', {
        handler: ({ redirect }) => redirect('/api/v2/products', 301),
      });

      const response = await api.rawRequest('GET', '/api/v1/products', {}, false);
      
      expect(response.status).toBe(301);
      expect(response.headers.get('location')).toBe('/api/v2/products');
    });

    test('API v2 returns actual data', async () => {
      api.get('/api/v2/products', {
        handler: () => ({
          products: [
            { id: 1, name: 'Product 1', price: 99.99 },
            { id: 2, name: 'Product 2', price: 149.99 },
          ],
        }),
      });

      await api.expectSuccess('GET', '/api/v2/products', {
        expectedData: (data) => {
          expect(data.products).toHaveLength(2);
          expect(data.products[0]).toHaveProperty('name');
        },
      });
    });

    test('maintenance mode disabled returns operational status', async () => {
      const MAINTENANCE_MODE = false;

      api.get('/app', {
        handler: ({ redirect }) => {
          if (MAINTENANCE_MODE) {
            return redirect('/maintenance.html', 302);
          }

          return { status: 'operational', message: 'App is running normally' };
        },
      });

      await api.expectSuccess('GET', '/app', {
        expectedData: (data) => {
          expect(data.status).toBe('operational');
        },
      });
    });
  });
});
