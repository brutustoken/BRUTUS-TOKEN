---
description: Create a new page component with routing, i18n, and lazy loading
agent: frontend
---

# New Page Command

Create a new page for the Brutus.Finance app at `src/pages/$1.jsx`.

## Steps

1. **Create the page file** at `src/pages/$1.jsx` as a functional component:

```jsx
import React, { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

function {{PascalCase($1)}}({ tronWeb, accountAddress, isViewerMode }) {
  const { t } = useTranslation();
  const mountedRef = useRef(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    return () => { mountedRef.current = false; };
  }, []);

  if (isViewerMode) {
    return <p>{t("common.connectWallet")}</p>;
  }

  return (
    <div className="container">
      <h1>{t("{{$1}}.title")}</h1>
    </div>
  );
}

export default {{PascalCase($1)}};
```

2. **Register the route** in `src/App.jsx`:
   - Add lazy import at top: `const {{PascalCase($1)}} = React.lazy(() => import("./pages/$1.jsx"));`
   - Add case in switch: `case "{{$1}}": return <><SEO title="..." desc="..."/><{{PascalCase($1)}} {...pageProps} /></>;`

3. **Add i18n keys** to all three locale files:
   - `public/locales/en/translation.json`
   - `public/locales/es/translation.json`
   - `public/locales/pt/translation.json`

4. **Validate**: Run `npm run lint` and `npm run build`.

## Rules

- Functional component (not class)
- Destructure `tronWeb`, `accountAddress`, `isViewerMode` from props
- Use `useTranslation()` hook
- Include `mountedRef` cleanup
- Check `isViewerMode` before rendering wallet-dependent UI
- No hardcoded contract addresses
