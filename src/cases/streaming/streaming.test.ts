/**
 * Streaming Tests
 * Verifies that streams and buffers work correctly
 */

import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { createStreamingApp } from './app';

describe('Streaming Example', () => {
  const app = createStreamingApp();
  let baseUrl: string;

  beforeAll(async () => {
    baseUrl = await app.listen(0);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('File Streaming', () => {
    test('should stream file content', async () => {
      const response = await fetch(`${baseUrl}/stream/file`);

      expect(response.status).toBe(200);
      
      const content = await response.text();
      expect(content).toContain('Test file content');
      // Verify it's repeated (streaming worked)
      expect(content.split('Test file content').length).toBeGreaterThan(5);
    });
  });

  describe('Custom Streams', () => {
    test('should stream custom data line by line', async () => {
      const response = await fetch(`${baseUrl}/stream/custom`);

      expect(response.status).toBe(200);
      
      const content = await response.text();
      expect(content).toContain('Line 1');
      expect(content).toContain('Line 2');
      expect(content).toContain('Line 3');
      
      // Verify order is preserved
      const lines = content.split('\n');
      expect(lines[0]).toBe('Line 1');
      expect(lines[1]).toBe('Line 2');
      expect(lines[2]).toBe('Line 3');
    });
  });

  describe('Buffer Responses', () => {
    test('should return buffer data correctly', async () => {
      const response = await fetch(`${baseUrl}/buffer/data`);

      expect(response.status).toBe(200);
      
      const content = await response.text();
      expect(content).toBe('Binary data content');
    });

    test('should respect custom status code with buffer', async () => {
      const response = await fetch(`${baseUrl}/buffer/created`);

      // Verifica status code customizado
      expect(response.status).toBe(201);
      
      const content = await response.text();
      expect(content).toBe('Created resource');
    });

    test('should handle buffer as binary data', async () => {
      const response = await fetch(`${baseUrl}/buffer/data`);

      // Verifica que puede leerse como buffer
      const buffer = await response.arrayBuffer();
      expect(buffer.byteLength).toBeGreaterThan(0);
      
      // Verifica contenido
      const text = new TextDecoder().decode(buffer);
      expect(text).toBe('Binary data content');
    });
  });

  describe('JSON vs Stream Differentiation', () => {
    test('should return JSON (not stream) for regular objects', async () => {
      const response = await fetch(`${baseUrl}/json/data`);

      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toContain('application/json');
      
      const data = await response.json() as any;
      expect(data.type).toBe('json');
      expect(data.data).toBe('not a stream');
    });

    test('should not confuse JSON with stream', async () => {
      // JSON response
      const jsonRes = await fetch(`${baseUrl}/json/data`);
      const jsonContentType = jsonRes.headers.get('content-type');
      
      // Stream response
      const streamRes = await fetch(`${baseUrl}/stream/custom`);
      const streamContentType = streamRes.headers.get('content-type');
      
      // Verify JSON has correct content-type
      expect(jsonContentType).toContain('json');
      
      // Stream may or may not have content-type (depends on adapter)
      // The important part is the content is streamed
      const streamContent = await streamRes.text();
      expect(streamContent).toContain('Line 1');
    });
  });
});
