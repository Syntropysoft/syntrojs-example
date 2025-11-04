/**
 * Streaming Support Example
 * 
 * Demonstrates:
 * - File streaming
 * - Buffer responses
 * - Custom readable streams
 * - Large file handling without OOM
 */

import { createReadStream, existsSync, writeFileSync } from 'node:fs';
import { Readable } from 'node:stream';
import { SyntroJS } from 'syntrojs';

const app = new SyntroJS({
  title: 'Streaming Example API',
  version: '0.4.0',
  description: 'Example of streaming and buffer responses'
});

// Create a sample file if it doesn't exist
const SAMPLE_FILE = './sample-data.txt';
if (!existsSync(SAMPLE_FILE)) {
  writeFileSync(SAMPLE_FILE, 'Hello from file!\n'.repeat(1000));
}

// ✅ Example 1: Stream a file
app.get('/download/file', {
  summary: 'Download a file via streaming',
  handler: () => {
    // Just return the stream - SyntroJS handles everything automatically
    return createReadStream(SAMPLE_FILE);
  }
});

// ✅ Example 2: Stream a large file (no OOM)
app.get('/download/large', {
  summary: 'Download a large file without memory issues',
  handler: () => {
    // Even with large files, memory usage stays low thanks to streaming
    return createReadStream(SAMPLE_FILE);
  }
});

// ✅ Example 3: Custom readable stream
app.get('/stream/data', {
  summary: 'Stream custom data',
  handler: () => {
    // Create a custom stream that generates data on-the-fly
    const data = ['Line 1\n', 'Line 2\n', 'Line 3\n', 'Done!\n'];
    let index = 0;
    
    return new Readable({
      read() {
        if (index < data.length) {
          this.push(data[index]);
          index++;
        } else {
          this.push(null); // End of stream
        }
      }
    });
  }
});

// ✅ Example 4: Buffer response (for binary data)
app.get('/download/buffer', {
  summary: 'Download binary data as buffer',
  handler: () => {
    // Return a buffer - great for images, PDFs, etc.
    const data = Buffer.from('Binary data content');
    return data;
  }
});

// ✅ Example 5: Simulate image response
app.get('/image/fake.png', {
  summary: 'Fake PNG image (just a buffer)',
  handler: () => {
    // Simulate a PNG header (not a real image, just for demo)
    const pngHeader = Buffer.from([
      0x89, 0x50, 0x4E, 0x47, // PNG signature
      0x0D, 0x0A, 0x1A, 0x0A
    ]);
    return pngHeader;
  }
});

// ✅ Example 6: Stream with custom status code
app.get('/download/accepted', {
  status: 202, // Accepted
  summary: 'Stream with custom status code',
  handler: () => {
    return createReadStream(SAMPLE_FILE);
  }
});

// ✅ Example 7: Regular JSON (for comparison)
app.get('/api/data', {
  summary: 'Regular JSON response (no streaming)',
  handler: () => {
    return { message: 'This is JSON, not a stream' };
  }
});

// Start server
await app.listen(3000);

console.log('\n🚀 Streaming Examples Running!\n');
console.log('Try these endpoints:');
console.log('  curl http://localhost:3000/download/file');
console.log('  curl http://localhost:3000/stream/data');
console.log('  curl http://localhost:3000/download/buffer');
console.log('  curl http://localhost:3000/image/fake.png');
console.log('  curl http://localhost:3000/api/data\n');
console.log('📖 Docs: http://localhost:3000/docs\n');

