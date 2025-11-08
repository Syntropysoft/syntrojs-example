# TOON Serializer Example

Demonstrates automatic bandwidth optimization using TOON (Token-Oriented Object Notation) format.

## What is TOON?

TOON is a serialization format optimized for reducing bandwidth:
- **40-60% smaller** than JSON
- **Human readable**
- **Automatic** via Accept header
- **Compatible** with JSON (fallback)

## Running the Example

```bash
# Start the server
tsx src/cases/toon-serializer/app.ts

# Or from project root
pnpm dev:toon
```

## Testing Bandwidth Reduction

### 1. Get JSON (default)
```bash
curl http://localhost:3000/users
```

**Response (JSON - 178 bytes):**
```json
{
  "users": [
    {"id":1,"name":"Alice","email":"alice@example.com","role":"admin"},
    {"id":2,"name":"Bob","email":"bob@example.com","role":"user"}
  ]
}
```

### 2. Get TOON (optimized)
```bash
curl -H "Accept: application/toon" http://localhost:3000/users
```

**Response (TOON - ~85 bytes, 52% reduction):**
```toon
users[2]{id,name,email,role}:
  1,Alice,alice@example.com,admin
  2,Bob,bob@example.com,user
```

### 3. Compare Large Dataset
```bash
# JSON size
curl http://localhost:3000/products | wc -c

# TOON size (40-60% smaller)
curl -H "Accept: application/toon" http://localhost:3000/products | wc -c
```

## When to Use TOON

### ✅ Perfect for:
- High-volume APIs
- Microservices communication
- Mobile apps (reduce data usage)
- IoT devices (minimal bandwidth)
- LLM APIs (reduce token costs)
- Uniform data structures

### ⚠️ Not ideal for:
- Deeply nested structures
- Non-uniform data
- Small payloads (<100 bytes)

## Benefits

### Bandwidth Savings
- **1M requests/day** at 2KB avg → **2GB/day**
- With TOON (50% reduction) → **1GB/day** = **30GB/month saved**

### Cost Savings
- AWS data transfer: $0.09/GB
- **Savings: ~$2.70/month** (small scale)
- At enterprise scale (100M req/day): **$270/month saved**

## Implementation

```typescript
import { SyntroJS, TOONSerializer } from 'syntrojs';

const app = new SyntroJS({ title: 'My API' });

// Enable TOON (one line!)
app.registerSerializer(new TOONSerializer());

// All routes automatically support both JSON and TOON
app.get('/data', {
  handler: () => ({ message: 'Hello' })
});
```

That's it! Your API now responds with TOON when clients send `Accept: application/toon`.

## Running Tests

```bash
# Run TOON serializer tests
pnpm test src/cases/toon-serializer

# Or all tests
pnpm test
```

