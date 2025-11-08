/**
 * File Downloads Example
 *
 * Demonstrates three ways to handle file downloads in SyntroJS:
 * 1. Explicit API: createFileDownload()
 * 2. Context helper: ctx.download()
 * 3. Auto-detection: return structure
 *
 * Architecture:
 * - Pure functions (createFileDownload)
 * - Immutable data structures
 * - Guard clauses for security
 * - Zero external dependencies for downloads
 */

import { Readable } from 'node:stream';
import { SyntroJS, createFileDownload } from 'syntrojs';

const app = new SyntroJS({
  title: 'File Downloads API',
  version: '1.0.0',
  description: 'Examples of file download patterns with SyntroJS',
});

// ============================================================================
// LEVEL 1: Explicit API - Maximum Control
// ============================================================================

/**
 * Example 1: Download PDF report with explicit createFileDownload()
 *
 * Use when: You want full control and clarity
 * Pattern: Import function, call explicitly, return result
 */
app.get('/download/explicit/report.pdf', {
  summary: 'Download PDF report (explicit API)',
  handler: () => {
    // Simulate PDF generation
    const pdfContent = Buffer.from('PDF binary content - generated report');

    // Explicit function call - maximum clarity
    return createFileDownload(pdfContent, {
      filename: 'monthly-report.pdf',
      mimeType: 'application/pdf', // Optional - auto-detected from .pdf
      disposition: 'attachment', // Optional - default is 'attachment'
    });
  },
});

/**
 * Example 2: Stream large file with explicit API
 *
 * Use when: Large files that shouldn't load in memory
 * Pattern: Create stream, wrap with createFileDownload()
 */
app.get('/download/explicit/logs.txt', {
  summary: 'Download large log file (streaming)',
  handler: () => {
    // Generate log stream (simulates reading from disk/database)
    const logStream = Readable.from(function* () {
      yield '[2024-01-01] Application started\n';
      yield '[2024-01-01] Processing request\n';
      yield '[2024-01-01] Request completed\n';
      // In production: stream from fs.createReadStream() or database cursor
    }());

    return createFileDownload(logStream, {
      filename: 'application.log',
    });
  },
});

// ============================================================================
// LEVEL 2: Context Helper - Ergonomic API
// ============================================================================

/**
 * Example 3: Download using ctx.download() helper
 *
 * Use when: You want ergonomic API without imports
 * Pattern: Use download from context (injected automatically)
 */
app.get('/download/helper/users.csv', {
  summary: 'Export users as CSV (context helper)',
  handler: ({ download }) => {
    // Simulate database → CSV conversion
    const users = [
      { id: 1, name: 'John Doe', email: 'john@example.com' },
      { id: 2, name: 'Jane Smith', email: 'jane@example.com' },
    ];

    const csv = [
      'id,name,email',
      ...users.map((u) => `${u.id},${u.name},${u.email}`),
    ].join('\n');

    // Context helper - no imports needed
    return download(csv, { filename: 'users-export.csv' });
  },
});

/**
 * Example 4: Dynamic filename from route params
 *
 * Use when: Filename depends on request data
 * Pattern: Extract from params, use in download()
 */
app.get('/download/helper/file/:filename', {
  summary: 'Download file with dynamic filename',
  handler: ({ params, download }) => {
    // In production: fetch file from storage/database
    const content = Buffer.from(`Content of ${(params as any).filename}`);

    return download(content, {
      filename: (params as any).filename as string,
      // MIME type auto-detected from filename extension
    });
  },
});

/**
 * Example 5: Image preview with inline disposition
 *
 * Use when: Want to display file in browser instead of forcing download
 * Pattern: Use disposition: 'inline'
 */
app.get('/preview/image/:imageId', {
  summary: 'Preview image inline (no download prompt)',
  handler: ({ params, download }) => {
    // Simulate image retrieval
    const imageBuffer = Buffer.from('PNG image data');

    return download(imageBuffer, {
      filename: `image-${(params as any).imageId}.png`,
      disposition: 'inline', // Display in browser
    });
  },
});

// ============================================================================
// LEVEL 3: Auto-Detection - Maximum DX
// ============================================================================

/**
 * Example 6: Auto-detection by return structure
 *
 * Use when: You want maximum flexibility
 * Pattern: Return object with { data, headers, statusCode }
 *          SyntroJS detects file download pattern automatically
 */
app.get('/download/auto/invoice.pdf', {
  summary: 'Download invoice (auto-detected)',
  handler: () => {
    const pdfBuffer = Buffer.from('Invoice PDF content');

    // Just return the structure - SyntroJS auto-detects
    return {
      data: pdfBuffer,
      headers: {
        'Content-Disposition': 'attachment; filename="invoice.pdf"',
        'Content-Type': 'application/pdf',
      },
      statusCode: 200,
    };
  },
});

