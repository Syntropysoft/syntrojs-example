/**
 * Streaming Test App
 */

import { createReadStream, existsSync, writeFileSync } from 'node:fs';
import { Readable } from 'node:stream';
import { SyntroJS } from 'syntrojs';

export function createStreamingApp() {
  const app = new SyntroJS({
    title: 'Streaming Test',
    version: '1.0.0',
    docs: false,
  });

  // Create test file
  const SAMPLE_FILE = './test-sample.txt';
  if (!existsSync(SAMPLE_FILE)) {
    writeFileSync(SAMPLE_FILE, 'Test file content\n'.repeat(10));
  }

  // Stream file
  app.get('/stream/file', {
    handler: () => createReadStream(SAMPLE_FILE),
  });

  // Custom readable stream
  app.get('/stream/custom', {
    handler: () => {
      return Readable.from(['Line 1\n', 'Line 2\n', 'Line 3\n']);
    },
  });

  // Buffer response
  app.get('/buffer/data', {
    handler: () => Buffer.from('Binary data content'),
  });

  // Buffer with custom status
  app.get('/buffer/created', {
    status: 201,
    handler: () => Buffer.from('Created resource'),
  });

  // Regular JSON (for comparison)
  app.get('/json/data', {
    handler: () => ({ type: 'json', data: 'not a stream' }),
  });

  return app;
}

