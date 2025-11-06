/**
 * Content Negotiation - TinyTest Showcase
 * 
 * Traditional: Server setup + fetch + teardown
 * TinyTest: Direct testing, no server needed
 */

import { describe, test, expect, beforeEach, afterEach } from 'vitest';
import { TinyTest } from 'syntrojs/testing';
import { HTTPException } from 'syntrojs';
import { z } from 'zod';

const users = [
  { id: 1, name: 'Alice', email: 'alice@example.com', role: 'admin' },
  { id: 2, name: 'Bob', email: 'bob@example.com', role: 'user' },
  { id: 3, name: 'Charlie', email: 'charlie@example.com', role: 'user' },
];

describe('Content Negotiation - TinyTest Showcase', () => {
  let api: TinyTest;

  beforeEach(() => {
    api = new TinyTest();
  });

  afterEach(async () => {
    await api.close();
  });

  describe('Basic Negotiation', () => {
    test('return JSON when Accept is application/json', async () => {
      api.get('/users', {
        handler: ({ accepts }) => {
          if (accepts.html()) {
            return `<html><body><h1>Users</h1></body></html>`;
          }
          return { users };
        },
      });

      // TinyTest: Clean, simple, no boilerplate
      await api.expectSuccess('GET', '/users', {
        headers: { Accept: 'application/json' },
        expectedData: (data) => {
          expect(data.users).toBeDefined();
          expect(data.users).toHaveLength(3);
        },
      });
    });

    test('return HTML when Accept is text/html', async () => {
      api.get('/users', {
        handler: ({ accepts }) => {
          if (accepts.html()) {
            const html = `
              <html>
                <head><title>Users</title></head>
                <body>
                  <h1>Users</h1>
                  <ul>
                    ${users.map((user) => `<li>${user.name} (${user.email})</li>`).join('')}
                  </ul>
                </body>
              </html>
            `;
            return html;
          }
          return { users };
        },
      });

      const response = await api.rawRequest('GET', '/users', {}, true, {
        Accept: 'text/html',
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
      api.get('/data', {
        handler: ({ accepts }) => {
          const format = accepts.type(['json', 'xml', 'text']);

          switch (format) {
            case 'application/json':
              return { format: 'json', users };

            case 'application/xml':
              const xml = `<?xml version="1.0"?>
<users>
  ${users.map((u) => `<user><id>${u.id}</id><name>${u.name}</name></user>`).join('\n  ')}
</users>`;
              return xml;

            case 'text/plain':
              const text = users.map((u) => `${u.id}: ${u.name} - ${u.email}`).join('\n');
              return text;

            default:
              throw new HTTPException(406, 'Not Acceptable. Supported: JSON, XML, text');
          }
        },
      });

      // Test JSON - TinyTest functional style
      await api.expectSuccess('GET', '/data', {
        headers: { Accept: 'application/json' },
        expectedData: (data) => {
          expect(data.format).toBe('json');
          expect(data.users).toBeDefined();
        },
      });
    });
  });

  describe('CSV Export', () => {
    test('export as CSV when requested', async () => {
      api.get('/export/users', {
        handler: ({ accepts }) => {
          if (accepts.text() || accepts.type(['text/csv'])) {
            const csv =
              'ID,Name,Email,Role\n' + users.map((u) => `${u.id},${u.name},${u.email},${u.role}`).join('\n');
            return csv;
          }

          return { users, note: 'Use Accept: text/plain or text/csv for CSV export' };
        },
      });

      const response = await api.rawRequest('GET', '/export/users', {}, true, {
        Accept: 'text/plain',
      });
      
      expect(response.status).toBe(200);
      const body = await response.text();
      expect(body).toContain('ID,Name,Email,Role');
      expect(body).toContain('1,Alice,alice@example.com,admin');
    });
  });

  describe('Quality Factors', () => {
    test('prefer JSON when it has higher quality factor', async () => {
      api.get('/auto', {
        handler: ({ accepts }) => {
          if (accepts.json()) {
            return { auto: true, format: 'json', data: users };
          }

          if (accepts.html()) {
            return '<html><body><h1>Auto-format: HTML selected</h1></body></html>';
          }

          return { message: 'Please specify Accept header' };
        },
      });

      await api.expectSuccess('GET', '/auto', {
        headers: { Accept: 'text/html;q=0.5, application/json;q=1.0' },
        expectedData: (data) => {
          expect(data.format).toBe('json');
        },
      });
    });

    test('prefer HTML when it has higher quality factor', async () => {
      api.get('/auto-html', {
        handler: ({ accepts }) => {
          // Check HTML first because it has higher q value
          if (accepts.html()) {
            return '<html><body><h1>Auto-format: HTML selected</h1></body></html>';
          }

          if (accepts.json()) {
            return { auto: true, format: 'json', data: users };
          }

          return { message: 'Please specify Accept header' };
        },
      });

      const response = await api.rawRequest('GET', '/auto-html', {}, true, {
        Accept: 'text/html;q=1.0, application/json;q=0.5',
      });
      
      expect(response.status).toBe(200);
      const body = await response.text();
      expect(body).toContain('HTML');
    });
  });
});
