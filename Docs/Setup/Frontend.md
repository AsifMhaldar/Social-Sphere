---
tags:
  - setup
  - frontend
---

# Frontend Setup

React 19 + Vite 7 + Tailwind 4 + Redux Toolkit + Socket.io client.

## Run it

```bash
cd Frontend
npm install
npm run dev       # -> http://localhost:5173
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint check |
| `npm run preview` | Preview the production build |

## Structure

```
src/
  App.jsx             route definitions
  pages/              home, profile, messages, reels, explore, friends, search, edit, getUseProfile
  Components/         shared UI (Chat, Post, VideoCall, FollowButton, ...)
  context/            React contexts
  utils/              axiosClient, chatApi, postApi
  authSlice.js        Redux auth slice
```

## API access

- `src/utils/axiosClient.js` — configured base URL + credentials (cookies)
- Uses the cookie set by the backend at `http://localhost:3000`

## Notes

- Requires the [[Backend Setup|backend]] running on port 3000.
- CORS origin for the frontend is `http://localhost:5173` (`.env` → `LOCAL_HOST`).
