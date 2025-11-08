/**
 * File Downloads Test App
 * Tests the three levels of file download API
 */

import { Readable } from 'node:stream';
import { SyntroJS, createFileDownload } from 'syntrojs';

export function createFileDownloadsApp() {
  const app = new SyntroJS({
    title: 'File Downloads Test',
    version: '1.0.0',
    docs: false,
  });

  // Level 1: Explicit API
  app.get('/download/explicit/report.pdf', {
    handler: () => {
      const pdfContent = Buffer.from('PDF binary content');
      return createFileDownload(pdfContent, {
        filename: 'report.pdf',
        mimeType: 'application/pdf',
      });
    },
  });

  // Level 2: Context Helper
  app.get('/download/helper/users.csv', {
    handler: ({ download }) => {
      const csv = 'id,name\n1,John\n2,Jane';
      return download(csv, { filename: 'users.csv' });
    },
  });

  // Level 3: Auto-detection
  app.get('/download/auto/data.json', {
    handler: () => {
      return {
        data: Buffer.from('{"test": true}'),
        headers: {
          'Content-Disposition': 'attachment; filename="data.json"',
          'Content-Type': 'application/json',
        },
        statusCode: 200,
      };
    },
  });

  // Stream example
  app.get('/download/stream/logs.txt', {
    handler: ({ download }) => {
      const stream = Readable.from(['Line 1\n', 'Line 2\n', 'Line 3\n']);
      return download(stream, { filename: 'logs.txt' });
    },
  });

  // Inline disposition
  app.get('/preview/image.png', {
    handler: ({ download }) => {
      const imageBuffer = Buffer.from('PNG image data');
      return download(imageBuffer, {
        filename: 'image.png',
        disposition: 'inline',
      });
    },
  });

  // Dynamic filename
  app.get('/download/:filename', {
    handler: ({ params, download }) => {
      const content = Buffer.from(`Content of ${(params as any).filename}`);
      return download(content, { filename: (params as any).filename as string });
    },
  });

  // Security: Path traversal protection (should fail)
  app.get('/download/unsafe', {
    handler: ({ query, download }) => {
      try {
        return download(Buffer.from('test'), { filename: (query as any).name as string });
      } catch (error) {
        return { error: (error as Error).message };
      }
    },
  });

  return app;
}

