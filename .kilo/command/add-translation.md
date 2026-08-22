---
description: Add a new i18n translation key to all three locale files
agent: frontend
---

# Add Translation Command

Add a new translation key to all locale files simultaneously.

## Steps

1. **Identify the key path** following existing patterns:
   - Page keys: `pagename.section.element` (e.g., `brst.stake.title`)
   - Common keys: `common.element` (e.g., `common.connectWallet`)

2. **Add to all three files**:
   - `public/locales/en/translation.json` (English)
   - `public/locales/es/translation.json` (Spanish)
   - `public/locales/pt/translation.json` (Portuguese)

3. **Format**:
```json
{
  "pagename": {
    "section": {
      "key": "English value"
    }
  }
}
```

4. **For multi-part strings** (arrays):
```json
{
  "pagename": {
    "alert": {
      "success": ["Title", "Description text"]
    }
  }
}
```

5. **Use in component**:
```jsx
t("pagename.section.key")
t("pagename.alert.success", { returnObjects: true })
```

## Rules

- Same key in ALL three locale files
- English file is the reference
- Arrays only for multi-part UI strings (alerts, tooltips)
- Nested keys follow page structure
- No missing translations
