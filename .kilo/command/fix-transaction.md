---
description: Fix transaction signing to use the canonical TronLink pattern
agent: frontend
---

# Fix Transaction Command

Fix any transaction that uses the wrong signing pattern.

## What to Find and Replace

### WRONG patterns (must fix):

```jsx
// WRONG - bypasses TronLink popup
contract.method().send()

// WRONG - uses read-only tronWeb instead of tronLink
window.tronWeb.trx.sign(transaction)
```

### CORRECT pattern:

```jsx
// Step 1 - Build
const trigger = await tronWeb.transactionBuilder.triggerSmartContract(
  tronWeb.address.toHex(CONTRACT_ADDRESS),
  "functionName(type1,type2)",
  { feeLimit: 150000000 },
  [{ type: "address", value: addr }, { type: "uint256", value: amount }],
  tronWeb.address.toHex(accountAddress),
);

// Step 2 - Extend
let transaction = await tronWeb.transactionBuilder.extendExpiration(trigger.transaction, 180);

// Step 3 - Sign via TronLink (NOT window.tronWeb)
transaction = await window.tronLink.tronWeb.trx.sign(transaction).catch((e) => { throw e; });

// Step 4 - Broadcast
const receipt = await tronWeb.trx.sendRawTransaction(transaction);
```

## Known Files with Wrong Pattern

- `src/pages/EBOT.jsx` (around line 727)
- `src/pages/BRST-Proxy.jsx` (around line 1660)
- `src/pages/PRO.jsx` (around line 2221)

## Validation

After fixing, run `npm run lint` and `npm run build`.
