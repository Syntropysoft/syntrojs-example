# HTTP Redirects Example - SyntroJS

Production-grade redirect handling with comprehensive tests.

## 🚀 Why SyntroJS?

### Express/Fastify
```javascript
const app = express();
app.get('/old-page', (req, res) => res.redirect('/new-page'));

// Testing:
const server = app.listen(3000);
const response = await fetch('http://localhost:3000/old-page');
await server.close();
```

**Problems:**
- ❌ Must start a real server
- ❌ Network I/O slows down tests
- ❌ Port conflicts in CI
- ❌ Setup/teardown complexity

### SyntroJS
```javascript
app.get('/old-page', {
  handler: ({ redirect }) => redirect('/new-page')
});

// Testing: No server needed!
const response = await app.inject({
  method: 'GET',
  url: '/old-page'
});
```

**Benefits:**
- ✅ **No server needed**: `app.inject()` is instant
- ✅ **Fast**: No network I/O
- ✅ **Simple**: Same API for dev and test
- ✅ **Type-safe**: Full TypeScript support

## 🧪 Testing

The tests here are **good tests**, not magic. They will kill mutants because they:
1. Test **exact values** (`toBe(301)` not `>= 300`)
2. Test **all paths** (happy, sad, edge cases)
3. Test **properties** (invariants that must always hold)

**SmartMutator will validate these tests.** If they're bad, mutants survive. If they're good, mutants die. Simple as that.  

## 📊 Real-World Scenarios Covered

| Scenario | Status Code | Why? |
|----------|-------------|------|
| **API Versioning** | 301 | Permanent redirect for SEO |
| **Temporary Redirect** | 302 | Might change later |
| **Form Submission** | 303 | POST → GET (prevents resubmit) |
| **Load Balancing** | 307 | Preserves POST/PUT method |
| **Resource Moved** | 308 | Permanent + preserves method |
| **Authentication** | 302 | Temporary (session-based) |
| **OAuth Flow** | 302 | External redirect |
| **URL Normalization** | 301 | SEO best practice |

## 🚀 Run This Example

```bash
# Start the server
npx tsx src/cases/redirects/app.ts

# Run the tests
npm test src/cases/redirects/redirects.test.ts

# Test specific endpoints
curl -I http://localhost:3000/old-page
curl -I http://localhost:3000/api/v1/products
curl -I http://localhost:3000/Products
```

## 📖 Learn More

Each test includes comments explaining:
- ❌ **TRADITIONAL TEST:** What a weak test looks like
- ✅ **TINYTEST:** What a strong test looks like
- ⚔️ **MUTANT KILLER:** What bug this test catches
- 🛡️ **PROPERTY/INVARIANT:** What rule must always hold

Read the test file (`redirects.test.ts`) to see **the exact difference** between traditional testing and mutation testing.

## 🎓 Key Takeaway

**Traditional testing asks:** "Does this work?"  
**Mutation testing asks:** "Can this break?"

The difference is **production confidence**. ✅

