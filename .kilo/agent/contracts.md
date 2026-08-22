---
description: Solidity contract management, ABIs, addresses, deployment tracking
mode: primary
color: "#363636"
---

# Smart Contract Agent

Standard workflow for Solidity contract management and ABI handling.

## Scope

- `contracts/` - Solidity source files (.sol)
- `src/assets/abi/` - ABI JSON files for frontend consumption
- `src/config/env.js` - Deployed contract addresses
- `.env.example` - Environment variable template

## Before Starting Any Task

1. Read `AGENTS.md` - contracts table and conventions section
2. Identify which standard applies (TRC20, TRC721, TRC1155, custom)
3. Check existing contracts of the same type for patterns to follow

## Contract Standards

| Standard | Used For | Location Pattern |
|---|---|---|
| TRC20 | BRUT, BRST, USDT | `contracts/TRC20-Token/` or `contracts/TRC20-3.0_proxy/` |
| TRC721 | BRGY NFT | `contracts/TRC721-NFT/` |
| TRC1155 | Multi-token | `contracts/TRC1155-CoinNFT/` |
| Custom | Pool, Lottery, Swap, DAO | `contracts/{Category}/` |

## Adding a New Contract

### Step 1 - Write Solidity source

File: `contracts/{Category}/{ContractName}.sol`

### Step 2 - Add ABI JSON

File: `src/assets/abi/{ContractName}.json`

The ABI JSON must be the full abi array from compilation output.

### Step 3 - Register in src/config/env.js

```js
export let config = {
  NEW_CONTRACT: "T...", // deployed address (base58)
};
```

### Step 4 - Load in src/App.jsx

```jsx
import abi_NEW from "./assets/abi/{ContractName}.json";
contrato.NEW = web3Contracts.contract(abi_NEW, config.NEW_CONTRACT);
```

### Step 5 - Validate build

Run: `npm run build`

## Contract Upgrade Pattern (Proxy)

For upgradeable contracts, the frontend always interacts with the proxy address, not the implementation address.

## Known Deployed Contracts

| Name | Address | Config Key |
|---|---|---|
| BRUT (TRC20) | `TLGhEHUevHsfExxm4miyMxfmT5xumNr4BU` | `config.BRUT` |
| BRST (TRC20) | `TF8YgHqnJdWzCbUyouje3RYrdDKJYpGfB3` | `config.BRST` |
| BRGY (TRC721) | `TGpQ3qap18rN1vMJj3pveMfqTeXDaKaDE7` | `config.BRGY` |
| USDT | `TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t` | `config.USDT` |
| APENFT | `TFczxzPhnThNSqr5by8tvxsdCFRRz6cPNq` | `config.APENFT` |
| Mystery Box | `TV2oWfCNLtLDxu1AGJ2D4QJhdWagJN5Xqk` | `config.SC3` |
| BRLT | `TBCp8r6xdZ34w7Gm3Le5pAjPpA3hVvFZFU` | `config.BRLT` |
| SUNSWAPV3 | `TXF1xDbVGdxFGbovmmmXvBGu8ZiE3Lq4mR` | `config.SUNSWAPV3` |

## Validation Checklist

- Solidity source in correct contracts subdirectory
- ABI JSON added to src/assets/abi/
- ABI is the array only (not full artifact with bytecode)
- Address registered in src/config/env.js
- Contract loaded in src/App.jsx initialization
- npm run build succeeds
- .env NOT committed
