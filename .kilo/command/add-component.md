---
description: Create a reusable shared component in src/components
agent: frontend
---

# Add Component Command

Create a new shared UI component.

## Steps

1. **Create file** at `src/components/$1.jsx`

2. **Component template**:
```jsx
import React from "react";

function $1({ children, ...props }) {
  return (
    <div className="...">
      {children}
    </div>
  );
}

export default $1;
```

3. **Rules**:
- Functional component with `children` prop if wrapper
- Props destructured in function signature
- Bootstrap 5 classes for styling (no custom CSS files)
- No wallet/blockchain logic — those go in hooks/services
- No inline styles unless dynamic

4. **Validate**: Run `npm run lint`.

## Component Patterns

- Stateless presentational components preferred
- Props for configuration
- Event handlers passed as props from parent
- Use existing Bootstrap utilities before adding custom styles
