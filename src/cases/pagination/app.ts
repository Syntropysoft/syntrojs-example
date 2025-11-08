/**
 * Pagination Test App
 */

import { SyntroJS } from 'syntrojs';
import { z } from 'zod';

export function createPaginationApp() {
  const app = new SyntroJS({
    title: 'Pagination Test',
    version: '1.0.0',
    docs: false,
  });

  // Mock data: 100 products
  const products = Array.from({ length: 100 }, (_, i) => ({
    id: i + 1,
    name: `Product ${i + 1}`,
    price: (i + 1) * 10,
    category: ['Electronics', 'Clothing', 'Books'][i % 3],
  }));

  app.get('/products', {
    query: z.object({
      page: z.coerce.number().min(1).default(1),
      limit: z.coerce.number().min(1).max(50).default(10),
      sortBy: z.enum(['id', 'name', 'price']).default('id'),
      sortOrder: z.enum(['asc', 'desc']).default('asc'),
    }),
    handler: ({ query }) => {
      const { page = 1, limit = 10, sortBy = 'id', sortOrder = 'asc' } = query;

      // Sort
      const sorted = [...products].sort((a, b) => {
        const aVal = a[sortBy as keyof typeof a];
        const bVal = b[sortBy as keyof typeof b];
        const comparison = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
        return sortOrder === 'asc' ? comparison : -comparison;
      });

      // Paginate
      const start = (page - 1) * limit;
      const end = start + limit;
      const paginated = sorted.slice(start, end);

      return {
        products: paginated,
        pagination: {
          page,
          limit,
          total: products.length,
          pages: Math.ceil(products.length / limit),
          hasNext: end < products.length,
          hasPrev: page > 1,
        },
      };
    },
  });

  return app;
}

