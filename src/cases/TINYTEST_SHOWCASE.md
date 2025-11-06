# TinyTest - Functional & Conversational Testing

TinyTest transforms the testing experience, making it more **functional**, **declarative**, and **concise**.

## 🆚 Real-World Comparison

### Express/Fastify (Traditional)

```javascript
import express from 'express';
import request from 'supertest';

const app = express();
app.get('/users/:id', (req, res) => {
  if (!req.params.id) return res.status(400).json({ error: 'Missing ID' });
  res.json({ id: req.params.id, name: 'John' });
});

describe('User API', () => {
  test('should return user', async () => {
    const server = app.listen(3000);  // 🔴 Server setup
    
    const response = await request(app)
      .get('/users/1')
      .expect(200)
      .expect('Content-Type', /json/);
    
    expect(response.body.id).toBe('1');
    expect(response.body.name).toBe('John');
    
    await server.close();  // 🔴 Cleanup
  });
});
```

**Lines:** ~18  
**Boilerplate:** Server setup, cleanup  
**Style:** Imperative

### SyntroJS + TinyTest (Functional)

```javascript
import { SyntroJS } from 'syntrojs';

const app = new SyntroJS();
app.get('/users/:id', {
  handler: ({ params }) => ({ id: params.id, name: 'John' })
});

describe('User API', () => {
  test('should return user', async () => {
    await app.expectSuccess('GET', '/users/1', {
      expectedData: (data) => {
        expect(data.id).toBe('1');
        expect(data.name).toBe('John');
      }
    });
  });
});
```

**Lines:** ~12  
**Boilerplate:** 0  
**Style:** Declarative and functional

---

## ⚡ TinyTest - Functional Versatility

### 1. `app.inject()` - No server, direct call

```javascript
// ❌ Traditional: Server needed
const server = app.listen(3000);
const res = await fetch('http://localhost:3000/api/users');
await server.close();

// ✅ TinyTest: Direct call
const { body, statusCode } = await app.inject({
  method: 'GET',
  url: '/api/users'
});
```

### 2. `expectSuccess()` - Happy path in 1 line

```javascript
// ❌ Traditional: 5+ lines
const response = await app.inject({ method: 'GET', url: '/users' });
expect(response.statusCode).toBe(200);
const data = JSON.parse(response.body);
expect(data.users).toHaveLength(3);

// ✅ TinyTest: 1 functional line
await app.expectSuccess('GET', '/users', {
  expectedData: (data) => expect(data.users).toHaveLength(3)
});
```

### 3. `expectError()` - Declarative sad path

```javascript
// ❌ Traditional: Verbose error testing
const response = await app.inject({
  method: 'POST',
  url: '/users',
  body: { invalid: 'data' }
});
expect(response.statusCode).toBe(400);
const error = JSON.parse(response.body);
expect(error.message).toContain('validation');

// ✅ TinyTest: Conversational
await app.expectError('POST', '/users', {
  expectedStatus: 400,
  body: { invalid: 'data' },
  expectedError: (err) => expect(err.message).toContain('validation')
});
```

### 4. `testBoundaries()` - Declarative mutation testing

```javascript
// ❌ Traditional: Write every boundary test manually
test('age 17 should fail', async () => { /* ... */ });
test('age 18 should pass', async () => { /* ... */ });
test('age 120 should pass', async () => { /* ... */ });
test('age 121 should fail', async () => { /* ... */ });

// ✅ TinyTest: Declarative boundaries (kills mutants!)
await app.testBoundaries('POST', '/users', [
  { input: { age: 17 }, expected: { success: false } },  // ⚔️ Boundary
  { input: { age: 18 }, expected: { success: true } },   // ⚔️ Exact
  { input: { age: 120 }, expected: { success: true } },  // ⚔️ Exact
  { input: { age: 121 }, expected: { success: false } }, // ⚔️ Boundary
]);
```

### 5. `rawRequest()` - Full control when you need it

```javascript
// For special cases (redirects, streaming, custom headers)
const response = await app.rawRequest({
  method: 'POST',
  url: '/submit',
  body: formData,
  headers: { 'Content-Type': 'multipart/form-data' },
  followRedirects: false  // Fine-grained control
});
```

---

## 🎯 Conversational Style

TinyTest lets you write tests that **read like specifications**:

```javascript
describe('User Registration', () => {
  test('successful registration returns user data', async () => {
    await app.expectSuccess('POST', '/register', {
      body: { email: 'test@example.com', password: 'secure123' },
      expectedData: (user) => {
        expect(user.email).toBe('test@example.com');
        expect(user.id).toBeDefined();
      }
    });
  });

  test('duplicate email returns 409 conflict', async () => {
    await app.expectError('POST', '/register', {
      body: { email: 'exists@example.com' },
      expectedStatus: 409,
      expectedError: (err) => expect(err.code).toBe('DUPLICATE_EMAIL')
    });
  });

  test('password boundaries are strictly enforced', async () => {
    await app.testBoundaries('POST', '/register', [
      { input: { password: '1234567' }, expected: { success: false } },  // Too short
      { input: { password: '12345678' }, expected: { success: true } },  // Min length
      { input: { password: 'a'.repeat(128) }, expected: { success: true } },  // Max length
      { input: { password: 'a'.repeat(129) }, expected: { success: false } }, // Too long
    ]);
  });
});
```

**Result:**
- ✅ Fewer lines of code
- ✅ More expressive and readable
- ✅ Functional and declarative style
- ✅ Tests that kill mutants
- ✅ Superior Developer Experience

---

## 💡 The Key Difference

It's not just "fewer lines". It's **less noise, more intention**:

| Aspect | Traditional | TinyTest |
|---------|-------------|----------|
| **Setup** | Server lifecycle | None |
| **Style** | Imperative | Declarative/Functional |
| **Lines** | 15-20 | 3-8 |
| **Readability** | Code | Specification |
| **Speed** | Network I/O | Instant |

**TinyTest = Testing as it should be.** ✨