// ============================================================================
// REAL-WORLD PATTERNS
// ============================================================================

/**
 * Example 7: Download with dependency injection
 *
 * Use when: File comes from external service (S3, database, etc.)
 * Pattern: Inject service, fetch data, return download
 */
app.get('/download/from-service/:fileId', {
  summary: 'Download file from external service',
  dependencies: {
    // Simulate file service (in production: S3, GCS, etc.)
    fileService: {
      factory: () => ({
        getFile: async (id: string) => ({
          buffer: Buffer.from(`File content for ${id}`),
          filename: `document-${id}.pdf`,
        }),
      }),
      scope: 'singleton' as const,
    },
  },
  handler: async ({ params, dependencies, download }) => {
    // Fetch file from service
    const file = await (dependencies as any).fileService.getFile((params as any).fileId as string);

    // Return download
    return download(file.buffer, {
      filename: file.filename,
    });
  },
});

/**
 * Example 8: Conditional inline vs attachment
 *
 * Use when: Disposition depends on query param
 * Pattern: Read query, conditionally set disposition
 */
app.get('/file/:fileId', {
  summary: 'Download or preview file based on query param',
  handler: ({ params, query, download }) => {
    // Simulate file retrieval
    const buffer = Buffer.from('Image content');

    // Conditional disposition based on query
    const disposition = (query as any).preview === 'true' ? 'inline' : 'attachment';

    return download(buffer, {
      filename: `file-${(params as any).fileId}.jpg`,
      disposition,
    });
  },
});

/**
 * Example 9: Generate CSV from array (common pattern)
 *
 * Use when: Exporting data to CSV for Excel/spreadsheets
 * Pattern: Transform data → CSV string → download
 */
app.get('/export/products.csv', {
  summary: 'Export products as CSV',
  handler: ({ download }) => {
    // Simulate database query
    const products = [
      { id: 1, name: 'Product A', price: 29.99, stock: 100 },
      { id: 2, name: 'Product B', price: 49.99, stock: 50 },
      { id: 3, name: 'Product C', price: 19.99, stock: 200 },
    ];

    // Pure transformation: array → CSV
    const headers = ['id', 'name', 'price', 'stock'];
    const rows = products.map((p) => `${p.id},${p.name},${p.price},${p.stock}`);
    const csv = [headers.join(','), ...rows].join('\n');

    return download(csv, { filename: 'products-export.csv' });
  },
});

/**
 * Example 10: Download JSON data as file
 *
 * Use when: API backup, data export, etc.
 * Pattern: Serialize to JSON, download as .json file
 */
app.get('/backup/data.json', {
  summary: 'Download API data as JSON file',
  handler: ({ download }) => {
    // Simulate fetching data
    const apiData = {
      users: [{ id: 1, name: 'John' }],
      settings: { theme: 'dark' },
      timestamp: new Date().toISOString(),
    };

    // Serialize to pretty JSON
    const jsonString = JSON.stringify(apiData, null, 2);

    return download(jsonString, {
      filename: `backup-${Date.now()}.json`,
    });
  },
});

// ============================================================================
// SECURITY EXAMPLES
// ============================================================================

/**
 * Example 11: Safe filename from user input
 *
 * Use when: Filename comes from user (DANGEROUS!)
 * Pattern: Validate and sanitize before use
 *
 * SECURITY: Never trust user input for filenames directly
 */
app.get('/download/user-file', {
  summary: 'Download with user-provided filename (sanitized)',
  handler: ({ query, download }) => {
    // ❌ NEVER DO THIS: filename: query.name
    // ✅ ALWAYS sanitize user input

    const userFilename = (query as any).name as string;

    // Guard: validate user input
    if (!userFilename || typeof userFilename !== 'string') {
      return { error: 'Filename required' };
    }

    // Sanitize: remove dangerous characters
    const safeFilename = userFilename
      .replace(/[/\\]/g, '') // Remove path separators
      .replace(/\.\./g, '') // Remove directory traversal
      .replace(/[^a-zA-Z0-9._-]/g, '_'); // Only alphanumeric + . _ -

    const content = Buffer.from('Safe file content');

    return download(content, {
      filename: `${safeFilename}.txt`,
    });
  },
});

// ============================================================================
// Start Server
// ============================================================================

if (import.meta.url === `file://${process.argv[1]}`) {
  await app.listen(3000);
  console.log('📥 File Downloads API running on http://localhost:3000');
  console.log('📖 Docs: http://localhost:3000/docs');
  console.log('\n🎯 Try these endpoints:');
  console.log('  • GET /download/explicit/report.pdf');
  console.log('  • GET /download/helper/users.csv');
  console.log('  • GET /export/products.csv');
  console.log('  • GET /preview/image/12345?preview=true (inline)');
  console.log('  • GET /file/12345 (attachment, default)');
}

