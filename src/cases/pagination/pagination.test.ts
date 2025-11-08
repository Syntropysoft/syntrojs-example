/**
 * Pagination Tests
 * Verifies pagination, sorting, and filtering work correctly
 */

import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { createPaginationApp } from './app';

describe('Pagination Example', () => {
  const app = createPaginationApp();
  let baseUrl: string;

  beforeAll(async () => {
    baseUrl = await app.listen(0);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Basic Pagination', () => {
    test('should return first page with default limit', async () => {
      const response = await fetch(`${baseUrl}/products`);
      const data = await response.json() as any;

      expect(response.status).toBe(200);
      expect(data.products).toHaveLength(10); // Default limit
      expect(data.pagination.page).toBe(1);
      expect(data.pagination.limit).toBe(10);
      expect(data.pagination.total).toBe(100);
      expect(data.pagination.pages).toBe(10);
    });

    test('should return specific page', async () => {
      const response = await fetch(`${baseUrl}/products?page=2`);
      const data = await response.json() as any;

      expect(data.pagination.page).toBe(2);
      expect(data.products[0].id).toBe(11); // Page 2 starts at ID 11
    });

    test('should respect custom limit', async () => {
      const response = await fetch(`${baseUrl}/products?limit=25`);
      const data = await response.json() as any;

      expect(data.products).toHaveLength(25);
      expect(data.pagination.limit).toBe(25);
      expect(data.pagination.pages).toBe(4); // 100 / 25 = 4
    });

    test('should calculate hasNext and hasPrev correctly', async () => {
      // Page 1
      const page1 = await fetch(`${baseUrl}/products?page=1&limit=10`);
      const data1 = await page1.json() as any;
      expect(data1.pagination.hasNext).toBe(true);
      expect(data1.pagination.hasPrev).toBe(false);

      // Page 5 (middle)
      const page5 = await fetch(`${baseUrl}/products?page=5&limit=10`);
      const data5 = await page5.json() as any;
      expect(data5.pagination.hasNext).toBe(true);
      expect(data5.pagination.hasPrev).toBe(true);

      // Last page
      const page10 = await fetch(`${baseUrl}/products?page=10&limit=10`);
      const data10 = await page10.json() as any;
      expect(data10.pagination.hasNext).toBe(false);
      expect(data10.pagination.hasPrev).toBe(true);
    });
  });

  describe('Sorting', () => {
    test('should sort by id ascending (default)', async () => {
      const response = await fetch(`${baseUrl}/products?limit=5`);
      const data = await response.json() as any;

      expect(data.products[0].id).toBe(1);
      expect(data.products[4].id).toBe(5);
    });

    test('should sort by id descending', async () => {
      const response = await fetch(`${baseUrl}/products?sortBy=id&sortOrder=desc&limit=5`);
      const data = await response.json() as any;

      expect(data.products[0].id).toBe(100);
      expect(data.products[1].id).toBe(99);
      expect(data.products[4].id).toBe(96);
    });

    test('should sort by price ascending', async () => {
      const response = await fetch(`${baseUrl}/products?sortBy=price&sortOrder=asc&limit=5`);
      const data = await response.json() as any;

      // Verify prices are sorted
      for (let i = 0; i < data.products.length - 1; i++) {
        expect(data.products[i].price).toBeLessThanOrEqual(data.products[i + 1].price);
      }
    });

    test('should sort by price descending', async () => {
      const response = await fetch(`${baseUrl}/products?sortBy=price&sortOrder=desc&limit=5`);
      const data = await response.json() as any;

      // Verify prices are sorted descending
      for (let i = 0; i < data.products.length - 1; i++) {
        expect(data.products[i].price).toBeGreaterThanOrEqual(data.products[i + 1].price);
      }
    });
  });

  describe('Pagination + Sorting Combined', () => {
    test('should apply both pagination and sorting', async () => {
      const response = await fetch(`${baseUrl}/products?page=2&limit=5&sortBy=price&sortOrder=desc`);
      const data = await response.json() as any;

      // Verify pagination
      expect(data.pagination.page).toBe(2);
      expect(data.products).toHaveLength(5);

      // Verify sorting (descending)
      for (let i = 0; i < data.products.length - 1; i++) {
        expect(data.products[i].price).toBeGreaterThanOrEqual(data.products[i + 1].price);
      }
    });
  });

  describe('Edge Cases', () => {
    test('should handle last page correctly', async () => {
      const response = await fetch(`${baseUrl}/products?page=10&limit=10`);
      const data = await response.json() as any;

      expect(data.products).toHaveLength(10); // Exactly 10 on last page
      expect(data.products[0].id).toBe(91);
      expect(data.products[9].id).toBe(100);
    });

    test('should handle page beyond total', async () => {
      const response = await fetch(`${baseUrl}/products?page=999&limit=10`);
      const data = await response.json() as any;

      expect(response.status).toBe(200);
      expect(data.products).toHaveLength(0); // No products
      expect(data.pagination.hasNext).toBe(false);
    });

    test('should handle large limit', async () => {
      const response = await fetch(`${baseUrl}/products?limit=50`);
      const data = await response.json() as any;

      expect(data.products).toHaveLength(50); // Max 50 per page
      expect(data.pagination.pages).toBe(2); // 100 / 50 = 2
    });
  });
});

