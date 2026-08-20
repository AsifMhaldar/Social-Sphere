---
tags:
  - troubleshooting
  - backend
---

# npm-start-error

## Error

```
npm error Missing script: "start"
```

## Cause

`Backend/package.json` had no `start` script — only `test`. Running `npm start` therefore fails even though the server itself runs fine.

## Fix

`Backend/package.json` scripts now include:

```json
"scripts": {
  "start": "node src/index.js",
  "test": "echo \"Error: no test specification\" && exit 1"
}
```

## Verify

```bash
cd Backend
npm start
# -> ✅ MongoDB connected
# -> ✅ Server running at http://localhost:3000
```

## Related

- [[Backend Setup]]
