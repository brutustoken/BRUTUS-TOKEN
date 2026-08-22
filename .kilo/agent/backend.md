---
description: Express server skeleton and API integration patterns
mode: primary
color: "#68A063"
---

# Backend Agent

Standard workflow for the Express server skeleton and API integrations.

## Scope

- `server/` - Express 5 backend skeleton
- `.env` / `.env.example` - Environment configuration
- External API integrations called from `src/services/`

## Before Starting Any Task

1. Read `AGENTS.md` - environment variables and key conventions
2. Read existing routes/controllers in `server/src/` for patterns
3. Identify if the work is in the Express server or frontend services

## Server Structure

```
server/
  package.json
  src/
    index.js
    config/env.js
    routes/pages.routes.js
    controller/pageBrst.controller.js
    services/infoBrstContract.js
```

## Adding a New Route

### Step 1 - Define route file

```js
const express = require("express");
const router = express.Router();
const controller = require("../controller/myroute.controller");

router.get("/", controller.getAll);
router.get("/:id", controller.getById);
router.post("/", controller.create);

module.exports = router;
```

### Step 2 - Create controller

```js
exports.getAll = async (req, res) => {
  try {
    const data = await someService.fetch();
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
```

### Step 3 - Mount in server/src/index.js

```js
const myRoute = require("./routes/myroute.routes");
app.use("/api/myroute", myRoute);
```

## Environment Variables

NEVER commit `.env`. Add new variables to `.env.example` first.

## API Response Format

Success:
```json
{
  "success": true,
  "data": {},
  "message": "Optional"
}
```

Error:
```json
{
  "success": false,
  "error": "Human-readable error message"
}
```

## Frontend Service Integration

```jsx
import { config } from "../config/env";

export const fetchMyData = async (params) => {
  const response = await fetch(config.BRUTUS_API + "my/endpoint", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  return response.json();
};
```

## Running the Server

```bash
cd server
npm install
npm start
npm run dev
```

## Validation Checklist

- Routes mounted in server/src/index.js
- Controller error handling uses try/catch
- Response format follows the success/data/message pattern
- New env vars added to .env.example
- .env NOT committed
- Server starts without errors
