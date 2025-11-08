/**
 * HTTP Redirects Example
 *
 * Demonstrates all redirect status codes and use cases:
 * - 301: Moved Permanently
 * - 302: Found (temporary)
 * - 303: See Other (POST → GET)
 * - 307: Temporary (preserves method)
 * - 308: Permanent (preserves method)
 */

import { SyntroJS } from 'syntrojs';
import { z } from 'zod';

let appInstance: SyntroJS | null = null;

export function createRedirectsApp(): SyntroJS {
  if (appInstance) return appInstance;

  const app = new SyntroJS({
    title: 'HTTP Redirects Example',
    version: '1.0.0',
    description: 'Examples of HTTP redirect patterns',
  });

  // Default redirect (302 Found - temporary)
  app.get('/old-page', {
    summary: 'Temporary redirect (302)',
    handler: ({ redirect }) => redirect('/new-page'),
  });

  // Permanent redirect (301 - SEO friendly)
  app.get('/legacy/users', {
    summary: 'Permanent redirect (301)',
    handler: ({ redirect }) => redirect('/api/v2/users', 301),
  });

  // Redirect old API version to new
  app.get('/api/v1/products', {
    summary: 'Redirect v1 to v2 (permanent)',
    handler: ({ redirect }) => redirect('/api/v2/products', 301),
  });

  // New API version (actual endpoint)
  app.get('/api/v2/products', {
    summary: 'Get products (v2)',
    handler: () => ({
      products: [
        { id: 1, name: 'Product 1', price: 99.99 },
        { id: 2, name: 'Product 2', price: 149.99 },
      ],
    }),
  });

  // Redirect to login if not authenticated
  app.get('/admin', {
    summary: 'Admin dashboard (requires auth)',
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

  app.get('/login', {
    summary: 'Login page',
    handler: () => ({ message: 'Please login' }),
  });

  // POST form → redirect to success page with GET
  app.post('/submit-form', {
    summary: 'Submit form and redirect (303)',
    body: z.object({
      name: z.string(),
      email: z.string().email(),
    }),
    handler: ({ body, redirect }) => {
      return redirect('/success?name=' + encodeURIComponent(body.name), 303);
    },
  });

  app.get('/success', {
    summary: 'Success page',
    query: z.object({ name: z.string() }),
    handler: ({ query }) => ({
      message: `Thank you, ${query.name}! Form submitted successfully.`,
    }),
  });

  // Temporary redirect that preserves POST
  app.post('/api/temp-endpoint', {
    summary: 'Temporary POST redirect (307)',
    handler: ({ redirect }) => redirect('/api/new-endpoint', 307),
  });

  // Permanent redirect that preserves PUT
  app.put('/api/old-resource', {
    summary: 'Permanent PUT redirect (308)',
    handler: ({ redirect }) => redirect('/api/v2/resource', 308),
  });

  // Redirect to external documentation
  app.get('/docs/external', {
    summary: 'Redirect to external docs',
    handler: ({ redirect }) => redirect('https://docs.example.com/guide', 302),
  });

  // OAuth flow example
  app.get('/auth/google', {
    summary: 'Redirect to Google OAuth',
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

  // Redirect based on user role
  app.get('/dashboard', {
    summary: 'Dashboard redirect based on role',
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

  // Force lowercase URLs (SEO best practice)
  app.get('/Products', {
    summary: 'Normalize to lowercase',
    handler: ({ redirect }) => redirect('/products', 301),
  });

  app.get('/USERS', {
    summary: 'Normalize to lowercase',
    handler: ({ redirect }) => redirect('/users', 301),
  });

  // Short URL redirect to full resource
  app.get('/u/:username', {
    summary: 'Short user URL',
    params: z.object({ username: z.string() }),
    handler: ({ params, redirect }) => redirect(`/users/${params.username}`, 301),
  });

  // Maintenance mode check
  app.get('/app', {
    summary: 'Application (with maintenance check)',
    handler: () => {
      return { status: 'operational', message: 'App is running normally' };
    },
  });

  // Helper Endpoints
  app.get('/new-page', {
    summary: 'Destination page',
    handler: () => ({ message: 'You have been redirected successfully!' }),
  });

  app.get('/products', {
    summary: 'Products list',
    handler: () => ({
      products: [
        { id: 1, name: 'Laptop' },
        { id: 2, name: 'Mouse' },
      ],
    }),
  });

  app.get('/users', {
    summary: 'Users list',
    handler: () => ({
      users: [
        { id: 1, username: 'john' },
        { id: 2, username: 'jane' },
      ],
    }),
  });

  appInstance = app;
  return app;
}

// Start Server (if run directly)
if (import.meta.url === `file://${process.argv[1]}`) {
  const app = createRedirectsApp();
  const PORT = Number(process.env.PORT) || 3000;

  await app.listen(PORT);

  console.log(`
🚀 HTTP Redirects Example Server Running!

Try these endpoints:

Basic Redirects:
- GET http://localhost:${PORT}/old-page          → 302 to /new-page
- GET http://localhost:${PORT}/legacy/users      → 301 to /api/v2/users

API Versioning:
- GET http://localhost:${PORT}/api/v1/products   → 301 to /api/v2/products

Authentication:
- GET http://localhost:${PORT}/admin             → 302 to /login (no token)
- GET http://localhost:${PORT}/admin?token=valid-token → Welcome message

URL Normalization (301):
- GET http://localhost:${PORT}/Products          → /products
- GET http://localhost:${PORT}/USERS             → /users

Short URLs (301):
- GET http://localhost:${PORT}/u/john            → /users/john

📚 Interactive Docs: http://localhost:${PORT}/docs
`);
}
