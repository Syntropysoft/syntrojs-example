/**
 * Content Negotiation Example
 *
 * Demonstrates how to serve different formats based on Accept header:
 * - JSON (default)
 * - HTML (browser-friendly)
 * - XML (legacy systems)
 * - Plain text / CSV (exports)
 */

import { SyntroJS } from 'syntrojs';
import { HTTPException } from 'syntrojs';
import { z } from 'zod';

let appInstance: SyntroJS | null = null;

export function createContentNegotiationApp(): SyntroJS {
  if (appInstance) return appInstance;

  const app = new SyntroJS({
    title: 'Content Negotiation Example',
    version: '1.0.0',
    description: 'Demonstrates content negotiation patterns',
  });

  const users = [
    { id: 1, name: 'Alice', email: 'alice@example.com', role: 'admin' },
    { id: 2, name: 'Bob', email: 'bob@example.com', role: 'user' },
    { id: 3, name: 'Charlie', email: 'charlie@example.com', role: 'user' },
  ];

  // Basic JSON vs HTML
  app.get('/users', {
    summary: 'Get users - supports JSON and HTML',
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

  // JSON, XML, or plain text
  app.get('/data', {
    summary: 'Get data - supports JSON, XML, and plain text',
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

  // CSV Export
  app.get('/export/users', {
    summary: 'Export users as CSV',
    handler: ({ accepts }) => {
      if (accepts.text() || accepts.type(['text/csv'])) {
        const csv =
          'ID,Name,Email,Role\n' + users.map((u) => `${u.id},${u.name},${u.email},${u.role}`).join('\n');
        return csv;
      }
      return { users, note: 'Use Accept: text/plain or text/csv for CSV export' };
    },
  });

  // Quality factors
  app.get('/auto', {
    summary: 'Auto-detect format based on quality factors',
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

  app.get('/auto-html', {
    summary: 'Auto-detect format (HTML priority)',
    handler: ({ accepts }) => {
      if (accepts.html()) {
        return '<html><body><h1>Auto-format: HTML selected</h1></body></html>';
      }
      if (accepts.json()) {
        return { auto: true, format: 'json', data: users };
      }
      return { message: 'Please specify Accept header' };
    },
  });

  appInstance = app;
  return app;
}

// Start Server (if run directly)
if (import.meta.url === `file://${process.argv[1]}`) {
  const app = createContentNegotiationApp();
  const PORT = Number(process.env.PORT) || 3000;

  await app.listen(PORT);

  console.log(`
🚀 Content Negotiation Example Server Running!

Try these endpoints with different Accept headers:

Basic Negotiation:
- curl -H "Accept: application/json" http://localhost:${PORT}/users
- curl -H "Accept: text/html" http://localhost:${PORT}/users

Multiple Formats:
- curl -H "Accept: application/json" http://localhost:${PORT}/data
- curl -H "Accept: application/xml" http://localhost:${PORT}/data
- curl -H "Accept: text/plain" http://localhost:${PORT}/data

CSV Export:
- curl -H "Accept: text/plain" http://localhost:${PORT}/export/users

Quality Factors:
- curl -H "Accept: text/html;q=0.9, application/json;q=1.0" http://localhost:${PORT}/auto

📚 Interactive Docs: http://localhost:${PORT}/docs
`);
}
