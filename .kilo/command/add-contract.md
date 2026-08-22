---
description: Add a new smart contract ABI and address to the frontend
agent: contracts
---

# Add Contract Command

Integrate a new deployed smart contract into the frontend.

## Steps

1. **Add ABI JSON** to `src/assets/abi/$1.json` — the abi array only, not the full artifact.

2. **Register address** in `src/config/env.js`:
```js
export let config = {
  // ... existing
  {{SNAKE_CASE($1)}}: "T...", // deployed address
};
```

3. **Load contract** in `src/App.jsx`:
```jsx
// Import (top of file, around line 11)
import abi_{{$1}} from "./assets/abi/$1.json";

// Initialize (around line 260)
contrato.{{$1}} = web3Contracts.contract(abi_{{$1}}, config.{{SNAKE_CASE($1)}});
```

4. **Validate**: Run `npm run build`.

## Rules

- ABI must be valid JSON array
- Address must be base58 TRON format (starts with T)
- Config key name matches the contract's purpose
- `.env` is NOT modified — addresses are public
