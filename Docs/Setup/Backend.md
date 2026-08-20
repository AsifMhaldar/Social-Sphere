---
tags:
  - setup
  - backend
---

# Backend Setup

Node/Express REST API + MongoDB + Socket.io.

## Stack

- **Runtime:** Node.js (v22+)
- **Framework:** Express 5
- **Database:** MongoDB (Mongoose 9)
- **Realtime:** Socket.io
- **Uploads:** Cloudinary (posts, chat media) + local disk (profile pics)
- **Auth:** JWT in an httpOnly cookie

## Run it

```bash
cd Backend
npm install
npm start          # -> node src/index.js
```

Server runs on **http://localhost:3000** and connects to MongoDB Atlas. Health check: `GET /health`.

## Environment (Backend/.env)

| Variable | Purpose |
| --- | --- |
| `DB_CONNECT_STRING` | MongoDB connection string |
| `PORT` | Port the server listens on (3000) |
| `JWT_KEY` | Secret used to sign tokens |
| `CLOUDINARY_*` | Cloudinary credentials for media uploads |
| `LOCAL_HOST` | Allowed frontend origin (`http://localhost:5173`) |

## Structure

```
src/
  config/        db.js, cloudinary.js, multerConfig.js, redis.js
  controllers/   user, post, profile, chat, commentOnPost
  middleware/    auth + upload middleware
  models/        user, post, comment, conversation, message, notification
  routes/        user, post, profile, chat, comment
  socket/        socket.io handlers
```

## Common scripts

- `npm start` — starts the server
- `node --check <file>` — syntax-check a JS file

## Notes

- Redis is commented out (`src/config/redis.js`) — blocklist checks are disabled until Redis is configured.
- `src/controllers/chat.controller.js` uses ES modules; Node auto-detects them, so plain `require()` works.
