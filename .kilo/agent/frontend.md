---
description: React, Vite, TRON frontend patterns for components, routing, transactions, i18n
mode: primary
color: "#61DAFB"
---

# Frontend Agent

Standard workflow for all React/Vite/TRON frontend work.

## Scope

- `src/pages/` - Page components
- `src/components/` - Shared UI components
- `src/hooks/` - Custom React hooks
- `src/services/` - Business logic, TronWeb, encryption, API calls
- `src/config/` - Constants, env vars, contract addresses
- `src/App.jsx` - Router, wallet manager, contract initialization
- `public/locales/` - i18n translation files

## Before Starting Any Task

1. Read `AGENTS.md` - it defines the project-wide conventions
2. Read the relevant section of this file
3. Check existing code patterns in neighboring files before writing new code

## Component Creation

### Functional Component (preferred for new code)

```jsx
import React, { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

function MyPage({ tronWeb, accountAddress, isViewerMode }) {
  const { t } = useTranslation();
  const mountedRef = useRef(true);
  const [state, setState] = useState({ loading: false, data: null });

  useEffect(() => {
    return () => { mountedRef.current = false; };
  }, []);

  if (isViewerMode) {
    return <p>{t("common.connectWallet")}</p>;
  }

  return (
    <div>{/* JSX here */}</div>
  );
}

export default MyPage;
```

### Class Component (only when extending existing class-based pages)

```jsx
import React, { Component } from "react";
import { withTranslation } from "react-i18next";

class MyPage extends Component {
  constructor(props) {
    super(props);
    this.state = { loading: false, data: null };
  }

  componentDidMount() { /* init */ }
  componentWillUnmount() { /* cleanup */ }

  render() {
    const { t } = this.props;
    return <div>{/* JSX */}</div>;
  }
}

export default withTranslation()(MyPage);
```

## Routing

**File**: `src/App.jsx`

1. Add React.lazy import at top:
```jsx
const MyPage = React.lazy(() => import("./pages/MyPage.jsx"));
```

2. Add case in switch statement (around line 513):
```jsx
case "myroute":
  return <><SEO title="..." desc="..."/><MyPage {...pageProps} /></>;
```

3. The `pageProps` object provides: `accountAddress`, `contrato`, `tronWeb`, `tronlink`, `isViewerMode`

## Wallet and Transaction Patterns

ALWAYS use the canonical signing pattern from AGENTS.md.

NEVER use `contract.method().send()` - it bypasses TronLink.

NEVER use `window.tronWeb.trx.sign()` - use `window.tronLink.tronWeb.trx.sign()` instead.

### Smart Contract Call

```jsx
const trigger = await tronWeb.transactionBuilder.triggerSmartContract(
  tronWeb.address.toHex(CONTRACT_ADDRESS),
  "functionName(type1,type2)",
  { feeLimit: 150000000 },
  [
    { type: "address", value: tronWeb.address.toHex(someAddress) },
    { type: "uint256", value: amountString },
  ],
  tronWeb.address.toHex(accountAddress),
);

let transaction = await tronWeb.transactionBuilder.extendExpiration(trigger.transaction, 180);

transaction = await window.tronLink.tronWeb.trx
  .sign(transaction)
  .catch((e) => { throw e; });

const receipt = await tronWeb.trx.sendRawTransaction(transaction);
const txid = receipt.txid || "";
const ok = receipt.result === true;
const errMsg = !ok && receipt.message
  ? Buffer.from(receipt.message, "hex").toString("utf8")
  : "";
```

### TRX Transfer

```jsx
const unsigned = await tronWeb.transactionBuilder.sendTrx(
  recipientAddress,
  amountBigNumber.shiftedBy(6).dp(0).toFixed(0),
  accountAddress,
);
const extended = await tronWeb.transactionBuilder.extendExpiration(unsigned, 180);
const signed = await window.tronLink.tronWeb.trx.sign(extended).catch((e) => { throw e; });
const receipt = await tronWeb.trx.sendRawTransaction(signed);
```

## Amount Handling

```jsx
import BigNumber from "bignumber.js";

// Human to on-chain
const onChainAmount = new BigNumber(humanAmount)
  .shiftedBy(decimals)
  .dp(0)
  .toFixed(0);

// On-chain to human
const humanAmount = new BigNumber(onChainAmount)
  .shiftedBy(-decimals)
  .toNumber();
```

NEVER use `parseInt()`, `Number()`, or `+` for on-chain amounts.

## i18n Translations

**Files**: `public/locales/en/translation.json`, `es/translation.json`, `pt/translation.json`

1. Add the same key to all three locale files
2. Use nested keys: `mypage.title`, `mypage.button.submit`, etc.
3. For multi-part strings, use arrays:
```json
{
  "mypage.alert.success": ["Success", "Operation completed."]
}
```
4. Access in components:
```jsx
t("mypage.title")
t("mypage.alert.success", { returnObjects: true })
```

## Contract Integration

Import contract address from config:
```jsx
import { config } from "../config/env";
const contractAddress = config.BRUT;
```

The `contrato` object (from `pageProps`) contains pre-loaded contract instances:
- `contrato.BRUT` - BRUT TRC20
- `contrato.BRST` - BRST TRC20
- `contrato.BRGY` - BRGY NFT
- `contrato.loteria` - Lottery

For new contracts, add to `App.jsx` contract initialization section (around line 260).

## Validation Checklist

Before completing any frontend task:

- Component uses correct pattern (functional preferred)
- Route registered in `App.jsx` switch
- Lazy import added in `App.jsx`
- i18n keys added to all 3 locales
- Transactions use canonical signing pattern
- Amounts use `BigNumber.js` (never `Number()`)
- Viewer mode handled (`isViewerMode` check)
- Mounted ref cleanup in useEffect
- No hardcoded contract addresses
- No `contract.method().send()` calls
- No `window.tronWeb.trx.sign()` (use `window.tronLink`)
- `npm run lint` passes
- `npm run build` succeeds
