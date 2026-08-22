---
description: Build the project and verify output to docs/
agent: frontend
---

# Run Build Command

Build the Vite project and verify output.

## Steps

1. **Run build**:
```bash
npm run build
```

2. **Verify output**:
   - `docs/` directory created/updated
   - Contains `index.html`
   - Contains JS chunks: `charts.js`, `web3-crypto.js`, `libs.js`

3. **Check for errors**:
   - No build failures
   - No missing module errors
   - No syntax errors

4. **Run lint**:
```bash
npm run lint
```

## Expected Output

```
docs/
├── index.html
├── assets/
│   ├── index-[hash].js
│   ├── charts-[hash].js
│   ├── web3-crypto-[hash].js
│   └── libs-[hash].js
└── ...
```

## Troubleshooting

- Missing imports: check all files referenced exist
- i18n errors: ensure all locale files are valid JSON
- Chunk errors: verify manualChunks in vite.config.js
