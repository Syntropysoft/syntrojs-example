/**
 * TOON Serializer Example
 * 
 * Demonstrates automatic bandwidth optimization with TOON format
 * - 40-60% payload reduction
 * - Automatic content negotiation via Accept header
 * - Compatible with JSON (default fallback)
 */

import { SyntroJS, TOONSerializer, JsonSerializer } from 'syntrojs';
import { z } from 'zod';

export function createTOONApp() {
  const app = new SyntroJS({ 
    title: 'TOON API Example',
    description: 'Bandwidth-optimized API using TOON format',
    logger: false 
  });

  // Register TOON serializer with O(1) content-type lookup
  // This enables instant selection when Accept: application/toon is present
  app.getSerializerRegistry().register(
    new TOONSerializer(), 
    'TOON', 
    ['application/toon']  // ← O(1) lookup optimization
  );

  // Sample data
  const users = [
    { id: 1, name: 'Alice', email: 'alice@example.com', role: 'admin' },
    { id: 2, name: 'Bob', email: 'bob@example.com', role: 'user' },
    { id: 3, name: 'Charlie', email: 'charlie@example.com', role: 'user' },
  ];

  // GET /users - Returns users list
  // Try with: Accept: application/toon
  app.get('/users', {
    handler: () => ({ users }),
  });

  // GET /users/:id - Returns single user
  app.get('/users/:id', {
    params: z.object({
      id: z.coerce.number(),
    }),
    handler: ({ params }) => {
      const user = users.find((u) => u.id === params.id);
      if (!user) {
        return { error: 'User not found' };
      }
      return user;
    },
  });

  // POST /users - Create user
  app.post('/users', {
    body: z.object({
      name: z.string().min(1),
      email: z.string().email(),
      role: z.enum(['admin', 'user']),
    }),
    status: 201,
    handler: ({ body }) => {
      const user = { id: users.length + 1, ...body };
      users.push(user);
      return user;
    },
  });

  // GET /products - Large dataset example (shows TOON benefits)
  app.get('/products', {
    handler: () => ({
      products: Array.from({ length: 100 }, (_, i) => ({
        id: i + 1,
        name: `Product ${i + 1}`,
        price: Math.floor(Math.random() * 1000) + 10,
        stock: Math.floor(Math.random() * 100),
        category: ['Electronics', 'Books', 'Clothing'][i % 3],
      })),
    }),
  });

  return app;
}

// Run standalone if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const app = createTOONApp();
  
  app.listen(3000).then(() => {
    console.log('🚀 TOON API running on http://localhost:3000\n');
    console.log('Try these requests:');
    console.log('\n1. JSON (default):');
    console.log('   curl http://localhost:3000/users');
    console.log('\n2. TOON (40-60% smaller):');
    console.log('   curl -H "Accept: application/toon" http://localhost:3000/users');
    console.log('\n3. Large dataset comparison:');
    console.log('   curl http://localhost:3000/products | wc -c');
    console.log('   curl -H "Accept: application/toon" http://localhost:3000/products | wc -c');
  });
}

