/**
 * File Downloads Tests
 * Tests all three levels of file download API in both Node.js and Bun
 */

import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { createFileDownloadsApp } from './app';

describe('File Downloads Example - Node.js', () => {
  const app = createFileDownloadsApp();
  let baseUrl: string;

  beforeAll(async () => {
    baseUrl = await app.listen(0); // Random port
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Level 1: Explicit API (createFileDownload)', () => {
    test('should download PDF with explicit API', async () => {
      const response = await fetch(`${baseUrl}/download/explicit/report.pdf`);

      expect(response.status).toBe(200);
      expect(response.headers.get('content-disposition')).toContain('attachment');
      expect(response.headers.get('content-disposition')).toContain('report.pdf');
      expect(response.headers.get('content-type')).toBe('application/pdf');

      const content = await response.text();
      expect(content).toContain('PDF binary content');
    });
  });

  describe('Level 2: Context Helper (ctx.download)', () => {
    test('should download CSV with context helper', async () => {
      const response = await fetch(`${baseUrl}/download/helper/users.csv`);

      expect(response.status).toBe(200);
      expect(response.headers.get('content-disposition')).toContain('users.csv');
      expect(response.headers.get('content-type')).toContain('text/csv');

      const content = await response.text();
      expect(content).toContain('id,name');
      expect(content).toContain('John');
    });

    test('should download stream', async () => {
      const response = await fetch(`${baseUrl}/download/stream/logs.txt`);

      expect(response.status).toBe(200);
      expect(response.headers.get('content-disposition')).toContain('logs.txt');

      const content = await response.text();
      expect(content).toContain('Line 1');
      expect(content).toContain('Line 2');
    });

    test('should handle inline disposition', async () => {
      const response = await fetch(`${baseUrl}/preview/image.png`);

      expect(response.status).toBe(200);
      expect(response.headers.get('content-disposition')).toContain('inline');
      expect(response.headers.get('content-disposition')).toContain('image.png');
    });

    test('should handle dynamic filename from params', async () => {
      const response = await fetch(`${baseUrl}/download/test-file.txt`);

      expect(response.status).toBe(200);
      expect(response.headers.get('content-disposition')).toContain('test-file.txt');

      const content = await response.text();
      expect(content).toContain('Content of test-file.txt');
    });
  });

  describe('Level 3: Auto-detection', () => {
    test('should auto-detect file download from return structure', async () => {
      const response = await fetch(`${baseUrl}/download/auto/data.json`);

      expect(response.status).toBe(200);
      expect(response.headers.get('content-disposition')).toContain('attachment');
      expect(response.headers.get('content-disposition')).toContain('data.json');
      expect(response.headers.get('content-type')).toBe('application/json');
    });
  });

  describe('Security: Path Traversal Protection', () => {
    test('should reject filename with path traversal', async () => {
      const response = await fetch(`${baseUrl}/download/unsafe?name=../etc/passwd`);

      expect(response.status).toBe(200);
      const data = await response.json() as any;
      expect(data.error).toBeDefined();
      expect(data.error).toContain('Filename');
    });

    test('should reject filename with forward slash', async () => {
      const response = await fetch(`${baseUrl}/download/unsafe?name=path/to/file.txt`);

      expect(response.status).toBe(200);
      const data = await response.json() as any;
      expect(data.error).toBeDefined();
      expect(data.error).toContain('Filename');
    });

    test('should reject filename with backslash', async () => {
      const response = await fetch(
        `${baseUrl}/download/unsafe?name=${encodeURIComponent('path\\file.txt')}`
      );

      expect(response.status).toBe(200);
      const data = await response.json() as any;
      expect(data.error).toBeDefined();
      expect(data.error).toContain('Filename');
    });
  });

  describe('Real-World Patterns', () => {
    test('CSV export pattern should work', async () => {
      const response = await fetch(`${baseUrl}/download/helper/users.csv`);

      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toContain('csv');

      const content = await response.text();
      // Verify CSV structure
      const lines = content.split('\n');
      expect(lines.length).toBeGreaterThan(1);
      expect(lines[0]).toContain('id,name');
    });

    test('should handle Buffer responses correctly', async () => {
      const response = await fetch(`${baseUrl}/download/explicit/report.pdf`);

      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toBe('application/pdf');

      const buffer = await response.arrayBuffer();
      expect(buffer.byteLength).toBeGreaterThan(0);
    });

    test('should handle streaming responses', async () => {
      const response = await fetch(`${baseUrl}/download/stream/logs.txt`);

      expect(response.status).toBe(200);
      expect(response.body).not.toBeNull();

      const content = await response.text();
      expect(content).toContain('Line 1');
    });
  });
});

